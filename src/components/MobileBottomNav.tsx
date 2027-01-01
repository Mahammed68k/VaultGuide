import React, { useState, useEffect, useRef } from 'react';
import { Home, Server, Cloud, ShieldCheck, Plus, ChevronRight, ArrowLeft, Compass } from 'lucide-react';
import { ActiveTab } from '../types';
import { StackPickerWizard } from './StackPickerWizard';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  onboardingEngine: 'sftp' | 'nextcloud';
  isTermsOpen: boolean;
  isPickerOpen: boolean;
  onOpenPicker: () => void;
  onClosePicker: () => void;
  isIntroActive?: boolean;
  onSelectTab: (tab: ActiveTab) => void;
  onSelectOnboarding: (engine: 'sftp' | 'nextcloud') => void;
  onOpenTerms: () => void;
}

type SurfaceTone = 'clear' | 'content' | 'dark';

const parseBackgroundLuminance = (color: string): { alpha: number; luminance: number } | null => {
  const match = color.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/i);
  if (!match) return null;
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const alpha = match[4] !== undefined ? Number(match[4]) : 1;
  if (alpha < 0.18) return null;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return { alpha, luminance };
};

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onboardingEngine,
  isTermsOpen,
  isPickerOpen,
  onOpenPicker,
  onClosePicker,
  isIntroActive = false,
  onSelectTab,
  onSelectOnboarding,
  onOpenTerms
}) => {
  const navRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dragStartRef = useRef<{ x: number; y: number; index: number } | null>(null);
  const didDragRef = useRef<boolean>(false);

  const [surfaceTone, setSurfaceTone] = useState<SurfaceTone>('clear');
  const [pressedIndex, setPressedIndex] = useState<number | null>(null);
  const [isMorphing, setIsMorphing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragPreviewIndex, setDragPreviewIndex] = useState<number | null>(null);
  const [capsuleRect, setCapsuleRect] = useState<{ left: number; width: number }>({ left: 0, width: 0 });
  const [pickerMode, setPickerMode] = useState<'quick' | 'quiz'>('quick');

  const sheetDragRef = useRef<{ startY: number; startTime: number; pointerId: number } | null>(null);
  const [sheetDragY, setSheetDragY] = useState(0);
  const [isSheetDragging, setIsSheetDragging] = useState(false);

  const closePicker = () => {
    sheetDragRef.current = null;
    setIsSheetDragging(false);
    setSheetDragY(0);
    setPickerMode('quick');
    if (isPickerOpen) {
      onClosePicker();
    }
  };

  const handleSheetPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    sheetDragRef.current = {
      startY: e.clientY,
      startTime: performance.now(),
      pointerId: e.pointerId
    };
    setIsSheetDragging(true);
    setSheetDragY(0);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleSheetPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = sheetDragRef.current;
    if (!start || start.pointerId !== e.pointerId) return;
    const dy = Math.max(0, e.clientY - start.startY);
    setSheetDragY(dy);
  };

  const handleSheetPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = sheetDragRef.current;
    if (!start || start.pointerId !== e.pointerId) return;

    const dy = Math.max(0, e.clientY - start.startY);
    const elapsed = Math.max(1, performance.now() - start.startTime);
    const velocity = dy / elapsed;

    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    sheetDragRef.current = null;
    setIsSheetDragging(false);

    if (dy >= 60 || (dy >= 28 && velocity >= 0.35)) {
      closePicker();
    } else {
      setSheetDragY(0);
    }
  };

  const handleSelectEngine = (engine: 'sftp' | 'nextcloud') => {
    setPickerMode('quick');
    onSelectOnboarding(engine);
  };

  useEffect(() => {
    if (!isPickerOpen) {
      sheetDragRef.current = null;
      setIsSheetDragging(false);
      setSheetDragY(0);
      setPickerMode('quick');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePicker();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPickerOpen]);

  useEffect(() => {
    if (isTermsOpen && isPickerOpen) {
      setPickerMode('quick');
      onClosePicker();
    }
  }, [isTermsOpen]);

  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      isActive: !isPickerOpen && !isTermsOpen && activeTab === 'overview',
      isAddButton: false,
      onClick: () => {
        closePicker();
        onSelectTab('overview');
      }
    },
    {
      id: 'picker',
      label: 'Setup',
      icon: Plus,
      isActive: isPickerOpen || (!isTermsOpen && activeTab === 'onboarding'),
      isAddButton: true,
      onClick: () => {
        if (!isPickerOpen) {
          setPickerMode('quick');
          onOpenPicker();
        }
      }
    },
    {
      id: 'recovery',
      label: 'Recovery',
      icon: ShieldCheck,
      isActive: !isPickerOpen && !isTermsOpen && activeTab === 'backup',
      isAddButton: false,
      onClick: () => {
        closePicker();
        onSelectTab('backup');
      }
    }
  ];

  const rawActiveIndex = navItems.findIndex((item) => item.isActive);
  const activeIndex = dragPreviewIndex !== null ? dragPreviewIndex : Math.max(0, rawActiveIndex);
  const hasActiveItem = dragPreviewIndex !== null || rawActiveIndex >= 0;

  // Keep sliding capsule locked to the exact geometry of the active button
  useEffect(() => {
    const updateCapsule = () => {
      const btn = buttonRefs.current[activeIndex];
      if (!btn) return;
      setCapsuleRect({ left: btn.offsetLeft, width: btn.offsetWidth });
    };

    updateCapsule();
    const track = trackRef.current;
    if (track && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateCapsule);
      ro.observe(track);
      window.addEventListener('resize', updateCapsule);
      return () => {
        ro.disconnect();
        window.removeEventListener('resize', updateCapsule);
      };
    }

    window.addEventListener('resize', updateCapsule);
    return () => window.removeEventListener('resize', updateCapsule);
  }, [activeIndex, isIntroActive]);

  // Pulse the lens morph smoothly when switching active tabs
  useEffect(() => {
    setIsMorphing(true);
    const timer = window.setTimeout(() => setIsMorphing(false), 260);
    return () => window.clearTimeout(timer);
  }, [activeIndex]);

  const getIndexFromPointer = (clientX: number): number => {
    for (let i = 0; i < buttonRefs.current.length; i += 1) {
      const btn = buttonRefs.current[i];
      if (!btn) continue;
      const rect = btn.getBoundingClientRect();
      if (clientX >= rect.left && clientX <= rect.right) {
        return i;
      }
    }
    const track = trackRef.current;
    if (!track) return activeIndex;
    const trackRect = track.getBoundingClientRect();
    return clientX < trackRect.left + trackRect.width / 2 ? 0 : navItems.length - 1;
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const startIdx = getIndexFromPointer(e.clientX);
    dragStartRef.current = { x: e.clientX, y: e.clientY, index: startIdx };
    didDragRef.current = false;
    setPressedIndex(startIdx);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const distance = Math.hypot(dx, dy);

    if (!didDragRef.current && e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
      dragStartRef.current = null;
      setPressedIndex(null);
      setDragPreviewIndex(null);
      return;
    }

    if (!didDragRef.current && distance > 8) {
      didDragRef.current = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    }

    if (didDragRef.current) {
      const targetIdx = getIndexFromPointer(e.clientX);
      setPressedIndex(targetIdx);
      setDragPreviewIndex(targetIdx);
    }
  };

  const handleTrackPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (start && didDragRef.current) {
      const dx = e.clientX - start.x;
      let targetIdx = getIndexFromPointer(e.clientX);
      if (targetIdx === start.index && Math.abs(dx) >= 24) {
        const step = dx > 0 ? 1 : -1;
        targetIdx = (start.index + step + navItems.length) % navItems.length;
      }
      if (targetIdx !== rawActiveIndex) {
        navItems[targetIdx]?.onClick();
      }
    }

    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    dragStartRef.current = null;
    setIsDragging(false);
    setPressedIndex(null);
    setDragPreviewIndex(null);
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 0);
  };

  // Real-time adaptive contrast, shadow & light/dark glass sampling strictly from content beneath the bar
  useEffect(() => {
    if (isIntroActive) {
      setSurfaceTone('clear');
      return;
    }

    let rafId: number | null = null;

    const sampleBackdrop = () => {
      rafId = null;
      const navEl = navRef.current;
      if (!navEl) return;

      const rect = navEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const sampleYs = [
        Math.min(window.innerHeight - 4, Math.max(0, rect.top + rect.height * 0.2)),
        Math.min(window.innerHeight - 4, Math.max(0, rect.top + rect.height * 0.5)),
        Math.min(window.innerHeight - 4, Math.max(0, rect.top + rect.height * 0.8))
      ];
      const sampleXs = [
        rect.left + rect.width * 0.14,
        rect.left + rect.width * 0.32,
        rect.left + rect.width * 0.5,
        rect.left + rect.width * 0.68,
        rect.left + rect.width * 0.86
      ];

      let darkHits = 0;
      let contentHits = 0;
      const totalSamples = sampleXs.length * sampleYs.length;
      const darkThreshold = Math.ceil(totalSamples * 0.72);

      for (const y of sampleYs) {
        for (const x of sampleXs) {
          const stack = document.elementsFromPoint(x, y);
          let passedNav = false;

          for (const el of stack) {
            if (navEl.contains(el)) {
              passedNav = true;
              continue;
            }
            if (!passedNav) continue;
            if (el.closest('.intro-screen-dark-lock')) continue;

            const tag = el.tagName.toLowerCase();
            if (tag === 'html' || tag === 'body') break;

            // Ignore buttons/links so a dark CTA button passing behind never flips the whole bar dark
            if (tag === 'button' || tag === 'a' || el.closest('button')) {
              contentHits += 1;
              break;
            }

            if (tag === 'video' || tag === 'img' || tag === 'pre') {
              darkHits += 1;
              break;
            }

            const computed = window.getComputedStyle(el);
            const bg = parseBackgroundLuminance(computed.backgroundColor);
            if (bg && bg.luminance < 0.36) {
              darkHits += 1;
              break;
            }

            if (bg && bg.luminance >= 0.36 && el.id !== 'root') {
              contentHits += 1;
              break;
            }

            if (tag === 'p' || tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'code' || tag === 'span') {
              contentHits += 1;
              break;
            }
          }
        }
      }

      if (darkHits >= darkThreshold) {
        setSurfaceTone('dark');
      } else if (window.scrollY > 12 || contentHits > 0 || darkHits > 0) {
        setSurfaceTone('content');
      } else {
        setSurfaceTone('clear');
      }
    };

    const scheduleSample = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(sampleBackdrop);
    };

    scheduleSample();
    const settleTimer = window.setTimeout(scheduleSample, 120);
    window.addEventListener('scroll', scheduleSample, { passive: true });
    window.addEventListener('resize', scheduleSample, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener('scroll', scheduleSample);
      window.removeEventListener('resize', scheduleSample);
    };
  }, [activeTab, onboardingEngine, isTermsOpen, isIntroActive]);

  const isDarkGlass = surfaceTone === 'dark';

  const navSurfaceClasses =
    surfaceTone === 'dark'
      ? 'bg-gradient-to-b from-[#2b1d13]/68 via-[#1a110b]/58 to-[#241810]/68 border border-white/25 shadow-[0_14px_40px_rgba(0,0,0,0.45),0_2px_12px_rgba(0,0,0,0.28),inset_0_1.5px_2px_rgba(255,255,255,0.32),inset_0_-1.5px_2px_rgba(255,255,255,0.12)]'
      : surfaceTone === 'content'
        ? 'bg-gradient-to-b from-[#fffaf4]/58 via-[#fcf8f3]/44 to-[#f5ece1]/54 border border-white/90 shadow-[0_14px_38px_rgba(45,28,16,0.20),0_3px_10px_rgba(45,28,16,0.10),inset_0_1.5px_2px_rgba(255,255,255,0.98),inset_0_-1.5px_2px_rgba(180,83,9,0.10)]'
        : 'bg-gradient-to-b from-[#fffaf4]/42 via-[#fcf8f3]/28 to-[#f5ece1]/38 border border-white/85 shadow-[0_8px_28px_rgba(45,28,16,0.10),0_2px_6px_rgba(45,28,16,0.05),inset_0_1.5px_2px_rgba(255,255,255,0.95),inset_0_-1.5px_2px_rgba(180,83,9,0.06)]';

  return (
    <>
      {/* Backdrop & Compact Liquid Glass Setup Sheet */}
      {isPickerOpen && !isIntroActive && (
        <>
          <div
            aria-hidden="true"
            onClick={closePicker}
            style={
              sheetDragY > 0
                ? { opacity: Math.max(0, 1 - sheetDragY / 220) }
                : undefined
            }
            className={`lg:hidden fixed inset-0 z-[58] bg-[#2d1c10]/18 backdrop-blur-[3px] ${
              isSheetDragging ? 'transition-none' : 'transition-opacity duration-200'
            }`}
          />
          <div
            role="dialog"
            aria-label="Choose Setup Stack"
            style={
              sheetDragY > 0
                ? { transform: `translateY(${sheetDragY}px)` }
                : undefined
            }
            className={`lg:hidden fixed z-[59] left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-full sm:max-w-[360px] bottom-[calc(max(0.625rem,env(safe-area-inset-bottom))+4.65rem)] max-h-[calc(100dvh-6.75rem)] overflow-y-auto rounded-[28px] p-2.5 bg-[#fffaf4]/78 backdrop-blur-md border border-[#ffffff]/80 shadow-[0_18px_44px_rgba(45,28,16,0.16),0_4px_12px_rgba(45,28,16,0.06)] ${
              isSheetDragging ? 'transition-none' : 'transition-transform duration-200 ease-out'
            }`}
          >
            {/* Draggable Top Handle Bar (closes sheet without navigating to Home) */}
            <div
              onPointerDown={handleSheetPointerDown}
              onPointerMove={handleSheetPointerMove}
              onPointerUp={handleSheetPointerEnd}
              onPointerCancel={handleSheetPointerEnd}
              aria-label="Drag down to close"
              className="w-full pt-1.5 pb-1.5 flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing"
            >
              <span className="w-9 h-1 rounded-full bg-[#d6c2ae]" aria-hidden="true" />
            </div>

            {pickerMode === 'quick' ? (
              <div className="space-y-2">
                {/* Subtle Caption */}
                <div className="pb-0.5 flex justify-center">
                  <span className="text-[11px] font-bold tracking-wide uppercase text-[#7d5b3f]">
                    Start a Setup Guide
                  </span>
                </div>

                {/* Stack Option 1: Direct SFTP */}
                <button
                  type="button"
                  onClick={() => handleSelectEngine('sftp')}
                  className={`group w-full flex items-center gap-3 p-3 rounded-[20px] border text-left transition-all duration-150 cursor-pointer ${
                    activeTab === 'onboarding' && onboardingEngine === 'sftp'
                      ? 'bg-gradient-to-r from-amber-100/95 to-amber-50/90 border-amber-400 shadow-[0_4px_14px_rgba(180,83,9,0.14)]'
                      : 'bg-[#ffffff]/75 hover:bg-[#ffffff] border-[#e6d7c7] hover:border-amber-300 shadow-[0_2px_8px_rgba(45,28,16,0.04)]'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                      activeTab === 'onboarding' && onboardingEngine === 'sftp'
                        ? 'bg-amber-600 text-[#ffffff]'
                        : 'bg-gradient-to-br from-amber-100 to-amber-50 text-amber-800 group-hover:bg-amber-500 group-hover:text-[#ffffff]'
                    }`}
                  >
                    <Server className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#2d1c10] leading-tight">
                        Direct SFTP
                      </span>
                      <span className="text-[10px] font-mono font-bold text-amber-900 bg-amber-100/90 border border-amber-300/80 px-1.5 py-0.5 rounded-full leading-none">
                        ~15 MB
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#6b4c35] leading-snug mt-0.5 truncate">
                      Direct C:\ &amp; D:\ access worldwide
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#9e7f67] group-hover:text-amber-800 group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>

                {/* Stack Option 2: Nextcloud AIO */}
                <button
                  type="button"
                  onClick={() => handleSelectEngine('nextcloud')}
                  className={`group w-full flex items-center gap-3 p-3 rounded-[20px] border text-left transition-all duration-150 cursor-pointer ${
                    activeTab === 'onboarding' && onboardingEngine === 'nextcloud'
                      ? 'bg-gradient-to-r from-amber-100/95 to-amber-50/90 border-amber-400 shadow-[0_4px_14px_rgba(180,83,9,0.14)]'
                      : 'bg-[#ffffff]/75 hover:bg-[#ffffff] border-[#e6d7c7] hover:border-amber-300 shadow-[0_2px_8px_rgba(45,28,16,0.04)]'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                      activeTab === 'onboarding' && onboardingEngine === 'nextcloud'
                        ? 'bg-amber-600 text-[#ffffff]'
                        : 'bg-gradient-to-br from-amber-100 to-amber-50 text-amber-800 group-hover:bg-amber-500 group-hover:text-[#ffffff]'
                    }`}
                  >
                    <Cloud className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#2d1c10] leading-tight">
                        Nextcloud AIO
                      </span>
                      <span className="text-[10px] font-mono font-bold text-amber-900 bg-amber-100/90 border border-amber-300/80 px-1.5 py-0.5 rounded-full leading-none">
                        Web UI
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#6b4c35] leading-snug mt-0.5 truncate">
                      Auto phone photo backup &amp; gallery
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#9e7f67] group-hover:text-amber-800 group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>

                {/* Minimal Helper Switch to 3-Tap Quiz */}
                <button
                  type="button"
                  onClick={() => setPickerMode('quiz')}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[18px] text-xs font-semibold text-[#6b4c35] hover:text-[#2d1c10] hover:bg-[#f5ece1]/80 transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Compass className="w-3.5 h-3.5 text-amber-700" />
                    <span>Not sure? Help me pick</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#9e7f67]" />
                </button>
              </div>
            ) : (
              <div className="p-1.5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setPickerMode('quick')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold text-[#6b4c35] hover:text-[#2d1c10] hover:bg-[#ffffff]/55 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to setups</span>
                </button>
                <StackPickerWizard compact onSelectStack={handleSelectEngine} />
              </div>
            )}
          </div>
        </>
      )}

      <nav
        ref={navRef}
        aria-label="Mobile and Tablet Navigation"
        className={`lg:hidden fixed bottom-[max(0.625rem,env(safe-area-inset-bottom))] left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-full sm:max-w-lg z-[60] rounded-full p-0 liquid-glass-lens-surface transition-all duration-300 ${
          isIntroActive ? 'invisible pointer-events-none' : 'visible'
        } ${navSurfaceClasses}`}
      >
      {/* Layer 1: Optical Specular Highlights & Hidden SVG Lens Refraction Definition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full overflow-hidden"
      >
        <svg className="absolute w-0 h-0" aria-hidden="true" focusable="false">
          <defs>
            <filter id="liquid-glass-refract" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.012 0.038" numOctaves="1" seed="3" result="lensField" />
              <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="softGlass" />
              <feDisplacementMap in="softGlass" in2="lensField" scale="9" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
        </svg>
        <span
          className={`block absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent ${
            isDarkGlass ? 'via-white/55' : 'via-white'
          } to-transparent`}
        />
        <span
          className={`block absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent ${
            isDarkGlass ? 'via-amber-200/35' : 'via-white/80'
          } to-transparent`}
        />
      </div>

      {/* Layer 2: Interactive Lens Buttons & Morphing Active Glass Capsule (Tap, Drag & Swipe) */}
      <div
        ref={trackRef}
        onPointerDown={handleTrackPointerDown}
        onPointerMove={handleTrackPointerMove}
        onPointerUp={handleTrackPointerEnd}
        onPointerCancel={handleTrackPointerEnd}
        className={`relative grid grid-cols-3 items-stretch rounded-full overflow-hidden touch-pan-y select-none ${
          isDragging ? 'cursor-grabbing' : ''
        }`}
      >
        {/* Dynamic Sliding Liquid-Glass Active Lens Capsule */}
        <div
          aria-hidden="true"
          style={{ left: capsuleRect.left, width: capsuleRect.width }}
          className={`pointer-events-none absolute inset-y-0 px-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            hasActiveItem && capsuleRect.width > 0 ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div
            className={`relative w-full h-full rounded-full liquid-glass-capsule-lens overflow-hidden transition-transform duration-200 ${
              isDragging || isMorphing || pressedIndex === activeIndex ? 'scale-[1.035]' : 'scale-100'
            } ${
              isDarkGlass
                ? 'bg-gradient-to-b from-white/24 via-amber-200/16 to-white/10 border border-white/45 shadow-[0_6px_18px_rgba(0,0,0,0.45),inset_0_1.5px_2px_rgba(255,255,255,0.65),inset_0_-1.5px_2px_rgba(251,191,36,0.20)]'
                : 'bg-gradient-to-b from-white/62 via-amber-100/34 to-white/26 border border-white/95 shadow-[0_6px_18px_rgba(180,83,9,0.18),inset_0_1.5px_2px_rgba(255,255,255,1),inset_0_-1.5px_2px_rgba(180,83,9,0.12)]'
            }`}
          >
            {/* Top Fresnel Convex Arc */}
            <span
              className={`pointer-events-none absolute inset-x-1.5 top-0.5 h-1/2 rounded-full bg-gradient-to-b ${
                isDarkGlass ? 'from-white/35' : 'from-white/85'
              } to-transparent`}
            />
            {/* Internal Touch Illumination Core (lights up from inside under finger) */}
            <span
              className={`pointer-events-none absolute inset-0 rounded-full transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.95)_0%,rgba(254,243,199,0.45)_45%,transparent_75%)] ${
                isDragging || pressedIndex === activeIndex ? 'opacity-95' : 'opacity-25'
              }`}
            />
          </div>
        </div>

        {navItems.map((item, idx) => {
          const Icon = item.icon;
          const isPressed = pressedIndex === idx;
          const isVisuallyActive = dragPreviewIndex !== null ? dragPreviewIndex === idx : item.isActive;

          return (
            <button
              key={item.id}
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => {
                if (didDragRef.current) return;
                setPressedIndex(null);
                item.onClick();
              }}
              aria-current={item.isActive ? 'page' : undefined}
              className={`relative z-10 group flex flex-col items-center justify-center py-2 px-1 rounded-full bg-transparent border border-transparent shadow-none focus:outline-none select-none [-webkit-tap-highlight-color:transparent] transition-all duration-200 ${
                isDragging ? 'cursor-grabbing' : 'cursor-pointer'
              } ${isPressed && !isDragging ? 'scale-[0.95]' : 'scale-100'}`}
            >
              {/* Touch Finger-Glow Bloom for Inactive Tabs */}
              {!isVisuallyActive && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 rounded-full transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.85)_0%,rgba(254,243,199,0.35)_50%,transparent_75%)] ${
                    isPressed ? 'opacity-90' : 'opacity-0'
                  }`}
                />
              )}

              <span
                className={`relative z-10 flex items-center justify-center transition-transform duration-200 ${
                  item.isAddButton
                    ? `w-6 h-6 rounded-full border ${
                        isDarkGlass
                          ? 'bg-amber-400/90 border-amber-300 text-[#2d1c10]'
                          : 'bg-amber-500 border-amber-600 text-[#ffffff]'
                      }`
                    : isVisuallyActive
                      ? isDarkGlass
                        ? 'scale-105 text-amber-300'
                        : 'scale-105 text-[#92400e]'
                      : isDarkGlass
                        ? 'text-[#eddac7] group-hover:scale-105 group-hover:text-[#fffaf4]'
                        : 'text-[#6b4c35] group-hover:scale-105 group-hover:text-[#2d1c10]'
                }`}
              >
                <Icon className={item.isAddButton ? 'w-4 h-4 stroke-[2.5]' : 'w-[18px] h-[18px]'} />
              </span>
              <span
                className={`relative z-10 text-[11px] leading-tight mt-0.5 whitespace-nowrap transition-colors ${
                  isVisuallyActive
                    ? isDarkGlass
                      ? 'font-bold text-[#fffaf4]'
                      : 'font-bold text-[#2d1c10]'
                    : isDarkGlass
                      ? 'font-medium text-[#dec2a6] group-hover:text-[#fffaf4]'
                      : 'font-medium text-[#6b4c35] group-hover:text-[#2d1c10]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
    </>
  );
};

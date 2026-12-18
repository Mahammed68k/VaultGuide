import React, { useState, useEffect, useRef } from 'react';
import { Home, Terminal, Cloud, ShieldCheck, Info } from 'lucide-react';
import { ActiveTab } from '../types';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  onboardingEngine: 'sftp' | 'nextcloud';
  isTermsOpen: boolean;
  isIntroActive?: boolean;
  onSelectTab: (tab: ActiveTab) => void;
  onSelectOnboarding: (engine: 'sftp' | 'nextcloud') => void;
  onOpenTerms: () => void;
}

type SurfaceTone = 'clear' | 'content' | 'dark';

const SLIDE_OFFSETS = [
  'translate-x-0',
  'translate-x-full',
  'translate-x-[200%]',
  'translate-x-[300%]',
  'translate-x-[400%]'
] as const;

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
  isIntroActive = false,
  onSelectTab,
  onSelectOnboarding,
  onOpenTerms
}) => {
  const navRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; index: number } | null>(null);
  const didDragRef = useRef<boolean>(false);

  const [surfaceTone, setSurfaceTone] = useState<SurfaceTone>('clear');
  const [pressedIndex, setPressedIndex] = useState<number | null>(null);
  const [isMorphing, setIsMorphing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragPreviewIndex, setDragPreviewIndex] = useState<number | null>(null);

  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      isActive: !isTermsOpen && activeTab === 'overview',
      onClick: () => onSelectTab('overview')
    },
    {
      id: 'sftp',
      label: 'SFTP',
      icon: Terminal,
      isActive: !isTermsOpen && activeTab === 'onboarding' && onboardingEngine === 'sftp',
      onClick: () => onSelectOnboarding('sftp')
    },
    {
      id: 'nextcloud',
      label: 'Nextcloud',
      icon: Cloud,
      isActive: !isTermsOpen && activeTab === 'onboarding' && onboardingEngine === 'nextcloud',
      onClick: () => onSelectOnboarding('nextcloud')
    },
    {
      id: 'recovery',
      label: 'Recovery',
      icon: ShieldCheck,
      isActive: !isTermsOpen && activeTab === 'backup',
      onClick: () => onSelectTab('backup')
    },
    {
      id: 'about',
      label: 'About',
      icon: Info,
      isActive: activeTab === 'about' || isTermsOpen,
      onClick: () => onSelectTab('about')
    }
  ];

  const rawActiveIndex = navItems.findIndex((item) => item.isActive);
  const activeIndex = dragPreviewIndex !== null ? dragPreviewIndex : Math.max(0, rawActiveIndex);
  const hasActiveItem = dragPreviewIndex !== null || rawActiveIndex >= 0;

  // Pulse the lens morph smoothly when switching active tabs
  useEffect(() => {
    setIsMorphing(true);
    const timer = window.setTimeout(() => setIsMorphing(false), 260);
    return () => window.clearTimeout(timer);
  }, [activeIndex]);

  const getIndexFromPointer = (clientX: number): number => {
    const track = trackRef.current;
    if (!track) return activeIndex;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return activeIndex;
    const relX = Math.min(0.9999, Math.max(0, (clientX - rect.left) / rect.width));
    return Math.min(navItems.length - 1, Math.max(0, Math.floor(relX * navItems.length)));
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

      const sampleY = Math.min(window.innerHeight - 4, Math.max(0, rect.top + rect.height / 2));
      const sampleXs = [
        rect.left + rect.width * 0.2,
        rect.left + rect.width * 0.5,
        rect.left + rect.width * 0.8
      ];

      let darkHits = 0;
      let contentHits = 0;

      for (const x of sampleXs) {
        const stack = document.elementsFromPoint(x, sampleY);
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

          if (tag === 'p' || tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'code' || tag === 'span' || tag === 'button') {
            contentHits += 1;
            break;
          }
        }
      }

      if (darkHits >= 2) {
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
        className={`relative grid grid-cols-5 items-stretch rounded-full overflow-hidden touch-pan-y select-none ${
          isDragging ? 'cursor-grabbing' : ''
        }`}
      >
        {/* Dynamic Sliding Liquid-Glass Active Lens Capsule */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 w-1/5 px-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${SLIDE_OFFSETS[activeIndex]} ${
            hasActiveItem ? 'opacity-100' : 'opacity-0'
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
                  isVisuallyActive
                    ? isDarkGlass
                      ? 'scale-105 text-amber-300'
                      : 'scale-105 text-[#92400e]'
                    : isDarkGlass
                      ? 'text-[#eddac7] group-hover:scale-105 group-hover:text-[#fffaf4]'
                      : 'text-[#6b4c35] group-hover:scale-105 group-hover:text-[#2d1c10]'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
              </span>
              <span
                className={`relative z-10 text-[11px] leading-tight mt-0.5 transition-colors ${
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
  );
};

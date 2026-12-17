import React, { useState, useEffect, useRef } from 'react';
import { Home, Terminal, Cloud, ShieldCheck, Info } from 'lucide-react';
import { ActiveTab } from '../types';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  onboardingEngine: 'sftp' | 'nextcloud';
  isTermsOpen: boolean;
  onSelectTab: (tab: ActiveTab) => void;
  onSelectOnboarding: (engine: 'sftp' | 'nextcloud') => void;
  onOpenTerms: () => void;
}

type SurfaceTone = 'clear' | 'content';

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
  onSelectTab,
  onSelectOnboarding,
  onOpenTerms
}) => {
  const navRef = useRef<HTMLElement | null>(null);
  const [surfaceTone, setSurfaceTone] = useState<SurfaceTone>('clear');
  const [pressedIndex, setPressedIndex] = useState<number | null>(null);
  const [isMorphing, setIsMorphing] = useState(false);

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
  const activeIndex = Math.max(0, rawActiveIndex);
  const hasActiveItem = rawActiveIndex >= 0;

  // Pulse the lens morph smoothly when switching active tabs
  useEffect(() => {
    setIsMorphing(true);
    const timer = window.setTimeout(() => setIsMorphing(false), 260);
    return () => window.clearTimeout(timer);
  }, [rawActiveIndex]);

  // Adaptive frosted density sampling strictly from content beneath the bar (never overlays above it)
  useEffect(() => {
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

          const tag = el.tagName.toLowerCase();
          if (tag === 'html' || tag === 'body') break;

          if (tag === 'video' || tag === 'img' || tag === 'pre') {
            contentHits += 1;
            break;
          }

          const computed = window.getComputedStyle(el);
          const bg = parseBackgroundLuminance(computed.backgroundColor);
          if (bg && el.id !== 'root') {
            contentHits += 1;
            break;
          }

          if (tag === 'p' || tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'code' || tag === 'span' || tag === 'button') {
            contentHits += 1;
            break;
          }
        }
      }

      if (window.scrollY > 12 || contentHits > 0) {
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
  }, [activeTab, onboardingEngine, isTermsOpen]);

  const navSurfaceClasses =
    surfaceTone === 'content'
      ? 'bg-gradient-to-b from-[#fffaf4]/82 via-[#fcf8f3]/72 to-[#f5ece1]/78 border border-white/95 shadow-[0_14px_38px_rgba(45,28,16,0.18),0_3px_10px_rgba(45,28,16,0.09),inset_0_1.5px_2px_rgba(255,255,255,0.98),inset_0_-1.5px_2px_rgba(180,83,9,0.10)]'
      : 'bg-gradient-to-b from-[#fffaf4]/64 via-[#fcf8f3]/52 to-[#f5ece1]/60 border border-white/90 shadow-[0_8px_28px_rgba(45,28,16,0.11),0_2px_6px_rgba(45,28,16,0.06),inset_0_1.5px_2px_rgba(255,255,255,0.96),inset_0_-1.5px_2px_rgba(180,83,9,0.07)]';

  return (
    <nav
      ref={navRef}
      aria-label="Mobile and Tablet Navigation"
      className={`lg:hidden fixed bottom-[max(0.625rem,env(safe-area-inset-bottom))] left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-full sm:max-w-lg z-[60] rounded-full p-0 liquid-glass-lens-surface transition-all duration-300 ${navSurfaceClasses}`}
    >
      {/* Layer 1: Optical Specular Highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full overflow-hidden"
      >
        <span className="block absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent" />
        <span className="block absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent" />
      </div>

      {/* Layer 2: Interactive Lens Buttons & Morphing Active Glass Capsule */}
      <div className="relative grid grid-cols-5 items-stretch rounded-full">
        {/* Dynamic Sliding Liquid-Glass Active Lens Capsule */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 w-1/5 px-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${SLIDE_OFFSETS[activeIndex]} ${
            hasActiveItem ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div
            className={`relative w-full h-full rounded-full liquid-glass-capsule-lens overflow-hidden transition-transform duration-200 bg-gradient-to-b from-white/75 via-amber-100/38 to-white/34 border border-white/95 shadow-[0_6px_18px_rgba(180,83,9,0.16),inset_0_1.5px_2px_rgba(255,255,255,1),inset_0_-1.5px_2px_rgba(180,83,9,0.12)] ${
              isMorphing || pressedIndex === activeIndex ? 'scale-[1.035]' : 'scale-100'
            }`}
          >
            {/* Top Fresnel Convex Arc */}
            <span className="pointer-events-none absolute inset-x-1.5 top-0.5 h-1/2 rounded-full bg-gradient-to-b from-white/90 to-transparent" />
            {/* Internal Touch Illumination Core (lights up from inside under finger) */}
            <span
              className={`pointer-events-none absolute inset-0 rounded-full transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.95)_0%,rgba(254,243,199,0.45)_45%,transparent_75%)] ${
                pressedIndex === activeIndex ? 'opacity-95' : 'opacity-25'
              }`}
            />
          </div>
        </div>

        {navItems.map((item, idx) => {
          const Icon = item.icon;
          const isPressed = pressedIndex === idx;

          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              onPointerDown={() => setPressedIndex(idx)}
              onPointerUp={() => setPressedIndex(null)}
              onPointerLeave={() => setPressedIndex(null)}
              onPointerCancel={() => setPressedIndex(null)}
              aria-current={item.isActive ? 'page' : undefined}
              className={`relative z-10 group flex flex-col items-center justify-center py-2 px-1 rounded-full bg-transparent border border-transparent shadow-none cursor-pointer focus:outline-none select-none transition-all duration-200 ${
                isPressed ? 'scale-[0.95]' : 'scale-100'
              }`}
            >
              {/* Touch Finger-Glow Bloom for Inactive Tabs */}
              {!item.isActive && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 rounded-full transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.85)_0%,rgba(254,243,199,0.35)_50%,transparent_75%)] ${
                    isPressed ? 'opacity-90' : 'opacity-0'
                  }`}
                />
              )}

              <span
                className={`relative z-10 flex items-center justify-center transition-transform duration-200 ${
                  item.isActive
                    ? 'scale-105 text-[#92400e]'
                    : 'text-[#6b4c35] group-hover:scale-105 group-hover:text-[#2d1c10]'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
              </span>
              <span
                className={`relative z-10 text-[11px] leading-tight mt-0.5 transition-colors ${
                  item.isActive
                    ? 'font-bold text-[#2d1c10]'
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

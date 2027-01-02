import React, { useState, useEffect, useRef, Suspense, lazy, startTransition } from 'react';
import { ActiveTab } from './types';
import { ArchitectureView } from './components/ArchitectureView';
import type { BackupScenarioTab } from './components/BackupSimulatorView';
import { Footer } from './components/Footer';
import IntroScreen from './components/IntroScreen';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SetupPickerSheet } from './components/SetupPickerSheet';
import { Star, ChevronLeft } from 'lucide-react';

const loadBackupView = () =>
  import('./components/BackupSimulatorView').then((m) => ({ default: m.BackupSimulatorView }));
const loadOnboardingView = () =>
  import('./components/GettingStartedOnboarding').then((m) => ({ default: m.GettingStartedOnboarding }));
const loadTermsModal = () =>
  import('./components/TermsPoliciesModal').then((m) => ({ default: m.TermsPoliciesModal }));
const loadAboutView = () =>
  import('./components/AboutView').then((m) => ({ default: m.AboutView }));
const loadNotFoundView = () =>
  import('./components/NotFoundView').then((m) => ({ default: m.NotFoundView }));

const BackupSimulatorView = lazy(loadBackupView);
const GettingStartedOnboarding = lazy(loadOnboardingView);
const TermsPoliciesModal = lazy(loadTermsModal);
const AboutView = lazy(loadAboutView);
const NotFoundView = lazy(loadNotFoundView);

type PolicyTab = 'terms' | 'privacy' | 'security';
type EngineType = 'sftp' | 'nextcloud';

const GITHUB_REPO_API = 'https://api.github.com/repos/Mahammed68k/VaultGuide';

const formatStarCount = (count: number): string => {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(count);
};

const SFTP_STEP_SLUGS: Record<number, string> = {
  1: 'install-software',
  2: 'user-storage',
  3: 'firewall-power',
  4: 'mobile-client-5g',
  5: 'controls'
};

const NEXTCLOUD_STEP_SLUGS: Record<number, string> = {
  1: 'install-deploy',
  2: 'passphrase-disk',
  3: 'https-power',
  4: 'mobile-app-5g',
  5: 'controls'
};

const BACKUP_SCENARIO_SLUGS: Record<BackupScenarioTab, string> = {
  troubleshooting: 'troubleshooting-reference',
  ssdFail: 'laptop-drive-failure',
  accidental: 'accidental-deletion',
  ransomware: 'ransomware-attack'
};

const normalizePath = (pathname: string): string => {
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed.toLowerCase();
};

const getPathForView = (
  tab: ActiveTab,
  engine: EngineType,
  step: number = 1,
  backupScenario: BackupScenarioTab = 'troubleshooting'
): string => {
  if (tab === 'onboarding') {
    if (engine === 'nextcloud') {
      const slug = NEXTCLOUD_STEP_SLUGS[step] || NEXTCLOUD_STEP_SLUGS[1];
      return `/nextcloud-aio/${slug}`;
    }
    const slug = SFTP_STEP_SLUGS[step] || SFTP_STEP_SLUGS[1];
    return `/direct-sftp/${slug}`;
  }
  if (tab === 'backup') {
    const slug = BACKUP_SCENARIO_SLUGS[backupScenario] || BACKUP_SCENARIO_SLUGS.troubleshooting;
    return `/resilience-recovery/${slug}`;
  }
  if (tab === 'about') {
    return '/about.html';
  }
  return '/';
};

const getPathForPolicy = (tab: PolicyTab): string => {
  if (tab === 'privacy') return '/privacy-policy';
  if (tab === 'security') return '/security';
  return '/terms';
};

const parseRouteState = (pathname: string): {
  tab: ActiveTab;
  engine: EngineType;
  step: number;
  backupScenario: BackupScenarioTab;
  isTermsOpen: boolean;
  isPickerOpen: boolean;
  policyTab: PolicyTab;
} => {
  const path = normalizePath(pathname);

  if (path === '/' || path === '/index.html') {
    return { tab: 'overview', engine: 'sftp', step: 1, backupScenario: 'troubleshooting', isTermsOpen: false, isPickerOpen: false, policyTab: 'terms' };
  }

  if (path === '/setup') {
    return { tab: 'overview', engine: 'sftp', step: 1, backupScenario: 'troubleshooting', isTermsOpen: false, isPickerOpen: true, policyTab: 'terms' };
  }

  if (path === '/terms') {
    return { tab: 'overview', engine: 'sftp', step: 1, backupScenario: 'troubleshooting', isTermsOpen: true, isPickerOpen: false, policyTab: 'terms' };
  }
  if (path === '/privacy-policy') {
    return { tab: 'overview', engine: 'sftp', step: 1, backupScenario: 'troubleshooting', isTermsOpen: true, isPickerOpen: false, policyTab: 'privacy' };
  }
  if (path === '/security') {
    return { tab: 'overview', engine: 'sftp', step: 1, backupScenario: 'troubleshooting', isTermsOpen: true, isPickerOpen: false, policyTab: 'security' };
  }

  if (path === '/direct-sftp') {
    return {
      tab: 'onboarding',
      engine: 'sftp',
      step: 1,
      backupScenario: 'troubleshooting',
      isTermsOpen: false,
      isPickerOpen: false,
      policyTab: 'terms'
    };
  }

  if (path.startsWith('/direct-sftp/')) {
    const sub = path.slice('/direct-sftp/'.length);
    const matchedStep = Object.entries(SFTP_STEP_SLUGS).find(([, slug]) => slug === sub)?.[0];
    if (!matchedStep) {
      return { tab: 'notfound', engine: 'sftp', step: 1, backupScenario: 'troubleshooting', isTermsOpen: false, isPickerOpen: false, policyTab: 'terms' };
    }
    return {
      tab: 'onboarding',
      engine: 'sftp',
      step: Number(matchedStep),
      backupScenario: 'troubleshooting',
      isTermsOpen: false,
      isPickerOpen: false,
      policyTab: 'terms'
    };
  }

  if (path === '/nextcloud-aio') {
    return {
      tab: 'onboarding',
      engine: 'nextcloud',
      step: 1,
      backupScenario: 'troubleshooting',
      isTermsOpen: false,
      isPickerOpen: false,
      policyTab: 'terms'
    };
  }

  if (path.startsWith('/nextcloud-aio/')) {
    const sub = path.slice('/nextcloud-aio/'.length);
    const matchedStep = Object.entries(NEXTCLOUD_STEP_SLUGS).find(([, slug]) => slug === sub)?.[0];
    if (!matchedStep) {
      return { tab: 'notfound', engine: 'nextcloud', step: 1, backupScenario: 'troubleshooting', isTermsOpen: false, isPickerOpen: false, policyTab: 'terms' };
    }
    return {
      tab: 'onboarding',
      engine: 'nextcloud',
      step: Number(matchedStep),
      backupScenario: 'troubleshooting',
      isTermsOpen: false,
      isPickerOpen: false,
      policyTab: 'terms'
    };
  }

  if (path === '/resilience-recovery') {
    return {
      tab: 'backup',
      engine: 'sftp',
      step: 1,
      backupScenario: 'troubleshooting',
      isTermsOpen: false,
      isPickerOpen: false,
      policyTab: 'terms'
    };
  }

  if (path.startsWith('/resilience-recovery/')) {
    const sub = path.slice('/resilience-recovery/'.length);
    const matchedScenario = (Object.entries(BACKUP_SCENARIO_SLUGS).find(([, slug]) => slug === sub)?.[0] as BackupScenarioTab | undefined);
    if (!matchedScenario) {
      return { tab: 'notfound', engine: 'sftp', step: 1, backupScenario: 'troubleshooting', isTermsOpen: false, isPickerOpen: false, policyTab: 'terms' };
    }
    return {
      tab: 'backup',
      engine: 'sftp',
      step: 1,
      backupScenario: matchedScenario,
      isTermsOpen: false,
      isPickerOpen: false,
      policyTab: 'terms'
    };
  }

  if (path === '/about' || path === '/about.html') {
    return { tab: 'about', engine: 'sftp', step: 1, backupScenario: 'troubleshooting', isTermsOpen: false, isPickerOpen: false, policyTab: 'terms' };
  }

  return { tab: 'notfound', engine: 'sftp', step: 1, backupScenario: 'troubleshooting', isTermsOpen: false, isPickerOpen: false, policyTab: 'terms' };
};

export default function App() {
  const [initialRoute] = useState(() => parseRouteState(window.location.pathname));
  const [showIntro, setShowIntro] = useState<boolean>(initialRoute.tab !== 'notfound');
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialRoute.tab);
  const [notFoundPath, setNotFoundPath] = useState<string>(() => window.location.pathname);
  const [onboardingEngine, setOnboardingEngine] = useState<EngineType>(initialRoute.engine);
  const [onboardingStep, setOnboardingStep] = useState<number>(initialRoute.step);
  const [backupScenario, setBackupScenario] = useState<BackupScenarioTab>(initialRoute.backupScenario);
  const [isTermsOpen, setIsTermsOpen] = useState<boolean>(initialRoute.isTermsOpen);
  const [isPickerOpen, setIsPickerOpen] = useState<boolean>(initialRoute.isPickerOpen);
  const [termsInitialTab, setTermsInitialTab] = useState<PolicyTab>(initialRoute.policyTab);
  const [githubStars, setGithubStars] = useState<number | null>(null);
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(false);
  const [swipeBackX, setSwipeBackX] = useState(0);
  const swipeBackRef = useRef<{ startX: number; startY: number; currentX: number; active: boolean; cancelled: boolean } | null>(null);

  useEffect(() => {
    document.documentElement.classList.add('theme-light');
    document.documentElement.classList.remove('theme-midnight');
    localStorage.setItem('vaulthost-theme', 'light');
  }, []);

  // Collapsing sticky header title on mobile/tablet scroll
  useEffect(() => {
    const onScroll = () => {
      setIsHeaderCollapsed(window.scrollY > 56);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let isMounted = true;
    let lastFetchedAt = 0;

    const fetchStarCount = async (force = false) => {
      const now = Date.now();
      if (!force && now - lastFetchedAt < 15000) return;
      lastFetchedAt = now;
      try {
        const res = await fetch(GITHUB_REPO_API, {
          headers: { Accept: 'application/vnd.github+json' }
        });
        if (!res.ok) return;
        const data = await res.json();
        if (isMounted && typeof data?.stargazers_count === 'number') {
          setGithubStars(data.stargazers_count);
        }
      } catch {
        // Ignore transient network or rate-limit errors gracefully
      }
    };

    const runDeferredFetch = () => {
      if (isMounted) fetchStarCount(true);
    };

    const idleWindow = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId: number | null = null;
    let timerId: number | null = null;
    if (typeof idleWindow.requestIdleCallback === 'function') {
      idleId = idleWindow.requestIdleCallback(runDeferredFetch, { timeout: 2500 });
    } else {
      timerId = window.setTimeout(runDeferredFetch, 1500);
    }

    const handleFocus = () => fetchStarCount(false);
    window.addEventListener('focus', handleFocus);
    return () => {
      isMounted = false;
      if (idleId !== null && typeof idleWindow.cancelIdleCallback === 'function') {
        idleWindow.cancelIdleCallback(idleId);
      }
      if (timerId !== null) window.clearTimeout(timerId);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  // Prefetch secondary views during idle time so tab swaps are instant with no Suspense flash
  useEffect(() => {
    const prefetchViews = () => {
      void loadBackupView();
      void loadOnboardingView();
      void loadAboutView();
      void loadTermsModal();
    };

    const idleWindow = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId: number | null = null;
    let timerId: number | null = null;

    if (typeof idleWindow.requestIdleCallback === 'function') {
      idleId = idleWindow.requestIdleCallback(prefetchViews, { timeout: 1500 });
    } else {
      timerId = window.setTimeout(prefetchViews, 900);
    }

    return () => {
      if (idleId !== null && typeof idleWindow.cancelIdleCallback === 'function') {
        idleWindow.cancelIdleCallback(idleId);
      }
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.title = activeTab === 'notfound'
      ? '404 — Page Not Found | VaultGuide'
      : 'VaultGuide: Self-Hosted Private Cloud & SFTP Stack';
  }, [activeTab]);

  useEffect(() => {
    const handlePopState = () => {
      const path = normalizePath(window.location.pathname);
      if (path === '/setup') {
        setIsTermsOpen(false);
        setIsPickerOpen(true);
        return;
      }

      if (path === '/terms' || path === '/privacy-policy' || path === '/security') {
        const parsed = parseRouteState(path);
        setTermsInitialTab(parsed.policyTab);
        setIsPickerOpen(false);
        setIsTermsOpen(true);
        return;
      }

      const parsed = parseRouteState(path);
      setActiveTab(parsed.tab);
      setNotFoundPath(window.location.pathname);
      setOnboardingEngine(parsed.engine);
      setOnboardingStep(parsed.step);
      setBackupScenario(parsed.backupScenario);
      setIsTermsOpen(false);
      setIsPickerOpen(false);
      setTermsInitialTab(parsed.policyTab);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const pushUrl = (targetPath: string) => {
    if (normalizePath(window.location.pathname) !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  };

  const handleSelectTab = (tab: ActiveTab) => {
    setIsTermsOpen(false);
    setIsPickerOpen(false);
    if (tab === 'backup') {
      pushUrl(getPathForView('backup', onboardingEngine, onboardingStep, 'troubleshooting'));
      startTransition(() => {
        setBackupScenario('troubleshooting');
        setActiveTab('backup');
      });
    } else if (tab === 'onboarding') {
      pushUrl(getPathForView('onboarding', onboardingEngine, onboardingStep, backupScenario));
      startTransition(() => {
        setActiveTab('onboarding');
      });
    } else if (tab === 'about') {
      pushUrl('/about.html');
      startTransition(() => {
        setActiveTab('about');
      });
    } else {
      pushUrl('/');
      startTransition(() => {
        setActiveTab(tab);
      });
    }
  };

  const handleSelectOnboarding = (engine: EngineType) => {
    setIsTermsOpen(false);
    setIsPickerOpen(false);
    pushUrl(getPathForView('onboarding', engine, 1, backupScenario));
    startTransition(() => {
      setOnboardingEngine(engine);
      setOnboardingStep(1);
      setActiveTab('onboarding');
    });
  };

  const handleOnboardingStepChange = (step: number) => {
    setOnboardingStep(step);
    pushUrl(getPathForView('onboarding', onboardingEngine, step, backupScenario));
  };

  const handleBackupScenarioChange = (scenario: BackupScenarioTab) => {
    setBackupScenario(scenario);
    pushUrl(getPathForView('backup', onboardingEngine, onboardingStep, scenario));
  };

  const handleOpenPicker = () => {
    setIsTermsOpen(false);
    setIsPickerOpen(true);
    pushUrl('/setup');
  };

  const handleClosePicker = () => {
    setIsPickerOpen(false);
    if (activeTab === 'notfound') {
      pushUrl(notFoundPath);
      return;
    }
    pushUrl(getPathForView(activeTab, onboardingEngine, onboardingStep, backupScenario));
  };

  const handleOpenTerms = (tab: PolicyTab = 'terms') => {
    setTermsInitialTab(tab);
    setIsPickerOpen(false);
    setIsTermsOpen(true);
    pushUrl(getPathForPolicy(tab));
  };

  const handleTermsTabChange = (tab: PolicyTab) => {
    setTermsInitialTab(tab);
    pushUrl(getPathForPolicy(tab));
  };

  const handleCloseTerms = () => {
    setIsTermsOpen(false);
    if (activeTab === 'notfound') {
      pushUrl(notFoundPath);
      return;
    }
    pushUrl(getPathForView(activeTab, onboardingEngine, onboardingStep, backupScenario));
  };

  const collapsedTitle =
    activeTab === 'onboarding'
      ? onboardingEngine === 'nextcloud'
        ? 'Nextcloud AIO'
        : 'Direct SFTP'
      : activeTab === 'backup'
        ? '3-2-1 Recovery'
        : activeTab === 'about'
          ? 'About VaultGuide'
          : activeTab === 'notfound'
            ? 'Page Not Found'
            : 'Overview';

  const canSwipeBack =
    activeTab !== 'overview' && !showIntro && !isPickerOpen && !isTermsOpen;

  const isSwipeBlockedTarget = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) return true;
    if (target.closest('button, a, input, textarea, select, pre, code, video, [data-no-swipe-back]')) {
      return true;
    }
    let el: HTMLElement | null = target;
    while (el && el !== document.body) {
      if (el.scrollWidth > el.clientWidth + 4) {
        const overflowX = window.getComputedStyle(el).overflowX;
        if (overflowX === 'auto' || overflowX === 'scroll') return true;
      }
      el = el.parentElement;
    }
    return false;
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (!canSwipeBack || window.innerWidth >= 1024 || e.touches.length !== 1) return;
    if (isSwipeBlockedTarget(e.target)) return;
    const t = e.touches[0];
    swipeBackRef.current = { startX: t.clientX, startY: t.clientY, currentX: 0, active: false, cancelled: false };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    const state = swipeBackRef.current;
    if (!state || state.cancelled || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - state.startX;
    const dy = t.clientY - state.startY;

    if (!state.active) {
      if (Math.abs(dy) > 14 && Math.abs(dy) > dx * 0.8) {
        state.cancelled = true;
        return;
      }
      if (dx < -10) {
        state.cancelled = true;
        return;
      }
      if (dx > 16 && dx > Math.abs(dy) * 1.5) {
        state.active = true;
      }
    }

    if (state.active) {
      const clamped = Math.min(108, Math.max(0, dx));
      state.currentX = clamped;
      setSwipeBackX(clamped);
    }
  };

  const handleTouchEnd = () => {
    const state = swipeBackRef.current;
    swipeBackRef.current = null;
    if (state?.active && state.currentX >= 72) {
      setSwipeBackX(0);
      handleSelectTab('overview');
      return;
    }
    setSwipeBackX(0);
  };

  return (
    <div className="min-h-screen bg-[#fcf8f3] text-[#2d1c10] theme-light flex flex-col font-sans selection:bg-amber-900/20 selection:text-amber-900 transition-colors duration-200">
      {/* Cinematic Intro Splash Screen */}
      {showIntro && (
        <IntroScreen onComplete={() => setShowIntro(false)} />
      )}

      {/* Sleek Minimal Header (Sticky Collapsing Title on Mobile/Tablet) */}
      <header
        className={`max-lg:sticky max-lg:top-0 lg:relative z-30 flex items-center justify-between px-4 sm:px-6 lg:px-8 border-b border-[#dfcebd] transition-all duration-200 ${
          isHeaderCollapsed
            ? 'max-lg:py-2 py-3 max-lg:bg-[#fcf8f3]/88 max-lg:backdrop-blur-md bg-[#fcf8f3] max-lg:shadow-[0_4px_16px_rgba(45,28,16,0.06)]'
            : 'py-3 bg-[#fcf8f3]'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-3 text-left min-w-0">
            <div
              className={`rounded-xl overflow-hidden flex items-center justify-center bg-amber-100/60 shadow-sm shrink-0 transition-all duration-200 ${
                isHeaderCollapsed ? 'max-lg:w-8 max-lg:h-8 w-10 h-10' : 'w-10 h-10'
              }`}
            >
              <img 
                src="/logo.svg" 
                alt="VaultGuide Logo" 
                width={40}
                height={40}
                className="w-full h-full object-contain p-0.5"
              />
            </div>
            <div className="min-w-0">
              <span
                className={`font-bold tracking-tight text-[#2d1c10] block leading-tight transition-all duration-200 ${
                  isHeaderCollapsed ? 'max-lg:text-sm text-base' : 'text-base'
                }`}
              >
                VaultGuide
              </span>
              <span className="relative block h-3 overflow-hidden mt-0.5">
                <span
                  className={`text-[10px] font-mono text-amber-900 block leading-none whitespace-nowrap transition-all duration-200 ${
                    isHeaderCollapsed
                      ? 'max-lg:-translate-y-full max-lg:opacity-0'
                      : 'translate-y-0 opacity-100'
                  }`}
                >
                  Private Cloud & SFTP
                </span>
                <span
                  aria-hidden={!isHeaderCollapsed}
                  className={`lg:hidden absolute inset-0 text-[10px] font-mono font-semibold text-amber-900 block leading-none truncate transition-all duration-200 ${
                    isHeaderCollapsed
                      ? 'translate-y-0 opacity-100'
                      : 'translate-y-full opacity-0'
                  }`}
                >
                  {collapsedTitle}
                </span>
              </span>
            </div>
          </div>
        </div>

        <a
          href="https://github.com/Mahammed68k/VaultGuide"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#f5ece1] hover:bg-amber-100/90 border border-[#dfcebd] hover:border-amber-400/70 text-xs font-semibold text-[#2d1c10] shadow-2xs transition-all group whitespace-nowrap shrink-0"
          aria-label="Star VaultGuide on GitHub"
        >
          <Star className="w-3.5 h-3.5 text-amber-700 fill-amber-500/20 group-hover:fill-amber-500 transition-colors shrink-0" />
          <span>Star on GitHub</span>
          {githubStars !== null && (
            <span className="ml-0.5 pl-1.5 border-l border-[#dfcebd] text-[11px] font-mono font-bold text-amber-900">
              {formatStarCount(githubStars)}
            </span>
          )}
        </a>
      </header>

      {/* Swipe-Back Anywhere Edge Indicator (Mobile/Tablet Sub-Pages) */}
      {canSwipeBack && swipeBackX > 0 && (
        <div
          aria-hidden="true"
          style={{
            transform: `translate(${Math.min(28, swipeBackX * 0.35 - 16)}px, -50%) scale(${Math.min(1, 0.72 + swipeBackX / 240)})`,
            opacity: Math.min(1, swipeBackX / 52)
          }}
          className={`lg:hidden fixed left-2 top-1/2 z-[65] w-10 h-10 rounded-full flex items-center justify-center border shadow-[0_10px_24px_rgba(45,28,16,0.18)] pointer-events-none transition-colors ${
            swipeBackX >= 72
              ? 'bg-amber-600 border-amber-700 text-[#ffffff]'
              : 'bg-[#fffaf4]/90 backdrop-blur-md border-[#ffffff] text-[#2d1c10]'
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </div>
      )}

      {/* Main Viewport Content Container */}
      <main
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className="flex-1 w-full max-w-none mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 pt-3 sm:pt-4 pb-10 max-lg:pb-24"
      >
        {activeTab === 'overview' && (
          <ArchitectureView 
            onSelectTab={handleSelectTab} 
            onSelectOnboarding={handleSelectOnboarding}
            onOpenPicker={handleOpenPicker}
            onOpenTerms={handleOpenTerms}
          />
        )}

        {activeTab !== 'overview' && (
          <Suspense fallback={<div className="min-h-[40vh]" aria-hidden="true" />}>
            {activeTab === 'onboarding' && (
              <GettingStartedOnboarding 
                onNavigate={handleSelectTab} 
                initialEngine={onboardingEngine}
                activeStep={onboardingStep}
                onStepChange={handleOnboardingStepChange}
              />
            )}

            {activeTab === 'backup' && (
              <BackupSimulatorView 
                activeScenario={backupScenario}
                onScenarioChange={handleBackupScenarioChange}
              />
            )}

            {activeTab === 'about' && (
              <AboutView
                onSelectTab={handleSelectTab}
                onSelectOnboarding={handleSelectOnboarding}
                onOpenTerms={handleOpenTerms}
              />
            )}

            {activeTab === 'notfound' && (
              <NotFoundView
                pathname={notFoundPath}
                onSelectTab={handleSelectTab}
                onSelectOnboarding={handleSelectOnboarding}
              />
            )}
          </Suspense>
        )}
      </main>

      {/* Global Application Footer */}
      <Footer 
        onOpenTerms={handleOpenTerms}
        onOpenAbout={() => handleSelectTab('about')}
      />

      {/* Mobile & Tablet Sticky Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeTab}
        onboardingEngine={onboardingEngine}
        isTermsOpen={isTermsOpen}
        isPickerOpen={isPickerOpen}
        onOpenPicker={handleOpenPicker}
        onClosePicker={handleClosePicker}
        isIntroActive={showIntro}
        onSelectTab={handleSelectTab}
        onSelectOnboarding={handleSelectOnboarding}
        onOpenTerms={() => {
          if (!isTermsOpen) {
            handleOpenTerms('terms');
          }
        }}
      />

      {/* Shared Setup (+) Picker Popup (Mobile/Tablet Sheet & Desktop Modal) */}
      <SetupPickerSheet
        isOpen={isPickerOpen}
        isIntroActive={showIntro}
        isTermsOpen={isTermsOpen}
        activeTab={activeTab}
        onboardingEngine={onboardingEngine}
        onClose={handleClosePicker}
        onSelectOnboarding={handleSelectOnboarding}
      />

      {/* Modals & Overlays */}
      {isTermsOpen && (
        <Suspense fallback={null}>
          <TermsPoliciesModal
            isOpen={isTermsOpen}
            onClose={handleCloseTerms}
            initialTab={termsInitialTab}
            onTabChange={handleTermsTabChange}
          />
        </Suspense>
      )}
    </div>
  );
}

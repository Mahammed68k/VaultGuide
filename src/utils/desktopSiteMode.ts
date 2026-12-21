const DEFAULT_VIEWPORT = 'width=device-width, initial-scale=1.0';
const DESKTOP_SITE_VIEWPORT = 'width=1280';
const DESKTOP_CANVAS_WIDTH = 1280;
const DESKTOP_BREAKPOINT = 960;

/**
 * Detects Android mobile/tablet browsers running in "Desktop site" mode.
 *
 * In Desktop site mode, Android browsers (Chrome, Edge, Brave, Firefox,
 * Samsung Internet) replace the UA string with `X11; Linux` (removing
 * `Android`/`Mobile`) while retaining touch hardware signals
 * (`maxTouchPoints > 0` and `(pointer: coarse)`). Regular desktop PCs/laptops
 * report `pointer: fine` or non-Linux UAs, and normal mobile/tablet browsing
 * keeps `Android` in the UA, so neither is affected.
 */
export function isMobileOrTabletDesktopSiteMode(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }

  const ua = navigator.userAgent || '';
  const hasTouch = (navigator.maxTouchPoints || 0) > 0;
  const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;

  if (!hasTouch || !isCoarsePointer) {
    return false;
  }

  const isDesktopLinuxUA =
    /X11;\s*Linux/i.test(ua) && !/Android/i.test(ua) && !/Mobile/i.test(ua);

  const screenMin = Math.min(window.screen.width || 9999, window.screen.height || 9999);
  const isStretchedViewport =
    screenMin < 600 &&
    window.innerWidth >= 900 &&
    window.innerWidth > (window.screen.width || 0) * 1.15;

  return isDesktopLinuxUA || isStretchedViewport;
}

function setViewportContent(content: string): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
  if (meta && meta.getAttribute('content') !== content) {
    meta.setAttribute('content', content);
  }
}

export function applyDesktopSiteMode(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  const html = document.documentElement;
  const isDesktopSite = isMobileOrTabletDesktopSiteMode();

  if (!isDesktopSite) {
    html.classList.remove('force-desktop-site', 'force-desktop-site-scaled');
    html.style.removeProperty('--desktop-site-scale');
    setViewportContent(DEFAULT_VIEWPORT);
    return;
  }

  html.classList.add('force-desktop-site');
  setViewportContent(DESKTOP_SITE_VIEWPORT);

  const updateScale = () => {
    const vw = window.innerWidth || document.documentElement.clientWidth || DESKTOP_CANVAS_WIDTH;
    if (vw < DESKTOP_BREAKPOINT) {
      const scale = Math.max(0.3, Math.min(1, vw / DESKTOP_CANVAS_WIDTH));
      html.style.setProperty('--desktop-site-scale', scale.toFixed(4));
      html.classList.add('force-desktop-site-scaled');
    } else {
      html.classList.remove('force-desktop-site-scaled');
      html.style.removeProperty('--desktop-site-scale');
    }
  };

  updateScale();
  // Re-check after the browser processes any viewport meta change
  window.requestAnimationFrame(updateScale);
}

export function initDesktopSiteMode(): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  applyDesktopSiteMode();

  let rafId: number | null = null;
  const scheduleUpdate = () => {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      applyDesktopSiteMode();
    });
  };

  window.addEventListener('resize', scheduleUpdate, { passive: true });
  window.addEventListener('orientationchange', scheduleUpdate, { passive: true });

  return () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
    }
    window.removeEventListener('resize', scheduleUpdate);
    window.removeEventListener('orientationchange', scheduleUpdate);
  };
}

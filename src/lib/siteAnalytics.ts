import { VisitorAnalyticsStats } from '../types';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

let loadedGa4Id = '';
let loadedCloudflareToken = '';
let loadedClarityId = '';
let lastTrackedPathKey = '';

const GA4_REGEX = /^G-[A-Z0-9]{6,16}$/i;
const CF_TOKEN_REGEX = /^[a-f0-9]{16,64}$/i;
const CLARITY_ID_REGEX = /^[a-z0-9]{6,20}$/i;

export function getOrCreateClientId(): string {
  try {
    let clientId = localStorage.getItem('dyd_analytics_client_id') || '';
    if (!clientId) {
      clientId = 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8);
      localStorage.setItem('dyd_analytics_client_id', clientId);
    }
    return clientId;
  } catch {
    return 'usr_guest';
  }
}

function getOrStartSession(): { sessionId: string; isNewSession: boolean } {
  try {
    const existing = sessionStorage.getItem('dyd_analytics_session_id');
    if (existing) {
      return { sessionId: existing, isNewSession: false };
    }
    const created = 'sess_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8);
    sessionStorage.setItem('dyd_analytics_session_id', created);
    return { sessionId: created, isNewSession: true };
  } catch {
    return { sessionId: 'sess_fallback', isNewSession: true };
  }
}

export function detectClientEnvironment() {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';

  const isTablet = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua));
  const isMobile = !isTablet && /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const device: 'Mobile' | 'Tablet' | 'Desktop' = isMobile ? 'Mobile' : isTablet ? 'Tablet' : 'Desktop';

  let browser = 'Other';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
  else if (/SamsungBrowser/i.test(ua)) browser = 'Samsung Internet';
  else if (/Firefox|FxiOS/i.test(ua)) browser = 'Firefox';
  else if (/CriOS|Chrome/i.test(ua)) browser = 'Chrome';
  else if (/Safari/i.test(ua)) browser = 'Safari';

  let os = 'Other';
  if (/Android/i.test(ua)) os = 'Android';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  let timezone = '';
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    timezone = '';
  }

  return { device, browser, os, timezone };
}

/**
 * Installs Google Analytics 4 (gtag.js) and/or Cloudflare Web Analytics ONCE globally across the SPA.
 * Follows Google's SPA guidance: relies on GA4 Enhanced Measurement history tracking without sending
 * duplicate manual page_view events.
 */
export function initExternalTrackers(config: {
  ga4MeasurementId?: string;
  cloudflareBeaconToken?: string;
  clarityId?: string;
}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const envGa4 = (import.meta.env.VITE_GA4_MEASUREMENT_ID || '').trim().toUpperCase();
  const ga4Id = (config.ga4MeasurementId || envGa4 || '').trim().toUpperCase();

  if (ga4Id && GA4_REGEX.test(ga4Id) && loadedGa4Id !== ga4Id) {
    loadedGa4Id = ga4Id;

    const existingScript = document.getElementById('ga4-gtag-script');
    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'ga4-gtag-script';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
      document.head.appendChild(script);
    }

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', ga4Id);
  }

  const cfToken = (config.cloudflareBeaconToken || '').trim();
  if (cfToken && CF_TOKEN_REGEX.test(cfToken) && loadedCloudflareToken !== cfToken) {
    loadedCloudflareToken = cfToken;
    const existingCf = document.getElementById('cloudflare-web-analytics-script');
    if (!existingCf) {
      const cfScript = document.createElement('script');
      cfScript.id = 'cloudflare-web-analytics-script';
      cfScript.defer = true;
      cfScript.src = 'https://static.cloudflareinsights.com/beacon.min.js';
      cfScript.setAttribute('data-cf-beacon', JSON.stringify({ token: cfToken }));
      document.head.appendChild(cfScript);
    }
  }

  const clarityId = (config.clarityId || '').trim();
  if (clarityId && CLARITY_ID_REGEX.test(clarityId) && loadedClarityId !== clarityId) {
    loadedClarityId = clarityId;
    const existingClarity = document.querySelector(`script[src*="clarity.ms/tag/${clarityId}"]`) ||
      document.querySelector('script[src*="clarity.ms/tag/"]');
    if (!existingClarity) {
      const w = window as unknown as Record<string, any>;
      w.clarity = w.clarity || function (...args: unknown[]) {
        (w.clarity.q = w.clarity.q || []).push(args);
      };
      const t = document.createElement('script');
      t.id = 'microsoft-clarity-script';
      t.async = true;
      t.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`;
      const firstScript = document.getElementsByTagName('script')[0];
      if (firstScript && firstScript.parentNode) {
        firstScript.parentNode.insertBefore(t, firstScript);
      } else {
        document.head.appendChild(t);
      }
    }
  }
}

/**
 * Records every real page view across the entire React SPA in our central analytics database.
 * First page of a browser session increments Total Visitors + Landing Page + Country/City/Referrer/Device/Browser;
 * subsequent route navigations record Page Views without double-counting the visitor session.
 */
export async function trackSitePageView(
  currentTab: string,
  lang: string
): Promise<VisitorAnalyticsStats | null> {
  if (typeof window === 'undefined') return null;
  if (currentTab === 'admin') return null;

  const rawPath = window.location.pathname || '/';
  const rawHash = window.location.hash || '';
  const normalizedPath = rawPath === '/' && currentTab && currentTab !== 'home'
    ? `/${currentTab}`
    : `${rawPath}${rawHash}`;

  const dedupeKey = `${normalizedPath}::${lang}`;
  if (lastTrackedPathKey === dedupeKey) {
    return null;
  }
  lastTrackedPathKey = dedupeKey;

  const clientId = getOrCreateClientId();
  const { isNewSession } = getOrStartSession();
  const { device, browser, os, timezone } = detectClientEnvironment();

  let utmSource = '';
  let searchTerm = '';
  try {
    const params = new URLSearchParams(window.location.search);
    utmSource = params.get('utm_source') || '';
    searchTerm = params.get('utm_term') || params.get('q') || '';
  } catch {
    // ignore
  }

  try {
    const res = await fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientId,
        isNewSession,
        path: normalizedPath,
        lang: (lang || 'en-us').toLowerCase(),
        device,
        browser,
        os,
        referrer: typeof document !== 'undefined' ? document.referrer || 'Direct' : 'Direct',
        utmSource,
        searchTerm,
        timezone
      })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // ignore network errors silently
  }
  return null;
}

export async function sendAnalyticsHeartbeat(): Promise<VisitorAnalyticsStats | null> {
  try {
    const clientId = getOrCreateClientId();
    const res = await fetch('/api/analytics/heartbeat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientId })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // ignore
  }
  return null;
}

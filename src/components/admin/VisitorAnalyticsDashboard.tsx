import React, { useState, useEffect, useCallback } from 'react';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  CheckCircle,
  Clock,
  ExternalLink,
  Eye,
  Globe,
  Laptop,
  MapPin,
  Monitor,
  Navigation,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  Smartphone,
  Tablet,
  TrendingUp,
  Users,
  AlertCircle,
  Save
} from 'lucide-react';
import { VisitorAnalyticsStats, SiteSeoConfig } from '../../types';
import { getVisitorAnalytics } from '../../lib/cmsService';
import { initExternalTrackers } from '../../lib/siteAnalytics';
import { ExternalVisitorCounter } from '../ExternalVisitorCounter';

interface VisitorAnalyticsDashboardProps {
  onBack: () => void;
  onOpenSeo?: () => void;
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('dyd_admin_token') || '';
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

function getTopEntries(record?: Record<string, number>, limit = 10): Array<[string, number]> {
  if (!record) return [];
  return Object.entries(record)
    .filter(([, count]) => typeof count === 'number' && count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}

export const VisitorAnalyticsDashboard: React.FC<VisitorAnalyticsDashboardProps> = ({
  onBack,
  onOpenSeo
}) => {
  const [stats, setStats] = useState<VisitorAnalyticsStats>({
    totalVisits: 1005,
    totalPageViews: 1005,
    uniqueVisitors: 4,
    todayVisits: 0,
    weeklyVisits: 0,
    monthlyVisits: 0,
    activeNow: 1,
    dailyTrend: [],
    countryBreakdown: {},
    cityBreakdown: {},
    pageViewsBreakdown: {},
    landingPagesBreakdown: {},
    referrerBreakdown: {},
    browserBreakdown: {},
    osBreakdown: {},
    searchTermsBreakdown: {},
    deviceBreakdown: { mobile: 0, desktop: 0, tablet: 0 },
    languageBreakdown: {},
    lastVisitAt: new Date().toISOString(),
    recentVisits: []
  });

  const [seoConfig, setSeoConfig] = useState<SiteSeoConfig | null>(null);
  const [ga4Input, setGa4Input] = useState('');
  const [cfInput, setCfInput] = useState('');
  const [clarityInput, setClarityInput] = useState('zj1o4bqgm8');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [reportPeriod, setReportPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [counterKey, setCounterKey] = useState(0);

  const loadAnalytics = useCallback(async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) setRefreshing(true);
      const [analyticsRes, seoRes] = await Promise.all([
        getVisitorAnalytics(),
        fetch('/api/seo/settings').then((r) => (r.ok ? r.json() : null)).catch(() => null)
      ]);
      setStats(analyticsRes);
      if (seoRes) {
        setSeoConfig(seoRes);
        setGa4Input(seoRes.ga4MeasurementId || '');
        setCfInput(seoRes.cloudflareBeaconToken || '');
        setClarityInput(seoRes.clarityId || 'zj1o4bqgm8');
      }
      if (isManualRefresh) setCounterKey((k) => k + 1);
    } catch (err) {
      console.error('Failed to load visitor analytics dashboard:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics(false);
    const interval = setInterval(() => {
      loadAnalytics(false);
    }, 25000);
    return () => clearInterval(interval);
  }, [loadAnalytics]);

  const handleSaveTrackingCodes = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const cleanGa4 = ga4Input.trim().toUpperCase();
    const cleanCf = cfInput.trim();
    const cleanClarity = clarityInput.trim();

    if (cleanGa4 && !/^G-[A-Z0-9]{6,16}$/.test(cleanGa4)) {
      setFeedback({
        type: 'error',
        message: 'GA4 Measurement ID सही प्रारूप में डालें (उदाहरण: G-XXXXXXXXXX)।'
      });
      return;
    }

    if (cleanCf && !/^[a-fA-F0-9]{16,64}$/.test(cleanCf)) {
      setFeedback({
        type: 'error',
        message: 'Cloudflare Web Analytics Token मान्य हेक्स स्ट्रिंग होना चाहिए।'
      });
      return;
    }

    if (cleanClarity && !/^[a-zA-Z0-9]{6,20}$/.test(cleanClarity)) {
      setFeedback({
        type: 'error',
        message: 'Microsoft Clarity Project ID मान्य अक्षर/अंक (उदाहरण: zj1o4bqgm8) होना चाहिए।'
      });
      return;
    }

    try {
      setSavingConfig(true);
      const res = await fetch('/api/admin/seo-settings', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ga4MeasurementId: cleanGa4,
          cloudflareBeaconToken: cleanCf,
          clarityId: cleanClarity
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'सेटिंग्स सहेजने में त्रुटि।');
      }
      setSeoConfig(data.settings);
      setGa4Input(data.settings?.ga4MeasurementId || '');
      setCfInput(data.settings?.cloudflareBeaconToken || '');
      setClarityInput(data.settings?.clarityId || '');
      initExternalTrackers({
        ga4MeasurementId: data.settings?.ga4MeasurementId,
        cloudflareBeaconToken: data.settings?.cloudflareBeaconToken,
        clarityId: data.settings?.clarityId
      });
      setFeedback({
        type: 'success',
        message: 'Clarity / GA4 / Cloudflare Tracking कोड सफलतापूर्वक सहेजा और पूरी वेबसाइट पर सक्रिय किया गया!'
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'सेटिंग्स सहेजने में त्रुटि।'
      });
    } finally {
      setSavingConfig(false);
    }
  };

  const topCountries = getTopEntries(stats.countryBreakdown, 10);
  const topCities = getTopEntries(stats.cityBreakdown, 10);
  const topPages = getTopEntries(stats.pageViewsBreakdown, 10);
  const topLandingPages = getTopEntries(stats.landingPagesBreakdown, 8);
  const topReferrers = getTopEntries(stats.referrerBreakdown, 8);
  const topBrowsers = getTopEntries(stats.browserBreakdown, 8);
  const topOs = getTopEntries(stats.osBreakdown, 6);
  const topSearchTerms = getTopEntries(stats.searchTermsBreakdown, 8);

  const totalDevices =
    (stats.deviceBreakdown?.mobile || 0) +
    (stats.deviceBreakdown?.desktop || 0) +
    (stats.deviceBreakdown?.tablet || 0);

  const mobilePct = totalDevices > 0 ? Math.round(((stats.deviceBreakdown?.mobile || 0) / totalDevices) * 100) : 0;
  const desktopPct = totalDevices > 0 ? Math.round(((stats.deviceBreakdown?.desktop || 0) / totalDevices) * 100) : 0;
  const tabletPct = totalDevices > 0 ? Math.round(((stats.deviceBreakdown?.tablet || 0) / totalDevices) * 100) : 0;

  const dailyTrend = stats.dailyTrend || [];
  const maxTrendVal = Math.max(1, ...dailyTrend.map((d) => Math.max(d.visits, d.pageViews)));

  const periodCount =
    reportPeriod === 'daily'
      ? stats.todayVisits
      : reportPeriod === 'weekly'
      ? stats.weeklyVisits ?? stats.todayVisits
      : stats.monthlyVisits ?? stats.todayVisits;

  const periodLabel =
    reportPeriod === 'daily'
      ? 'आज की विज़िट्स (Daily)'
      : reportPeriod === 'weekly'
      ? 'पिछले 7 दिन (Weekly)'
      : 'पिछले 30 दिन (Monthly)';

  const isGa4Active = Boolean(seoConfig?.ga4MeasurementId);
  const isGscVerified = Boolean(seoConfig?.googleVerificationCode);
  const isCfActive = Boolean(seoConfig?.cloudflareBeaconToken);
  const activeClarityId = seoConfig?.clarityId || 'zj1o4bqgm8';
  const isClarityActive = Boolean(activeClarityId);

  return (
    <div className="min-h-screen bg-[#0e0e11] text-stone-100 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-stone-900/95 backdrop-blur-md border-b border-stone-800 px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
            <span>डैशबोर्ड</span>
          </button>
          <div>
            <h1 className="font-serif font-bold text-base sm:text-lg text-amber-100 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-amber-400" />
              <span>Randhir Singh – Website Visitor Analytics Dashboard</span>
            </h1>
            <p className="text-[11px] text-stone-400">
              एक ही Central Tracking सिस्टम से पूरी वेबसाइट के सभी पेजों की लाइव निगरानी · GA4 + Search Console + Cloudflare
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>{stats.activeNow} Live Visitors</span>
          </span>
          {onOpenSeo && (
            <button
              onClick={onOpenSeo}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>SEO सेटिंग्स</span>
            </button>
          )}
          <button
            onClick={() => loadAnalytics(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 text-xs font-semibold transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${refreshing ? 'animate-spin' : ''}`} />
            <span>रिफ्रेश</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {loading ? (
          <div className="py-20 text-center text-stone-400 text-sm">
            <RefreshCw className="w-6 h-6 animate-spin text-amber-400 mx-auto mb-2" />
            वास्तविक विज़िटर एनालिटिक्स लोड हो रहा है...
          </div>
        ) : (
          <>
            {/* 1. Primary KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
              <div className="bg-stone-900/90 border border-amber-500/40 rounded-2xl p-4 shadow-md">
                <div className="flex items-center justify-between text-stone-400 text-[11px] font-semibold uppercase mb-1.5">
                  <span>Total Visitors</span>
                  <Users className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-2xl font-serif font-extrabold text-amber-300 font-mono">
                  {stats.totalVisits.toLocaleString()}
                </div>
                <div className="text-[11px] text-stone-400 mt-1">कुल विज़िटर सत्र</div>
              </div>

              <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-2xl p-4 shadow-md">
                <div className="flex items-center justify-between text-emerald-300 text-[11px] font-semibold uppercase mb-1.5">
                  <span>Live Visitors</span>
                  <Activity className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-serif font-extrabold text-emerald-400 font-mono flex items-center gap-2">
                  <span>{stats.activeNow}</span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <div className="text-[11px] text-emerald-300/75 mt-1">अभी वेबसाइट पर सक्रिय</div>
              </div>

              <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-4 shadow-md">
                <div className="flex items-center justify-between text-stone-400 text-[11px] font-semibold uppercase mb-1.5">
                  <span>Page Views</span>
                  <Eye className="w-4 h-4 text-sky-400" />
                </div>
                <div className="text-2xl font-serif font-extrabold text-sky-300 font-mono">
                  {(stats.totalPageViews ?? stats.totalVisits).toLocaleString()}
                </div>
                <div className="text-[11px] text-stone-400 mt-1">सभी पेजों के कुल व्यूज़</div>
              </div>

              <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-4 shadow-md">
                <div className="flex items-center justify-between text-stone-400 text-[11px] font-semibold uppercase mb-1.5">
                  <span>Unique Visitors</span>
                  <ShieldCheck className="w-4 h-4 text-purple-400" />
                </div>
                <div className="text-2xl font-serif font-extrabold text-purple-300 font-mono">
                  {stats.uniqueVisitors.toLocaleString()}
                </div>
                <div className="text-[11px] text-stone-400 mt-1">अद्वितीय विज़िटर्स</div>
              </div>

              <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-4 shadow-md">
                <div className="flex items-center justify-between text-stone-400 text-[11px] font-semibold uppercase mb-1.5">
                  <span>{reportPeriod === 'daily' ? 'Daily' : reportPeriod === 'weekly' ? 'Weekly' : 'Monthly'}</span>
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-serif font-extrabold text-stone-100 font-mono">
                  {periodCount.toLocaleString()}
                </div>
                <div className="text-[11px] text-stone-400 mt-1">{periodLabel}</div>
              </div>

              <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-4 shadow-md">
                <div className="flex items-center justify-between text-stone-400 text-[11px] font-semibold uppercase mb-1.5">
                  <span>Countries</span>
                  <Globe className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-2xl font-serif font-extrabold text-stone-100 font-mono">
                  {topCountries.length}
                </div>
                <div className="text-[11px] text-stone-400 mt-1">देशों से ट्रैफ़िक रिकॉर्ड</div>
              </div>
            </div>

            {/* 2. Daily / Weekly / Monthly Report + 14-Day Bar Chart + HitWebCounter */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8 bg-stone-900/90 border border-stone-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif font-bold text-base text-amber-100 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-amber-400" />
                      <span>Daily, Weekly &amp; Monthly Traffic Report (पिछले 14 दिन)</span>
                    </h2>
                    <p className="text-xs text-stone-400 mt-0.5">
                      आज: <strong className="text-amber-300">{stats.todayVisits}</strong> · साप्ताहिक (7 दिन):{' '}
                      <strong className="text-emerald-300">{stats.weeklyVisits ?? 0}</strong> · मासिक (30 दिन):{' '}
                      <strong className="text-sky-300">{stats.monthlyVisits ?? 0}</strong>
                    </p>
                  </div>

                  <div className="inline-flex items-center bg-stone-950 border border-stone-800 rounded-xl p-1 text-xs">
                    {(['daily', 'weekly', 'monthly'] as const).map((period) => (
                      <button
                        key={period}
                        onClick={() => setReportPeriod(period)}
                        className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                          reportPeriod === period
                            ? 'bg-amber-600 text-stone-950'
                            : 'text-stone-400 hover:text-stone-200'
                        }`}
                      >
                        {period === 'daily' ? 'Daily' : period === 'weekly' ? 'Weekly' : 'Monthly'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 14-Day Bar Trend */}
                <div className="grid grid-cols-7 sm:grid-cols-14 gap-1.5 items-end h-40 pt-4 pb-1 px-2 bg-stone-950/70 rounded-xl border border-stone-800/80">
                  {dailyTrend.map((day) => {
                    const visitHeight = Math.max(6, Math.round((day.visits / maxTrendVal) * 100));
                    const pvHeight = Math.max(6, Math.round((day.pageViews / maxTrendVal) * 100));
                    const shortDate = day.date.slice(5);
                    return (
                      <div
                        key={day.date}
                        className="flex flex-col items-center justify-end h-full gap-1 group"
                        title={`${day.date}: ${day.visits} Visitors · ${day.pageViews} Page Views`}
                      >
                        <div className="w-full flex items-end justify-center gap-0.5 h-28">
                          <div
                            className="w-2 sm:w-2.5 bg-amber-500/85 hover:bg-amber-400 rounded-t transition-all"
                            style={{ height: `${visitHeight}%` }}
                          />
                          <div
                            className="w-2 sm:w-2.5 bg-sky-500/75 hover:bg-sky-400 rounded-t transition-all"
                            style={{ height: `${pvHeight}%` }}
                          />
                        </div>
                        <span className="text-[9px] font-mono text-stone-500 group-hover:text-amber-300">
                          {shortDate}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-400">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" />
                      <span>Visitors (विज़िटर सत्र)</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-sky-500" />
                      <span>Page Views (पेज व्यूज़)</span>
                    </span>
                  </div>
                  <span className="font-mono text-stone-500">
                    अंतिम विज़िट: {new Date(stats.lastVisitAt).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Right Column: Live HitWebCounter Plaque + Quick Status */}
              <div className="lg:col-span-4 bg-stone-900/90 border border-stone-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-widest text-amber-400 font-bold mb-1">
                    Site-Wide Single Tracking Engine
                  </div>
                  <h3 className="font-serif font-bold text-base text-stone-100">
                    पूरी वेबसाइट के सभी पेज ऑटो-ट्रैक हो रहे हैं
                  </h3>
                  <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">
                    React SPA में हर पेज नेविगेशन पर Page View अपने आप रिकॉर्ड होता है — अलग-अलग पेजों पर अलग कोड लगाने की आवश्यकता नहीं है।
                  </p>
                </div>

                <div className="flex flex-col items-center py-2">
                  <ExternalVisitorCounter refreshKey={counterKey} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px]">
                  <div className="bg-stone-950 border border-emerald-500/30 rounded-xl p-2">
                    <div className={`font-bold ${isClarityActive ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {isClarityActive ? 'Active' : 'Setup'}
                    </div>
                    <div className="text-stone-400 text-[10px]">Clarity</div>
                  </div>
                  <div className="bg-stone-950 border border-stone-800 rounded-xl p-2">
                    <div className={`font-bold ${isGa4Active ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {isGa4Active ? 'Active' : 'Setup'}
                    </div>
                    <div className="text-stone-400 text-[10px]">GA4</div>
                  </div>
                  <div className="bg-stone-950 border border-stone-800 rounded-xl p-2">
                    <div className={`font-bold ${isGscVerified ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {isGscVerified ? 'Verified' : 'Pending'}
                    </div>
                    <div className="text-stone-400 text-[10px]">Search Console</div>
                  </div>
                  <div className="bg-stone-950 border border-stone-800 rounded-xl p-2">
                    <div className={`font-bold ${isCfActive ? 'text-emerald-400' : 'text-stone-400'}`}>
                      {isCfActive ? 'Active' : 'Optional'}
                    </div>
                    <div className="text-stone-400 text-[10px]">Cloudflare</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Google Analytics 4 (GA4) + Google Search Console + Cloudflare Web Analytics Integration Hub */}
            <div className="bg-gradient-to-br from-stone-900 via-stone-900 to-amber-950/20 border-2 border-amber-500/40 rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                    Central External Analytics Hub
                  </span>
                  <h2 className="font-serif font-bold text-lg text-amber-100">
                    Microsoft Clarity + Google Analytics 4 (GA4) + Search Console + Cloudflare
                  </h2>
                  <p className="text-xs text-stone-400 mt-0.5">
                    यहाँ एक बार Project / Measurement ID सेव करें — वह आपकी पूरी वेबसाइट के सभी पेजों पर स्वचालित रूप से लागू हो जाएगा।
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`https://clarity.microsoft.com/projects/view/${encodeURIComponent(activeClarityId)}/dashboard`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition"
                  >
                    <span>Open Microsoft Clarity</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="https://analytics.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold transition"
                  >
                    <span>Open Google Analytics</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="https://search.google.com/search-console/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition"
                  >
                    <span>Open Search Console</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="https://www.cloudflare.com/web-analytics/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 text-xs font-bold transition"
                  >
                    <span>Cloudflare Analytics</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <form onSubmit={handleSaveTrackingCodes} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Card 1: Microsoft Clarity */}
                <div className="bg-stone-950/90 border border-sky-500/35 rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-sky-300">1. Microsoft Clarity</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isClarityActive
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                          : 'bg-amber-950 text-amber-300 border border-amber-500/40'
                      }`}
                    >
                      {isClarityActive ? 'सक्रिय (Live)' : 'ID डालें'}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={clarityInput}
                    onChange={(e) => setClarityInput(e.target.value)}
                    placeholder="zj1o4bqgm8"
                    className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-xs font-mono text-sky-200 focus:border-sky-500 outline-none"
                  />
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    लाइव विज़िटर्स, हीटमैप्स, सेशन रिकॉर्डिंग, देश, डिवाइस व ब्राउज़र रिपोर्ट पूरी साइट पर सक्रिय है।
                  </p>
                </div>

                {/* Card 2: GA4 */}
                <div className="bg-stone-950/90 border border-stone-800 rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-300">2. Google Analytics 4</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isGa4Active
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                          : 'bg-amber-950 text-amber-300 border border-amber-500/40'
                      }`}
                    >
                      {isGa4Active ? 'सक्रिय (Connected)' : 'ID डालें'}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={ga4Input}
                    onChange={(e) => setGa4Input(e.target.value)}
                    placeholder="G-XXXXXXXXXX"
                    className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-xs font-mono text-amber-200 focus:border-amber-500 outline-none"
                  />
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    React SPA गाइड के अनुसार GA4 Enhanced Measurement में <em>browser history events</em> चालू रखें (डुप्लीकेट काउंट नहीं होगा)।
                  </p>
                </div>

                {/* Card 3: Google Search Console */}
                <div className="bg-stone-950/90 border border-stone-800 rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-300">3. Search Console</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isGscVerified
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                          : 'bg-stone-800 text-stone-300'
                      }`}
                    >
                      {isGscVerified ? 'टैग सत्यापित' : 'असत्यापित'}
                    </span>
                  </div>
                  <div className="px-3 py-2 rounded-lg bg-stone-900 border border-stone-800 text-[11px] font-mono text-emerald-300 truncate">
                    {seoConfig?.googleVerificationCode || 'Not configured'}
                  </div>
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    Google पर <strong>Search Queries (Keywords)</strong>, Clicks, Impressions व Indexing रिपोर्ट के लिए सत्यापित टैग।
                  </p>
                </div>

                {/* Card 4: Cloudflare Web Analytics */}
                <div className="bg-stone-950/90 border border-stone-800 rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-orange-300">4. Cloudflare</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isCfActive
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                          : 'bg-stone-800 text-stone-400'
                      }`}
                    >
                      {isCfActive ? 'सक्रिय (Connected)' : 'वैकल्पिक (Free)'}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={cfInput}
                    onChange={(e) => setCfInput(e.target.value)}
                    placeholder="Cloudflare Beacon Token (hex)"
                    className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-xs font-mono text-stone-200 focus:border-amber-500 outline-none"
                  />
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    Privacy-friendly Page Views, Countries, Referrers, Browser और Device रिपोर्ट के लिए मुफ़्त विकल्प।
                  </p>
                </div>

                <div className="md:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="text-xs">
                    {feedback && (
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${
                          feedback.type === 'success' ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {feedback.type === 'success' ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <AlertCircle className="w-4 h-4" />
                        )}
                        <span>{feedback.message}</span>
                      </span>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={savingConfig}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-extrabold transition cursor-pointer shadow-md disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingConfig ? 'सहेजा जा रहा है...' : 'Tracking IDs सहेजें व पूरी साइट पर सक्रिय करें'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* 4. Detailed Breakdown Reports Grid (Country, City, Page Views, Landing Pages, Referrers, Devices, Browsers, Search Queries) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Visitors by Country */}
              <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif font-bold text-sm sm:text-base text-amber-100 flex items-center gap-2">
                    <Globe className="w-4 h-4 text-amber-400" />
                    <span>Visitors by Country (देश अनुसार रिपोर्ट)</span>
                  </h3>
                  <span className="text-[11px] font-mono text-stone-400">{topCountries.length} Countries</span>
                </div>
                {topCountries.length > 0 ? (
                  <div className="space-y-2.5">
                    {topCountries.map(([country, count]) => {
                      const maxVal = topCountries[0][1] || 1;
                      const pct = Math.max(8, Math.round((count / maxVal) * 100));
                      return (
                        <div key={country} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-stone-200 font-medium">{country}</span>
                            <span className="font-mono font-bold text-amber-300">{count}</span>
                          </div>
                          <div className="w-full h-1.5 bg-stone-800 rounded-full overflow-hidden">
                            <div className="h-full bg-amber-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-stone-500 py-6 text-center">नए विज़िट आते ही सभी देशों का डेटा यहाँ दिखेगा।</p>
                )}
              </div>

              {/* Visitors by City */}
              <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif font-bold text-sm sm:text-base text-amber-100 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    <span>Visitors by City (शहर अनुसार अनुमानित)</span>
                  </h3>
                  <span className="text-[11px] font-mono text-stone-400">{topCities.length} Cities</span>
                </div>
                {topCities.length > 0 ? (
                  <div className="space-y-2.5">
                    {topCities.map(([city, count]) => {
                      const maxVal = topCities[0][1] || 1;
                      const pct = Math.max(8, Math.round((count / maxVal) * 100));
                      return (
                        <div key={city} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-stone-200 font-medium">{city}</span>
                            <span className="font-mono font-bold text-emerald-300">{count}</span>
                          </div>
                          <div className="w-full h-1.5 bg-stone-800 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-stone-500 py-6 text-center">नए विज़िट आते ही शहरों का अनुमानित डेटा यहाँ दिखेगा।</p>
                )}
              </div>

              {/* Most Viewed Pages */}
              <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif font-bold text-sm sm:text-base text-amber-100 flex items-center gap-2">
                    <Eye className="w-4 h-4 text-sky-400" />
                    <span>Most Viewed Pages (कौन-सा पेज कितनी बार देखा गया)</span>
                  </h3>
                  <span className="text-[11px] font-mono text-stone-400">{topPages.length} Pages</span>
                </div>
                {topPages.length > 0 ? (
                  <div className="space-y-2.5">
                    {topPages.map(([pagePath, count]) => {
                      const maxVal = topPages[0][1] || 1;
                      const pct = Math.max(8, Math.round((count / maxVal) * 100));
                      return (
                        <div key={pagePath} className="space-y-1">
                          <div className="flex items-center justify-between text-xs gap-2">
                            <span className="font-mono text-stone-200 truncate">{pagePath}</span>
                            <span className="font-mono font-bold text-sky-300 shrink-0">{count} views</span>
                          </div>
                          <div className="w-full h-1.5 bg-stone-800 rounded-full overflow-hidden">
                            <div className="h-full bg-sky-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-stone-500 py-6 text-center">जैसे-जैसे विज़िटर अलग-अलग पेज खोलेंगे, पेज व्यू रिपोर्ट यहाँ दिखेगी।</p>
                )}
              </div>

              {/* Top Landing Pages */}
              <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif font-bold text-sm sm:text-base text-amber-100 flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-purple-400" />
                    <span>Top Landing Pages (सबसे पहले किस पेज पर आए)</span>
                  </h3>
                  <span className="text-[11px] font-mono text-stone-400">{topLandingPages.length} Entry Pages</span>
                </div>
                {topLandingPages.length > 0 ? (
                  <div className="space-y-2.5">
                    {topLandingPages.map(([pagePath, count]) => {
                      const maxVal = topLandingPages[0][1] || 1;
                      const pct = Math.max(8, Math.round((count / maxVal) * 100));
                      return (
                        <div key={pagePath} className="space-y-1">
                          <div className="flex items-center justify-between text-xs gap-2">
                            <span className="font-mono text-stone-200 truncate">{pagePath}</span>
                            <span className="font-mono font-bold text-purple-300 shrink-0">{count} entries</span>
                          </div>
                          <div className="w-full h-1.5 bg-stone-800 rounded-full overflow-hidden">
                            <div className="h-full bg-purple-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-stone-500 py-6 text-center">नए विज़िट सेशन शुरू होने पर लैंडिंग पेज रिपोर्ट यहाँ दिखेगी।</p>
                )}
              </div>

              {/* Traffic Sources / Referrers */}
              <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif font-bold text-sm sm:text-base text-amber-100 flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-amber-400" />
                    <span>Traffic Sources / Referrers (Google, Facebook, Direct)</span>
                  </h3>
                  <span className="text-[11px] font-mono text-stone-400">{topReferrers.length} Sources</span>
                </div>
                {topReferrers.length > 0 ? (
                  <div className="space-y-2.5">
                    {topReferrers.map(([ref, count]) => {
                      const maxVal = topReferrers[0][1] || 1;
                      const pct = Math.max(8, Math.round((count / maxVal) * 100));
                      return (
                        <div key={ref} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-stone-200 font-medium">{ref}</span>
                            <span className="font-mono font-bold text-amber-300">{count}</span>
                          </div>
                          <div className="w-full h-1.5 bg-stone-800 rounded-full overflow-hidden">
                            <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-stone-500 py-6 text-center">Google, Facebook, WhatsApp, Direct आदि स्रोत यहाँ दिखेंगे।</p>
                )}
              </div>

              {/* Devices & Browsers */}
              <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 space-y-4">
                <h3 className="font-serif font-bold text-sm sm:text-base text-amber-100 flex items-center gap-2">
                  <Laptop className="w-4 h-4 text-emerald-400" />
                  <span>Devices &amp; Browsers (Mobile, Desktop, Tablet · Chrome, Safari, Firefox)</span>
                </h3>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="bg-stone-950 border border-stone-800 rounded-xl p-3">
                    <Smartphone className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                    <div className="text-lg font-bold font-mono text-white">{stats.deviceBreakdown?.mobile || 0}</div>
                    <div className="text-[10px] text-stone-400">Mobile ({mobilePct}%)</div>
                  </div>
                  <div className="bg-stone-950 border border-stone-800 rounded-xl p-3">
                    <Monitor className="w-4 h-4 text-sky-400 mx-auto mb-1" />
                    <div className="text-lg font-bold font-mono text-white">{stats.deviceBreakdown?.desktop || 0}</div>
                    <div className="text-[10px] text-stone-400">Desktop ({desktopPct}%)</div>
                  </div>
                  <div className="bg-stone-950 border border-stone-800 rounded-xl p-3">
                    <Tablet className="w-4 h-4 text-purple-400 mx-auto mb-1" />
                    <div className="text-lg font-bold font-mono text-white">{stats.deviceBreakdown?.tablet || 0}</div>
                    <div className="text-[10px] text-stone-400">Tablet ({tabletPct}%)</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <div className="text-[11px] font-bold text-stone-400 uppercase mb-2">Browsers</div>
                    <div className="flex flex-wrap gap-1.5">
                      {topBrowsers.length > 0 ? (
                        topBrowsers.map(([b, c]) => (
                          <span
                            key={b}
                            className="px-2.5 py-1 rounded-lg bg-stone-950 border border-stone-800 text-[11px] text-stone-200 font-mono"
                          >
                            {b}: <strong className="text-amber-300">{c}</strong>
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-stone-500">डेटा रिकॉर्ड हो रहा है...</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-stone-400 uppercase mb-2">Operating Systems</div>
                    <div className="flex flex-wrap gap-1.5">
                      {topOs.length > 0 ? (
                        topOs.map(([o, c]) => (
                          <span
                            key={o}
                            className="px-2.5 py-1 rounded-lg bg-stone-950 border border-stone-800 text-[11px] text-stone-200 font-mono"
                          >
                            {o}: <strong className="text-sky-300">{c}</strong>
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-stone-500">डेटा रिकॉर्ड हो रहा है...</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 5. Search Queries & Google Search Console Info */}
            <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif font-bold text-sm sm:text-base text-amber-100 flex items-center gap-2">
                  <Search className="w-4 h-4 text-sky-400" />
                  <span>Search Queries &amp; Keywords (Google Search Console)</span>
                </h3>
                <a
                  href="https://search.google.com/search-console/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-sky-400 hover:text-sky-300"
                >
                  <span>Search Console में पूर्ण Keyword रिपोर्ट देखें</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <p className="text-xs text-stone-400 leading-relaxed">
                गोपनीयता नियमों के कारण Google प्रत्येक व्यक्ति की अलग Search Query सीधे वेबसाइट को नहीं भेजता; Google Search Console समेकित रूप से सभी <strong>Search Keywords, Clicks, Impressions और Average Position</strong> दिखाता है। नीचे URL `utm_term` / `q` से प्राप्त सर्च शब्द (यदि उपलब्ध हों) दिखाई देते हैं:
              </p>
              {topSearchTerms.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {topSearchTerms.map(([term, count]) => (
                    <span
                      key={term}
                      className="px-3 py-1 rounded-lg bg-sky-950/60 border border-sky-500/40 text-xs text-sky-200 font-medium"
                    >
                      “{term}” · <strong className="font-mono text-amber-300">{count}</strong>
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-stone-500 bg-stone-950/60 border border-stone-800 rounded-xl p-3">
                  अभी कोई URL सर्च पैरामीटर रिकॉर्ड नहीं हुआ है — पूर्ण Google Search Keywords के लिए ऊपर दिए गए <strong>Open Search Console</strong> बटन से अपनी सत्यापित प्रॉपर्टी देखें।
                </div>
              )}
            </div>

            {/* 6. Live Recent Visits Table (Date & Time) */}
            <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-bold text-sm sm:text-base text-amber-100 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Recent Visitor Activity Log (दिनांक, समय व हर पेज की गतिविधि)</span>
                </h3>
                <span className="text-[11px] font-mono text-stone-400">
                  Latest {stats.recentVisits.length} events
                </span>
              </div>

              {stats.recentVisits.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-stone-800 text-stone-400 uppercase text-[10px]">
                        <th className="py-2.5 pr-3">Date &amp; Time</th>
                        <th className="py-2.5 px-3">Page Path</th>
                        <th className="py-2.5 px-3">Country / City</th>
                        <th className="py-2.5 px-3">Referrer</th>
                        <th className="py-2.5 px-3">Device / Browser</th>
                        <th className="py-2.5 pl-3">Lang</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-800/70">
                      {stats.recentVisits.map((v) => (
                        <tr key={v.id} className="hover:bg-stone-950/60">
                          <td className="py-2.5 pr-3 font-mono text-[11px] text-stone-400 whitespace-nowrap">
                            {new Date(v.timestamp).toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-stone-200 max-w-[220px] truncate">
                            <span>{v.path}</span>
                            {v.isLanding && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/40 text-[9px] font-sans font-bold">
                                Landing
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-stone-300 whitespace-nowrap">
                            {v.country || 'India'}
                            {v.city ? <span className="text-stone-500"> · {v.city}</span> : null}
                          </td>
                          <td className="py-2.5 px-3 text-amber-300 whitespace-nowrap">{v.referrer || 'Direct'}</td>
                          <td className="py-2.5 px-3 text-stone-300 whitespace-nowrap">
                            {v.device}
                            {v.browser ? <span className="text-stone-500"> · {v.browser}</span> : null}
                          </td>
                          <td className="py-2.5 pl-3 font-mono uppercase text-stone-400">{v.lang}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-stone-500 py-8 text-center">अभी कोई हालिया विज़िट लॉग दर्ज नहीं है।</p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

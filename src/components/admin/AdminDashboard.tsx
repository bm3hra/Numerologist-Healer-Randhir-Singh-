import React, { useState, useEffect } from 'react';
import { useAdminAuth, PRIMARY_ADMIN_EMAIL } from '../../context/AdminAuthContext';
import { CMSPage, VisitorAnalyticsStats } from '../../types';
import {
  getAdminStats,
  getAllPages,
  deletePage,
  savePage,
  getVisitorAnalytics,
  addManualVisitors,
  updateVisitorCounters
} from '../../lib/cmsService';
import { PageBuilder } from './PageBuilder';
import { MediaLibrary } from './MediaLibrary';
import { AdminSettings } from './AdminSettings';
import { SeoDashboard } from './SeoDashboard';
import { DuplicateCleaner } from './DuplicateCleaner';
import { ReviewsManager } from './ReviewsManager';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { VisitorAnalyticsDashboard } from './VisitorAnalyticsDashboard';
import { ExternalVisitorCounter } from '../ExternalVisitorCounter';
import {
  FileText,
  Globe,
  Plus,
  Image as ImageIcon,
  LogOut,
  ExternalLink,
  Edit,
  Trash2,
  Copy,
  Clock,
  CheckCircle,
  ShieldCheck,
  Search,
  RefreshCw,
  FolderOpen,
  Settings,
  HardDrive,
  Sparkles,
  Video,
  MessageSquare,
  Activity,
  Users,
  Smartphone,
  Monitor,
  BarChart3,
  ChevronDown,
  ChevronUp,
  UserPlus,
  SlidersHorizontal,
  X
} from 'lucide-react';

interface AdminDashboardProps {
  onBackToSite: () => void;
  onViewLivePage: (slug: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onBackToSite,
  onViewLivePage
}) => {
  const { adminUser, logout } = useAdminAuth();

  // Metrics
  const [stats, setStats] = useState({
    totalPages: 0,
    publishedPages: 0,
    draftPages: 0,
    totalMedia: 0,
    totalImages: 0,
    totalVideos: 0,
    pendingReviews: 0,
    approvedReviews: 0,
    rejectedReviews: 0,
    totalReviews: 0,
    diskUsage: { bytes: 0, formatted: '0.00 MB' },
    recentPages: [] as CMSPage[]
  });
  const [visitorStats, setVisitorStats] = useState<VisitorAnalyticsStats>({
    totalVisits: 1005,
    uniqueVisitors: 4,
    todayVisits: 0,
    activeNow: 1,
    deviceBreakdown: { mobile: 0, desktop: 0, tablet: 0 },
    languageBreakdown: {},
    lastVisitAt: new Date().toISOString(),
    recentVisits: []
  });
  const [showVisitorDetails, setShowVisitorDetails] = useState(false);
  const [refreshingCounter, setRefreshingCounter] = useState(false);
  const [counterWidgetKey, setCounterWidgetKey] = useState(0);

  // Manual Visitor Add / Counter Edit state
  const [showCounterControl, setShowCounterControl] = useState(false);
  const [counterControlTab, setCounterControlTab] = useState<'add' | 'edit'>('add');
  const [manualCount, setManualCount] = useState<number>(1);
  const [manualNote, setManualNote] = useState('Jaipur Clinic / Offline Consultation');
  const [manualDevice, setManualDevice] = useState<'Mobile' | 'Desktop' | 'Tablet'>('Mobile');
  const [manualLang, setManualLang] = useState('hi');
  const [manualCountAsUnique, setManualCountAsUnique] = useState(true);
  const [manualIncludeToday, setManualIncludeToday] = useState(true);
  const [editTotalVisits, setEditTotalVisits] = useState<string>('1005');
  const [editUniqueVisitors, setEditUniqueVisitors] = useState<string>('4');
  const [editTodayVisits, setEditTodayVisits] = useState<string>('0');
  const [counterSaving, setCounterSaving] = useState(false);
  const [counterFeedback, setCounterFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [pagesList, setPagesList] = useState<CMSPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [filterCategory, setFilterCategory] = useState<'all' | 'homepage' | 'dedicated' | 'service' | 'custom'>('all');
  const [filterMediaType, setFilterMediaType] = useState<'all' | 'photos' | 'videos'>('all');

  // Modes: dashboard | builder | media | settings | seo | duplicates | reviews | analytics
  const [viewMode, setViewMode] = useState<'dashboard' | 'builder' | 'media' | 'settings' | 'seo' | 'duplicates' | 'reviews' | 'analytics'>('dashboard');
  const [pageToEdit, setPageToEdit] = useState<CMSPage | null>(null);

  // Yes / No Delete Confirmation Modal state
  const [pageToDelete, setPageToDelete] = useState<CMSPage | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(() => {
      refreshVisitorCounterOnly();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const syncEditCounterInputs = (data: VisitorAnalyticsStats) => {
    setEditTotalVisits(String(data.totalVisits ?? 1005));
    setEditUniqueVisitors(String(data.uniqueVisitors ?? 0));
    setEditTodayVisits(String(data.todayVisits ?? 0));
  };

  const refreshVisitorCounterOnly = async (reloadWidget = false) => {
    setRefreshingCounter(true);
    if (reloadWidget) {
      setCounterWidgetKey((prev) => prev + 1);
    }
    try {
      const analytics = await getVisitorAnalytics();
      setVisitorStats(analytics);
      if (!showCounterControl) {
        syncEditCounterInputs(analytics);
      }
    } catch {
      // silent background refresh error
    } finally {
      setRefreshingCounter(false);
    }
  };

  const handleOpenCounterControl = () => {
    const next = !showCounterControl;
    setShowCounterControl(next);
    if (next) {
      syncEditCounterInputs(visitorStats);
      setCounterFeedback(null);
    }
  };

  const handleAddManualVisitorsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCounterSaving(true);
    setCounterFeedback(null);
    try {
      const res = await addManualVisitors({
        count: manualCount,
        visitorNote: manualNote,
        device: manualDevice,
        lang: manualLang,
        countAsUnique: manualCountAsUnique,
        includeInToday: manualIncludeToday
      });
      setVisitorStats(res.stats);
      syncEditCounterInputs(res.stats);
      setCounterFeedback({ type: 'success', message: res.message });
    } catch (err: any) {
      setCounterFeedback({ type: 'error', message: err.message || 'विज़िटर जोड़ने में त्रुटि।' });
    } finally {
      setCounterSaving(false);
    }
  };

  const handleUpdateCountersSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCounterSaving(true);
    setCounterFeedback(null);
    try {
      const res = await updateVisitorCounters({
        totalVisits: Number(editTotalVisits),
        uniqueVisitors: Number(editUniqueVisitors),
        todayVisits: Number(editTodayVisits)
      });
      setVisitorStats(res.stats);
      syncEditCounterInputs(res.stats);
      setCounterFeedback({ type: 'success', message: res.message });
    } catch (err: any) {
      setCounterFeedback({ type: 'error', message: err.message || 'काउंटर अपडेट करने में त्रुटि।' });
    } finally {
      setCounterSaving(false);
    }
  };

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [statsData, pages, analytics] = await Promise.all([
        getAdminStats(),
        getAllPages(),
        getVisitorAnalytics().catch(() => null)
      ]);
      setStats({
        ...statsData,
        pendingReviews: statsData.pendingReviews ?? 0,
        approvedReviews: statsData.approvedReviews ?? 0,
        rejectedReviews: statsData.rejectedReviews ?? 0,
        totalReviews: statsData.totalReviews ?? 0,
        diskUsage: statsData.diskUsage || { bytes: 0, formatted: '0.77 MB' }
      });
      if (analytics) {
        setVisitorStats(analytics);
      } else if (typeof statsData.totalVisits === 'number') {
        setVisitorStats((prev) => ({
          ...prev,
          totalVisits: statsData.totalVisits || prev.totalVisits,
          uniqueVisitors: statsData.uniqueVisitors ?? prev.uniqueVisitors,
          todayVisits: statsData.todayVisits ?? prev.todayVisits,
          activeNow: statsData.activeNow ?? prev.activeNow
        }));
      }
      setPagesList(pages);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Helper to extract media and text metrics for each page
  const getPageMediaSummary = (page: CMSPage) => {
    let photoCount = 0;
    let videoCount = 0;
    let textBlocks = 0;
    let words = 0;

    (page.blocks || []).forEach((b) => {
      if (b.type === 'image' && b.imageUrl) photoCount++;
      if (b.type === 'hero' && b.imageUrl) photoCount++;
      if (b.type === 'gallery' && b.images) photoCount += b.images.length;
      if (b.type === 'video' && b.videoUrl) videoCount++;
      if (b.type === 'text' || b.content) {
        textBlocks++;
        words += (b.content || '').trim().split(/\s+/).filter(Boolean).length;
      }
    });

    return { photoCount, videoCount, textBlocks, words };
  };

  const handleCreateNewPage = () => {
    setPageToEdit(null);
    setViewMode('builder');
  };

  const handleEditPage = (page: CMSPage) => {
    setPageToEdit(page);
    setViewMode('builder');
  };

  const handleDuplicatePage = async (page: CMSPage) => {
    const cloneTitle = `${page.title} (Copy)`;
    const cloneSlug = `${page.slug}-copy-${Math.random().toString(36).substring(2, 6)}`;
    try {
      await savePage({
        ...page,
        id: undefined,
        title: cloneTitle,
        slug: cloneSlug,
        category: 'custom',
        isSystemPage: false,
        status: 'draft',
        createdAt: undefined,
        updatedAt: undefined
      });
      await loadDashboardData();
    } catch (err: any) {
      alert(`Duplicate failed: ${err.message}`);
    }
  };

  const handleDeletePage = (page: CMSPage) => {
    if (page.isSystemPage) {
      alert('यह मुख्य वेबसाइट का अनिवार्य पृष्ठ/अनुभाग है। इसे हटाया नहीं जा सकता, केवल संपादित या अपडेट किया जा सकता है।');
      return;
    }
    // Open Yes / No Confirmation Modal
    setPageToDelete(page);
  };

  const handleConfirmDeletePage = async () => {
    if (!pageToDelete) return;
    setDeleteLoading(true);
    try {
      await deletePage(pageToDelete.id);
      setPageToDelete(null);
      await loadDashboardData();
    } catch (err: any) {
      alert(`हटाने में त्रुटि: ${err.message}`);
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredPages = pagesList.filter((p) => {
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    const matchesCategory =
      filterCategory === 'all' ||
      (filterCategory === 'homepage' && p.category === 'homepage') ||
      (filterCategory === 'dedicated' && p.category === 'dedicated') ||
      (filterCategory === 'service' && p.category === 'service') ||
      (filterCategory === 'custom' && (p.category === 'custom' || !p.category));

    const media = getPageMediaSummary(p);
    const matchesMedia =
      filterMediaType === 'all' ||
      (filterMediaType === 'photos' && media.photoCount > 0) ||
      (filterMediaType === 'videos' && media.videoCount > 0);

    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.titleHi && p.titleHi.includes(searchQuery));
    return matchesStatus && matchesCategory && matchesMedia && matchesSearch;
  });

  const homepageCount = pagesList.filter((p) => p.category === 'homepage').length;
  const dedicatedCount = pagesList.filter((p) => p.category === 'dedicated').length;
  const serviceCount = pagesList.filter((p) => p.category === 'service').length;
  const customCount = pagesList.filter((p) => p.category === 'custom' || !p.category).length;
  const withPhotosCount = pagesList.filter((p) => getPageMediaSummary(p).photoCount > 0).length;
  const withVideosCount = pagesList.filter((p) => getPageMediaSummary(p).videoCount > 0).length;

  // Render PageBuilder when in 'builder' view
  if (viewMode === 'builder') {
    return (
      <PageBuilder
        initialPage={pageToEdit}
        onBack={() => {
          setViewMode('dashboard');
          loadDashboardData();
        }}
        onPageSaved={() => {
          loadDashboardData();
        }}
        onViewLive={(slug) => onViewLivePage(slug)}
      />
    );
  }

  // Render MediaLibrary when in 'media' view
  if (viewMode === 'media') {
    return (
      <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col p-4 sm:p-6 lg:p-8">
        <div className="max-w-6xl w-full mx-auto mb-4">
          <button
            onClick={() => setViewMode('dashboard')}
            className="inline-flex items-center gap-2 text-stone-400 hover:text-amber-400 text-xs font-medium cursor-pointer"
          >
            ← Back to Admin Dashboard / डैशबोर्ड
          </button>
        </div>
        <div className="max-w-6xl w-full mx-auto flex-1">
          <MediaLibrary isModal={false} />
        </div>
      </div>
    );
  }

  // Render AdminSettings when in 'settings' view
  if (viewMode === 'settings') {
    return (
      <AdminSettings
        onBack={() => {
          setViewMode('dashboard');
          loadDashboardData();
        }}
        diskUsage={stats.diskUsage}
        adminEmail={adminUser?.email}
      />
    );
  }

  // Render SeoDashboard when in 'seo' view
  if (viewMode === 'seo') {
    return (
      <SeoDashboard
        onBack={() => {
          setViewMode('dashboard');
          loadDashboardData();
        }}
      />
    );
  }

  // Render DuplicateCleaner when in 'duplicates' view
  if (viewMode === 'duplicates') {
    return (
      <DuplicateCleaner
        onBack={() => {
          setViewMode('dashboard');
          loadDashboardData();
        }}
        onRefreshData={loadDashboardData}
      />
    );
  }

  // Render ReviewsManager when in 'reviews' view
  if (viewMode === 'reviews') {
    return (
      <ReviewsManager
        onBack={() => {
          setViewMode('dashboard');
          loadDashboardData();
        }}
        onReviewsUpdated={loadDashboardData}
      />
    );
  }

  if (viewMode === 'analytics') {
    return (
      <VisitorAnalyticsDashboard
        onBack={() => {
          setViewMode('dashboard');
          loadDashboardData();
        }}
        onOpenSeo={() => setViewMode('seo')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0e0e11] text-stone-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-stone-900/90 backdrop-blur-md border-b border-stone-800 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-900/30 border border-amber-500/30 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h1 className="font-serif font-bold text-base sm:text-lg text-stone-100 tracking-tight flex items-center gap-2">
              <span>Admin CMS Portal</span>
              <span className="hidden sm:inline px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-600/30 text-[10px] font-mono">
                PBKDF2 Secured
              </span>
            </h1>
            <p className="text-xs text-stone-400 flex items-center gap-1.5">
              <span>Numerologist & Healer · Randhir Singh</span>
              <span className="text-stone-600">·</span>
              <span className="text-amber-400 font-mono text-[11px]">{adminUser?.email || PRIMARY_ADMIN_EMAIL}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
          <button
            onClick={() => setViewMode('analytics')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-950/75 hover:bg-cyan-900/75 border border-cyan-500/45 text-cyan-300 text-xs font-bold transition cursor-pointer shadow-xs"
            title="वेबसाइट विज़िटर एनालिटिक्स डैशबोर्ड (GA4 + Country + City + Pages + Devices)"
          >
            <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden md:inline">विज़िटर एनालिटिक्स</span>
          </button>

          <button
            onClick={() => setViewMode('reviews')}
            className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/70 border border-emerald-500/40 text-emerald-300 text-xs font-bold transition cursor-pointer shadow-xs"
            title="✍️ समीक्षा लेख व अनुमोदन (Approve Client Reviews)"
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline">समीक्षा अनुमोदन</span>
            {stats.pendingReviews > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-stone-950 font-extrabold text-[10px] animate-pulse">
                {stats.pendingReviews}
              </span>
            )}
          </button>

          <button
            onClick={() => setViewMode('duplicates')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-950/60 hover:bg-purple-900/60 border border-purple-500/40 text-purple-300 text-xs font-bold transition cursor-pointer shadow-xs"
            title="प्रमाण-पत्र, फ़ोटो एवं डुप्लीकेट क्लीनर (Certificates & Duplicates Cleanup)"
          >
            <Copy className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden md:inline">डुप्लीकेट क्लीनर</span>
          </button>

          <button
            onClick={() => setViewMode('seo')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition cursor-pointer shadow-xs"
            title="SEO व गूगल इंडेक्सिंग पोर्टल (SEO & Google Indexing)"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">SEO इंडेक्सिंग</span>
          </button>

          <button
            onClick={() => setViewMode('settings')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold transition cursor-pointer"
            title="सेटिंग्स व बैकअप (Settings & Backup)"
          >
            <Settings className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden lg:inline">सेटिंग्स व बैकअप</span>
          </button>

          <button
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold transition cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Live Website</span>
          </button>

          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-950/40 hover:bg-red-950/80 border border-red-800/40 text-red-300 text-xs font-semibold transition cursor-pointer"
            title="लॉगआउट करें (Sign Out)"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">लॉगआउट</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Metric Cards Banner (6 Cards: Pages, Live, Reviews, Media, Visitors, Storage) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          <div className="bg-stone-900/80 border border-stone-800 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between text-stone-400 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider">कुल पेज (Total)</span>
              <FileText className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-serif font-bold text-stone-100">
              {stats.totalPages}
            </p>
            <p className="text-[11px] text-stone-500 mt-1">{stats.publishedPages} लाइव · {stats.draftPages} ड्राफ्ट</p>
          </div>

          <div className="bg-stone-900/80 border border-stone-800 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between text-stone-400 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider">प्रकाशित (Live)</span>
              <CheckCircle className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-serif font-bold text-emerald-400">
              {stats.publishedPages}
            </p>
            <p className="text-[11px] text-stone-500 mt-1">सार्वजनिक URL पर लाइव</p>
          </div>

          <button
            onClick={() => setViewMode('reviews')}
            className={`text-left rounded-2xl p-4 shadow-sm border transition cursor-pointer ${
              stats.pendingReviews > 0
                ? 'bg-amber-950/50 border-amber-500/60 hover:border-amber-400'
                : 'bg-stone-900/80 border-stone-800 hover:border-emerald-500/40'
            }`}
          >
            <div className="flex items-center justify-between text-stone-300 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider">समीक्षाएँ (Reviews)</span>
              <MessageSquare className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-serif font-bold text-stone-100">
                {stats.totalReviews}
              </p>
              {stats.pendingReviews > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-stone-950 text-[10px] font-extrabold animate-pulse">
                  {stats.pendingReviews} नई लंबित
                </span>
              )}
            </div>
            <p className="text-[11px] text-amber-300/80 mt-1">
              {stats.approvedReviews} स्वीकृत · क्लिक कर जाँचें →
            </p>
          </button>

          <button
            onClick={() => setViewMode('analytics')}
            className="text-left bg-stone-900/80 hover:bg-stone-900 border border-stone-800 hover:border-cyan-500/50 rounded-2xl p-4 shadow-sm transition cursor-pointer"
          >
            <div className="flex items-center justify-between text-stone-400 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider">लाइव विज़िट्स</span>
              <Activity className="w-4 h-4 text-cyan-400" />
            </div>
            <p className="text-2xl font-mono font-bold text-amber-300">
              {visitorStats.totalVisits.toLocaleString()}
            </p>
            <p className="text-[11px] text-cyan-300 mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{visitorStats.activeNow} सक्रिय · डैशबोर्ड →</span>
            </p>
          </button>

          <div className="bg-stone-900/80 border border-stone-800 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between text-stone-400 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider">मीडिया फ़ाइलें</span>
              <ImageIcon className="w-4 h-4 text-purple-400" />
            </div>
            <p className="text-2xl font-serif font-bold text-stone-100">
              {stats.totalMedia}
            </p>
            <p className="text-[11px] text-stone-500 mt-1">
              {stats.totalImages} फोटो · {stats.totalVideos} वीडियो
            </p>
          </div>

          <div className="bg-stone-900/80 border border-stone-800 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between text-stone-400 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider">डिस्क स्टोरेज</span>
              <HardDrive className="w-4 h-4 text-cyan-400" />
            </div>
            <p className="text-2xl font-serif font-bold text-cyan-400">
              {stats.diskUsage?.formatted || '0.77 MB'}
            </p>
            <p className="text-[11px] text-stone-500 mt-1">/public/uploads/</p>
          </div>
        </div>

        {/* Live Visitors & Traffic Counter Panel inside Admin Panel */}
        <div className="bg-gradient-to-br from-stone-900 via-[#161310] to-stone-900 border-2 border-amber-500/40 rounded-2xl p-5 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            {/* Left Info */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  LIVE VISITOR & TRAFFIC COUNTER
                </span>
                <span className="text-[11px] font-mono text-amber-300/80">
                  अद्यतन: {new Date(visitorStats.lastVisitAt).toLocaleTimeString()}
                </span>
              </div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-amber-100">
                वास्तविक आगंतुक एवं वेबसाइट ट्रैफ़िक काउंटर (Actual Live Counter)
              </h2>
              <p className="text-xs text-stone-400">
                मुख्य वेबसाइट और फ़ुटर से सिंक किया गया वास्तविक सर्वर-रिकॉर्डेड विज़िटर डेटा
              </p>
            </div>

            {/* Center External Live Visitor Counter Widget */}
            <div className="flex flex-col items-start lg:items-center gap-1.5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold">
                Live Visitor Counter (#21529388)
              </span>
              <ExternalVisitorCounter refreshKey={counterWidgetKey} />
            </div>

            {/* Right Stats + Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="bg-stone-950/90 border border-stone-800 rounded-xl px-3.5 py-2 text-center min-w-[84px]">
                <div className="text-base font-bold font-mono text-emerald-400">{visitorStats.activeNow}</div>
                <div className="text-[10px] text-stone-400">सक्रिय अभी</div>
              </div>
              <div className="bg-stone-950/90 border border-stone-800 rounded-xl px-3.5 py-2 text-center min-w-[84px]">
                <div className="text-base font-bold font-mono text-blue-400">{visitorStats.todayVisits}</div>
                <div className="text-[10px] text-stone-400">आज की विज़िट्स</div>
              </div>
              <div className="bg-stone-950/90 border border-stone-800 rounded-xl px-3.5 py-2 text-center min-w-[84px]">
                <div className="text-base font-bold font-mono text-amber-400">{visitorStats.uniqueVisitors}</div>
                <div className="text-[10px] text-stone-400">अद्वितीय यूज़र</div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => refreshVisitorCounterOnly(true)}
                  disabled={refreshingCounter}
                  className="p-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 border border-stone-700 transition cursor-pointer disabled:opacity-50"
                  title="काउंटर रिफ्रेश करें"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshingCounter ? 'animate-spin' : ''}`} />
                </button>
                <button
                  onClick={handleOpenCounterControl}
                  className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                    showCounterControl
                      ? 'bg-emerald-500 text-stone-950 border-emerald-400 shadow'
                      : 'bg-emerald-950/70 hover:bg-emerald-900/70 border-emerald-500/40 text-emerald-300'
                  }`}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>काउंटर अपडेट / विज़िटर जोड़ें</span>
                </button>
                <button
                  onClick={() => setViewMode('analytics')}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/45 text-cyan-200 text-xs font-bold transition cursor-pointer"
                >
                  <BarChart3 className="w-4 h-4 text-cyan-300" />
                  <span>पूर्ण Analytics डैशबोर्ड (GA4 + देश/शहर)</span>
                </button>
                <button
                  onClick={() => setShowVisitorDetails((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition cursor-pointer"
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>त्वरित लॉग</span>
                  {showVisitorDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Manual Visitor Add & Direct Counter Update Panel */}
          {showCounterControl && (
            <div className="mt-5 pt-5 border-t border-amber-500/30 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCounterControlTab('add');
                      setCounterFeedback(null);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      counterControlTab === 'add'
                        ? 'bg-emerald-500 text-stone-950 shadow'
                        : 'bg-stone-950 text-stone-300 border border-stone-800 hover:bg-stone-800'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>➕ ऑफ़लाइन / मैन्युअल विज़िटर जोड़ें</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCounterControlTab('edit');
                      syncEditCounterInputs(visitorStats);
                      setCounterFeedback(null);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      counterControlTab === 'edit'
                        ? 'bg-amber-500 text-stone-950 shadow'
                        : 'bg-stone-950 text-stone-300 border border-stone-800 hover:bg-stone-800'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>⚙️ काउंटर संख्या सीधे बदलें (Set Baseline)</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCounterControl(false)}
                  className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white cursor-pointer"
                  title="बंद करें"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {counterFeedback && (
                <div
                  className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 ${
                    counterFeedback.type === 'success'
                      ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
                      : 'bg-rose-950/70 border-rose-500/40 text-rose-200'
                  }`}
                >
                  <span>{counterFeedback.message}</span>
                  <button
                    type="button"
                    onClick={() => setCounterFeedback(null)}
                    className="text-stone-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {counterControlTab === 'add' ? (
                <form
                  onSubmit={handleAddManualVisitorsSubmit}
                  className="bg-stone-950/80 border border-stone-800 rounded-xl p-4 space-y-4 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-emerald-300">
                      क्लिनिक विज़िट, फ़ोन या ऑफ़लाइन परामर्श के विज़िटर सीधे डेटाबेस में जोड़ें:
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[1, 5, 10, 25, 50].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setManualCount(preset)}
                          className={`px-2.5 py-1 rounded-lg font-mono font-bold transition cursor-pointer ${
                            manualCount === preset
                              ? 'bg-emerald-500 text-stone-950'
                              : 'bg-stone-900 text-amber-300 border border-stone-700 hover:bg-stone-800'
                          }`}
                        >
                          +{preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                        विज़िटर संख्या (Count) *
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={10000}
                        required
                        value={manualCount}
                        onChange={(e) => setManualCount(Math.max(1, Number(e.target.value) || 1))}
                        className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-stone-100 font-mono focus:border-emerald-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                        स्रोत / विवरण (Note)
                      </label>
                      <input
                        type="text"
                        value={manualNote}
                        onChange={(e) => setManualNote(e.target.value)}
                        placeholder="Jaipur Clinic Walk-in"
                        className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-stone-100 focus:border-emerald-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                        डिवाइस (Device)
                      </label>
                      <select
                        value={manualDevice}
                        onChange={(e) => setManualDevice(e.target.value as 'Mobile' | 'Desktop' | 'Tablet')}
                        className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-stone-100 focus:border-emerald-500 outline-none"
                      >
                        <option value="Mobile">Mobile</option>
                        <option value="Desktop">Desktop</option>
                        <option value="Tablet">Tablet</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                        भाषा (Language)
                      </label>
                      <select
                        value={manualLang}
                        onChange={(e) => setManualLang(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-stone-100 focus:border-emerald-500 outline-none"
                      >
                        <option value="hi">Hindi (hi)</option>
                        <option value="en-us">English US (en-us)</option>
                        <option value="en-gb">English UK (en-gb)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-4 text-stone-300">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={manualCountAsUnique}
                          onChange={(e) => setManualCountAsUnique(e.target.checked)}
                          className="rounded accent-emerald-500"
                        />
                        <span>अद्वितीय यूज़र (Unique Visitors) में जोड़ें</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={manualIncludeToday}
                          onChange={(e) => setManualIncludeToday(e.target.checked)}
                          className="rounded accent-emerald-500"
                        />
                        <span>आज की विज़िट्स में जोड़ें</span>
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={counterSaving}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-extrabold transition cursor-pointer disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{counterSaving ? 'जोड़ रहा है...' : `+${manualCount} डेटाबेस में जोड़ें`}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <form
                  onSubmit={handleUpdateCountersSubmit}
                  className="bg-stone-950/80 border border-stone-800 rounded-xl p-4 space-y-4 text-xs"
                >
                  <p className="font-bold text-amber-300">
                    यहाँ से आप डेटाबेस (`visitor_analytics.json`) के काउंटर नंबर सीधे अपडेट कर सकते हैं (न्यूनतम बेसलाइन 1005):
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                        कुल विज़िट्स (Total Visits, min 1005)
                      </label>
                      <input
                        type="number"
                        min={1005}
                        required
                        value={editTotalVisits}
                        onChange={(e) => setEditTotalVisits(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-amber-300 font-mono font-bold focus:border-amber-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                        अद्वितीय यूज़र (Unique Visitors)
                      </label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={editUniqueVisitors}
                        onChange={(e) => setEditUniqueVisitors(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-emerald-300 font-mono font-bold focus:border-amber-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                        आज की विज़िट्स (Today&apos;s Visits)
                      </label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={editTodayVisits}
                        onChange={(e) => setEditTodayVisits(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-blue-300 font-mono font-bold focus:border-amber-500 outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={counterSaving}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold transition cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>{counterSaving ? 'सेव हो रहा है...' : 'काउंटर अपडेट सेव करें'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Expandable Visitor Analytics Breakdown */}
          {showVisitorDetails && (
            <div className="mt-5 pt-5 border-t border-stone-800 grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
              {/* Device Breakdown */}
              <div className="bg-stone-950/70 border border-stone-800 rounded-xl p-4 space-y-3">
                <h3 className="font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  <span>डिवाइस अनुसार विज़िट्स (Devices)</span>
                </h3>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-stone-900 p-2.5 rounded-lg border border-stone-800">
                    <Smartphone className="w-4 h-4 mx-auto text-amber-400 mb-1" />
                    <div className="font-bold text-sm text-white">{visitorStats.deviceBreakdown.mobile}</div>
                    <div className="text-[10px] text-stone-400">Mobile</div>
                  </div>
                  <div className="bg-stone-900 p-2.5 rounded-lg border border-stone-800">
                    <Monitor className="w-4 h-4 mx-auto text-blue-400 mb-1" />
                    <div className="font-bold text-sm text-white">{visitorStats.deviceBreakdown.desktop}</div>
                    <div className="text-[10px] text-stone-400">Desktop</div>
                  </div>
                  <div className="bg-stone-900 p-2.5 rounded-lg border border-stone-800">
                    <span className="text-sm block mb-0.5">📟</span>
                    <div className="font-bold text-sm text-white">{visitorStats.deviceBreakdown.tablet}</div>
                    <div className="text-[10px] text-stone-400">Tablet</div>
                  </div>
                </div>

                {visitorStats.languageBreakdown && Object.keys(visitorStats.languageBreakdown).length > 0 && (
                  <div className="pt-2 border-t border-stone-800">
                    <div className="text-[11px] font-bold text-stone-400 mb-2">भाषा अनुसार ट्रैफ़िक:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(visitorStats.languageBreakdown)
                        .sort((a, b) => b[1] - a[1])
                        .map(([langKey, count]) => (
                          <span
                            key={langKey}
                            className="px-2 py-0.5 rounded bg-stone-900 border border-stone-800 text-stone-300 font-mono text-[11px]"
                          >
                            {langKey.toUpperCase()}: <strong className="text-amber-300">{count}</strong>
                          </span>
                        ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Recent Visits Log */}
              <div className="lg:col-span-2 bg-stone-950/70 border border-stone-800 rounded-xl p-4 space-y-2.5">
                <h3 className="font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-4 h-4" />
                  <span>हाल की वास्तविक विज़िट्स (Recent Live Hits)</span>
                </h3>
                {visitorStats.recentVisits && visitorStats.recentVisits.length > 0 ? (
                  <div className="max-h-48 overflow-y-auto divide-y divide-stone-800/70 pr-1">
                    {visitorStats.recentVisits.map((v) => (
                      <div key={v.id} className="py-2 flex items-center justify-between gap-3 text-[11px]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="px-1.5 py-0.5 rounded bg-stone-800 text-amber-300 font-mono shrink-0">
                            {v.lang.toUpperCase()}
                          </span>
                          <span className="font-mono text-stone-200 truncate">{v.path || '/'}</span>
                        </div>
                        <div className="flex items-center gap-3 text-stone-400 shrink-0">
                          <span>{v.device}</span>
                          <span className="font-mono text-stone-500">
                            {new Date(v.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-stone-500 text-xs py-4">अभी तक कोई हाल की विज़िट लॉग दर्ज नहीं है।</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Pending Reviews Alert Banner */}
        {stats.pendingReviews > 0 && (
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-950/80 via-stone-900 to-emerald-950/50 border-2 border-amber-500/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
                <MessageSquare className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-sm sm:text-base text-amber-200">
                  ⏳ {stats.pendingReviews} नई ग्राहक समीक्षा अनुमोदन (Approval) के लिए प्रतीक्षारत है!
                </h3>
                <p className="text-xs text-stone-300 mt-0.5">
                  विज़िटर्स द्वारा "✍️ समीक्षा लेख" फॉर्म से भेजी गई समीक्षाएँ आपकी स्वीकृति के बाद वेबसाइट पर लाइव होंगी।
                </p>
              </div>
            </div>

            <button
              onClick={() => setViewMode('reviews')}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-extrabold text-xs transition shadow-md cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" />
              <span>जाँचें व अनुमोदित करें (Review & Approve)</span>
            </button>
          </div>
        )}

        {/* Quick Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-stone-900 via-stone-900 to-amber-950/40 border border-stone-800">
          <div>
            <h2 className="text-base font-serif font-bold text-stone-100 flex items-center gap-2">
              <span>त्वरित CMS कार्य (Quick Actions)</span>
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              समीक्षाएं अनुमोदित करें, नया पेज बनाएं, फोटो/वीडियो अपलोड करें या डेटाबेस बैकअप डाउनलोड करें
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setViewMode('reviews')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/70 border border-emerald-500/40 text-emerald-300 font-bold text-xs transition cursor-pointer shadow-sm"
            >
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>✍️ समीक्षा लेख व अनुमोदन</span>
              {stats.pendingReviews > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-stone-950 font-extrabold text-[10px]">
                  {stats.pendingReviews}
                </span>
              )}
            </button>

            <button
              onClick={() => setViewMode('duplicates')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-purple-950/60 hover:bg-purple-900/60 border border-purple-500/40 text-purple-300 font-bold text-xs transition cursor-pointer shadow-sm"
              title="प्रमाण-पत्र, फ़ोटो एवं डुप्लीकेट क्लीनर"
            >
              <Copy className="w-4 h-4 text-purple-400" />
              <span>प्रमाण-पत्र व डुप्लीकेट क्लीनर</span>
            </button>

            <button
              onClick={() => setViewMode('seo')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs transition cursor-pointer shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>SEO व गूगल इंडेक्सिंग</span>
            </button>

            <button
              onClick={() => setViewMode('settings')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-semibold text-xs transition cursor-pointer shadow-sm"
            >
              <Settings className="w-4 h-4 text-amber-400" />
              <span>सेटिंग्स व बैकअप</span>
            </button>

            <button
              onClick={() => setViewMode('media')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-semibold text-xs transition cursor-pointer shadow-sm"
            >
              <FolderOpen className="w-4 h-4 text-purple-400" />
              <span>मीडिया लाइब्रेरी</span>
            </button>

            <button
              onClick={handleCreateNewPage}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 font-bold text-xs transition shadow-lg shadow-amber-950/50 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>नया पेज बनाएँ (Create Page)</span>
            </button>
          </div>
        </div>

        {/* All Website Pages Editing Notice */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-950/60 via-stone-900 to-amber-900/30 border border-amber-500/30 text-xs text-stone-200 flex items-start gap-3.5 shadow-sm">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-amber-300 text-sm">
              ✨ वेबसाइट के सभी पृष्ठ एवं अनुभाग अब सीधे एडमिन पैनल से संपादन योग्य हैं!
            </p>
            <p className="text-stone-300 leading-relaxed text-xs">
              आप मुख्य पृष्ठ (Hero Banner, कलाई घड़ी विश्लेषण, सॉल्ट थेरेपी, सर्टिफिकेट्स, टैरिफ), 5 विस्तृत पृष्ठों और 16 दिव्य सेवाओं में से किसी भी पेज पर <strong className="text-amber-200">"संपादित करें"</strong> दबाकर उसके टेक्स्ट, फोटो, वीडियो और लिंक को अपनी पसंद से बदल सकते हैं।
            </p>
          </div>
        </div>

        {/* Website Pages Management Table */}
        <div className="bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden shadow-sm">
          {/* Table Header & Controls */}
          <div className="p-5 border-b border-stone-800 flex flex-wrap items-center justify-between gap-4 bg-stone-950/40">
            <div>
              <h3 className="font-serif font-bold text-base text-stone-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-400" />
                सभी वेबसाइट पेज ({filteredPages.length})
              </h3>
              <p className="text-xs text-stone-400 mt-0.5">
                वेबसाइट के किसी भी भाग के टेक्स्ट, फोटो या वीडियो को संपादित करने के लिए नीचे सूची से चुनें
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-[200px]">
                <Search className="w-4 h-4 text-stone-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="शीर्षक, स्लग या 'Watch', 'घड़ी' खोजें..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-stone-950 border border-stone-800 text-xs text-stone-200 placeholder-stone-500 focus:border-amber-500 outline-none"
                />
              </div>

              <div className="flex items-center gap-1 bg-stone-950 p-1 rounded-xl border border-stone-800 text-xs">
                <button
                  onClick={() => setFilterStatus('all')}
                  className={`px-3 py-1 rounded-lg transition ${
                    filterStatus === 'all'
                      ? 'bg-amber-600 text-stone-950 font-semibold'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  सभी ({pagesList.length})
                </button>
                <button
                  onClick={() => setFilterStatus('published')}
                  className={`px-3 py-1 rounded-lg transition ${
                    filterStatus === 'published'
                      ? 'bg-amber-600 text-stone-950 font-semibold'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  प्रकाशित ({pagesList.filter((p) => p.status === 'published').length})
                </button>
                <button
                  onClick={() => setFilterStatus('draft')}
                  className={`px-3 py-1 rounded-lg transition ${
                    filterStatus === 'draft'
                      ? 'bg-amber-600 text-stone-950 font-semibold'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  ड्राफ्ट ({pagesList.filter((p) => p.status === 'draft').length})
                </button>
              </div>

              <button
                onClick={loadDashboardData}
                className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 transition"
                title="रिफ्रेश करें"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="px-5 pt-3 pb-3 border-b border-stone-800/80 flex items-center gap-2 overflow-x-auto scrollbar-none bg-stone-950/20">
            <button
              onClick={() => setFilterCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                filterCategory === 'all'
                  ? 'bg-amber-600 text-stone-950 shadow'
                  : 'bg-stone-900 text-stone-400 hover:text-stone-200 hover:bg-stone-800'
              }`}
            >
              <span>🌟 सभी पृष्ठ</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/20 font-mono">
                {pagesList.length}
              </span>
            </button>
            <button
              onClick={() => setFilterCategory('homepage')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                filterCategory === 'homepage'
                  ? 'bg-amber-600 text-stone-950 shadow'
                  : 'bg-stone-900 text-stone-400 hover:text-stone-200 hover:bg-stone-800'
              }`}
            >
              <span>🏡 मुख्य पृष्ठ अनुभाग</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/20 font-mono">
                {homepageCount}
              </span>
            </button>
            <button
              onClick={() => setFilterCategory('dedicated')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                filterCategory === 'dedicated'
                  ? 'bg-amber-600 text-stone-950 shadow'
                  : 'bg-stone-900 text-stone-400 hover:text-stone-200 hover:bg-stone-800'
              }`}
            >
              <span>📜 5 विस्तृत पृष्ठ</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/20 font-mono">
                {dedicatedCount}
              </span>
            </button>
            <button
              onClick={() => setFilterCategory('service')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                filterCategory === 'service'
                  ? 'bg-amber-600 text-stone-950 shadow'
                  : 'bg-stone-900 text-stone-400 hover:text-stone-200 hover:bg-stone-800'
              }`}
            >
              <span>🔮 16 वैदिक सेवाएँ</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/20 font-mono">
                {serviceCount}
              </span>
            </button>
            <button
              onClick={() => setFilterCategory('custom')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                filterCategory === 'custom'
                  ? 'bg-amber-600 text-stone-950 shadow'
                  : 'bg-stone-900 text-stone-400 hover:text-stone-200 hover:bg-stone-800'
              }`}
            >
              <span>✨ कस्टम पेजेस</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/20 font-mono">
                {customCount}
              </span>
            </button>

            <div className="w-[1px] h-5 bg-stone-800 mx-1 shrink-0" />

            {/* Media Filter Tabs */}
            <button
              onClick={() => setFilterMediaType(filterMediaType === 'photos' ? 'all' : 'photos')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                filterMediaType === 'photos'
                  ? 'bg-amber-400 text-stone-950 font-bold shadow'
                  : 'bg-stone-950 text-amber-300/80 hover:text-amber-200 border border-amber-500/30'
              }`}
              title="केवल फोटो वाले पृष्ठ दिखाएँ"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>फोटो वाले पेज</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/30 font-mono">
                {withPhotosCount}
              </span>
            </button>

            <button
              onClick={() => setFilterMediaType(filterMediaType === 'videos' ? 'all' : 'videos')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                filterMediaType === 'videos'
                  ? 'bg-purple-400 text-stone-950 font-bold shadow'
                  : 'bg-stone-950 text-purple-300/80 hover:text-purple-200 border border-purple-500/30'
              }`}
              title="केवल वीडियो वाले पृष्ठ दिखाएँ"
            >
              <Video className="w-3.5 h-3.5" />
              <span>वीडियो वाले पेज</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/30 font-mono">
                {withVideosCount}
              </span>
            </button>
          </div>

          {/* Table List */}
          {loading ? (
            <div className="py-16 text-center text-stone-500 text-xs">
              डेटाबेस से पेज लोड हो रहे हैं...
            </div>
          ) : filteredPages.length === 0 ? (
            <div className="py-16 text-center text-stone-500">
              <FileText className="w-10 h-10 text-stone-700 mx-auto mb-2" />
              <p className="text-sm font-medium text-stone-300">कोई पेज नहीं मिला</p>
              <p className="text-xs text-stone-500 mt-1">
                {searchQuery
                  ? 'आपकी खोज के अनुसार कोई पेज उपलब्ध नहीं है।'
                  : 'नया पेज बनाएँ बटन दबाकर अपना पहला वैदिक पेज तैयार करें।'}
              </p>
              <button
                onClick={handleCreateNewPage}
                className="mt-4 px-4 py-2 rounded-xl bg-amber-600 text-stone-950 font-bold text-xs"
              >
                नया पेज बनाएँ
              </button>
            </div>
          ) : (
            <div className="divide-y divide-stone-800/80">
              {filteredPages.map((page) => {
                const media = getPageMediaSummary(page);
                return (
                <div
                  key={page.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-950/40 transition group"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Category Badge */}
                      {page.category === 'homepage' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950/80 text-amber-300 border border-amber-500/40">
                          🏡 मुख्य पृष्ठ अनुभाग
                        </span>
                      ) : page.category === 'dedicated' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-950/80 text-purple-300 border border-purple-500/40">
                          📜 मुख्य विस्तृत पृष्ठ
                        </span>
                      ) : page.category === 'service' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-950/80 text-blue-300 border border-blue-500/40">
                          🔮 वैदिक सेवा पृष्ठ
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
                          ✨ कस्टम CMS पेज
                        </span>
                      )}

                      <h4 className="font-semibold text-stone-100 text-sm truncate">
                        {page.titleHi || page.title}
                      </h4>

                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          page.status === 'published'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/50'
                            : 'bg-amber-950 text-amber-300 border border-amber-800/50'
                        }`}
                      >
                        {page.status === 'published' ? 'लाइव प्रकाशित' : 'ड्राफ्ट (Draft)'}
                      </span>
                    </div>

                    {page.titleHi && page.title !== page.titleHi && (
                      <p className="text-xs text-stone-400 truncate">
                        {page.title}
                      </p>
                    )}

                    {/* Media & Content Breakdown Badges */}
                    <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                      {media.photoCount > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-950/60 text-amber-300 border border-amber-700/40" title={`${media.photoCount} चित्र / फोटो संलग्न हैं`}>
                          <ImageIcon className="w-3 h-3 text-amber-400" />
                          <span>{media.photoCount} फोटो</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] text-stone-500 bg-stone-950 border border-stone-800">
                          0 फोटो
                        </span>
                      )}

                      {media.videoCount > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-purple-950/70 text-purple-300 border border-purple-700/40" title={`${media.videoCount} वीडियो प्लेयर जुड़े हैं`}>
                          <Video className="w-3 h-3 text-purple-400" />
                          <span>{media.videoCount} वीडियो</span>
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] text-stone-400 bg-stone-950 border border-stone-800" title={`${media.words} शब्द / ${media.textBlocks} टेक्स्ट खंड`}>
                        <FileText className="w-3 h-3 text-stone-500" />
                        <span>{media.words} शब्द</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-stone-500 pt-0.5 flex-wrap">
                      <span className="font-mono text-amber-400/80">
                        {page.category === 'homepage'
                          ? `#${page.sectionId || page.slug}`
                          : page.category === 'dedicated' || page.category === 'service'
                          ? `/${page.slug}`
                          : `/pages/${page.slug}`}
                      </span>
                      <span>·</span>
                      <span>{page.blocks?.length || 0} ब्लॉक्स</span>
                      <span>·</span>
                      <span>अपडेट: {new Date(page.updatedAt).toLocaleDateString()}</span>
                      {page.viewCount !== undefined && (
                        <>
                          <span>·</span>
                          <span>{page.viewCount} व्यूज़</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        if (page.category === 'homepage') {
                          onViewLivePage(page.sectionId || page.slug);
                        } else if (page.category === 'dedicated' || page.category === 'service') {
                          onViewLivePage(page.slug);
                        } else {
                          onViewLivePage(`pages/${page.slug}`);
                        }
                      }}
                      className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 transition cursor-pointer"
                      title="वेबसाइट पर देखें"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleEditPage(page)}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 font-bold text-xs transition cursor-pointer shadow-sm"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>संपादित करें</span>
                    </button>

                    {!page.isSystemPage && (
                      <button
                        onClick={() => handleDuplicatePage(page)}
                        className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 transition cursor-pointer"
                        title="पेज की प्रतिलिपि (Duplicate) बनाएं"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      onClick={() => handleDeletePage(page)}
                      disabled={page.isSystemPage}
                      className={`p-2 rounded-xl transition ${
                        page.isSystemPage
                          ? 'bg-stone-900 text-stone-600 cursor-not-allowed opacity-40'
                          : 'bg-stone-800 hover:bg-red-950 text-stone-400 hover:text-red-400 cursor-pointer'
                      }`}
                      title={
                        page.isSystemPage
                          ? 'मुख्य वेबसाइट का अनिवार्य पृष्ठ (हटाया नहीं जा सकता)'
                          : 'पेज डिलीट करें'
                      }
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
            </div>
          )}
        </div>
      </main>

      {/* Yes / No Delete Confirmation Modal for Pages */}
      <ConfirmDeleteModal
        isOpen={Boolean(pageToDelete)}
        title="पेज हटाने की पुष्टि करें (Confirm Page Deletion)"
        message={`क्या आप वाकई पृष्ठ "${pageToDelete?.title}" को स्थायी रूप से हटाना चाहते हैं?`}
        subMessage="यह क्रिया अपरिवर्तनीय है। हटाने के बाद यह पृष्ठ और इसके सभी ब्लॉक वेबसाइट से हमेशा के लिए हट जाएंगे।"
        itemDetails={[
          { label: 'पेज शीर्षक (Title)', value: pageToDelete?.title || '' },
          { label: 'URL स्लग (Slug)', value: `/pages/${pageToDelete?.slug || ''}` },
          { label: 'स्थिति (Status)', value: pageToDelete?.status || 'draft' }
        ]}
        confirmText="हाँ, हटाएं (Yes, Delete)"
        cancelText="नहीं, रद्द करें (No, Cancel)"
        isDestructive={true}
        loading={deleteLoading}
        onConfirm={handleConfirmDeletePage}
        onCancel={() => setPageToDelete(null)}
      />
    </div>
  );
};

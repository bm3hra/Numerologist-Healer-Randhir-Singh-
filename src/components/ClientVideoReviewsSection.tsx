import React, { useRef, useState, useEffect } from 'react';
import {
  Play,
  Pause,
  Star,
  Volume2,
  VolumeX,
  Maximize2,
  X,
  FileText,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Calendar,
  Video
} from 'lucide-react';
import { Language } from '../types';

export interface ClientVideoStory {
  id: string;
  clientNameEn: string;
  clientNameHi: string;
  videoSrc: string;
  duration: string;
  rating: number;
  languageLabelEn: string;
  languageLabelHi: string;
  categoriesEn: string[];
  categoriesHi: string[];
  headlineEn: string;
  headlineHi: string;
  beforeEn: string;
  beforeHi: string;
  healingEn: string;
  healingHi: string;
  outcomeEn: string;
  outcomeHi: string;
  keyMetricLabelEn: string;
  keyMetricLabelHi: string;
  keyMetricValue: string;
  transcriptEn: string;
  transcriptHi: string;
}

const CLIENT_VIDEO_STORIES: ClientVideoStory[] = [
  {
    id: 'kriti-awasthi-healing',
    clientNameEn: 'Kriti Awasthi',
    clientNameHi: 'कृति अवस्थी',
    videoSrc: '/assets/aistudio/Randhir_b975cf82.mp4',
    duration: '01:08',
    rating: 5,
    languageLabelEn: 'Hindi / Hinglish',
    languageLabelHi: 'हिन्दी',
    categoriesEn: ['Energy Healing', 'Tailbone & Spine Relief', 'Height Healing'],
    categoriesHi: ['एनर्जी हीलिंग', 'टेलबोन व रीढ़ दर्द से राहत', 'हाइट हीलिंग'],
    headlineEn:
      'Complete relief from severe tailbone & spine pain — and a 2 cm improvement in height through Randhir Ji’s healing.',
    headlineHi:
      'टेलबोन व रीढ़ के तेज दर्द से पूर्ण राहत और रणधीर जी की हीलिंग से हाइट में 2 सेंटीमीटर का सुधार।',
    beforeEn:
      'Experienced severe tailbone and spinal pain that made sitting, standing, or walking extremely difficult.',
    beforeHi:
      'टेलबोन और रीढ़ (स्पाइन) में अत्यंत तेज दर्द के कारण बैठना, खड़ा होना और चलना भी बेहद कठिन हो गया था।',
    healingEn:
      'Received personalized consultation and dedicated distance energy healing from Randhir Singh Ji for both spinal recovery and height growth.',
    healingHi:
      'रणधीर सिंह जी से व्यक्तिगत परामर्श तथा रीढ़ की समस्या व हाइट वृद्धि दोनों के लिए विशेष हीलिंग प्राप्त की।',
    outcomeEn:
      'Now sits and walks effortlessly with zero pain — even fully enjoyed a recent family wedding — along with a noticeable 2 cm increase in height.',
    outcomeHi:
      'आज बिना किसी परेशानी के आसानी से बैठ व चल पा रही हैं, घर की शादी का पूरा आनंद लिया, और हाइट में भी 2 सेंटीमीटर की वृद्धि हुई।',
    keyMetricLabelEn: 'Recorded Results',
    keyMetricLabelHi: 'प्राप्त परिणाम',
    keyMetricValue: 'Pain-Free Mobility · +2 cm Height',
    transcriptEn:
      '“Hello, good morning. My name is Kriti Awasthi. I took a consultation from Randhir uncle. First, I had a major problem in my tailbone and very severe pain in my spine — I could neither sit, nor stand, nor walk properly. Today, I can sit and walk easily with no discomfort at all; my pain has completely healed. Even recently there was a wedding in our family, and I enjoyed it fully. There is so much relief. Randhir uncle also sent me healing for height, and there has been a 2 cm improvement in my height as well. Thank you so much, uncle — I have received immense relief in both my pain and my height from your healing. Today I am very, very happy.”',
    transcriptHi:
      '“हेलो, गुड मॉर्निंग। मेरा नाम कृति अवस्थी है। मैंने रणधीर अंकल से कंसल्टेशन ली थी। एक तो मेरे टेलबोन में बहुत प्रॉब्लम थी, स्पाइन में बहुत तेज पेन था — मैं न बैठ पाती थी, न खड़ी हो पाती थी, न चल पाती थी। आज मैं आसानी से बैठ पा रही हूँ, चल पा रही हूँ, कोई दिक्कत नहीं है, मेरा पेन बिल्कुल सही हो गया है। अभी हमारे घर में एक शादी थी, वह भी मैंने पूरी तरह एन्जॉय करी है। रणधीर अंकल ने मुझे हाइट के लिए भी हीलिंग सेंड करी थी और मेरी हाइट में 2 सेंटीमीटर का इम्प्रूवमेंट हुआ है। थैंक यू सो मच अंकल, आपकी हीलिंग से मुझे पेन और हाइट दोनों में बहुत लाभ मिला है। आज मैं बहुत खुश हूँ।”'
  }
];

interface ClientVideoReviewsSectionProps {
  lang: Language;
  onOpenBooking: (serviceName?: string) => void;
}

export const ClientVideoReviewsSection: React.FC<ClientVideoReviewsSectionProps> = ({
  lang,
  onOpenBooking
}) => {
  const isHi = lang === 'hi';
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [theaterStory, setTheaterStory] = useState<ClientVideoStory | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const activeStory = CLIENT_VIDEO_STORIES[activeIndex] || CLIENT_VIDEO_STORIES[0];

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTheaterStory(null);
      }
    };
    if (theaterStory) {
      window.addEventListener('keydown', handleEsc);
    }
    return () => window.removeEventListener('keydown', handleEsc);
  }, [theaterStory]);

  const handleTogglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  };

  const handleToggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  const handleOpenTheater = (story: ClientVideoStory) => {
    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
    setTheaterStory(story);
  };

  const whatsappShareVideoUrl =
    'https://wa.me/919509593150?text=' +
    encodeURIComponent(
      isHi
        ? 'नमस्ते रणधीर जी, मैं अपना वीडियो अनुभव (Client Video Review) वेबसाइट पर साझा करना चाहता/चाहती हूँ।'
        : 'Hello Randhir Ji, I would like to share my Client Video Review & Story for your website.'
    );

  return (
    <section
      id="video-reviews"
      className="relative py-10 sm:py-14 bg-[#faf6ee] border-b border-amber-200/80 scroll-mt-20"
    >
      {/* Direct jump anchors */}
      <div id="client-video-reviews" className="absolute -top-20 left-0 pointer-events-none" />
      <div id="video-stories" className="absolute -top-20 left-0 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Header */}
        <div className="max-w-3xl mx-auto text-center mb-8 sm:mb-10">
          <p className="text-xs font-semibold tracking-wide text-[#6b3a1e] mb-2">
            {isHi
              ? 'वास्तविक वीडियो अनुभव · प्रत्यक्ष परिणाम · सत्यापित जातक'
              : 'Authentic Video Testimonials · Direct Client Voices · Verified Stories'}
          </p>
          <h2
            className="font-sacred text-3xl sm:text-4xl lg:text-5xl font-extrabold text-stone-900 tracking-tight leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {isHi ? 'ग्राहकों के वीडियो अनुभव एवं कहानियाँ' : 'Client Video Reviews & Stories'}
          </h2>
          <p className="text-sm sm:text-base text-stone-600 mt-3 max-w-2xl mx-auto leading-relaxed">
            {isHi
              ? 'रणधीर सिंह जी के परामर्श एवं ऊर्जा हीलिंग से लाभान्वित जातकों की वास्तविक वीडियो कहानियाँ उन्हीं के शब्दों में सुनें।'
              : 'Hear directly from clients sharing their genuine recovery, relief, and personal transformation after consulting with Randhir Singh Ji.'}
          </p>
        </div>

        {/* Multi-story selector bar (automatically shown as more client videos are added) */}
        {CLIENT_VIDEO_STORIES.length > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
            {CLIENT_VIDEO_STORIES.map((story, idx) => (
              <button
                key={story.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setIsPlaying(false);
                  setShowTranscript(false);
                }}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  idx === activeIndex
                    ? 'bg-[#6b3a1e] text-amber-50'
                    : 'bg-white text-stone-700 border border-amber-200 hover:bg-amber-50'
                }`}
              >
                {String(idx + 1).padStart(2, '0')}. {isHi ? story.clientNameHi : story.clientNameEn}
              </button>
            ))}
          </div>
        )}

        {/* Featured Video Story Spotlight (Single-elevation surface, balanced 2-column split) */}
        <article className="bg-white rounded-2xl border border-amber-200/90 shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Column: Portrait Video Stage */}
            <div className="lg:col-span-5 bg-stone-950 p-5 sm:p-7 flex flex-col items-center justify-center">
              <div className="relative w-full max-w-[320px] aspect-[9/16] rounded-xl overflow-hidden bg-black border border-amber-500/25 shadow-lg">
                <video
                  ref={videoRef}
                  key={activeStory.videoSrc}
                  src={activeStory.videoSrc}
                  controls
                  playsInline
                  preload="metadata"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  className="w-full h-full object-cover bg-black"
                  aria-label={
                    isHi
                      ? `${activeStory.clientNameHi} का वीडियो अनुभव`
                      : `Video testimonial from ${activeStory.clientNameEn}`
                  }
                >
                  {isHi
                    ? 'आपका ब्राउज़र वीडियो प्लेबैक का समर्थन नहीं करता।'
                    : 'Your browser does not support HTML5 video playback.'}
                </video>

                {/* Subtle play affordance overlay when paused at start */}
                {!isPlaying && (
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label={isHi ? 'वीडियो चलाएँ' : 'Play client video review'}
                    className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-black/75 via-black/25 to-black/15 transition-opacity hover:bg-black/35 cursor-pointer group"
                  >
                    <span className="w-16 h-16 rounded-full bg-[#6b3a1e]/95 group-hover:bg-[#522b14] text-amber-50 border-2 border-amber-300/80 flex items-center justify-center shadow-xl transition-transform group-hover:scale-105">
                      <Play className="w-7 h-7 fill-amber-100 text-amber-100 ml-0.5" />
                    </span>
                    <span className="mt-3 text-xs font-semibold text-amber-50 tracking-wide">
                      {isHi ? 'वीडियो कहानी देखें' : 'Watch Client Story'}
                    </span>
                    <span className="mt-1 text-[11px] text-amber-200/90 tabular-nums">
                      {activeStory.duration} · {isHi ? activeStory.languageLabelHi : activeStory.languageLabelEn}
                    </span>
                  </button>
                )}
              </div>

              {/* Clean Video Control Bar beneath frame */}
              <div className="w-full max-w-[320px] mt-4 flex items-center justify-between gap-2 text-xs text-stone-300">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-amber-100 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5 text-amber-300" />
                        <span>{isHi ? 'रोकें' : 'Pause'}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-amber-300" />
                        <span>{isHi ? 'चलाएँ' : 'Play'}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                    className="p-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 transition-colors shrink-0 cursor-pointer"
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenTheater(activeStory)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-amber-200 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>{isHi ? 'बड़ी स्क्रीन' : 'Theater View'}</span>
                </button>
              </div>
            </div>

            {/* Right Column: Story Details, Concrete Outcomes & Transcript */}
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-6">
                {/* Quiet unboxed metadata header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-100">
                  <div>
                    <div className="text-xs font-medium text-stone-500 mb-1">
                      {isHi ? 'सत्यापित वीडियो कहानी · क्रमांक 01' : 'Verified Video Story · Story 01'}
                    </div>
                    <h3 className="font-sacred text-2xl sm:text-3xl font-bold text-stone-900">
                      {isHi ? activeStory.clientNameHi : activeStory.clientNameEn}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-xs text-stone-600">
                      {(isHi ? activeStory.categoriesHi : activeStory.categoriesEn).map((cat, i) => (
                        <React.Fragment key={cat}>
                          {i > 0 && <span aria-hidden="true" className="text-stone-400">·</span>}
                          <span>{cat}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  {/* Rating summary (tabular numerals, no badge clutter) */}
                  <div className="flex flex-col items-start sm:items-end">
                    <div className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < activeStory.rating
                              ? 'fill-amber-500 text-amber-500'
                              : 'text-stone-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-stone-500 tabular-nums mt-1">
                      {activeStory.rating}.0 / 5.0 · {activeStory.duration}
                    </span>
                  </div>
                </div>

                {/* Main Pull-Quote Headline */}
                <blockquote className="text-lg sm:text-xl font-sacred font-semibold text-stone-900 leading-snug">
                  “{isHi ? activeStory.headlineHi : activeStory.headlineEn}”
                </blockquote>

                {/* Structured Before -> Healing -> Outcome Progression */}
                <div className="divide-y divide-amber-100 border-t border-b border-amber-100">
                  <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4">
                    <div className="sm:col-span-4 text-xs font-semibold text-[#6b3a1e]">
                      {isHi ? '01. पूर्व स्थिति' : '01. Before Consultation'}
                    </div>
                    <p className="sm:col-span-8 text-sm text-stone-700 leading-relaxed">
                      {isHi ? activeStory.beforeHi : activeStory.beforeEn}
                    </p>
                  </div>

                  <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4">
                    <div className="sm:col-span-4 text-xs font-semibold text-[#6b3a1e]">
                      {isHi ? '02. उपचार एवं हीलिंग' : '02. Guidance & Healing'}
                    </div>
                    <p className="sm:col-span-8 text-sm text-stone-700 leading-relaxed">
                      {isHi ? activeStory.healingHi : activeStory.healingEn}
                    </p>
                  </div>

                  <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4">
                    <div className="sm:col-span-4 text-xs font-semibold text-[#6b3a1e]">
                      {isHi ? '03. प्राप्त परिणाम' : '03. Transformational Outcome'}
                    </div>
                    <p className="sm:col-span-8 text-sm text-stone-700 leading-relaxed">
                      {isHi ? activeStory.outcomeHi : activeStory.outcomeEn}
                    </p>
                  </div>
                </div>

                {/* Key Outcome Summary Line + Transcript Toggle */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-stone-600">
                    <span className="font-semibold text-stone-900">
                      {isHi ? activeStory.keyMetricLabelHi : activeStory.keyMetricLabelEn}:
                    </span>{' '}
                    <span className="tabular-nums font-medium text-[#6b3a1e]">
                      {activeStory.keyMetricValue}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowTranscript((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6b3a1e] hover:text-[#522b14] transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>
                      {showTranscript
                        ? isHi
                          ? 'वीडियो विवरण छिपाएँ'
                          : 'Hide Video Transcript'
                        : isHi
                        ? 'पूरा वीडियो विवरण पढ़ें'
                        : 'Read Full Transcript'}
                    </span>
                    {showTranscript ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {showTranscript && (
                  <div className="p-4 rounded-xl bg-[#faf6ee] border border-amber-200/80 text-sm text-stone-700 leading-relaxed">
                    <p>{isHi ? activeStory.transcriptHi : activeStory.transcriptEn}</p>
                  </div>
                )}
              </div>

              {/* Action Row */}
              <div className="pt-4 border-t border-amber-100 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenBooking('Energy & Distance Healing Consultation')}
                  className="inline-flex items-center justify-center gap-2 bg-[#6b3a1e] hover:bg-[#522b14] text-amber-50 font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-amber-200" />
                  <span>{isHi ? 'हीलिंग परामर्श बुक करें' : 'Book Healing Consultation'}</span>
                </button>

                <a
                  href={whatsappShareVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-amber-50 text-stone-800 border border-stone-300 hover:border-[#6b3a1e] font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <Video className="w-4 h-4 text-[#6b3a1e]" />
                  <span>{isHi ? 'अपनी वीडियो कहानी भेजें' : 'Submit Your Video Story'}</span>
                </a>
              </div>
            </div>
          </div>
        </article>

        {/* Quiet Community Invitation Strip below the featured story */}
        <div className="mt-6 pt-5 border-t border-amber-200/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="text-xs sm:text-sm text-stone-600 max-w-2xl">
            <span className="font-semibold text-stone-900">
              {isHi
                ? 'क्या आपको भी रणधीर सिंह जी के मार्गदर्शन या हीलिंग से लाभ मिला है?'
                : 'Experienced positive results from Randhir Singh Ji’s consultation or healing?'}
            </span>{' '}
            <span>
              {isHi
                ? 'अपना 1 मिनट का वीडियो अनुभव व्हाट्सएप (+91-9509593150) पर साझा करें ताकि अन्य साधकों को प्रेरणा मिल सके।'
                : 'Share a short 1-minute video story on WhatsApp (+91-9509593150) to be featured in this section.'}
            </span>
          </div>

          <a
            href={whatsappShareVideoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{isHi ? 'व्हाट्सएप पर वीडियो भेजें' : 'Send Video on WhatsApp'}</span>
          </a>
        </div>
      </div>

      {/* Theater Lightbox Modal for distraction-free viewing */}
      {theaterStory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isHi ? 'वीडियो थियेटर दृश्य' : 'Client video testimonial theater view'}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTheaterStory(null);
          }}
        >
          <div className="relative w-full max-w-md bg-stone-950 rounded-2xl border border-amber-500/40 overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-800">
              <div className="min-w-0">
                <div className="text-sm font-bold text-amber-100 truncate">
                  {isHi ? theaterStory.clientNameHi : theaterStory.clientNameEn}
                </div>
                <div className="text-[11px] text-stone-400 truncate">
                  {isHi ? 'सत्यापित वीडियो अनुभव' : 'Verified Client Video Story'} · {theaterStory.duration}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTheaterStory(null)}
                aria-label={isHi ? 'बंद करें' : 'Close theater view'}
                className="p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-black flex items-center justify-center max-h-[78vh]">
              <video
                src={theaterStory.videoSrc}
                controls
                autoPlay
                playsInline
                className="w-full max-h-[78vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

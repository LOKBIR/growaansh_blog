import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  BRAND_EVENT,
  DEFAULT_BRAND_CONFIG,
  readBrandConfig,
} from './brandConfig.js';
import { DEFAULT_TEAM_MEMBERS } from './defaultTeamMembers.js';
import { blogContentToHtml, stripHtmlToText } from './richText.js';
import {
  Sun,
  Moon,
  Menu,
  X,
  ArrowRight,
  ArrowLeft,
  Search,
  Calendar,
  Clock,
  User,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  Palette,
  Megaphone,
  CalendarCheck,
  Code2,
  Camera,
  Mic,
  Plus,
  Trash2,
  Eye,
  FileText,
  Users,
  TrendingUp,
  Send,
  Globe,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Award,
  Target,
  ShieldCheck,
  Video,
  Bell,
  Star,
  Quote,
  RefreshCw
} from 'lucide-react';

const ANALYTICS_VISITOR_KEY = 'growaansh_visitor_key';

const getAnalyticsVisitorKey = () => {
  try {
    let key = window.localStorage.getItem(ANALYTICS_VISITOR_KEY);
    if (!key) {
      key =
        window.crypto?.randomUUID?.() ||
        `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      window.localStorage.setItem(ANALYTICS_VISITOR_KEY, key);
    }
    return key;
  } catch {
    return '';
  }
};

const trackPageView = (page, details = {}) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const detailKey = details.blogId ? `:${details.blogId}` : '';
    const dedupeKey = `growaansh_view:${page}${detailKey}:${today}`;
    if (window.sessionStorage.getItem(dedupeKey)) return;
    window.sessionStorage.setItem(dedupeKey, '1');

    fetch('/api/analytics/view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        page,
        visitorKey: getAnalyticsVisitorKey(),
        blogId: details.blogId || null,
        title: details.title || null,
      }),
    }).catch(() => {});
  } catch {
    // Analytics should never block the public site.
  }
};

const getGoogleMapsEmbedUrl = (value) => {
  const url = typeof value === 'string' ? value.trim() : '';
  if (!url) return '';

  const isGoogleMaps = /google\.[a-z.]+\/maps|maps\.app\.goo\.gl|maps\.google\.com/i.test(url);
  if (!isGoogleMaps) {
    return `https://www.google.com/maps?q=${encodeURIComponent(url)}&output=embed`;
  }

  if (url.includes('/maps/embed')) return url;

  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);

    const cid = parsed.searchParams.get('cid');
    if (cid) {
      return `https://www.google.com/maps?cid=${encodeURIComponent(cid)}&output=embed`;
    }

    const query =
      parsed.searchParams.get('q') ||
      parsed.searchParams.get('query') ||
      parsed.searchParams.get('ll');
    if (query) {
      return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
    }

    const coordMatch = parsed.pathname.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (coordMatch) {
      return `https://www.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&z=16&output=embed`;
    }

    const placeMatch = parsed.pathname.match(/\/place\/([^/@?]+)/);
    if (placeMatch) {
      return `https://www.google.com/maps?q=${encodeURIComponent(
        decodeURIComponent(placeMatch[1])
      )}&output=embed`;
    }
  } catch {
    // Fall through — short Google links cannot be embedded without resolving.
  }

  return '';
};

const getCoordsEmbedUrl = (value) => {
  const match = typeof value === 'string' ? value.match(/(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)/) : null;
  if (!match) return '';
  return `https://www.google.com/maps?q=${match[1]},${match[2]}&z=16&output=embed`;
};

const OfficeLocationCard = ({
  locationTitle,
  locationAddress,
  locationMapUrl,
  locationCoords,
  lang,
  bgCard,
}) => {
  const embedUrl =
    getGoogleMapsEmbedUrl(locationMapUrl) ||
    getCoordsEmbedUrl(locationCoords) ||
    getGoogleMapsEmbedUrl(locationAddress);
  const mapLink = /^https?:\/\//i.test(locationMapUrl)
    ? locationMapUrl
    : locationCoords
    ? `https://www.google.com/maps?q=${encodeURIComponent(locationCoords)}&z=16`
    : embedUrl;

  if (!locationTitle && !locationAddress && !locationMapUrl && !locationCoords) return null;

  return (
    <div className={`p-7 sm:p-8 rounded-2xl border ${bgCard}`}>
      <div className="flex items-center gap-2.5 mb-6">
        <MapPin className="w-6 h-6 text-[#0056B3] dark:text-[#1DB954]" />
        <h2 className="text-xl font-bold">{locationTitle}</h2>
      </div>
      <div className="grid lg:grid-cols-5 gap-6 items-start">
        <div className="lg:col-span-2 space-y-4">
          {locationAddress && (
            <p className="text-lg sm:text-xl font-extrabold leading-relaxed">
              {locationAddress}
            </p>
          )}
          {mapLink && (
            <a
              href={mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-[#0056B3] hover:bg-blue-700 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              {lang === 'en' ? 'Open in Google Maps' : 'गुगल नक्सामा खोल्नुहोस्'}
            </a>
          )}
        </div>
        {embedUrl && (
          <div className="lg:col-span-3">
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <iframe
                title={locationTitle}
                src={embedUrl}
                className="w-full h-72 sm:h-80"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Scroll-reveal wrapper: fades/slides content in when it enters the viewport.
const Reveal = ({ children, className = '', delay = 0, as: Tag = 'div' }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(26px)',
        transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
      }}
    >
      {children}
    </Tag>
  );
};

// Count-up number animation for hero stats (e.g. "500+" counts 0 -> 500).
const AnimatedStat = ({ value }) => {
  const text = String(value ?? '');
  const match = text.match(/^(-?[\d.]+)(.*)$/);
  const target = match ? parseFloat(match[1]) : null;
  const suffix = match ? match[2] : '';
  const [display, setDisplay] = useState(target === null ? text : 0);

  useEffect(() => {
    if (target === null) return undefined;
    let raf;
    const start = performance.now();
    const duration = 1500;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  if (target === null) return <>{text}</>;
  return (
    <>
      {display}
      {suffix}
    </>
  );
};

// ============================================================================
// 1. CUSTOM BRAND LOGO COMPONENT (Matching Growaansh Blue #0056B3 & Green #1DB954)
// ============================================================================
const GrowaanshLogo = ({
  isDark,
  compact = false,
  header = false,
  brandConfig = DEFAULT_BRAND_CONFIG,
}) => {
  const visualLogoSize = (header ? Math.min(brandConfig.logoSize, 64) : brandConfig.logoSize) * 1.2;
  const visualNameFontSize = header ? Math.min(brandConfig.nameFontSize, 24) : brandConfig.nameFontSize;

  return (
    <div className="flex items-center gap-1 sm:gap-3 select-none group">
      <div
        className="relative flex items-center justify-center shrink-0 rounded-full border-2 transition-transform duration-300 group-hover:scale-105"
        style={{
          width: visualLogoSize,
          height: visualLogoSize,
          borderColor: brandConfig.primaryColor,
          backgroundColor: '#ffffff',
          boxShadow: `0 4px 14px ${brandConfig.primaryColor}40`,
        }}
      >
        <div
          className="flex items-center justify-center"
          style={{ width: '62%', height: '62%' }}
        >
          {brandConfig.customLogoUrl ? (
            <img
              src={brandConfig.customLogoUrl}
              alt={brandConfig.companyName}
              className="w-full h-full object-contain"
            />
          ) : (
            <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="14" y="12" width="72" height="17" rx="2" fill={brandConfig.primaryColor} />
              <path
                d="M14 37H32V56C32 67.598 41.402 77 53 77C62.8 77 71.03 70.28 73.35 61.2H50V44H86V56C86 76.4345 69.4345 93 49 93C29.67 93 14 77.33 14 58V37Z"
                fill={brandConfig.secondaryColor}
              />
            </svg>
          )}
        </div>
      </div>
      <div className="flex flex-col leading-none min-w-0">
        <span
          className={`font-extrabold tracking-tight leading-5 sm:leading-6 ${
            header ? 'max-w-[14rem] truncate' : ''
          }`}
          style={{
            fontSize: visualNameFontSize,
            color: isDark ? '#FFFFFF' : brandConfig.primaryColor,
          }}
        >
          {brandConfig.companyName}
        </span>
        {!compact && (
          <span
            className={`block text-[0.5625rem] sm:text-xs font-semibold tracking-wider uppercase mt-0.5 leading-3 sm:leading-4 ${
              header ? 'max-w-[14rem] truncate' : ''
            }`}
            style={{ color: isDark ? brandConfig.secondaryColor : '#111827' }}
          >
            {brandConfig.subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

const SocialIcon = ({ name }) => {
  if (name === 'whatsapp') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
        <path d="M12.04 2a9.9 9.9 0 0 0-8.52 15l-1.1 4.02 4.12-1.08A9.96 9.96 0 1 0 12.04 2Zm0 18.2a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-2.44.64.65-2.38-.2-.31A8.22 8.22 0 1 1 12.04 20.2Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.78.97-.14.17-.29.19-.54.06-.25-.13-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.49-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.55.1.47-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.16-.48-.29Z" />
      </svg>
    );
  }
  if (name === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
        <path d="M14 8h3V4h-3c-3.31 0-6 2.69-6 6v2H5v4h3v6h4v-6h3.4l.6-4h-4v-2c0-1.1.9-2 2-2Z" />
      </svg>
    );
  }
  if (name === 'gmail') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
        <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z" />
      </svg>
    );
  }
  if (name === 'linkedin') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
        <path d="M5.2 8.7H2.1V22h3.1V8.7ZM3.65 3A1.8 1.8 0 1 0 3.65 6.6 1.8 1.8 0 0 0 3.65 3ZM22 14.5c0-4-2.14-5.88-5-5.88-2.3 0-3.33 1.27-3.91 2.16V8.7H10V22h3.09v-6.6c0-1.74.33-3.43 2.49-3.43 2.13 0 2.16 1.99 2.16 3.54V22H21v-7.5h1Z" />
      </svg>
    );
  }
  if (name === 'tiktok') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
        <path d="M14.6 2h2.8c.2 1.3.9 2.5 2 3.3a6.1 6.1 0 0 0 3.1.9v2.9a9 9 0 0 1-5.1-1.7v7.2a6.6 6.6 0 1 1-5.7-6.5v3a3.6 3.6 0 1 0 2.9 3.5V2Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
      <path d="M22 5.9c-.7.3-1.5.5-2.3.6a4 4 0 0 0 1.8-2.2c-.8.5-1.7.8-2.6 1A4 4 0 0 0 12 8.9c0 .3 0 .6.1.9A11.4 11.4 0 0 1 3.8 5.6a4 4 0 0 0 1.2 5.3c-.6 0-1.2-.2-1.8-.5v.1a4 4 0 0 0 3.2 3.9c-.3.1-.7.1-1.1.1-.3 0-.5 0-.8-.1a4 4 0 0 0 3.7 2.8A8.1 8.1 0 0 1 2 18.7h-.9A11.4 11.4 0 0 0 7.3 20c7.4 0 11.5-6.2 11.5-11.5v-.5c.8-.6 1.5-1.3 2.2-2.1Z" />
    </svg>
  );
};

const SocialLink = ({ name, url, label }) => {
  const href =
    name === 'gmail' && url && !/^https?:|^mailto:/i.test(url) ? `mailto:${url}` : url;

  return (
    <a
      href={href || undefined}
      target={href ? '_blank' : undefined}
      rel={href ? 'noopener noreferrer' : undefined}
      aria-label={label}
      aria-disabled={!href}
      title={href ? label : `${label} link not configured`}
      onClick={(event) => {
        if (!href) event.preventDefault();
      }}
      className={`group w-12 h-12 rounded-full flex items-center justify-center border border-white/20 bg-white/10 text-white shadow-sm transition-all duration-300 ${
        href
          ? 'hover:-translate-y-1.5 hover:scale-110 hover:bg-[#1DB954] hover:border-[#1DB954] hover:text-slate-950 hover:shadow-[0_10px_28px_rgba(29,185,84,.35)]'
          : 'cursor-not-allowed opacity-60'
      }`}
    >
      <span className="scale-125 transition-transform duration-300 group-hover:scale-135">
        <SocialIcon name={name} />
      </span>
    </a>
  );
};

function PublicNoticePage({ notice, isLoading, brandConfig = DEFAULT_BRAND_CONFIG }) {
  const [lang, setLang] = useState(() => {
    try {
      return window.localStorage.getItem('growaansh_lang') === 'ne' ? 'ne' : 'en';
    } catch {
      return 'en';
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem('growaansh_lang', lang);
    } catch {
      // storage unavailable
    }
  }, [lang]);
  const isNepali = lang === 'ne';
  const title = notice
    ? (isNepali ? notice.title_ne : notice.title_en) || notice.title_en
    : '';
  const message = notice
    ? (isNepali ? notice.message_ne : notice.message_en) || notice.message_en
    : '';
  const publishedAt = notice?.created_at
    ? new Intl.DateTimeFormat(isNepali ? 'ne-NP' : 'en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(notice.created_at))
    : '';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="site-container flex h-20 items-center justify-between gap-4">
          <a href="/" className="shrink-0" aria-label="Growaansh home">
            <GrowaanshLogo isDark={false} brandConfig={brandConfig} header />
          </a>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(isNepali ? 'en' : 'ne')}
              className="flex min-h-11 items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-700 transition-colors hover:border-[#0056B3]"
            >
              <Globe className="h-4 w-4 text-[#0056B3]" />
              <span className={isNepali ? '' : 'text-[#0056B3]'}>EN</span>
              <span className="opacity-40">|</span>
              <span className={isNepali ? 'text-[#0056B3]' : ''}>ने</span>
            </button>
            <a
              href="/"
              className="hidden min-h-11 items-center gap-2 rounded-full bg-[#0056B3] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-blue-700 sm:inline-flex"
            >
              <ArrowLeft className="h-4 w-4" />
              {isNepali ? 'मुख्य पृष्ठ' : 'Back to Website'}
            </a>
          </div>
        </div>
      </header>

      <main className="site-container flex flex-1 items-center justify-center py-8 sm:py-14">
        <div className="w-full max-w-3xl">
          {isLoading ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
              <div className="mx-auto h-10 w-10 animate-pulse rounded-full bg-[#0056B3]/10" />
              <p className="mt-4 text-sm font-semibold text-slate-600">
                {isNepali ? 'सूचना लोड हुँदैछ…' : 'Loading notice…'}
              </p>
            </div>
          ) : !notice ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
              <Bell className="mx-auto h-10 w-10 text-[#0056B3]" />
              <h1 className="mt-4 text-2xl font-extrabold">
                {isNepali ? 'सूचना फेला परेन' : 'Notice not found'}
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                {isNepali
                  ? 'यो सूचना अब उपलब्ध छैन वा लिङ्क गलत हुन सक्छ।'
                  : 'This notice is unavailable or the link may be incorrect.'}
              </p>
              <a
                href="/"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0056B3] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-700"
              >
                <ArrowLeft className="h-4 w-4" />
                {isNepali ? 'मुख्य पृष्ठमा फर्कनुहोस्' : 'Back to website'}
              </a>
            </div>
          ) : (
            <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
              <div className="border-b border-slate-200 px-5 py-5 sm:px-8 sm:py-6">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#0056B3]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0056B3]">
                  <Bell className="h-4 w-4" />
                  {isNepali ? 'महत्वपूर्ण सूचना' : 'Important Notice'}
                </span>
                <h1 className="mt-4 break-words text-2xl font-extrabold leading-tight sm:text-3xl">
                  {title}
                </h1>
                <p className="mt-3 text-sm font-semibold text-slate-500">{publishedAt}</p>
              </div>
              <div className="px-5 py-6 sm:px-8 sm:py-8">
                <div
                  className="notice-richtext text-base leading-8 text-slate-700 sm:text-lg"
                  dangerouslySetInnerHTML={{ __html: blogContentToHtml(message) }}
                />
                <a
                  href="/"
                  className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0056B3] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-700"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {isNepali ? 'मुख्य पृष्ठमा फर्कनुहोस्' : 'Back to website'}
                </a>
              </div>
            </article>
          )}
        </div>
      </main>
    </div>
  );
}

function PublicBlogPage({ blog, isLoading, brandConfig = DEFAULT_BRAND_CONFIG }) {
  const [lang, setLang] = useState(() => {
    try {
      return window.localStorage.getItem('growaansh_lang') === 'ne' ? 'ne' : 'en';
    } catch {
      return 'en';
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem('growaansh_lang', lang);
    } catch {
      // storage unavailable
    }
  }, [lang]);
  const isNepali = lang === 'ne';
  const title = blog
    ? (isNepali ? blog.titleNe : blog.titleEn) || blog.titleEn
    : '';
  const contentHtml = blog
    ? blogContentToHtml(isNepali ? blog.contentNe : blog.contentEn)
    : '';

  useEffect(() => {
    if (blog?.id) {
      trackPageView('blog', { blogId: blog.id, title: blog.titleEn });
    }
  }, [blog?.id, blog?.titleEn]);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="site-container flex h-20 items-center justify-between gap-4">
          <a href="/" className="shrink-0" aria-label="Growaansh home">
            <GrowaanshLogo isDark={false} brandConfig={brandConfig} header />
          </a>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(isNepali ? 'en' : 'ne')}
              className="flex min-h-11 items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-700 transition-colors hover:border-slate-500"
            >
              <Globe className="h-4 w-4 text-slate-600" />
              <span className={isNepali ? '' : 'text-slate-900'}>EN</span>
              <span className="opacity-40">|</span>
              <span className={isNepali ? 'text-slate-900' : ''}>ने</span>
            </button>
            <a
              href="/"
              className="hidden min-h-11 items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-slate-700 sm:inline-flex"
            >
              <ArrowLeft className="h-4 w-4" />
              {isNepali ? 'मुख्य पृष्ठ' : 'Back to Website'}
            </a>
          </div>
        </div>
      </header>

      <main className="site-container py-8 sm:py-14">
        <div className="mx-auto w-full max-w-3xl">
          {isLoading ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
              <div className="mx-auto h-10 w-10 animate-pulse rounded-full bg-slate-200" />
              <p className="mt-4 text-sm font-semibold text-slate-600">
                {isNepali ? 'लेख लोड हुँदैछ…' : 'Loading article…'}
              </p>
            </div>
          ) : !blog ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
              <FileText className="mx-auto h-10 w-10 text-slate-700" />
              <h1 className="mt-4 text-2xl font-extrabold">
                {isNepali ? 'लेख फेला परेन' : 'Article not found'}
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                {isNepali
                  ? 'यो लेख अब उपलब्ध छैन वा लिङ्क गलत हुन सक्छ।'
                  : 'This article is unavailable or the link may be incorrect.'}
              </p>
              <a
                href="/"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-slate-700"
              >
                <ArrowLeft className="h-4 w-4" />
                {isNepali ? 'मुख्य पृष्ठमा फर्कनुहोस्' : 'Back to website'}
              </a>
            </div>
          ) : (
            <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-5 py-6 sm:px-8 sm:py-8">
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-700">
                  <FileText className="h-4 w-4" />
                  {blog.category}
                </span>
                <h1 className="mt-4 break-words font-serif text-3xl font-extrabold leading-tight sm:text-4xl">
                  {title}
                </h1>
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <User className="h-4 w-4" />
                    {blog.author}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    {blog.date}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {blog.readTime}
                  </span>
                </div>
              </div>

              {blog.mediaType === 'video' && (blog.videoFile?.url || blog.videoUrl) && (
                <div className="px-5 pt-6 sm:px-8">
                  <video
                    src={blog.videoFile?.url || blog.videoUrl}
                    controls
                    className="w-full max-h-[55vh] rounded-xl bg-black"
                  />
                </div>
              )}

              {blog.mediaType !== 'video' && (blog.photos?.length || blog.imageUrl) && (
                <div className="grid grid-cols-1 gap-3 px-5 pt-6 sm:grid-cols-2 sm:px-8">
                  {blog.photos?.map((photo, index) => (
                    <img
                      key={`${photo.name}-${index}`}
                      src={photo.url}
                      alt={`${title} ${index + 1}`}
                      className="w-full max-h-[55vh] rounded-xl bg-slate-100 object-contain"
                    />
                  ))}
                  {blog.imageUrl && (
                    <img
                      src={blog.imageUrl}
                      alt={title}
                      className="w-full max-h-[55vh] rounded-xl bg-slate-100 object-contain"
                    />
                  )}
                </div>
              )}

              <div
                className="px-5 py-6 sm:px-8 sm:py-10 blog-article"
                dangerouslySetInnerHTML={{ __html: contentHtml }}
              />

              <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 px-5 py-5 sm:px-8">
                <button
                  type="button"
                  onClick={() => window.history.back()}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 transition-colors hover:border-slate-500"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {isNepali ? 'पछाडि' : 'Back'}
                </button>
                <a
                  href="/"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-slate-700"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {isNepali ? 'मुख्य पृष्ठ' : 'Back to Website'}
                </a>
              </div>
            </article>
          )}
        </div>
      </main>
    </div>
  );
}

// ============================================================================
// 2. BILINGUAL CONTENT DICTIONARY (ENGLISH & NEPALI)
// ============================================================================
const TRANSLATIONS = {
  en: {
    nav: {
      home: 'Home',
      about: 'About Us',
      services: 'Services',
      blogs: 'Blogs',
      gallery: 'Gallery',
      contact: 'Contact',
      cta: 'Get a Quote',
    },
    hero: {
      badge: 'Butwal-11, Rupandehi, Creative & Tech Agency',
      title1: 'Empowering Growth Through',
      titleHighlight: 'Creativity & Innovation',
      subtitle:
        'From high-impact Graphic Designing, Digital Advertising, and Web Development to Grand Event Organizing, Media Production, and Daily Insights—we help brands lead.',
      primaryBtn: 'Explore Daily Blogs',
      secondaryBtn: 'Our Services',
      stats: [
        { value: '500+', label: 'Projects Delivered' },
        { value: '50+', label: 'Events Organized' },
        { value: '10k+', label: 'Daily Blog Readers' },
        { value: '99%', label: 'Client Satisfaction' },
      ],
    },
    servicesSection: {
      tag: 'What We Do',
      title: 'Multipurpose Solutions Under One Roof',
      subtitle:
        'Aligned with our corporate mission, we deliver end-to-end digital, creative, technical, and event management services across Nepal.',
      inquireBtn: 'Inquire Now',
      items: [
        {
          id: 'graphic',
          title: 'Graphic Designing',
          desc: 'Brand identities, logos, social media creatives, print layouts, packaging, and visual storytelling crafted to stand out.',
          deliverables: ['Logo & Brand Identity', 'Social Media Kits', 'Print & Packaging'],
          accent: 'blue',
        },
        {
          id: 'marketing',
          title: 'Digital Advertising & Marketing',
          desc: 'Result-driven social media campaigns, SEO, paid ads management, and brand positioning strategies that convert.',
          deliverables: ['Meta & Google Ads', 'SEO & Content Strategy', 'Brand Growth Campaigns'],
          accent: 'green',
        },
        {
          id: 'events',
          title: 'Event Organizing',
          desc: 'End-to-end corporate summits, product launches, workshops, cultural shows, and stage management executed seamlessly.',
          deliverables: ['Corporate Conferences', 'Stage & Sound Setup', 'Brand Activations'],
          accent: 'blue',
        },
        {
          id: 'web',
          title: 'Web Development & IT Training',
          desc: 'Modern full-stack websites, custom web applications, and practical IT skill bootcamps for students and professionals.',
          deliverables: ['React & Node.js Web Apps', 'Corporate Websites', 'Hands-on IT Workshops'],
          accent: 'green',
        },
        {
          id: 'media',
          title: 'Photo, Video & Audio Production',
          desc: 'Commercial photography, promotional video production, podcast/audio recording, and crisp post-production editing.',
          deliverables: ['Commercial Shoots', 'Promo & Event Videos', 'Studio Audio Recording'],
          accent: 'blue',
        },
        {
          id: 'speaking',
          title: 'Public Speaking & Leadership',
          desc: 'Corporate communication coaching, MC/hosting services, youth leadership bootcamps, and motivational sessions.',
          deliverables: ['Public Speaking Training', 'Event Hosting / MC', 'Corporate Soft Skills'],
          accent: 'green',
        },
      ],
    },
    about: {
      tag: 'Who We Are',
      title: 'About Growaansh Multipurpose Pvt. Ltd.',
      lead: 'Registered under the Companies Act 2063 with our head office in Butwal Sub-Metropolitan City Ward No. 11, Rupandehi, Nepal, Growaansh Multipurpose Pvt. Ltd. is a service-driven enterprise dedicated to modernizing how businesses communicate, train, and grow.',
      missionTitle: 'Our Mission',
      missionDesc:
        'To bridge creativity, technology, and communication—empowering Nepali entrepreneurs, institutions, and youth with world-class digital, media, and training solutions.',
      visionTitle: 'Our Vision',
      visionDesc:
        'To become Lumbini Province’s and Nepal’s most trusted multipurpose creative, IT, and knowledge-sharing hub.',
      regTitle: 'Official Corporate Profile',
      regItems: [
        { label: 'Company Name', value: 'Growaansh Multipurpose Pvt. Ltd. (ग्रोआश मल्टीप्रपोज प्रा.लि.)' },
        { label: 'Registered Office', value: 'Butwal Sub-Metropolitan City - 11, Rupandehi, Nepal' },
        { label: 'Nature of Business', value: 'Service-Oriented (Digital, IT, Media, Events & Training)' },
        { label: 'Core Focus', value: 'Client Growth & Daily Knowledge Publishing' },
      ],
      locationTitle: 'Visit Our Office',
      locationAddress: 'Butwal Sub-Metropolitan City Ward No. 11, Rupandehi, Nepal',
      locationMapUrl: '',
    },
    blogs: {
      tag: 'Daily Knowledge Hub',
      title: 'Growaansh Daily Blogs & Insights',
      subtitle:
        'Fresh daily articles on digital marketing trends, graphic design tips, event management, IT career skills, and public speaking.',
      searchPlaceholder: 'Search daily blogs by topic or keyword...',
      categories: ['All', 'Digital Marketing', 'Graphic Design', 'Event Organizing', 'IT & Web', 'Public Speaking'],
      readMore: 'Read Full Article',
      featuredTag: 'Daily Feature',
      noResults: 'No blog posts matched your search. Try another keyword or category.',
    },
    gallery: {
      tag: 'Portfolio & Moments',
      title: 'Our Work & Event Gallery',
      subtitle: 'Highlights from our creative studio, tech bootcamps, brand campaigns, and live events in Butwal & beyond.',
      filters: ['All', 'Events', 'Graphic Design', 'Media & IT'],
    },
    contact: {
      tag: 'Get In Touch',
      title: 'Let’s Build Something Remarkable Together',
      subtitle: 'Have a project in mind, want to book an event, or collaborate on our daily blog? Reach out to our Butwal team.',
      officeTitle: 'Head Office Address',
      officeValue: 'Butwal Sub-Metropolitan City, Ward No. 11, Rupandehi, Lumbini Province, Nepal',
      phoneTitle: 'Phone / WhatsApp',
      phoneValue: '+977 98XXXXXXXX',
      emailTitle: 'Official Email',
      emailValue: 'info@growaansh.com',
      hoursTitle: 'Working Hours',
      hoursValue: 'Sunday – Friday: 9:30 AM – 6:00 PM',
      formTitle: 'Send Us a Message',
      nameLabel: 'Full Name',
      emailLabel: 'Email Address',
      contactNumberLabel: 'Contact Number',
      serviceLabel: 'Service Interested In',
      messageLabel: 'Project Details / Message',
      submitBtn: 'Send Inquiry',
      emailDraftMsg: 'Your email app should open with your inquiry. Send the draft to complete delivery.',
    },
    admin: {
      tag: 'Admin Workspace Preview',
      title: 'Growaansh Content & Blog Dashboard',
      subtitle: 'Manage daily blog publications and monitor reader engagement. Demo posts are saved only in this browser.',
      backToSite: 'Back to Public Website',
      createTitle: 'Publish New Daily Blog',
      postTitle: 'Blog Headline',
      postCategory: 'Category',
      postAuthor: 'Author Name',
      postSummary: 'Short Summary / Excerpt',
      postContent: 'Full Article Content',
      publishBtn: 'Publish Daily Blog',
      manageTitle: 'Published Daily Blogs',
    },
    footer: {
      desc: 'Empowering businesses and individuals through graphic design, digital advertising, web development, IT training, event management, and daily knowledge blogs.',
      quickLinks: 'Quick Links',
      ourServices: 'Our Services',
      rights: '© 2026 Growaansh Multipurpose Pvt. Ltd. All rights reserved.',
    },
  },
  ne: {
    nav: {
      home: 'गृहपृष्ठ',
      about: 'हाम्रो बारेमा',
      services: 'सेवाहरू',
      blogs: 'दैनिक ब्लग',
      gallery: 'ग्यालेरी',
      contact: 'सम्पर्क',
      cta: 'सम्पर्क गर्नुहोस्',
    },
    hero: {
      badge: 'बुटवल-११, रूपन्देही, सिर्जनात्मक तथा आईटी संस्था',
      title1: 'सिर्जनशीलता र प्रविधिमार्फत',
      titleHighlight: 'व्यवसायको दिगो विकास',
      subtitle:
        'ग्राफिक डिजाइन, डिजिटल विज्ञापन, वेब डेभलपमेन्ट, आईटी तालिम, इभेन्ट अर्गनाइजिङ, अडियो/भिडियो उत्पादन र दैनिक ज्ञानवर्द्धक ब्लगहरू—तपाईंको ब्रान्डलाई नयाँ उचाइमा पुर्‍याउन हामी सदैव तयार छौं।',
      primaryBtn: 'दैनिक ब्लग पढ्नुहोस्',
      secondaryBtn: 'हाम्रा सेवाहरू',
      stats: [
        { value: '५००+', label: 'सम्पन्न प्रोजेक्टहरू' },
        { value: '५०+', label: 'सफल इभेन्टहरू' },
        { value: '१०k+', label: 'दैनिक पाठकहरू' },
        { value: '९९%', label: 'ग्राहक सन्तुष्टि' },
      ],
    },
    servicesSection: {
      tag: 'हाम्रा सेवाहरू',
      title: 'एउटै छानामुनि बहुउद्देश्यीय व्यावसायिक समाधान',
      subtitle:
        'कम्पनीको उद्देश्य अनुरूप हामी डिजिटल मार्केटिङ, सूचना प्रविधि, मिडिया उत्पादन र इभेन्ट व्यवस्थापनका गुणस्तरीय सेवा प्रदान गर्दछौं।',
      inquireBtn: 'सेवा लिनुहोस्',
      items: [
        {
          id: 'graphic',
          title: 'ग्राफिक डिजाइनिङ',
          desc: 'आकर्षक लोगो, ब्रान्ड पहिचान, सोसल मिडिया पोस्टर, ब्रोसर र प्रिन्ट डिजाइनहरू जसले तपाईंको व्यवसायलाई अलग पहिचान दिन्छ।',
          deliverables: ['लोगो र ब्रान्डिङ', 'सोसल मिडिया डिजाइन', 'प्रिन्ट तथा प्याकेजिङ'],
          accent: 'blue',
        },
        {
          id: 'marketing',
          title: 'डिजिटल विज्ञापन तथा मार्केटिङ',
          desc: 'लक्षित ग्राहकसम्म पुग्न प्रभावकारी फेसबुक/इन्स्टाग्राम विज्ञापन, SEO र डिजिटल ब्रान्ड प्रवर्द्धन रणनीति।',
          deliverables: ['मेटा र गुगल विज्ञापन', 'SEO र कन्टेन्ट रणनीति', 'ब्रान्ड प्रवर्द्धन'],
          accent: 'green',
        },
        {
          id: 'events',
          title: 'इभेन्ट अर्गनाइजिङ',
          desc: 'कर्पोरेट सेमिनार, वर्कसप, सांगीतिक तथा सांस्कृतिक कार्यक्रम र स्टेज व्यवस्थापनको सम्पूर्ण जिम्मेवारी।',
          deliverables: ['कर्पोरेट सम्मेलन', 'स्टेज र साउन्ड व्यवस्थापन', 'ब्रान्ड एक्टिभेसन'],
          accent: 'blue',
        },
        {
          id: 'web',
          title: 'वेब डेभलपमेन्ट तथा आईटी तालिम',
          desc: 'आधुनिक वेबसाइट निर्माण, वेब एप्लिकेसन डेभलपमेन्ट र विद्यार्थी तथा पेशाकर्मीका लागि व्यावहारिक आईटी तालिम।',
          deliverables: ['आधुनिक वेबसाइट निर्माण', 'वेब एप्लिकेसन', 'व्यावहारिक आईटी तालिम'],
          accent: 'green',
        },
        {
          id: 'media',
          title: 'फोटो, भिडियो तथा ध्वनि रेकर्डिङ',
          desc: 'व्यावसायिक फोटोग्राफी, प्रमोशनल भिडियो निर्माण, अडियो रेकर्डिङ र उच्चस्तरीय सम्पादन सेवा।',
          deliverables: ['व्यावसायिक फोटोसुट', 'प्रमोशनल भिडियो', 'अडियो रेकर्डिङ'],
          accent: 'blue',
        },
        {
          id: 'speaking',
          title: 'पब्लिक स्पिकिङ तथा नेतृत्व विकास',
          desc: 'वाककला तालिम, कार्यक्रम सञ्चालन (MC), कर्पोरेट कम्युनिकेसन र युवा नेतृत्व विकास कार्यशाला।',
          deliverables: ['पब्लिक स्पिकिङ तालिम', 'कार्यक्रम सञ्चालन', 'नेतृत्व विकास'],
          accent: 'green',
        },
      ],
    },
    about: {
      tag: 'हाम्रो परिचय',
      title: 'ग्रोआश मल्टीप्रपोज प्रा.लि. को बारेमा',
      lead: 'कम्पनी ऐन, २०६३ अन्तर्गत स्थापित तथा रूपन्देही जिल्ला, बुटवल उपमहानगरपालिका वडा नं. ११ मा रजिष्टर्ड कार्यालय रहेको ग्रोआश मल्टीप्रपोज प्रा.लि. (Growaansh Multipurpose Pvt. Ltd.) एक सेवामूलक व्यावसायिक संस्था हो।',
      missionTitle: 'हाम्रो लक्ष्य (Mission)',
      missionDesc:
        'सिर्जनशीलता, सूचना प्रविधि र प्रभावकारी सञ्चारको संयोजनमार्फत नेपाली व्यवसाय, संघसंस्था र युवाहरूलाई आधुनिक डिजिटल तथा व्यावसायिक सेवा प्रदान गर्नु।',
      visionTitle: 'हाम्रो दूरदृष्टि (Vision)',
      visionDesc:
        'लुम्बिनी प्रदेश तथा नेपालकै एक अग्रणी र विश्वसनीय सिर्जनात्मक, आईटी तथा ज्ञानवर्द्धक संस्थाको रूपमा स्थापित हुनु।',
      regTitle: 'कम्पनीको आधिकारिक विवरण',
      regItems: [
        { label: 'कम्पनीको नाम', value: 'ग्रोआश मल्टीप्रपोज प्रा.लि. (Growaansh Multipurpose Pvt. Ltd.)' },
        { label: 'रजिष्टर्ड कार्यालय', value: 'बुटवल उपमहानगरपालिका वडा नं. ११, रूपन्देही, नेपाल' },
        { label: 'व्यवसायको प्रकृति', value: 'सेवामूलक (डिजिटल, आईटी, मिडिया, इभेन्ट तथा तालिम)' },
        { label: 'विशेष प्राथमिकता', value: 'ग्राहकको व्यवसाय वृद्धि र दैनिक ज्ञानवर्द्धक ब्लग प्रकाशन' },
      ],
      locationTitle: 'हाम्रो कार्यालयमा भेट्नुहोस्',
      locationAddress: 'बुटवल उपमहानगरपालिका वडा नं. ११, रूपन्देही, नेपाल',
      locationMapUrl: '',
    },
    blogs: {
      tag: 'दैनिक ज्ञान भण्डार',
      title: 'ग्रोआश दैनिक ब्लग तथा लेखहरू',
      subtitle:
        'डिजिटल मार्केटिङ, ग्राफिक डिजाइन, इभेन्ट व्यवस्थापन, आईटी सीप र पब्लिक स्पिकिङ सम्बन्धी दैनिक ताजा लेखहरू।',
      searchPlaceholder: 'शीर्षक वा विषय अनुसार ब्लग खोज्नुहोस्...',
      categories: ['All', 'Digital Marketing', 'Graphic Design', 'Event Organizing', 'IT & Web', 'Public Speaking'],
      readMore: 'पूरा लेख पढ्नुहोस्',
      featuredTag: 'विशेष दैनिक ब्लग',
      noResults: 'तपाईंले खोज्नुभएको विषयमा ब्लग भेटिएन। कृपया अर्को शब्द प्रयोग गर्नुहोस्।',
    },
    gallery: {
      tag: 'हाम्रा काम र झलकहरू',
      title: 'प्रोजेक्ट तथा इभेन्ट ग्यालेरी',
      subtitle: 'बुटवल र आसपासका क्षेत्रमा हामीले सम्पन्न गरेका इभेन्ट, डिजाइन र तालिमका केही झलकहरू।',
      filters: ['All', 'Events', 'Graphic Design', 'Media & IT'],
    },
    contact: {
      tag: 'सम्पर्क गर्नुहोस्',
      title: 'आउनुहोस्, सँगै मिलेर नयाँ सुरुवात गरौं',
      subtitle: 'नयाँ प्रोजेक्ट सुरु गर्न, इभेन्ट आयोजना गर्न वा दैनिक ब्लगमा सहकार्य गर्न हामीलाई सम्पर्क गर्नुहोस्।',
      officeTitle: 'मुख्य कार्यालय ठेगाना',
      officeValue: 'बुटवल उपमहानगरपालिका वडा नं. ११, रूपन्देही, लुम्बिनी प्रदेश, नेपाल',
      phoneTitle: 'फोन / ह्वाट्सएप',
      phoneValue: '+977 98XXXXXXXX',
      emailTitle: 'आधिकारिक इमेल',
      emailValue: 'info@growaansh.com',
      hoursTitle: 'कार्यालय समय',
      hoursValue: 'आइतबार – शुक्रबार: बिहान ९:३० देखि साँझ ६:०० सम्म',
      formTitle: 'सन्देश पठाउनुहोस्',
      nameLabel: 'पूरा नाम',
      emailLabel: 'इमेल ठेगाना',
      contactNumberLabel: 'सम्पर्क नम्बर',
      serviceLabel: 'आवश्यक सेवा छान्नुहोस्',
      messageLabel: 'तपाईंको सन्देश वा प्रोजेक्ट विवरण',
      submitBtn: 'सन्देश पठाउनुहोस्',
      emailDraftMsg: 'तपाईंको सन्देशसहित इमेल एप खुल्नेछ। पठाउनका लागि तयार इमेल पठाउनुहोस्।',
    },
    admin: {
      tag: 'एडमिन ड्यासबोर्ड डेमो',
      title: 'ग्रोआश दैनिक ब्लग व्यवस्थापन प्यानल',
      subtitle: 'दैनिक ब्लग व्यवस्थापन गर्नुहोस्। डेमोका ब्लगहरू यो ब्राउजरमा मात्र सुरक्षित हुन्छन्।',
      backToSite: 'मुख्य वेबसाइटमा फर्कनुहोस्',
      createTitle: 'नयाँ दैनिक ब्लग लेख्नुहोस्',
      postTitle: 'ब्लगको शीर्षक',
      postCategory: 'विधा (Category)',
      postAuthor: 'लेखकको नाम',
      postSummary: 'छोटो सारांश',
      postContent: 'पूरा लेख',
      publishBtn: 'ब्लग प्रकाशित गर्नुहोस्',
      manageTitle: 'प्रकाशित ब्लगहरूको सूची',
    },
    footer: {
      desc: 'ग्राफिक डिजाइन, डिजिटल विज्ञापन, वेब डेभलपमेन्ट, आईटी तालिम, इभेन्ट व्यवस्थापन र दैनिक ब्लगमार्फत व्यवसाय प्रवर्द्धनमा समर्पित संस्था।',
      quickLinks: 'छिटो लिङ्कहरू',
      ourServices: 'मुख्य सेवाहरू',
      rights: '© २०२६ ग्रोआश मल्टीप्रपोज प्रा.लि. (Growaansh Multipurpose Pvt. Ltd.)। सर्वाधिकार सुरक्षित।',
    },
  },
};

// ============================================================================
// 3. INITIAL SAMPLE DAILY BLOGS DATA (BILINGUAL SUPPORT)
// ============================================================================
const INITIAL_BLOGS = [
  {
    id: 1,
    category: 'Digital Marketing',
    date: 'Dec 16, 2026',
    readTime: '4 min read',
    author: 'Growaansh Editorial',
    gradient: 'from-[#0056B3] via-blue-600 to-[#1DB954]',
    titleEn: 'How Local Businesses in Butwal & Lumbini Can Scale with Digital Advertising in 2026',
    titleNe: '२०२६ मा बुटवल र लुम्बिनीका स्थानीय व्यवसायले डिजिटल विज्ञापनबाट कसरी फड्को मार्न सक्छन्?',
    summaryEn:
      'Discover practical strategies for targeted Meta ads, local SEO, and high-converting visual storytelling tailored for growing Nepali enterprises.',
    summaryNe:
      'नेपाली व्यवसायका लागि लक्षित मेटा विज्ञापन, स्थानीय SEO र प्रभावकारी डिजिटल ब्रान्डिङका व्यावहारिक रणनीतिहरू जान्नुहोस्।',
    contentEn:
      'Digital consumer behavior across Butwal, Bhairahawa, and all of Lumbini Province has shifted rapidly toward mobile-first discovery. Whether you run an educational institute, retail brand, or hospitality venture, relying solely on traditional banners is no longer enough.\n\nAt Growaansh Multipurpose Pvt. Ltd., we combine data-backed audience targeting with culturally resonant Nepali and English graphic creatives. Start by defining a clear customer persona, running localized awareness campaigns, and retargeting engaged viewers with clear calls to action.',
    contentNe:
      'बुटवल, भैरहवा लगायत सम्पूर्ण लुम्बिनी प्रदेशमा उपभोक्ताहरूको डिजिटल बानी तीव्र रूपमा परिवर्तन भइरहेको छ। आजको युगमा परम्परागत प्रचार मात्र पर्याप्त छैन।\n\nग्रोआश मल्टीप्रपोज प्रा.लि. मा हामी आकर्षक ग्राफिक डिजाइन र लक्षित डिजिटल विज्ञापनको संयोजनमार्फत व्यवसायलाई सही ग्राहकसम्म पुर्‍याउन मद्दत गर्दछौं।',
  },
  {
    id: 2,
    category: 'Graphic Design',
    date: 'Dec 15, 2026',
    readTime: '3 min read',
    author: 'Creative Studio Team',
    gradient: 'from-[#1DB954] via-emerald-600 to-[#0056B3]',
    titleEn: 'Color Psychology in Brand Identity: Why Blue & Green Inspire Trust and Growth',
    titleNe: 'ब्रान्ड पहिचानमा रङको मनोविज्ञान: नीलो र हरियो रङले किन विश्वास र प्रगति झल्काउँछ?',
    summaryEn:
      'A deep dive into visual hierarchy, typography, and how strategic color palettes influence customer perception within seconds.',
    summaryNe:
      'ग्राहकको मनमा पहिलो छाप पार्न लोगो डिजाइन, टाइपोग्राफी र रङ छनोटको भूमिका कति महत्वपूर्ण हुन्छ?',
    contentEn:
      'Great graphic design is never accidental—it is visual communication engineered with purpose. Deep corporate blue signals reliability, professionalism, and technical competence, while vibrant emerald green communicates innovation, freshness, and upward momentum.\n\nWhen designing logos, social media templates, or event backdrops, maintaining clean whitespace and consistent typography ensures your audience recognizes your brand instantly across both digital screens and physical prints.',
    contentNe:
      'उत्कृष्ट ग्राफिक डिजाइन केवल सजावट होइन, यो उद्देश्यपूर्ण दृश्य सञ्चार हो। नीलो रङले विश्वास र व्यावसायिकता झल्काउँछ भने हरियो रङले नवीनता र प्रगतिको सन्देश दिन्छ।\n\nलोगो, सोसल मिडिया पोस्टर वा इभेन्ट ब्यानर बनाउँदा रङ र अक्षरको सन्तुलन मिलाउन सके ब्रान्डको पहिचान दीर्घकालीन बन्छ।',
  },
  {
    id: 3,
    category: 'Public Speaking',
    date: 'Dec 14, 2026',
    readTime: '5 min read',
    author: 'Leadership & Training Desk',
    gradient: 'from-slate-800 via-[#0056B3] to-indigo-600',
    titleEn: 'Mastering Stage Confidence: 5 Frameworks for Effective Public Speaking & Hosting',
    titleNe: 'मञ्चको डर हटाएर प्रभावकारी वक्ता बन्ने ५ व्यावहारिक सूत्रहरू',
    summaryEn:
      'Whether pitching to investors or hosting a 500-person corporate summit, learn how vocal clarity and structured storytelling captivate any room.',
    summaryNe:
      'कर्पोरेट सेमिनार होस् वा सार्वजनिक कार्यक्रम, आत्मविश्वासका साथ आफ्नो विचार राख्ने कला कसरी विकास गर्ने?',
    contentEn:
      'Public speaking remains one of the highest-leverage skills for entrepreneurs, educators, and young leaders. Overcoming stage anxiety starts with structured preparation: open with a relatable hook, organize your core message into three clear pillars, and close with an actionable takeaway.\n\nThrough our Public Speaking & Event Hosting workshops in Butwal, participants practice live microphone delivery, body language alignment, and audience engagement techniques.',
    contentNe:
      'उद्यमी, शिक्षक तथा युवा नेतृत्वका लागि पब्लिक स्पिकिङ एक अत्यन्तै महत्वपूर्ण सीप हो। मञ्चको डर हटाउन विषयवस्तुको स्पष्ट तयारी र आत्मविश्वास आवश्यक पर्छ।\n\nबुटवलमा सञ्चालन हुने हाम्रा पब्लिक स्पिकिङ तथा उद्घोषण तालिममार्फत सहभागीहरूले व्यावहारिक अभ्यास गर्ने अवसर पाउँछन्।',
  },
  {
    id: 4,
    category: 'IT & Web',
    date: 'Dec 13, 2026',
    readTime: '6 min read',
    author: 'Growaansh Tech Lab',
    gradient: 'from-[#0056B3] via-cyan-600 to-[#1DB954]',
    titleEn: 'Why Every Modern Organization Needs a Fast, Bilingual Web Presence',
    titleNe: 'आधुनिक व्यवसायका लागि छरितो र द्विभाषी (नेपाली/अंग्रेजी) वेबसाइट किन आवश्यक छ?',
    summaryEn:
      'How React-powered responsive web platforms improve search visibility, customer trust, and 24/7 lead generation.',
    summaryNe:
      'रेस्पोन्सिभ वेब प्रविधिले कसरी ग्राहकको विश्वास जित्न र २४सै घण्टा व्यवसाय प्रवर्द्धन गर्न मद्दत गर्छ?',
    contentEn:
      'Your website is your digital headquarters. In Nepal’s diverse market, offering seamless switching between English and Nepali ensures both local communities and international partners feel right at home.\n\nOur Web Development & IT Training division builds scalable full-stack platforms using modern frameworks while training the next generation of software developers in Rupandehi.',
    contentNe:
      'वेबसाइट तपाईंको व्यवसायको डिजिटल कार्यालय हो। नेपाली र अंग्रेजी दुवै भाषामा जानकारी उपलब्ध गराउँदा स्थानीय र अन्तर्राष्ट्रिय दुवै स्तरका ग्राहकलाई सहज हुन्छ।\n\nहाम्रो आईटी तथा वेब डेभलपमेन्ट शाखाले आधुनिक वेबसाइट निर्माणसँगै युवाहरूका लागि व्यावहारिक कोडिङ तालिम पनि सञ्चालन गर्दछ।',
  },
];

// ============================================================================
// 4. GALLERY PORTFOLIO ITEMS
// ============================================================================
const GALLERY_ITEMS = [
  {
    id: 1,
    category: 'Events',
    titleEn: 'Butwal Youth Leadership & Speaking Summit',
    titleNe: 'बुटवल युवा नेतृत्व तथा पब्लिक स्पिकिङ सम्मेलन',
    subtitleEn: 'Full Event Management & Stage Production • 350+ Attendees',
    subtitleNe: 'पूर्ण इभेन्ट व्यवस्थापन तथा स्टेज उत्पादन • ३५०+ सहभागी',
    gradient: 'from-[#0056B3] to-indigo-800',
    badge: 'Event Organizing',
  },
  {
    id: 2,
    category: 'Graphic Design',
    titleEn: 'Corporate Rebranding & Visual Identity Kit',
    titleNe: 'कर्पोरेट रिब्रान्डिङ तथा भिजुअल आइडेन्टिटी किट',
    subtitleEn: 'Logo System, Brand Guidelines & Social Media Collateral',
    subtitleNe: 'लोगो डिजाइन, ब्रान्ड गाइडलाइन र सोसल मिडिया सामग्री',
    gradient: 'from-[#1DB954] to-teal-800',
    badge: 'Graphic Design',
  },
  {
    id: 3,
    category: 'Media & IT',
    titleEn: 'Full-Stack Web Development Bootcamp',
    titleNe: 'फुल-स्ट्याक वेब डेभलपमेन्ट बुटक्याम्प',
    subtitleEn: 'Practical React & Node.js Hands-on Training in Butwal-11',
    subtitleNe: 'बुटवल-११ मा सञ्चालित व्यावहारिक React र Node.js तालिम',
    gradient: 'from-sky-600 to-[#0056B3]',
    badge: 'IT Training',
  },
  {
    id: 4,
    category: 'Media & IT',
    titleEn: 'Commercial Brand Video & Studio Audio Production',
    titleNe: 'व्यावसायिक ब्रान्ड भिडियो तथा स्टुडियो अडियो उत्पादन',
    subtitleEn: '4K Promotional Shoot, Voiceover & Sound Mastering',
    subtitleNe: 'प्रमोशनल भिडियो सुट, भ्वाइसओभर र ध्वनि सम्पादन',
    gradient: 'from-emerald-600 to-[#1DB954]',
    badge: 'Photo/Video/Audio',
  },
  {
    id: 5,
    category: 'Events',
    titleEn: 'Annual Business Expo & Brand Activation',
    titleNe: 'वार्षिक बिजनेस एक्स्पो तथा ब्रान्ड एक्टिभेसन',
    subtitleEn: 'Exhibition Booth Design, MC Hosting & Digital Coverage',
    subtitleNe: 'स्टल डिजाइन, कार्यक्रम सञ्चालन र डिजिटल कभरेज',
    gradient: 'from-blue-700 to-emerald-600',
    badge: 'Event & MC',
  },
  {
    id: 6,
    category: 'Graphic Design',
    titleEn: 'Digital Ad Campaign Creative Series',
    titleNe: 'डिजिटल विज्ञापन अभियान क्रिएटिभ सिरिज',
    subtitleEn: 'High-Converting Visual Ads for Retail & Education',
    subtitleNe: 'शिक्षा र व्यापार क्षेत्रका लागि प्रभावकारी डिजिटल विज्ञापन',
    gradient: 'from-slate-800 to-[#0056B3]',
    badge: 'Digital Advertising',
  },
];


const BlogCover = ({ blog }) => {
  const mediaUrl =
    blog.mediaType === 'video'
      ? blog.videoFile?.url || blog.videoUrl
      : blog.photos?.[0]?.url || blog.imageUrl;

  return (
    <div className="relative h-48 overflow-hidden">
      {blog.mediaType === 'video' && mediaUrl ? (
        <video src={mediaUrl} muted preload="metadata" className="w-full h-full object-cover" />
      ) : mediaUrl ? (
        <img src={mediaUrl} alt="" className="w-full h-full object-cover" />
      ) : (
        <div className={`w-full h-full bg-gradient-to-br ${blog.gradient}`} />
      )}
      <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-6 text-white bg-gradient-to-t from-black/55 via-transparent to-black/20">
        <span className="self-start px-3 py-1 rounded-full text-sm font-bold bg-black/25 backdrop-blur-sm">
          {blog.category}
        </span>
        <div className="text-sm opacity-90 flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> {blog.date}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {blog.readTime}
          </span>
        </div>
      </div>
      {blog.mediaType === 'video' && mediaUrl && (
        <span className="absolute right-3 top-3 p-2 rounded-full bg-[#0056B3] text-white shadow">
          <Video className="w-4 h-4" />
        </span>
      )}
    </div>
  );
};

const DEFAULT_SERVICE_IMAGES = {
  graphic: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=800&q=80',
  marketing: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
  events: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
  web: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
  media: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=80',
  speaking: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80',
};

const ServiceMedia = ({ service, icon }) => {
  const imageUrl = service.imageUrl || DEFAULT_SERVICE_IMAGES[service.id];
  return (
  <div className="relative h-48 overflow-hidden">
    {imageUrl ? (
      <img
        src={imageUrl}
        alt={service.title}
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
    ) : (
      <div
        className={`w-full h-full bg-gradient-to-br ${
          service.accent === 'blue' ? 'from-[#0056B3] to-indigo-800' : 'from-[#1DB954] to-emerald-800'
        } transition-transform duration-700 ease-out group-hover:scale-105`}
      />
    )}
    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-5 text-white">
      <span className="inline-flex items-center gap-2 rounded-full bg-black/30 px-3 py-1.5 text-xs font-bold backdrop-blur-sm">
        {icon}
        <span>{service.title}</span>
      </span>
      <span className="h-2 w-2 rounded-full bg-[#1DB954] shadow-[0_0_12px_rgba(29,185,84,.9)] motion-safe:animate-pulse" />
    </div>
  </div>
  );
};

const GalleryMedia = ({ item, className = '' }) => {
  const mediaUrl =
    item.mediaType === 'video'
      ? item.videoFile?.url || item.videoUrl
      : item.photos?.[0]?.url || item.imageUrl;

  if (item.mediaType === 'video' && mediaUrl) {
    return (
      <video
        src={mediaUrl}
        muted
        preload="metadata"
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  if (mediaUrl) {
    return <img src={mediaUrl} alt="" className={`w-full h-full object-cover ${className}`} />;
  }

  return (
    <div className={`w-full h-full bg-gradient-to-br ${item.gradient || 'from-[#0056B3] to-[#1DB954]'} ${className}`} />
  );
};

const getInitialBlogs = () => [];

// 5. CUSTOMER TESTIMONIALS (CODED REVIEWS)
const TESTIMONIALS = [
  {
    id: 1,
    name: 'Sarita Gurung',
    roleEn: 'Owner, Trendy Boutique',
    roleNe: 'मालिक, ट्रेन्डी बुटिक',
    location: 'Butwal',
    service: 'Graphic Design',
    rating: 5,
    textEn:
      'Growaansh redesigned our boutique branding and social media creatives. Our Instagram following grew by 300% in three months and customers constantly compliment our new look.',
    textNe:
      'Growaansh ले हाम्रो बुटिकको ब्रान्डिङ र sociale मिडिया क्रिएटिभ पुनः डिजाइन गर्यो। तीन महिनामै हाम्रो Instagram फलोअर 300% ले बढ्यो र ग्राहकहरूले हाम्रो नयाँ रूपको प्रशंसा गरिरहन्छन्।',
  },
  {
    id: 2,
    name: 'Ramesh Bhandari',
    roleEn: 'Marketing Manager, Pokhara City Mall',
    roleNe: 'मार्केटिङ प्रबन्धक, पोखरा सिटी म-tal',
    location: 'Pokhara',
    service: 'Digital Marketing',
    rating: 5,
    textEn:
      'Their campaign strategy brought real foot traffic to our stores. The team is responsive, creative, and genuinely understands the local market.',
    textNe:
      'तिनीहरूको अभियान रणनीतिले हाम्रो पसलमा वास्तविक ग्राहक ल्यायो। टिम उत्तरदायी, सृजनशील र स्थानीय बजारलाई राम्रोसँग बुझ्छ।',
  },
  {
    id: 3,
    name: 'Anju Thapa',
    roleEn: 'Event Organizer, Kathmandu',
    roleNe: 'कार्यक्रम संयोजक, काठमाडौं',
    location: 'Kathmandu',
    service: 'Event Management',
    rating: 5,
    textEn:
      'From budgeting to decoration and live coordination, Growaansh handled our 500-guest wedding flawlessly. Guests are still talking about it.',
    textNe:
      'बजेटदेखि सजावट र प्रत्यक्ष समन्वयसम्म, Growaansh ले हाम्रो 500 पाहुनावाला विवाह पूर्णतया व्यवस्थित गर्‍यो। पाहुनाहरू अझै पनि यसबारे कुरा गरिरहने छन्।',
  },
  {
    id: 4,
    name: 'Nabin Karki',
    roleEn: 'Director, Karki Education Center',
    roleNe: 'निर्देशक, कार्की शिक्षा केन्द्र',
    location: 'Bhairahawa',
    service: 'Web Development',
    rating: 5,
    textEn:
      'They built our institute website with online admission forms and course listings. Parents can now register students from their phones, and our inquiries have doubled.',
    textNe:
      'तिनीहरूले हाम्रो संस्थानको वेबसाइटमा अनलाइन भर्ना फारम र कोर्स सूची राखेर बनाइदिए। अभिभावकहरूले अब फोनबाटै विद्यार्थी भर्ना गर्न सक्छन् र हाम्रो सोधपुछ दोब्बर भएको छ।',
  },
  {
    id: 5,
    name: 'Priya Shrestha',
    roleEn: 'Founder, Himalayan Crafts',
    roleNe: 'संस्थापक, हिमालयन क्राफ्ट्स',
    location: 'Pokhara',
    service: 'Graphic Design',
    rating: 5,
    textEn:
      'The packaging and product photography for our handmade goods look premium. Our products now sell in three new shops because the branding finally matches the quality.',
    textNe:
      'हाम्रो हस्तनिर्मित सामानको प्याकेजिङ र प्रोडक्ट फोटोग्राफी अब प्रिमियम देखिन्छ। ब्रान्डिङले गुणस्तरसँग मिलेसम्म हाम्रो सामान तीन नयाँ पसलमा बिक्रि हुन थालेको छ।',
  },
  {
    id: 6,
    name: 'Suman Thapa Magar',
    roleEn: 'HR Head, Lumbini Agro Group',
    roleNe: 'मानव स्रोत प्रमुख, लुम्बिनी एग्रो समूह',
    location: 'Butwal',
    service: 'Digital Marketing',
    rating: 4,
    textEn:
      'Growaansh ran our recruitment campaign across Facebook and local radio. We filled 40 seasonal positions in six weeks with a professional, well-managed process.',
    textNe:
      'Growaansh ले हाम्रो भर्ना अभियान Facebook र स्थानीय रेडियोमा चलायो। हमने ६ हप्तामै ४० सिजनल पद व्यावसायिक र व्यवस्थित प्रक्रियाले भर्ना गर्न सक्यौं।',
  },
  {
    id: 7,
    name: 'Deepak Adhikari',
    roleEn: 'President, Youth Summit Nepal',
    roleNe: 'अध्यक्ष, युवा सम्मेलन नेपाल',
    location: 'Kathmandu',
    service: 'Event Organizing',
    rating: 5,
    textEn:
      'From stage design to live streaming and MC coordination, the team managed our 3-day summit with 800 attendees without a single technical hiccup.',
    textNe:
      'स्टेज डिजाइनदेखि लाइभ स्ट्रिमिङ र एमसी समन्वयसम्म, टिमले हाम्रो ३ दिनको सम्मेलन ८०० सहभागीहरूसँग कुनै  प्राविधिक समस्या बिना व्यवस्थापन गर्‍यो।',
  },
  {
    id: 8,
    name: 'Mina Kafle',
    roleEn: 'Blogger & Content Creator',
    roleNe: 'ब्लगर र कन्टेन्ट क्रिएटर',
    location: 'Nepalgunj',
    service: 'Media Production',
    rating: 5,
    textEn:
      'Their podcast recording studio and editing team turned my rough audio into a polished weekly show. Listeners often ask who produces it — that says everything.',
    textNe:
      'तिनीहरूको Podcast रेकर्डिङ स्टुडियो र एडिटिङ टिमले मेरो कच्चा अडियोलाई सफा साप्ताहिक कार्यक्रममा बदलिदियो। सुन्नेहरू प्रायः प्रोडक्सन टिम सोध्छन् — यसले सबै कुरा भन्छ।',
  },
  {
    id: 9,
    name: 'Bharat Poudel',
    roleEn: 'School Teacher, Butwal',
    roleNe: 'शिक्षक, बुटवल',
    location: 'Butwal',
    service: 'Public Speaking & Leadership',
    rating: 5,
    textEn:
      'The public speaking workshop changed how I teach. I now start every class with confidence, and my students actually listen from the first minute.',
    textNe:
      'पब्लिक स्पिकिङ कार्यशालाले मेरो पढाउने तरिका नै बदलिदियो। अब म हरेक कक्षाको सुरुवात आत्मविश्वासका साथ गर्छु र विद्यार्थीहरूले पहिलो मिनेटदेखि नै ध्यान दिन्छन्।',
  },
];
export default function App() {
  const [activePage, setActivePage] = useState('home'); // 'home' | 'about' | 'services' | 'blogs' | 'gallery' | 'contact' | 'admin'
  const [lang, setLang] = useState(() => {
    try {
      return window.localStorage.getItem('growaansh_lang') === 'ne' ? 'ne' : 'en';
    } catch {
      return 'en';
    }
  }); // 'en' | 'ne'
  const [isDark, setIsDark] = useState(() => {
    try {
      return window.localStorage.getItem('growaansh_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [brandConfig, setBrandConfig] = useState(readBrandConfig);

  useEffect(() => {
    try {
      window.localStorage.setItem('growaansh_theme', isDark ? 'dark' : 'light');
      window.localStorage.setItem('growaansh_lang', lang);
    } catch {
      // storage unavailable
    }
  }, [isDark, lang]);

  // Blogs State (Interactive so Admin Panel can add/delete live posts)
  const [blogs, setBlogs] = useState(getInitialBlogs);
  const [cmsContent, setCmsContent] = useState(null);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [blogSearch, setBlogSearch] = useState('');
  const [blogCategory, setBlogCategory] = useState('All');

  // Gallery Filter & Lightbox
  const [galleryFilter, setGalleryFilter] = useState('All');
  const [selectedGalleryItem, setSelectedGalleryItem] = useState(null);
  const [galleryViewIndex, setGalleryViewIndex] = useState(0);
  const galleryScrollRef = useRef(null);
  const galleryLightboxRef = useRef(null);
  const [notices, setNotices] = useState([]);
  const [noticesLoaded, setNoticesLoaded] = useState(false);
  const [blogsLoaded, setBlogsLoaded] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);

  // Contact Form & Toast Notification
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    service: 'Graphic Designing',
    message: '',
  });
  const [toastMessage, setToastMessage] = useState('');

  // Customer auth state (login / sign up)
  const [authUser, setAuthUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [captchaKey, setCaptchaKey] = useState(0);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [resetUrl, setResetUrl] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  const refreshAuthCaptcha = useCallback(() => {
    setCaptchaKey((key) => key + 1);
    setCaptchaAnswer('');
  }, []);

  const openAuthModal = useCallback(() => {
    refreshAuthCaptcha();
    setAuthModalOpen(true);
  }, [refreshAuthCaptcha]);

  // Admin Create Blog Form State
  const [newBlog, setNewBlog] = useState({
    titleEn: '',
    titleNe: '',
    category: 'Digital Marketing',
    author: 'Admin - Growaansh',
    summaryEn: '',
    contentEn: '',
    summaryNe: '',
    contentNe: '',
  });

  const galleryItems = useMemo(() => {
    if (!Array.isArray(cmsContent?.gallery) || cmsContent.gallery.length === 0) {
      return GALLERY_ITEMS;
    }

    return cmsContent.gallery.map((item, index) => {
      const defaultItem =
        GALLERY_ITEMS.find((galleryItem) => galleryItem.id === item.id) ||
        GALLERY_ITEMS[index % GALLERY_ITEMS.length];
      return { ...defaultItem, ...item, gradient: item.gradient || defaultItem.gradient };
    });
  }, [cmsContent]);

  const teamMembers = useMemo(() => {
    if (Array.isArray(cmsContent?.teamMembers)) return cmsContent.teamMembers;
    return DEFAULT_TEAM_MEMBERS;
  }, [cmsContent]);

  const t = useMemo(() => {
    const base = TRANSLATIONS[lang];
    if (!cmsContent) {
      return {
        ...base,
        footer: {
          ...base.footer,
          socialLinks: {
            whatsapp: '',
            facebook: '',
            gmail: '',
            linkedin: '',
            tiktok: '',
            twitter: '',
          },
          rights: base.footer.rights.replace(
            /Growaansh Multipurpose Pvt\. Ltd\./g,
            brandConfig.companyName
          ),
        },
      };
    }

    const suffix = lang === 'en' ? 'En' : 'Ne';
    const localized = (source, field) => {
      const value = source?.[`${field}${suffix}`];
      return typeof value === 'string' && value.trim() ? value : undefined;
    };
    const services =
      Array.isArray(cmsContent.services) && cmsContent.services.length > 0
        ? cmsContent.services.map((service, index) => {
            const savedDeliverables = localized(service, 'deliverables');
            const deliverables =
              savedDeliverables
                ?.split(',')
                .map((deliverable) => deliverable.trim())
                .filter(Boolean) || [];

            return {
              id:
                typeof service.id === 'string' || typeof service.id === 'number'
                  ? service.id
                  : `service-${index}`,
              title:
                localized(service, 'title') ||
                service.titleEn ||
                service.title ||
                `Service ${index + 1}`,
              desc: localized(service, 'desc') || service.descEn || service.desc || '',
              imageUrl: typeof service.imageUrl === 'string' ? service.imageUrl : '',
              accent:
                service.accent === 'blue' || service.accent === 'green'
                  ? service.accent
                  : index % 2 === 0
                  ? 'blue'
                  : 'green',
              deliverables: deliverables.length ? deliverables : ['Service details'],
            };
          })
        : base.servicesSection.items;
    const stats = base.hero.stats.map((stat, index) => {
      const value = cmsContent.landingMeta?.[`stat${index + 1}Val`];
      if (typeof value !== 'string' || !value.trim()) return stat;
      const displayValue =
        lang === 'ne'
          ? value.replace(/[0-9]/g, (digit) => '०१२३४५६७८९'[Number(digit)])
          : value;
      return { ...stat, value: displayValue };
    });
    const footerRights = base.footer.rights.replace(
      /Growaansh Multipurpose Pvt\. Ltd\./g,
      brandConfig.companyName
    );

    return {
      ...base,
      hero: {
        ...base.hero,
        badge: localized(cmsContent.heroContent, 'badge') || base.hero.badge,
        title1: localized(cmsContent.heroContent, 'title1') || base.hero.title1,
        titleHighlight:
          localized(cmsContent.heroContent, 'titleHighlight') || base.hero.titleHighlight,
        subtitle: localized(cmsContent.heroContent, 'subtitle') || base.hero.subtitle,
        liveFeedImage:
          typeof cmsContent.heroContent?.liveFeedImage === 'string'
            ? cmsContent.heroContent.liveFeedImage.trim()
            : '',
        stats,
      },
      servicesSection: { ...base.servicesSection, items: services },
      about: {
        ...base.about,
        lead: localized(cmsContent.aboutContent, 'lead') || base.about.lead,
        missionDesc: localized(cmsContent.aboutContent, 'mission') || base.about.missionDesc,
        visionDesc: localized(cmsContent.aboutContent, 'vision') || base.about.visionDesc,
        regTitle:
          localized(cmsContent.aboutContent, 'profileTitle') || base.about.regTitle,
        regItems: [
          {
            label: lang === 'en' ? 'Company Name' : 'कम्पनीको नाम',
            value:
              localized(cmsContent.aboutContent, 'companyName') ||
              base.about.regItems[0].value,
          },
          {
            label: lang === 'en' ? 'Registered Office' : 'रजिष्टर्ड कार्यालय',
            value:
              localized(cmsContent.aboutContent, 'registeredOffice') ||
              base.about.regItems[1].value,
          },
          {
            label: lang === 'en' ? 'Nature of Business' : 'व्यवसायको प्रकृति',
            value:
              localized(cmsContent.aboutContent, 'natureOfBusiness') ||
              base.about.regItems[2].value,
          },
          {
            label: lang === 'en' ? 'Core Focus' : 'विशेष प्राथमिकता',
            value:
              localized(cmsContent.aboutContent, 'coreFocus') ||
              base.about.regItems[3].value,
          },
        ],
        locationTitle:
          localized(cmsContent.aboutContent, 'locationTitle') ||
          base.about.locationTitle,
        locationAddress:
          localized(cmsContent.aboutContent, 'locationAddress') ||
          base.about.locationAddress,
        locationMapUrl:
          typeof cmsContent.aboutContent?.locationMapUrl === 'string'
            ? cmsContent.aboutContent.locationMapUrl.trim()
            : '',
        locationCoords:
          typeof cmsContent.aboutContent?.locationCoords === 'string'
            ? cmsContent.aboutContent.locationCoords.trim()
            : '',
      },
      contact: {
        ...base.contact,
        officeValue:
          localized(cmsContent.contactContent, 'office') || base.contact.officeValue,
        phoneValue: cmsContent.contactContent?.phone || base.contact.phoneValue,
        emailValue: cmsContent.contactContent?.email || base.contact.emailValue,
        hoursValue:
          localized(cmsContent.contactContent, 'hours') || base.contact.hoursValue,
      },
      footer: {
        ...base.footer,
        desc: localized(cmsContent.landingMeta, 'footerDesc') || base.footer.desc,
        socialLinks: {
          whatsapp: cmsContent.landingMeta?.whatsappUrl || '',
          facebook: cmsContent.landingMeta?.facebookUrl || '',
          gmail: cmsContent.landingMeta?.gmailUrl || '',
          linkedin: cmsContent.landingMeta?.linkedinUrl || '',
          tiktok: cmsContent.landingMeta?.tiktokUrl || '',
          twitter: cmsContent.landingMeta?.twitterUrl || '',
        },
        rights:
          localized(cmsContent.landingMeta, 'copyright')?.replace(
            /Growaansh Multipurpose Pvt\. Ltd\./g,
            brandConfig.companyName
          ) || footerRights,
      },
    };
  }, [brandConfig, cmsContent, lang]);

  // Scroll to top smoothly when switching pages
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setMobileMenuOpen(false);
  }, [activePage]);

  useEffect(() => {
    const path = window.location.pathname;
    const isNoticeRoute = path.startsWith('/notice/');
    const isBlogRoute = path.startsWith('/blog/');
    if (isBlogRoute) return;
    trackPageView(isNoticeRoute ? 'notice' : activePage);
  }, [activePage]);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 4500);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadPublicContent = async () => {
      try {
        const response = await fetch('/api/content');
        if (!response.ok) {
          throw new Error(`Could not load public site content (HTTP ${response.status}).`);
        }
        const result = await response.json();
        if (cancelled) return;

        if (result.content) {
          setCmsContent(result.content);
          if (Array.isArray(result.content.blogs)) setBlogs(result.content.blogs);
          if (
            result.content.brandConfig &&
            typeof result.content.brandConfig === 'object'
          ) {
            setBrandConfig({
              ...DEFAULT_BRAND_CONFIG,
              ...readBrandConfig(),
              ...result.content.brandConfig,
            });
          }
        }
      } catch (error) {
        if (cancelled) return;
        console.error('Unable to load public PostgreSQL content:', error);
        showToast('Saved website content could not be loaded from PostgreSQL.');
      } finally {
        if (!cancelled) setBlogsLoaded(true);
      }
    };

    loadPublicContent();
    const refreshOnFocus = () => {
      if (document.visibilityState === 'visible') loadPublicContent();
    };
    const refreshOnVisibility = () => {
      if (document.visibilityState === 'visible') loadPublicContent();
    };

    window.addEventListener('focus', refreshOnFocus);
    window.addEventListener('pageshow', refreshOnFocus);
    document.addEventListener('visibilitychange', refreshOnVisibility);

    return () => {
      cancelled = true;
      window.removeEventListener('focus', refreshOnFocus);
      window.removeEventListener('pageshow', refreshOnFocus);
      document.removeEventListener('visibilitychange', refreshOnVisibility);
    };
  }, [showToast]);

  useEffect(() => {
    let cancelled = false;

    const loadNotices = async (openPopup = false) => {
      try {
        const response = await fetch('/api/notices');
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Could not load notices.');
        if (!cancelled) {
          setNotices(result.notices);
          setNoticesLoaded(true);
          if (openPopup && result.notices.length > 0) setNoticeOpen(true);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Unable to load public notices:', error);
          setNoticesLoaded(true);
        }
      }
    };

    loadNotices(true);
    const refreshOnFocus = () => {
      if (document.visibilityState === 'visible') loadNotices(false);
    };
    window.addEventListener('focus', refreshOnFocus);
    document.addEventListener('visibilitychange', refreshOnFocus);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', refreshOnFocus);
      document.removeEventListener('visibilitychange', refreshOnFocus);
    };
  }, []);

  useEffect(() => {
    const handleBrandUpdate = (event) => {
      if (event.detail?.brandConfig) {
        setBrandConfig({ ...DEFAULT_BRAND_CONFIG, ...event.detail.brandConfig });
      }
    };
    const handleStorage = (event) => {
      if (event.key === 'growaansh_cms_data') setBrandConfig(readBrandConfig());
    };

    window.addEventListener(BRAND_EVENT, handleBrandUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(BRAND_EVENT, handleBrandUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  useEffect(() => {
    if (!selectedBlog && !selectedGalleryItem && !noticeOpen) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setSelectedBlog(null);
        setSelectedGalleryItem(null);
        setNoticeOpen(false);
      }
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selectedBlog, selectedGalleryItem, noticeOpen]);

  useEffect(() => {
    setGalleryViewIndex(0);
    galleryLightboxRef.current?.scrollTo({ left: 0 });
  }, [selectedGalleryItem?.id]);

  // Filtered Blogs
  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const matchesCat = blogCategory === 'All' || blog.category === blogCategory;
      const query = blogSearch.toLowerCase().trim();
      const contentEnText = stripHtmlToText(blog.contentEn).toLowerCase();
      const contentNeText = stripHtmlToText(blog.contentNe).toLowerCase();
      const matchesSearch =
        !query ||
        blog.titleEn.toLowerCase().includes(query) ||
        blog.titleNe.toLowerCase().includes(query) ||
        blog.summaryEn.toLowerCase().includes(query) ||
        blog.summaryNe.toLowerCase().includes(query) ||
        contentEnText.includes(query) ||
        contentNeText.includes(query) ||
        blog.category.toLowerCase().includes(query);
      return matchesCat && matchesSearch;
    });
  }, [blogs, blogCategory, blogSearch]);

  // Filtered Gallery
  const filteredGallery = useMemo(() => {
    if (galleryFilter === 'All') return galleryItems;
    return galleryItems.filter((item) => item.category === galleryFilter);
  }, [galleryFilter, galleryItems]);

  // Handle Contact Submit
  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.phone.trim()) return;
    const serviceOptions = t.servicesSection.items.map((item) => item.title);
    const selectedService = serviceOptions.includes(contactForm.service)
      ? contactForm.service
      : serviceOptions[0] || '';
    const payload = {
      name: contactForm.name.trim(),
      email: contactForm.email.trim(),
      phone: contactForm.phone.trim(),
      service: selectedService,
      message: contactForm.message.trim(),
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Could not send your inquiry.');
      }
    } catch (error) {
      console.error('Unable to submit contact inquiry:', error);
      showToast(
        lang === 'en'
          ? 'Your inquiry could not be submitted. Please try again.'
          : 'तपाईंको सन्देश पठाउन सकिएन। पुनः प्रयास गर्नुहोस्।'
      );
      return;
    }

    showToast(
      lang === 'en'
        ? 'Inquiry submitted successfully. It is now visible in the admin panel.'
        : 'सन्देश सफलतापूर्वक पठाइयो। अब यो एडमिन प्यानलमा देखिनेछ।'
    );
    setContactForm({
      name: '',
      email: '',
      phone: '',
      service: t.servicesSection.items[0]?.title || 'Graphic Designing',
      message: '',
    });
  };

  // Load current customer session on mount
  useEffect(() => {
    let cancelled = false;
    fetch('/api/users/me', { credentials: 'same-origin' })
      .then((res) => res.json())
      .then((result) => {
        if (cancelled || !result?.user) return;
        setAuthUser(result.user);
        setContactForm((prev) => ({
          ...prev,
          name: result.user.name || prev.name,
          email: result.user.email || prev.email,
          phone: result.user.phone || prev.phone,
        }));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Handle Google sign-in redirect result (?auth=google_*)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const authResult = params.get('auth');
    if (!authResult) return;
    params.delete('auth');
    const remaining = params.toString();
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${remaining ? `?${remaining}` : ''}${window.location.hash}`
    );

    if (authResult === 'google_success') {
      fetch('/api/users/me', { credentials: 'same-origin' })
        .then((res) => res.json())
        .then((result) => {
          if (!result?.user) return;
          setAuthUser(result.user);
          setContactForm((prev) => ({
            ...prev,
            name: result.user.name || prev.name,
            email: result.user.email || prev.email,
            phone: result.user.phone || prev.phone,
          }));
          showToast(
            lang === 'en'
              ? 'Signed in with Google successfully.'
              : 'Google मार्फत सफलतापूर्वक लग इन भयो।'
          );
        })
        .catch(() => {});
    } else if (authResult === 'google_unconfigured') {
      showToast(
        lang === 'en'
          ? 'Google sign-in is not configured on the server yet.'
          : 'Google साइन इन अझै मा सेटअप भएको छैन।'
      );
    } else {
      showToast(
        lang === 'en'
          ? 'Google sign-in failed or was cancelled. Please try again.'
          : 'Google साइन इन असफल भयो वा रद्द गरियो। कृपया फेरि प्रयास गर्नुहोस्।'
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle password reset link (?reset=token)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('reset');
    if (!token) return;
    params.delete('reset');
    const remaining = params.toString();
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${remaining ? `?${remaining}` : ''}${window.location.hash}`
    );
    setResetToken(token);
    setAuthForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
    setAuthMode('reset');
    setAuthError('');
    setAuthNotice('');
    openAuthModal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle customer login / sign up
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const isSignup = authMode === 'signup';
    if (isSignup && authForm.password !== authForm.confirmPassword) {
      setAuthError(lang === 'en' ? 'Passwords do not match.' : 'पासवर्ड मिल्दैन।');
      setAuthLoading(false);
      return;
    }
    const payload = isSignup
      ? {
          fullName: authForm.fullName.trim(),
          email: authForm.email.trim(),
          phone: authForm.phone.trim(),
          address: authForm.address.trim(),
          password: authForm.password,
          captchaAnswer: captchaAnswer.trim(),
        }
      : { email: authForm.email.trim(), password: authForm.password, captchaAnswer: captchaAnswer.trim() };

    try {
      const response = await fetch(isSignup ? '/api/users/signup' : '/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || 'Authentication failed. Please try again.');
      }
      setAuthUser(result.user);
      setAuthForm({ fullName: '', email: '', phone: '', address: '', password: '', confirmPassword: '' });
      setContactForm((prev) => ({
        ...prev,
        name: result.user.name || prev.name,
        email: result.user.email || prev.email,
        phone: result.user.phone || prev.phone,
      }));
      showToast(
        lang === 'en'
          ? isSignup
            ? 'Account created successfully. Welcome!'
            : 'Logged in successfully.'
          : isSignup
            ? 'खाता सफलतापूर्वक सिर्जना भयो। स्वागत छ!'
            : 'सफलतापूर्वक लग इन भयो।'
      );
    } catch (error) {
      setAuthError(error.message || 'Something went wrong. Please try again.');
      refreshAuthCaptcha();
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.assign('/api/auth/google');
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setResetUrl('');
    setAuthLoading(true);
    try {
      const response = await fetch('/api/users/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          email: authForm.email.trim(),
          captchaAnswer: captchaAnswer.trim(),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || 'Could not process the request.');
      }
      setAuthNotice(
        result.message ||
          (lang === 'en'
            ? 'If an account exists, a reset link has been sent.'
            : 'खाता छ भने रिसेट लिङ्क पठाइएको छ।')
      );
      if (result.resetUrl) setResetUrl(result.resetUrl);
      refreshAuthCaptcha();
    } catch (error) {
      setAuthError(error.message || 'Something went wrong. Please try again.');
      refreshAuthCaptcha();
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    if (authForm.password !== authForm.confirmPassword) {
      setAuthError(lang === 'en' ? 'Passwords do not match.' : 'पासवर्ड मिल्दैन।');
      return;
    }
    setAuthLoading(true);
    try {
      const response = await fetch('/api/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          token: resetToken,
          password: authForm.password,
          captchaAnswer: captchaAnswer.trim(),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || 'Could not reset the password.');
      }
      setAuthForm({ fullName: '', email: '', phone: '', address: '', password: '', confirmPassword: '' });
      setResetToken('');
      setAuthMode('login');
      setAuthNotice(
        lang === 'en'
          ? 'Password updated successfully. Please log in.'
          : 'पासवर्ड सफलतापूर्वक अपडेट भयो। कृपया लग इन गर्नुहोस्।'
      );
      refreshAuthCaptcha();
    } catch (error) {
      setAuthError(error.message || 'Something went wrong. Please try again.');
      refreshAuthCaptcha();
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUserLogout = async () => {
    try {
      await fetch('/api/users/logout', { method: 'POST', credentials: 'same-origin' });
    } catch {}
    setAuthUser(null);
    showToast(lang === 'en' ? 'You have been logged out.' : 'तपाईं लग आउट हुनुभयो।');
  };

  // Handle Admin Publish Blog
  const handlePublishBlog = (e) => {
    e.preventDefault();
    if (!newBlog.titleEn.trim() || !newBlog.contentEn.trim()) return;

    const contentEn = newBlog.contentEn.trim();
    const contentNe = newBlog.contentNe.trim() || contentEn;
    const summaryEn =
      newBlog.summaryEn.trim() || contentEn.slice(0, 120) + (contentEn.length > 120 ? '...' : '');
    const summaryNe =
      newBlog.summaryNe.trim() || contentNe.slice(0, 120) + (contentNe.length > 120 ? '...' : '');
    const readMinutes = Math.max(1, Math.ceil(contentEn.split(/\s+/).length / 200));

    const created = {
      id: Date.now(),
      category: newBlog.category,
      date: new Intl.DateTimeFormat(lang === 'ne' ? 'ne-NP' : 'en-US', {
        dateStyle: 'medium',
      }).format(new Date()),
      readTime: `${readMinutes} min read`,
      author: newBlog.author || 'Growaansh Team',
      gradient: 'from-[#0056B3] via-blue-600 to-[#1DB954]',
      titleEn: newBlog.titleEn.trim(),
      titleNe: newBlog.titleNe.trim() || newBlog.titleEn.trim(),
      summaryEn,
      summaryNe,
      contentEn,
      contentNe,
    };

    setBlogs((currentBlogs) => [created, ...currentBlogs]);
    setNewBlog({
      titleEn: '',
      titleNe: '',
      category: 'Digital Marketing',
      author: 'Admin - Growaansh',
      summaryEn: '',
      contentEn: '',
      summaryNe: '',
      contentNe: '',
    });
    showToast(
      lang === 'en'
        ? 'Daily Blog Published Live! Check the Blogs page.'
        : 'नयाँ दैनिक ब्लग प्रकाशित भयो! ब्लग पेजमा हेर्नुहोस्।'
    );
  };

  const handleDeleteBlog = (id) => {
    setBlogs((currentBlogs) => currentBlogs.filter((b) => b.id !== id));
    showToast(lang === 'en' ? 'Blog post removed.' : 'ब्लग हटाइयो।');
  };

  const openBlogPost = (blog) => {
    window.location.href = `/blog/${blog.id}`;
  };

  const getServiceIcon = (id) => {
    switch (id) {
      case 'graphic':
        return <Palette className="w-7 h-7" />;
      case 'marketing':
        return <Megaphone className="w-7 h-7" />;
      case 'events':
        return <CalendarCheck className="w-7 h-7" />;
      case 'web':
        return <Code2 className="w-7 h-7" />;
      case 'media':
        return <Camera className="w-7 h-7" />;
      case 'speaking':
        return <Mic className="w-7 h-7" />;
      default:
        return <Sparkles className="w-6 h-6" />;
    }
  };

  const navItems = [
    { key: 'home', label: t.nav.home },
    { key: 'about', label: t.nav.about },
    { key: 'services', label: t.nav.services },
    { key: 'blogs', label: t.nav.blogs },
    { key: 'gallery', label: t.nav.gallery },
    { key: 'contact', label: t.nav.contact },
  ];

  // Dynamic theme utility classes
  const bgMain = isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const bgCard = isDark
    ? 'bg-slate-900/90 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200/80 text-slate-900';
  const textMuted = isDark ? 'text-slate-400' : 'text-slate-600';
  const noticeRouteMatch =
    typeof window === 'undefined'
      ? null
      : window.location.pathname.match(/^\/notice\/(\d+)\/?$/);
  const noticeRouteId = noticeRouteMatch ? Number(noticeRouteMatch[1]) : null;
  const routeNotice =
    noticeRouteId === null
      ? null
      : notices.find((notice) => Number(notice.id) === noticeRouteId) || null;
  const blogRouteMatch =
    typeof window === 'undefined'
      ? null
      : window.location.pathname.match(/^\/blog\/(\d+)\/?$/);
  const blogRouteId = blogRouteMatch ? Number(blogRouteMatch[1]) : null;
  const routeBlog =
    blogRouteId === null
      ? null
      : blogs.find((blog) => Number(blog.id) === blogRouteId) || null;

  if (blogRouteId !== null) {
    return (
      <PublicBlogPage
        blog={routeBlog}
        isLoading={!blogsLoaded && !routeBlog}
        brandConfig={brandConfig}
      />
    );
  }

  if (noticeRouteId !== null) {
    return (
      <PublicNoticePage
        notice={routeNotice}
        isLoading={!noticesLoaded}
        brandConfig={brandConfig}
      />
    );
  }

  const authCaptchaField = (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
        {lang === 'en' ? 'Captcha' : 'क्याप्चा'} *
      </label>
      <div className="flex items-center gap-2">
        <img
          src={`/api/auth/captcha.svg?v=${captchaKey}`}
          alt={lang === 'en' ? 'Captcha' : 'क्याप्चा'}
          className="h-12 flex-1 min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
        />
        <button
          type="button"
          onClick={refreshAuthCaptcha}
          aria-label={lang === 'en' ? 'New captcha' : 'नयाँ क्याप्चा'}
          title={lang === 'en' ? 'New captcha' : 'नयाँ क्याप्चा'}
          className={`shrink-0 h-12 w-11 inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
            isDark
              ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
              : 'border-slate-300 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <RefreshCw className="w-4 h-4" />
        </button>
        <input
          type="text"
          required
          value={captchaAnswer}
          onChange={(e) => setCaptchaAnswer(e.target.value)}
          placeholder={lang === 'en' ? 'Enter code' : 'कोड लेख्नुहोस्'}
          autoComplete="off"
          className={`w-32 shrink-0 px-3 py-3 rounded-xl text-base border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:border-[#0056B3] ${
            isDark
              ? 'bg-slate-950 border-slate-800 text-white'
              : 'bg-slate-50 border-slate-300 text-slate-900'
          }`}
        />
      </div>
    </div>
  );

  return (
    <div className={`${isDark ? 'dark' : ''} min-h-screen flex flex-col transition-colors duration-300 font-sans text-base leading-relaxed lg:text-[17px] ${bgMain}`}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md animate-bounce">
          <div className="flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl bg-[#0056B3] text-white border border-blue-400/30">
            <CheckCircle2 className="w-5 h-5 text-[#1DB954] shrink-0" />
            <p className="text-sm font-medium">{toastMessage}</p>
          </div>
        </div>
      )}

      {/* =====================================================================
          LOGIN / SIGN UP MODAL
         ===================================================================== */}
      {authModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setAuthModalOpen(false)}
        >
          <div
            className={`w-full max-w-md rounded-2xl border p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <h2 className="text-xl font-extrabold">
                  {authUser
                    ? lang === 'en' ? 'My Account' : 'मेरो खाता'
                    : authMode === 'signup'
                      ? lang === 'en' ? 'Create Account' : 'खाता सिर्जना गर्नुहोस्'
                      : lang === 'en' ? 'Welcome Back' : 'फेरि स्वागत छ'}
                </h2>
                <p className={`text-sm mt-1 ${textMuted}`}>
                  {authUser
                    ? lang === 'en' ? 'You are logged in.' : 'तपाईं लग इन हुनुहुन्छ।'
                    : authMode === 'signup'
                      ? lang === 'en' ? 'Join Growaansh in seconds.' : 'छिटो Growaansh मा सामेल हुनुहोस्।'
                      : lang === 'en' ? 'Login to continue.' : 'जारी राख्न लग इन गर्नुहोस्।'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                aria-label="Close"
                className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                  isDark
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {authUser ? (
              <div className="space-y-4">
                <div className={`rounded-xl border p-4 ${isDark ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-slate-50'}`}>
                  <p className="text-sm font-bold">{authUser.name || authUser.email}</p>
                  <p className={`text-xs mt-1 ${textMuted}`}>
                    {authUser.email}
                    {authUser.phone ? ` · ${authUser.phone}` : ''}
                  </p>
                  {authUser.address ? (
                    <p className={`text-xs mt-1 ${textMuted}`}>{authUser.address}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => { handleUserLogout(); setAuthModalOpen(false); }}
                  className="w-full py-3 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors cursor-pointer"
                >
                  {lang === 'en' ? 'Log out' : 'लग आउट'}
                </button>
              </div>
            ) : (
              <>
                {authMode === 'forgot' && (
                  <form onSubmit={handleForgotSubmit} className="space-y-4">
                    <p className={`text-sm leading-relaxed ${textMuted}`}>
                      {lang === 'en'
                        ? 'Enter your account email and we will send you a password reset link.'
                        : 'आफ्नो खाता इमेल लेख्नुहोस्, हामी पासवर्ड रिसेट लिङ्क पठाउँछौं।'}
                    </p>
                    {authNotice && (
                      <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{authNotice}</p>
                    )}
                    {resetUrl && (
                      <a
                        href={resetUrl}
                        className="block text-xs font-bold text-[#0056B3] dark:text-[#1DB954] underline break-all"
                      >
                        {resetUrl}
                      </a>
                    )}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                        {lang === 'en' ? 'Email Address' : 'इमेल ठेगाना'} *
                      </label>
                      <input
                        type="email"
                        required
                        value={authForm.email}
                        onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                        placeholder="you@example.com"
                        className={`w-full px-4 py-3 rounded-xl text-base border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:border-[#0056B3] ${
                          isDark
                            ? 'bg-slate-950 border-slate-800 text-white'
                            : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>
                    {authCaptchaField}
                    {authError && (
                      <p className="text-sm font-semibold text-red-500">{authError}</p>
                    )}
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="group/btn inline-flex items-center justify-center gap-2 w-full px-7 py-3 rounded-full text-base font-bold text-white bg-gradient-to-r from-[#0056B3] to-[#1DB954] hover:-translate-y-0.5 hover:shadow-xl hover:shadow-emerald-500/30 active:translate-y-0 shadow-lg shadow-blue-600/30 transition-all duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <span>
                        {authLoading
                          ? lang === 'en' ? 'Please wait…' : 'कृपया प्रतीक्षा गर्नुहोस्…'
                          : lang === 'en' ? 'Send Reset Link' : 'रिसेट लिङ्क पठाउनुहोस्'}
                      </span>
                      {!authLoading && (
                        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAuthMode('login'); setAuthError(''); setAuthNotice(''); setResetUrl(''); }}
                      className={`w-full text-sm font-bold cursor-pointer ${textMuted} hover:text-[#0056B3] dark:hover:text-[#1DB954]`}
                    >
                      {lang === 'en' ? '← Back to Login' : '← लग इनमा फर्कनुहोस्'}
                    </button>
                  </form>
                )}

                {authMode === 'reset' && (
                  <form onSubmit={handleResetSubmit} className="space-y-4">
                    <p className={`text-sm leading-relaxed ${textMuted}`}>
                      {lang === 'en'
                        ? 'Choose a new password for your account.'
                        : 'आफ्नो खाताका लागि नयाँ पासवर्ड छान्नुहोस्।'}
                    </p>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                        {lang === 'en' ? 'New Password' : 'नयाँ पासवर्ड'} *
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={authForm.password}
                        onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                        placeholder="••••••••"
                        className={`w-full px-4 py-3 rounded-xl text-base border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:border-[#0056B3] ${
                          isDark
                            ? 'bg-slate-950 border-slate-800 text-white'
                            : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                        {lang === 'en' ? 'Retype Password' : 'पासवर्ड फेरि लेख्नुहोस्'} *
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={authForm.confirmPassword}
                        onChange={(e) => setAuthForm({ ...authForm, confirmPassword: e.target.value })}
                        placeholder="••••••••"
                        className={`w-full px-4 py-3 rounded-xl text-base border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:border-[#0056B3] ${
                          isDark
                            ? 'bg-slate-950 border-slate-800 text-white'
                            : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>
                    {authCaptchaField}
                    {authNotice && (
                      <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{authNotice}</p>
                    )}
                    {authError && (
                      <p className="text-sm font-semibold text-red-500">{authError}</p>
                    )}
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="group/btn inline-flex items-center justify-center gap-2 w-full px-7 py-3 rounded-full text-base font-bold text-white bg-gradient-to-r from-[#0056B3] to-[#1DB954] hover:-translate-y-0.5 hover:shadow-xl hover:shadow-emerald-500/30 active:translate-y-0 shadow-lg shadow-blue-600/30 transition-all duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <span>
                        {authLoading
                          ? lang === 'en' ? 'Please wait…' : 'कृपया प्रतीक्षा गर्नुहोस्…'
                          : lang === 'en' ? 'Update Password' : 'पासवर्ड अपडेट गर्नुहोस्'}
                      </span>
                      {!authLoading && (
                        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAuthMode('login'); setAuthError(''); setAuthNotice(''); setResetToken(''); }}
                      className={`w-full text-sm font-bold cursor-pointer ${textMuted} hover:text-[#0056B3] dark:hover:text-[#1DB954]`}
                    >
                      {lang === 'en' ? '← Back to Login' : '← लग इनमा फर्कनुहोस्'}
                    </button>
                  </form>
                )}

                {(authMode === 'login' || authMode === 'signup') && (
                <>
                <div className="inline-flex rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden mb-4 w-full">
                  <button
                    type="button"
                    onClick={() => { setAuthMode('login'); setAuthError(''); }}
                    className={`flex-1 px-4 py-2 text-sm font-bold transition-colors cursor-pointer ${
                      authMode === 'login'
                        ? 'bg-[#0056B3] text-white'
                        : isDark
                          ? 'bg-slate-950 text-slate-300 hover:text-white'
                          : 'bg-slate-50 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lang === 'en' ? 'Login' : 'लग इन'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthMode('signup'); setAuthError(''); }}
                    className={`flex-1 px-4 py-2 text-sm font-bold transition-colors cursor-pointer ${
                      authMode === 'signup'
                        ? 'bg-[#1DB954] text-slate-950'
                        : isDark
                          ? 'bg-slate-950 text-slate-300 hover:text-white'
                          : 'bg-slate-50 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lang === 'en' ? 'Sign Up' : 'साइन अप'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className={`inline-flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl text-sm font-bold border transition-all duration-300 cursor-pointer mb-4 ${
                    isDark
                      ? 'bg-slate-950 border-slate-700 text-white hover:border-slate-500'
                      : 'bg-white border-slate-300 text-slate-800 hover:border-slate-400 hover:shadow-sm'
                  }`}
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                  </svg>
                  {lang === 'en' ? 'Continue with Google' : 'Google मार्फत जारी राख्नुहोस्'}
                </button>

                <div className={`flex items-center gap-3 text-xs font-bold uppercase tracking-wider mb-4 ${textMuted}`}>
                  <span className="flex-1 h-px bg-slate-300 dark:bg-slate-700" />
                  {lang === 'en' ? 'or use email' : 'वा इमेल प्रयोग गर्नुहोस्'}
                  <span className="flex-1 h-px bg-slate-300 dark:bg-slate-700" />
                </div>

                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {authMode === 'signup' && (
                    <>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                          {lang === 'en' ? 'Full Name' : 'पूरा नाम'} *
                        </label>
                        <input
                          type="text"
                          required
                          value={authForm.fullName}
                          onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })}
                          placeholder={lang === 'en' ? 'Your Full Name' : 'तपाईंको पूरा नाम'}
                          className={`w-full px-4 py-3 rounded-xl text-base border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:border-[#0056B3] ${
                            isDark
                              ? 'bg-slate-950 border-slate-800 text-white'
                              : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                          {lang === 'en' ? 'Contact Number' : 'सम्पर्क नम्बर'} *
                        </label>
                        <input
                          type="tel"
                          required
                          value={authForm.phone}
                          onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                          placeholder="+977 98XXXXXXXX"
                          className={`w-full px-4 py-3 rounded-xl text-base border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:border-[#0056B3] ${
                            isDark
                              ? 'bg-slate-950 border-slate-800 text-white'
                              : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                          {lang === 'en' ? 'Address' : 'ठेगाना'}
                        </label>
                        <input
                          type="text"
                          value={authForm.address}
                          onChange={(e) => setAuthForm({ ...authForm, address: e.target.value })}
                          placeholder={lang === 'en' ? 'Your address' : 'तपाईंको ठेगाना'}
                          className={`w-full px-4 py-3 rounded-xl text-base border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:border-[#0056B3] ${
                            isDark
                              ? 'bg-slate-950 border-slate-800 text-white'
                              : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>
                    </>
                  )}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                      {lang === 'en' ? 'Email Address' : 'इमेल ठेगाना'} *
                    </label>
                    <input
                      type="email"
                      required
                      value={authForm.email}
                      onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                      placeholder="you@example.com"
                      className={`w-full px-4 py-3 rounded-xl text-base border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:border-[#0056B3] ${
                        isDark
                          ? 'bg-slate-950 border-slate-800 text-white'
                          : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                      {lang === 'en' ? 'Password' : 'पासवर्ड'} *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={authMode === 'signup' ? 8 : 1}
                      value={authForm.password}
                      onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                      placeholder="••••••••"
                      className={`w-full px-4 py-3 rounded-xl text-base border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:border-[#0056B3] ${
                        isDark
                          ? 'bg-slate-950 border-slate-800 text-white'
                          : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                  {authMode === 'signup' && (
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                        {lang === 'en' ? 'Retype Password' : 'पासवर्ड फेरि लेख्नुहोस्'} *
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={authForm.confirmPassword}
                        onChange={(e) => setAuthForm({ ...authForm, confirmPassword: e.target.value })}
                        placeholder="••••••••"
                        className={`w-full px-4 py-3 rounded-xl text-base border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:border-[#0056B3] ${
                          isDark
                            ? 'bg-slate-950 border-slate-800 text-white'
                            : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>
                  )}

                  {authMode === 'login' && (
                    <div className="text-right -mt-2">
                      <button
                        type="button"
                        onClick={() => { setAuthMode('forgot'); setAuthError(''); setAuthNotice(''); setResetUrl(''); }}
                        className={`text-sm font-bold cursor-pointer ${textMuted} hover:text-[#0056B3] dark:hover:text-[#1DB954] hover:underline`}
                      >
                        {lang === 'en' ? 'Forgot password?' : 'पासवर्ड बिर्सनुभयो?'}
                      </button>
                    </div>
                  )}

                  {authCaptchaField}

                  {authError && (
                    <p className="text-sm font-semibold text-red-500">{authError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="group/btn inline-flex items-center justify-center gap-2 w-full px-7 py-3 rounded-full text-base font-bold text-white bg-gradient-to-r from-[#0056B3] to-[#1DB954] hover:-translate-y-0.5 hover:shadow-xl hover:shadow-emerald-500/30 active:translate-y-0 shadow-lg shadow-blue-600/30 transition-all duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <span>
                      {authLoading
                        ? lang === 'en' ? 'Please wait…' : 'कृपया प्रतीक्षा गर्नुहोस्…'
                        : authMode === 'signup'
                          ? lang === 'en' ? 'Create Account' : 'खाता सिर्जना गर्नुहोस्'
                          : lang === 'en' ? 'Login' : 'लग इन'}
                    </span>
                    {!authLoading && (
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                    )}
                  </button>
                </form>
                </>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          TOP NAVIGATION BAR (Sticky, Responsive, EN/NE & Dark/Light Toggles)
         ===================================================================== */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors duration-300 ${
          isDark
            ? 'bg-slate-950/90 border-slate-800'
            : 'bg-white/95 border-slate-200/80 shadow-sm'
        }`}
      >
        <div className="mx-auto w-full max-w-[90rem] px-2 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 py-1">
            {/* Brand Logo */}
            <button
              onClick={() => setActivePage('home')}
              className="shrink-0 text-left focus:outline-none max-w-[16rem] sm:max-w-[20rem]"
              aria-label="Growaansh Home"
            >
              <GrowaanshLogo isDark={isDark} brandConfig={brandConfig} header />
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5">
              {navItems.map((item) => {
                const isActive = activePage === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => setActivePage(item.key)}
                    className={`px-2.5 xl:px-3 2xl:px-3.5 py-2 rounded-lg text-[15px] lg:text-base xl:text-lg font-semibold leading-6 xl:leading-7 whitespace-nowrap transition-all duration-200 ${
                      isActive
                        ? 'bg-[#0056B3]/10 text-[#0056B3] dark:bg-[#1DB954]/15 dark:text-emerald-300'
                        : isDark
                        ? 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                        : 'text-slate-700 hover:text-[#0056B3] hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Right Controls: Language Toggle, Theme Toggle, CTA, Mobile Hamburger */}
            <div className="flex shrink-0 items-center gap-0.5 sm:gap-2 xl:gap-3">
              <button
                type="button"
                onClick={() => setNoticeOpen(true)}
                aria-label={lang === 'en' ? 'Important notices' : 'महत्वपूर्ण सूचना'}
                className={`relative min-h-11 shrink-0 p-1.5 sm:p-2 rounded-full border transition-all hover:-translate-y-0.5 ${
                  isDark
                    ? 'bg-slate-900 border-slate-700 text-slate-200 hover:border-white/40'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:border-[#0056B3]'
                }`}
              >
                <Bell className="w-4 h-4 text-[#0056B3] dark:text-white" />
                {notices.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-extrabold text-[#0056B3] ring-1 ring-[#0056B3]/20">
                    {notices.length}
                  </span>
                )}
              </button>

              {/* Language Switcher (EN | ने) */}
              <button
                onClick={() => setLang(lang === 'en' ? 'ne' : 'en')}
                title="Switch Language (English / नेपाली)"
                className={`flex min-h-11 shrink-0 items-center gap-0.5 sm:gap-1.5 px-1.5 sm:px-2.5 py-1.5 rounded-full text-base lg:text-[1.0625rem] xl:text-lg font-bold leading-6 border transition-all ${
                  isDark
                    ? 'bg-slate-900 border-slate-700 text-slate-200 hover:border-[#1DB954]'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:border-[#0056B3]'
                }`}
              >
                <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[#1DB954]" />
                <span className={lang === 'en' ? 'text-[#0056B3] dark:text-emerald-300' : ''}>EN</span>
                <span className="opacity-40">|</span>
                <span className={lang === 'ne' ? 'text-[#0056B3] dark:text-emerald-300' : ''}>ने</span>
              </button>

              {/* Light / Dark Theme Toggle */}
              <button
                onClick={() => setIsDark(!isDark)}
                aria-label="Toggle Dark or Light Mode"
                className={`min-h-11 shrink-0 p-1.5 sm:p-2 rounded-full border transition-all ${
                  isDark
                    ? 'bg-slate-900 border-slate-700 text-amber-400 hover:bg-slate-800'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Login / Sign Up CTA Button */}
              <button
                onClick={openAuthModal}
                className="group hidden lg:inline-flex shrink-0 items-center gap-2 px-4 xl:px-5 py-2 rounded-full text-base lg:text-[1.0625rem] xl:text-lg font-bold leading-6 whitespace-nowrap text-white bg-gradient-to-r from-[#0056B3] to-[#1DB954] shadow-lg shadow-blue-600/30 hover:shadow-emerald-500/40 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
              >
                <span className="flex items-center justify-center w-7 h-7 rounded-full bg-white/15 backdrop-blur-sm">
                  <User className="w-4 h-4" />
                </span>
                <span>
                  {authUser
                    ? authUser.name?.split(' ')[0] || authUser.email
                    : lang === 'en'
                      ? 'Login / Sign Up'
                      : 'लग इन / साइन अप'}
                </span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation"
                className={`lg:hidden min-h-11 shrink-0 p-1.5 sm:p-2 rounded-lg border ${
                  isDark
                    ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer Menu */}
          {mobileMenuOpen && (
            <div
              id="mobile-navigation"
              className={`lg:hidden py-3 sm:py-4 border-t space-y-1.5 ${
                isDark ? 'border-slate-800' : 'border-slate-200'
              }`}
            >
              {navItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => setActivePage(item.key)}
                  className={`block w-full min-w-0 text-left px-4 py-2.5 rounded-lg text-lg font-semibold leading-7 whitespace-normal break-words transition-colors ${
                    activePage === item.key
                      ? 'bg-[#0056B3] text-white'
                      : isDark
                      ? 'text-slate-300 hover:bg-slate-900'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-2 px-2">
                <button
                  onClick={() => { setMobileMenuOpen(false); openAuthModal(); }}
                  className="group flex w-full min-w-0 items-center justify-center gap-2 py-2.5 px-3 rounded-full text-base font-bold leading-6 whitespace-normal break-words text-white bg-gradient-to-r from-[#0056B3] to-[#1DB954] shadow-lg shadow-blue-600/25 transition-all duration-300 cursor-pointer"
                >
                  <User className="w-4 h-4 shrink-0" />
                  <span>
                    {authUser
                      ? authUser.name?.split(' ')[0] || authUser.email
                      : lang === 'en'
                        ? 'Login / Sign Up'
                        : 'लग इन / साइन अप'}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* =====================================================================
          MAIN PAGE CONTENT ROUTER
         ===================================================================== */}
      <main className="flex-1">
        {/* -------------------------------------------------------------------
            PAGE 1: HOME PAGE
           ------------------------------------------------------------------- */}
        {activePage === 'home' && (
          <div>
            {/* HERO SECTION */}
            <section className="relative overflow-hidden py-10 sm:py-14 lg:py-20">
              {/* Decorative Brand Glows */}
              <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#0056B3]/10 blur-3xl" />
              <div className="pointer-events-none absolute top-32 -right-24 w-96 h-96 rounded-full bg-[#1DB954]/10 blur-3xl" />

              {/* Floating Bubbles */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                {Array.from({ length: 14 }).map((_, i) => {
                  const palette = [
                    '0, 86, 179',
                    '29, 219, 84',
                    '139, 92, 246',
                    '249, 115, 22',
                    '236, 72, 153',
                    '234, 179, 8',
                    '6, 182, 212',
                    '239, 68, 68',
                  ];
                  const hue = palette[i % palette.length];
                  const size = 8 + ((i * 13) % 44);
                  return (
                    <span
                      key={i}
                      className="hero-bubble"
                      style={{
                        left: `${(i * 37 + 6) % 96}%`,
                        width: `${size}px`,
                        height: `${size}px`,
                        '--bubble-duration': `${11 + ((i * 7) % 13)}s`,
                        '--bubble-delay': `${-((i * 2.1) % 18)}s`,
                        '--bubble-opacity': `${0.18 + (i % 4) * 0.08}`,
                        background: `radial-gradient(circle at 32% 30%, rgba(255,255,255,0.65), rgba(${hue},0.10) 70%)`,
                        border: `1px solid rgba(${hue},0.28)`,
                        boxShadow: `0 0 ${size / 2}px rgba(${hue},0.15)`,
                      }}
                    />
                  );
                })}
              </div>

              <div className="site-container relative">
                <div className="grid lg:grid-cols-12 gap-12 items-center">
                  {/* Left Text Column */}
                  <Reveal className="lg:col-span-6 xl:col-span-7 space-y-6" delay={100}>
                    <div
                      className={`inline-flex items-center gap-2.5 px-5 py-2 rounded-full text-sm lg:text-base font-bold border ${
                        isDark
                          ? 'bg-slate-900 border-slate-800 text-emerald-400'
                          : 'bg-blue-50/80 border-blue-200 text-[#0056B3]'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-[#1DB954] animate-pulse" />
                      {t.hero.badge}
                    </div>

                    <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight leading-[1.15]">
                      {t.hero.title1}{' '}
                      <span className="hero-gradient-text hero-rainbow-blink font-black">
                        {t.hero.titleHighlight}
                      </span>
                    </h1>

                    <p className="text-base lg:text-lg leading-relaxed max-w-2xl font-bold text-slate-900 dark:text-slate-100">
                      {t.hero.subtitle}
                    </p>

                    {/* Dual CTA Buttons */}
                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <button
                        onClick={() => setActivePage('blogs')}
                        className="inline-flex items-center gap-2 px-5 sm:px-6 py-3.5 rounded-xl text-base lg:text-lg leading-6 font-bold text-slate-950 bg-[#1DB954] hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
                      >
                        <span>{t.hero.primaryBtn}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setActivePage('services')}
                        className={`inline-flex items-center gap-2 px-5 sm:px-6 py-3.5 rounded-xl text-base lg:text-lg leading-6 font-bold border transition-all cursor-pointer ${
                          isDark
                            ? 'border-slate-700 bg-slate-900 text-white hover:border-[#0056B3]'
                            : 'border-[#0056B3]/30 bg-white text-[#0056B3] hover:bg-blue-50'
                        }`}
                      >
                        <span>{t.hero.secondaryBtn}</span>
                      </button>
                    </div>

                    {/* Client Stats Row */}
                    <div
                      className={`grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t ${
                        isDark ? 'border-slate-800' : 'border-slate-200'
                      }`}
                    >
                      {t.hero.stats.map((stat, idx) => (
                        <div key={idx}>
                          <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-[#0056B3] dark:text-[#1DB954]">
                            <AnimatedStat value={stat.value} />
                          </div>
                          <div className={`text-base leading-snug font-medium mt-1 ${textMuted}`}>
                            {stat.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Reveal>

                  {/* Right Showcase — admin-managed image only */}
                  <Reveal className="lg:col-span-6 xl:col-span-5" delay={220}>
                    {t.hero.liveFeedImage ? (
                      <div className="overflow-hidden flex justify-center">
                        <div className="hero-image-drift w-full max-w-md sm:max-w-lg lg:max-w-none">
                          <img
                            src={t.hero.liveFeedImage}
                            alt="Growaansh services"
                            className="w-full h-[42vh] sm:h-[50vh] lg:h-[62vh] xl:h-[68vh] object-contain drop-shadow-[0_24px_50px_rgba(15,23,42,0.16)] transition-transform duration-700 ease-out hover:scale-105"
                            loading="lazy"
                          />
                        </div>
                      </div>
                    ) : null}
                  </Reveal>
                </div>
              </div>
            </section>

            {/* SERVICES OVERVIEW STRIP */}
            <section className="py-16 lg:py-20 border-t border-slate-200/60 dark:border-slate-800/80">
              <div className="site-container">
                <Reveal>
                <div className="text-center max-w-2xl mx-auto mb-12">
                  <span className="text-base sm:text-lg lg:text-xl font-extrabold uppercase tracking-widest text-[#1DB954]">
                    {t.servicesSection.tag}
                  </span>
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mt-2">
                    {t.servicesSection.title}
                  </h2>
                  <p className={`mt-4 text-base lg:text-lg leading-relaxed ${textMuted}`}>
                    {t.servicesSection.subtitle}
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                  {t.servicesSection.items.map((srv) => (
                    <div
                      key={srv.id}
                      className={`group rounded-2xl border overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${bgCard}`}
                    >
                      <ServiceMedia service={srv} icon={getServiceIcon(srv.id)} />
                      <div className="p-6 lg:p-8">
                        <h3 className="text-xl lg:text-2xl font-bold leading-snug mb-3">{srv.title}</h3>
                        <p className={`text-[0.9375rem] leading-relaxed mb-5 lg:text-base ${textMuted}`}>{srv.desc}</p>
                        <button
                          onClick={() => {
                            setContactForm({ ...contactForm, service: srv.title });
                            setActivePage('contact');
                          }}
                          className="inline-flex items-center gap-1.5 text-sm sm:text-base lg:text-[1.0625rem] font-bold text-[#0056B3] dark:text-[#1DB954] hover:underline"
                        >
                          <span>{t.servicesSection.inquireBtn}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                </Reveal>
              </div>
            </section>

            {/* FEATURED DAILY BLOGS PREVIEW */}
            <section className="py-16 lg:py-20 border-t border-slate-200/60 dark:border-slate-800/80">
              <div className="site-container">
                <Reveal>
                <div className="flex flex-col items-center text-center gap-4 mb-10">
                  <div>
                    <span className="text-lg sm:text-xl lg:text-2xl font-extrabold uppercase tracking-widest text-[#0056B3] dark:text-[#1DB954]">
                      {t.blogs.tag}
                    </span>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mt-2">{t.blogs.title}</h2>
                  </div>
                  <button
                    onClick={() => setActivePage('blogs')}
                    className="inline-flex items-center gap-1.5 text-base font-bold text-[#0056B3] dark:text-[#1DB954] hover:underline"
                  >
                    <span>{t.hero.primaryBtn}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
                  {blogs.slice(0, 3).map((blog) => (
                    <article
                      key={blog.id}
                      onClick={() => openBlogPost(blog)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          openBlogPost(blog);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={lang === 'en' ? blog.titleEn : blog.titleNe}
                      className={`rounded-2xl border overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col ${bgCard}`}
                    >
                      <BlogCover blog={blog} />
                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-lg sm:text-xl lg:text-2xl leading-snug mb-3">
                            {lang === 'en' ? blog.titleEn : blog.titleNe}
                          </h3>
                          <p className={`text-[0.9375rem] leading-relaxed line-clamp-3 lg:text-base ${textMuted}`}>
                            {lang === 'en' ? blog.summaryEn : blog.summaryNe}
                          </p>
                        </div>
                        <div className="mt-5 pt-4 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-sm font-bold text-[#0056B3] dark:text-[#1DB954]">
                          <span>{t.blogs.readMore}</span>
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
                </Reveal>
              </div>
            </section>

            {/* CUSTOMER TESTIMONIALS */}
            {TESTIMONIALS.length > 0 && (
              <section className="py-16 lg:py-20 border-t border-slate-200/60 dark:border-slate-800/80">
                <div className="site-container">
                  <div className="text-center max-w-3xl mx-auto mb-12">
                    <span className="text-lg sm:text-xl lg:text-2xl font-extrabold uppercase tracking-widest text-[#0056B3] dark:text-[#1DB954]">
                      {lang === 'en' ? 'Testimonials' : 'ग्राहकहरूको प्रतिक्रिया'}
                    </span>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mt-2">
                      {lang === 'en'
                        ? 'What Our Customers Say'
                        : 'हाम्रा ग्राहकहरूले के भन्छन्'}
                    </h2>
                    <p className="mt-4 text-base lg:text-lg leading-relaxed font-bold text-black dark:text-slate-100">
                      {lang === 'en'
                        ? 'Real feedback from businesses and events we have had the privilege to work with.'
                        : 'हामीसँग काम गर्ने व्यवसाय र कार्यक्रमहरूबाट वास्तविक प्रतिक्रिया।'}
                    </p>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                    {TESTIMONIALS.map((item, index) => (
                      <figure
                        key={item.id}
                        className={`group rounded-3xl border p-6 lg:p-8 flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${bgCard}`}
                        style={{ animation: `profileBoxFadeIn .55s ease-out ${index * 90}ms both` }}
                      >
                        <div className="flex items-center gap-1 mb-4">
                          {Array.from({ length: item.rating || 5 }).map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-[#F5A623] text-[#F5A623]" />
                          ))}
                        </div>
                        <blockquote className={`text-[0.9375rem] lg:text-base leading-relaxed flex-1 ${textMuted}`}>
                          “{lang === 'en' ? item.textEn : item.textNe}”
                        </blockquote>
                        <figcaption className="mt-6 pt-4 border-t border-slate-200/60 dark:border-slate-800">
                          <p className="font-bold text-base">{item.name}</p>
                          <p className="text-sm font-semibold text-[#0056B3] dark:text-[#1DB954]">
                            {lang === 'en' ? item.roleEn : item.roleNe}
                          </p>
                          <p className={`text-xs mt-1 ${textMuted}`}>
                            {[item.location, item.service].filter(Boolean).join(' · ')}
                          </p>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* TEAM MEMBERS */}
            {teamMembers.length > 0 && (
              <section className="py-16 lg:py-20 border-t border-slate-200/60 dark:border-slate-800/80">
                <div className="site-container">
                  <div className="text-center max-w-3xl mx-auto mb-12">
                    <span className="text-lg sm:text-xl lg:text-2xl font-extrabold uppercase tracking-widest text-[#0056B3] dark:text-[#1DB954]">
                      {lang === 'en' ? 'Meet Our Team' : 'हाम्रो टिमलाई चिन्नुहोस्'}
                    </span>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mt-2">
                      {lang === 'en'
                        ? 'Creative, Technical & IT Professionals'
                        : 'सिर्जनशील, प्राविधिक तथा आईटी पेशेवरहरू'}
                    </h2>
                    <p className={`mt-4 text-base lg:text-lg leading-relaxed ${textMuted}`}>
                      {lang === 'en'
                        ? 'Meet the specialists delivering practical digital, media, design, and IT solutions.'
                        : 'व्यावहारिक डिजिटल, मिडिया, डिजाइन तथा आईटी समाधान दिने विशेषज्ञहरूलाई चिन्नुहोस्।'}
                    </p>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                    {teamMembers.map((member, index) => (
                      <article
                        key={member.id}
                        className={`group relative overflow-hidden rounded-3xl border transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl ${bgCard}`}
                        style={{ animation: `profileBoxFadeIn .55s ease-out ${index * 90}ms both` }}
                      >
                        <div className="relative h-52 sm:h-60 overflow-hidden bg-gradient-to-br from-[#0056B3] to-[#1DB954]">
                          {member.photo ? (
                            <img
                              src={member.photo}
                              alt={lang === 'en' ? member.nameEn : member.nameNe}
                              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-white transition-transform duration-700 ease-out group-hover:scale-105">
                              <User className="w-16 h-16 opacity-70" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/10 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-100" />
                          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                            <h3 className="text-xl font-extrabold">
                              {lang === 'en' ? member.nameEn : member.nameNe}
                            </h3>
                            <p className="text-sm font-semibold text-emerald-300">
                              {lang === 'en' ? member.roleEn : member.roleNe}
                            </p>
                          </div>
                        </div>

                        <div className="p-6 space-y-4">
                          {(member.degreeEn || member.experience) && (
                            <div className="flex flex-wrap gap-2">
                              {member.degreeEn && (
                                <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#0056B3]/10 text-[#0056B3] dark:text-blue-400">
                                  {lang === 'en' ? member.degreeEn : member.degreeNe}
                                </span>
                              )}
                              {member.experience && (
                                <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#1DB954]/10 text-[#1DB954]">
                                  {member.experience}
                                </span>
                              )}
                            </div>
                          )}

                          {(member.knowledgeEn || member.knowledgeNe) && (
                            <div>
                              <span className={`text-[10px] font-extrabold uppercase tracking-wider ${textMuted}`}>
                                {lang === 'en' ? 'Special Knowledge' : 'विशेष ज्ञान'}
                              </span>
                              <p className="mt-1 text-sm font-bold text-[#0056B3] dark:text-[#1DB954]">
                                {lang === 'en' ? member.knowledgeEn : member.knowledgeNe}
                              </p>
                            </div>
                          )}

                          {(member.bioEn || member.bioNe) && (
                            <p className={`text-sm leading-relaxed ${textMuted}`}>
                              {lang === 'en' ? member.bioEn : member.bioNe}
                            </p>
                          )}

                          <div className="flex flex-wrap gap-2 pt-1">
                            {[
                              ['linkedin', member.linkedin],
                              ['facebook', member.facebook],
                              ['instagram', member.instagram],
                              ['tiktok', member.tiktok],
                              ['twitter', member.twitter],
                              ['whatsapp', member.whatsapp],
                            ].map(([platform, url]) =>
                              url ? (
                                <a
                                  key={platform}
                                  href={
                                    platform === 'whatsapp' && !/^https?:/i.test(url)
                                      ? `https://wa.me/${url.replace(/[^0-9]/g, '')}`
                                      : url
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`${member.nameEn} ${platform}`}
                                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-[#0056B3] transition hover:-translate-y-1 hover:bg-[#0056B3] hover:text-white dark:border-slate-700 dark:text-[#1DB954] dark:hover:bg-[#1DB954] dark:hover:text-slate-950"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              ) : null
                            )}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {/* -------------------------------------------------------------------
            PAGE 2: ABOUT US PAGE
           ------------------------------------------------------------------- */}
        {activePage === 'about' && (
          <section className="py-14 sm:py-20">
            <div className="site-container space-y-14">
              <div className="max-w-3xl mx-auto text-center space-y-4">
                <span className="text-sm sm:text-base lg:text-lg font-extrabold uppercase tracking-widest text-[#1DB954]">
                  {t.about.tag}
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-6xl font-extrabold leading-tight">{t.about.title}</h1>
                <p className="text-base lg:text-xl leading-relaxed font-bold text-[#0056B3] dark:text-blue-400 max-w-2xl mx-auto">{t.about.lead}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div
                  className={`profile-box-enter group relative overflow-hidden p-7 rounded-2xl border transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl ${bgCard}`}
                  style={{ animation: 'profileBoxFadeIn .55s ease-out 0ms both' }}
                >
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#0056B3] to-[#1DB954] transition-transform duration-300 group-hover:scale-x-100" />
                  <div className="w-11 h-11 rounded-xl bg-[#0056B3]/10 text-[#0056B3] dark:text-blue-400 flex items-center justify-center mb-4">
                    <Target className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold mb-2">{t.about.missionTitle}</h2>
                  <p className={`text-base lg:text-lg leading-relaxed ${textMuted}`}>
                    {t.about.missionDesc}
                  </p>
                </div>

                <div
                  className={`profile-box-enter group relative overflow-hidden p-7 rounded-2xl border transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl ${bgCard}`}
                  style={{ animation: 'profileBoxFadeIn .55s ease-out 90ms both' }}
                >
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#0056B3] to-[#1DB954] transition-transform duration-300 group-hover:scale-x-100" />
                  <div className="w-11 h-11 rounded-xl bg-[#1DB954]/10 text-[#1DB954] flex items-center justify-center mb-4">
                    <Award className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold mb-2">{t.about.visionTitle}</h2>
                  <p className={`text-base lg:text-lg leading-relaxed ${textMuted}`}>
                    {t.about.visionDesc}
                  </p>
                </div>
              </div>

              <div className={`p-7 sm:p-8 rounded-2xl border ${bgCard}`}>
                <div className="flex items-center gap-2.5 mb-6">
                  <ShieldCheck className="w-6 h-6 text-[#0056B3] dark:text-[#1DB954]" />
                  <h2 className="text-xl font-bold">{t.about.regTitle}</h2>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {t.about.regItems.map((item, idx) => (
                    <div
                      key={idx}
                      className={`profile-box-enter group relative overflow-hidden p-4 rounded-xl border transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl ${
                        isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200/70'
                      }`}
                      style={{
                        animation: `profileBoxFadeIn .55s ease-out ${idx * 90}ms both`,
                      }}
                    >
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#0056B3] to-[#1DB954] transition-transform duration-300 group-hover:scale-x-100" />
                      <div
                        className={`text-xs font-bold uppercase tracking-wider transition-colors duration-300 group-hover:text-[#0056B3] dark:group-hover:text-[#1DB954] ${textMuted}`}
                      >
                        {item.label}
                      </div>
                      <div className="text-base leading-relaxed font-bold mt-1 transition-transform duration-300 group-hover:translate-x-1">
                        {item.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {(t.about.locationTitle || t.about.locationAddress || t.about.locationMapUrl) && (
                <div className={`p-7 sm:p-8 rounded-2xl border ${bgCard}`}>
                  <div className="flex items-center gap-2.5 mb-6">
                    <MapPin className="w-6 h-6 text-[#0056B3] dark:text-[#1DB954]" />
                    <h2 className="text-xl font-bold">{t.about.locationTitle}</h2>
                  </div>
                  <div className="grid lg:grid-cols-5 gap-6 items-start">
                    <div className="lg:col-span-2 space-y-4">
                      {t.about.locationAddress && (
                        <p className="text-lg sm:text-xl font-extrabold leading-relaxed">
                          {t.about.locationAddress}
                        </p>
                      )}
                      {(t.about.locationMapUrl || t.about.locationCoords) && (
                        <a
                          href={
                            /^https?:\/\//i.test(t.about.locationMapUrl)
                              ? t.about.locationMapUrl
                              : t.about.locationCoords
                              ? `https://www.google.com/maps?q=${encodeURIComponent(
                                  t.about.locationCoords
                                )}&z=16`
                              : getGoogleMapsEmbedUrl(t.about.locationMapUrl || t.about.locationAddress)
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-[#0056B3] hover:bg-blue-700 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                          {lang === 'en' ? 'Open in Google Maps' : 'गुगल नक्सामा खोल्नुहोस्'}
                        </a>
                      )}
                    </div>
                    {(() => {
                      const embedUrl =
                        getGoogleMapsEmbedUrl(t.about.locationMapUrl) ||
                        getCoordsEmbedUrl(t.about.locationCoords) ||
                        getGoogleMapsEmbedUrl(t.about.locationAddress);
                      return embedUrl ? (
                        <div className="lg:col-span-3">
                          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                            <iframe
                              title={t.about.locationTitle}
                              src={embedUrl}
                              className="w-full h-72 sm:h-80"
                              style={{ border: 0 }}
                              loading="lazy"
                              allowFullScreen
                              referrerPolicy="no-referrer-when-downgrade"
                            />
                          </div>
                        </div>
                      ) : null;
                    })()}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* -------------------------------------------------------------------
            PAGE 3: SERVICES PAGE
           ------------------------------------------------------------------- */}
        {activePage === 'services' && (
          <section className="py-14 sm:py-20">
            <div className="site-container space-y-12">
              <div className="text-center max-w-2xl mx-auto">
                <span className="text-lg sm:text-xl lg:text-2xl font-extrabold uppercase tracking-widest text-[#1DB954]">
                  {t.servicesSection.tag}
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mt-2">{t.servicesSection.title}</h1>
                <p className="mt-4 text-base lg:text-lg leading-relaxed font-bold text-[#0056B3] dark:text-blue-400">
                  {t.servicesSection.subtitle}
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {t.servicesSection.items.map((srv) => (
                  <div
                    key={srv.id}
                    className={`group rounded-2xl border overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${bgCard}`}
                  >
                    <ServiceMedia service={srv} icon={getServiceIcon(srv.id)} />
                    <div className="p-6 lg:p-8 flex flex-col justify-between flex-1">
                      <div>
                        <h2 className="text-lg sm:text-xl lg:text-2xl font-bold leading-snug mb-3">{srv.title}</h2>
                        <p className={`text-[0.9375rem] leading-relaxed mb-6 lg:text-base ${textMuted}`}>{srv.desc}</p>
                        <ul className="space-y-2 mb-6">
                          {srv.deliverables.map((deliv, i) => (
                            <li key={i} className="flex items-start gap-2 text-[0.9375rem] lg:text-base leading-relaxed font-medium">
                              <CheckCircle2 className="w-5 h-5 mt-0.5 text-[#1DB954] shrink-0" />
                              <span>{deliv}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        onClick={() => {
                          setContactForm({ ...contactForm, service: srv.title });
                          setActivePage('contact');
                        }}
                        className="w-full py-3 px-4 rounded-xl text-base lg:text-[1.0625rem] font-bold text-white bg-[#0056B3] hover:bg-blue-700 transition-colors cursor-pointer"
                      >
                        {t.servicesSection.inquireBtn}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <OfficeLocationCard
                locationTitle={t.about.locationTitle}
                locationAddress={t.about.locationAddress}
                locationMapUrl={t.about.locationMapUrl}
                locationCoords={t.about.locationCoords}
                lang={lang}
                bgCard={bgCard}
              />
            </div>
          </section>
        )}

        {/* -------------------------------------------------------------------
            PAGE 4: DAILY BLOGS PAGE (Clean Read-Only Visitor Experience)
           ------------------------------------------------------------------- */}
        {activePage === 'blogs' && (
          <section className="py-14 sm:py-20">
            <div className="site-container space-y-10">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <span className="text-sm sm:text-base lg:text-lg font-extrabold uppercase tracking-widest text-[#1DB954]">
                    {t.blogs.tag}
                  </span>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mt-1 sm:whitespace-nowrap">{t.blogs.title}</h1>
                  <p className="mt-3 text-base lg:text-lg leading-relaxed font-bold text-[#0056B3] dark:text-blue-400">{t.blogs.subtitle}</p>
                </div>

                {/* Search Box */}
                <div className="relative w-full lg:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={blogSearch}
                    onChange={(e) => setBlogSearch(e.target.value)}
                    placeholder={t.blogs.searchPlaceholder}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl text-base border focus:outline-none focus:ring-2 focus:ring-[#0056B3] ${
                      isDark
                        ? 'bg-slate-900 border-slate-800 text-white'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap gap-2">
                {t.blogs.categories.map((cat) => {
                  const active = blogCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setBlogCategory(cat)}
                      className={`px-4 py-2 rounded-full text-sm sm:text-base lg:text-[1.0625rem] font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0056B3] text-white shadow-sm'
                          : isDark
                          ? 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-[#1DB954]'
                          : 'bg-white text-slate-700 border border-slate-200 hover:border-[#0056B3]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Blogs Grid (Strictly Read-Only for Visitors — No Edit/Delete Controls) */}
              {filteredBlogs.length === 0 ? (
                <div className={`p-12 rounded-2xl border text-center ${bgCard}`}>
                  <p className={`text-base font-medium ${textMuted}`}>{t.blogs.noResults}</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                  {filteredBlogs.map((blog) => (
                    <article
                      key={blog.id}
                      onClick={() => openBlogPost(blog)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          openBlogPost(blog);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={lang === 'en' ? blog.titleEn : blog.titleNe}
                      className={`rounded-2xl border overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col ${bgCard}`}
                    >
                      <BlogCover blog={blog} />
                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <h2 className="font-bold text-lg sm:text-xl lg:text-2xl leading-snug mb-3">
                            {lang === 'en' ? blog.titleEn : blog.titleNe}
                          </h2>
                          <p className={`text-[0.9375rem] leading-relaxed line-clamp-3 lg:text-base ${textMuted}`}>
                            {lang === 'en' ? blog.summaryEn : blog.summaryNe}
                          </p>
                        </div>
                        <div className="mt-5 pt-4 border-t border-slate-200/60 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-sm lg:text-base">
                          <span className={`flex items-center gap-1 font-medium ${textMuted}`}>
                            <User className="w-3.5 h-3.5" /> {blog.author}
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-[#0056B3] dark:text-[#1DB954]">
                            {t.blogs.readMore} <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* -------------------------------------------------------------------
            PAGE 5: GALLERY PAGE
           ------------------------------------------------------------------- */}
        {activePage === 'gallery' && (
          <section className="py-14 sm:py-20">
            <div className="site-container space-y-10">
              <div className="text-center max-w-2xl mx-auto">
                <span className="text-sm sm:text-base lg:text-lg font-extrabold uppercase tracking-widest text-[#1DB954]">
                  {t.gallery.tag}
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mt-2 sm:whitespace-nowrap">{t.gallery.title}</h1>
                <p className="mt-3 text-base lg:text-lg leading-relaxed font-bold text-[#0056B3] dark:text-blue-400">{t.gallery.subtitle}</p>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {t.gallery.filters.map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setGalleryFilter(filter)}
                    className={`px-4 py-2 rounded-full text-sm sm:text-base font-bold transition-all cursor-pointer ${
                      galleryFilter === filter
                        ? 'bg-[#1DB954] text-white'
                        : isDark
                        ? 'bg-slate-900 text-slate-300 border border-slate-800'
                        : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4 sm:gap-6">
                  {filteredGallery.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setSelectedGalleryItem(item)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          setSelectedGalleryItem(item);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={lang === 'en' ? item.titleEn : item.titleNe}
                      className={`w-full rounded-2xl border overflow-hidden cursor-pointer group shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 ${bgCard}`}
                    >
                      <div className="relative h-48 sm:h-60 overflow-hidden">
                        <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-110">
                          <GalleryMedia item={item} />
                        </div>
                        <div className="absolute inset-0 p-5 sm:p-6 flex flex-col justify-between text-white bg-gradient-to-t from-black/60 via-transparent to-black/20">
                          <span className="self-start px-3 py-1 rounded-full text-xs font-bold bg-black/25">
                            {item.badge}
                          </span>
                          <ExternalLink className="w-5 h-5 self-end opacity-80 group-hover:scale-110 transition-transform" />
                        </div>
                      </div>
                      <div className="p-4 sm:p-5">
                        <h3 className="font-bold text-base sm:text-lg leading-snug">
                          {lang === 'en'
                            ? item.subtitleEn || item.titleEn
                            : item.subtitleNe || item.titleNe}
                        </h3>
                      </div>
                    </div>
                  ))}

                  {filteredGallery.length === 0 && (
                    <div className={`col-span-2 rounded-2xl border border-dashed p-10 text-center ${textMuted}`}>
                      {lang === 'en' ? 'No gallery items in this category.' : 'यस श्रेणीमा ग्यालेरी वस्तु छैन।'}
                    </div>
                  )}
              </div>

            </div>
          </section>
        )}

        {/* -------------------------------------------------------------------
            PAGE 6: CONTACT US PAGE (With Contact Number Field)
           ------------------------------------------------------------------- */}
        {activePage === 'contact' && (
          <section className="py-14 sm:py-20">
            <div className="site-container">
              <div
                className="profile-box-enter max-w-2xl mx-auto text-center mb-12"
                style={{ animation: 'profileBoxFadeIn .55s ease-out 0ms both' }}
              >
                <span className="text-base sm:text-lg lg:text-xl font-extrabold uppercase tracking-widest text-[#1DB954]">
                  {t.contact.tag}
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mt-1">{t.contact.title}</h1>
                <p className="mt-3 text-base lg:text-lg leading-relaxed font-bold text-[#0056B3] dark:text-blue-400">{t.contact.subtitle}</p>
              </div>

              <div className="grid lg:grid-cols-12 gap-8">
                {/* Contact Info Cards */}
                <div className="lg:col-span-5 space-y-4">
                  <div
                    className={`profile-box-enter group p-5 rounded-2xl border flex items-start gap-4 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl ${bgCard}`}
                    style={{ animation: 'profileBoxFadeIn .55s ease-out 90ms both' }}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#0056B3]/10 text-[#0056B3] dark:text-blue-400 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base">{t.contact.officeTitle}</h3>
                      <p className={`text-base leading-relaxed mt-1 ${textMuted}`}>{t.contact.officeValue}</p>
                    </div>
                  </div>

                  <div
                    className={`profile-box-enter group p-5 rounded-2xl border flex items-start gap-4 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl ${bgCard}`}
                    style={{ animation: 'profileBoxFadeIn .55s ease-out 180ms both' }}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#1DB954]/10 text-[#1DB954] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base">{t.contact.phoneTitle}</h3>
                      <p className={`text-base leading-relaxed mt-1 ${textMuted}`}>
                        {t.contact.phoneValue}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`profile-box-enter group p-5 rounded-2xl border flex items-start gap-4 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl ${bgCard}`}
                    style={{ animation: 'profileBoxFadeIn .55s ease-out 270ms both' }}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#0056B3]/10 text-[#0056B3] dark:text-blue-400 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base">{t.contact.emailTitle}</h3>
                      <p className={`text-base leading-relaxed mt-1 ${textMuted}`}>
                        {t.contact.emailValue}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`profile-box-enter group p-5 rounded-2xl border flex items-start gap-4 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl ${bgCard}`}
                    style={{ animation: 'profileBoxFadeIn .55s ease-out 360ms both' }}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#1DB954]/10 text-[#1DB954] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base">{t.contact.hoursTitle}</h3>
                      <p className={`text-base leading-relaxed mt-1 ${textMuted}`}>{t.contact.hoursValue}</p>
                    </div>
                  </div>

                  {(() => {
                    const contactMapEmbed =
                      getGoogleMapsEmbedUrl(t.about.locationMapUrl) ||
                      getCoordsEmbedUrl(t.about.locationCoords) ||
                      getGoogleMapsEmbedUrl(t.about.locationAddress);
                    return contactMapEmbed ? (
                      <div
                        className={`profile-box-enter overflow-hidden rounded-2xl border ${bgCard}`}
                        style={{ animation: 'profileBoxFadeIn .55s ease-out 450ms both' }}
                      >
                        <iframe
                          title={t.about.locationTitle}
                          src={contactMapEmbed}
                          className="w-full h-64"
                          style={{ border: 0 }}
                          loading="lazy"
                          allowFullScreen
                          referrerPolicy="no-referrer-when-downgrade"
                        />
                      </div>
                    ) : null;
                  })()}
                </div>

                {/* Inquiry Form */}
                <div
                  className={`profile-box-enter lg:col-span-7 p-6 sm:p-8 rounded-2xl border transition-all duration-300 ease-out hover:shadow-xl ${bgCard}`}
                  style={{ animation: 'profileBoxFadeIn .55s ease-out 180ms both' }}
                >
                  <h2 className="text-xl font-bold mb-6">{t.contact.formTitle}</h2>
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                          {t.contact.nameLabel} *
                        </label>
                        <input
                          type="text"
                          required
                          value={contactForm.name}
                          onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          placeholder="Your Full Name"
                          className={`w-full px-4 py-3 rounded-xl text-base border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:border-[#0056B3] hover:border-[#0056B3]/60 ${
                            isDark
                              ? 'bg-slate-950 border-slate-800 text-white'
                              : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                          {t.contact.emailLabel} *
                        </label>
                        <input
                          type="email"
                          required
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          placeholder="you@example.com"
                          className={`w-full px-4 py-3 rounded-xl text-base border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:border-[#0056B3] hover:border-[#0056B3]/60 ${
                            isDark
                              ? 'bg-slate-950 border-slate-800 text-white'
                              : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                          {t.contact.contactNumberLabel} *
                        </label>
                        <input
                          type="tel"
                          required
                          value={contactForm.phone}
                          onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                          placeholder="+977 98XXXXXXXX"
                          className={`w-full px-4 py-3 rounded-xl text-base border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:border-[#0056B3] hover:border-[#0056B3]/60 ${
                            isDark
                              ? 'bg-slate-950 border-slate-800 text-white'
                              : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                          {t.contact.serviceLabel}
                        </label>
                        <select
                          value={
                            t.servicesSection.items.some((item) => item.title === contactForm.service)
                              ? contactForm.service
                              : t.servicesSection.items[0]?.title || ''
                          }
                          onChange={(e) => setContactForm({ ...contactForm, service: e.target.value })}
                          className={`w-full px-4 py-3 rounded-xl text-base border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:border-[#0056B3] hover:border-[#0056B3]/60 ${
                            isDark
                              ? 'bg-slate-950 border-slate-800 text-white'
                              : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        >
                          {t.servicesSection.items.map((s) => (
                            <option key={s.id} value={s.title}>
                              {s.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                        {t.contact.messageLabel} *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        placeholder="Tell us about your project, event, or inquiry..."
                        className={`w-full px-4 py-3 rounded-xl text-base border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:border-[#0056B3] hover:border-[#0056B3]/60 ${
                          isDark
                            ? 'bg-slate-950 border-slate-800 text-white'
                            : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3 rounded-xl text-base font-bold text-slate-950 bg-[#1DB954] hover:bg-emerald-400 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 shadow-md transition-all duration-300 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{t.contact.submitBtn}</span>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* -------------------------------------------------------------------
            PAGE 7: ADMIN PANEL DEMO (Not linked from public navigation)
           ------------------------------------------------------------------- */}
        {activePage === 'admin' && (
          <section className="py-12 sm:py-16">
            <div className="site-container space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-widest text-[#1DB954]">
                    {t.admin.tag}
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">{t.admin.title}</h1>
                  <p className={`text-sm mt-1 ${textMuted}`}>{t.admin.subtitle}</p>
                </div>
                <button
                  onClick={() => setActivePage('blogs')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#0056B3] hover:bg-blue-700 transition-colors cursor-pointer self-start"
                >
                  <span>{t.admin.backToSite}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Admin Quick Metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Daily Blogs', value: blogs.length, icon: FileText, color: 'text-[#0056B3]' },
                  { label: 'Monthly Readers', value: '42.5K', icon: Users, color: 'text-[#1DB954]' },
                  { label: 'Active Services', value: '6', icon: TrendingUp, color: 'text-[#0056B3]' },
                  { label: 'Office Location', value: 'Butwal-11', icon: MapPin, color: 'text-[#1DB954]' },
                ].map((stat, i) => {
                  const IconComp = stat.icon;
                  return (
                    <div key={i} className={`p-5 rounded-2xl border ${bgCard}`}>
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold uppercase ${textMuted}`}>{stat.label}</span>
                        <IconComp className={`w-5 h-5 ${stat.color}`} />
                      </div>
                      <div className="text-2xl font-extrabold mt-2">{stat.value}</div>
                    </div>
                  );
                })}
              </div>

              <div className="grid lg:grid-cols-12 gap-8">
                {/* Create Daily Blog Form */}
                <div className={`lg:col-span-5 p-6 rounded-2xl border ${bgCard}`}>
                  <div className="flex items-center gap-2 mb-5">
                    <Plus className="w-5 h-5 text-[#1DB954]" />
                    <h2 className="text-lg font-bold">{t.admin.createTitle}</h2>
                  </div>

                  <form onSubmit={handlePublishBlog} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">
                        {t.admin.postTitle} (English) *
                      </label>
                      <input
                        type="text"
                        required
                        value={newBlog.titleEn}
                        onChange={(e) => setNewBlog({ ...newBlog, titleEn: e.target.value })}
                        placeholder="e.g. Top 5 Branding Tips for Startups in Nepal"
                        className={`w-full px-3.5 py-2 rounded-xl text-sm border ${
                          isDark
                            ? 'bg-slate-950 border-slate-800 text-white'
                            : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">
                        {t.admin.postTitle} (नेपाली - Optional)
                      </label>
                      <input
                        type="text"
                        value={newBlog.titleNe}
                        onChange={(e) => setNewBlog({ ...newBlog, titleNe: e.target.value })}
                        placeholder="नेपाली शीर्षक राख्नुहोस्..."
                        className={`w-full px-3.5 py-2 rounded-xl text-sm border ${
                          isDark
                            ? 'bg-slate-950 border-slate-800 text-white'
                            : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1">
                          {t.admin.postCategory}
                        </label>
                        <select
                          value={newBlog.category}
                          onChange={(e) => setNewBlog({ ...newBlog, category: e.target.value })}
                          className={`w-full px-3 py-2 rounded-xl text-sm border ${
                            isDark
                              ? 'bg-slate-950 border-slate-800 text-white'
                              : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        >
                          {t.blogs.categories
                            .filter((c) => c !== 'All')
                            .map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase mb-1">
                          {t.admin.postAuthor}
                        </label>
                        <input
                          type="text"
                          value={newBlog.author}
                          onChange={(e) => setNewBlog({ ...newBlog, author: e.target.value })}
                          className={`w-full px-3 py-2 rounded-xl text-sm border ${
                            isDark
                              ? 'bg-slate-950 border-slate-800 text-white'
                              : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">
                        {t.admin.postSummary}
                      </label>
                      <input
                        type="text"
                        value={newBlog.summaryEn}
                        onChange={(e) => setNewBlog({ ...newBlog, summaryEn: e.target.value })}
                        placeholder="Short preview description..."
                        className={`w-full px-3.5 py-2 rounded-xl text-sm border ${
                          isDark
                            ? 'bg-slate-950 border-slate-800 text-white'
                            : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">
                        {t.admin.postSummary} (नेपाली - Optional)
                      </label>
                      <input
                        type="text"
                        value={newBlog.summaryNe}
                        onChange={(e) => setNewBlog({ ...newBlog, summaryNe: e.target.value })}
                        placeholder="छोटो नेपाली सारांश..."
                        className={`w-full px-3.5 py-2 rounded-xl text-sm border ${
                          isDark
                            ? 'bg-slate-950 border-slate-800 text-white'
                            : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">
                        {t.admin.postContent} *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={newBlog.contentEn}
                        onChange={(e) => setNewBlog({ ...newBlog, contentEn: e.target.value })}
                        placeholder="Write your daily article content here..."
                        className={`w-full px-3.5 py-2 rounded-xl text-sm border ${
                          isDark
                            ? 'bg-slate-950 border-slate-800 text-white'
                            : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">
                        {t.admin.postContent} (नेपाली - Optional)
                      </label>
                      <textarea
                        rows={4}
                        value={newBlog.contentNe}
                        onChange={(e) => setNewBlog({ ...newBlog, contentNe: e.target.value })}
                        placeholder="पूरा नेपाली लेख यहाँ लेख्नुहोस्..."
                        className={`w-full px-3.5 py-2 rounded-xl text-sm border ${
                          isDark
                            ? 'bg-slate-950 border-slate-800 text-white'
                            : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-[#1DB954] hover:bg-emerald-600 transition-colors cursor-pointer"
                    >
                      {t.admin.publishBtn}
                    </button>
                  </form>
                </div>

                {/* Manage Published Blogs List */}
                <div className={`lg:col-span-7 p-6 rounded-2xl border ${bgCard}`}>
                  <h2 className="text-lg font-bold mb-4">{t.admin.manageTitle}</h2>
                  <div className="space-y-3">
                    {blogs.map((b) => (
                      <div
                        key={b.id}
                        className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
                          isDark
                            ? 'bg-slate-950/70 border-slate-800'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs mb-1">
                            <span className="px-2 py-0.5 rounded-md font-bold bg-[#0056B3]/10 text-[#0056B3] dark:bg-[#1DB954]/15 dark:text-[#1DB954]">
                              {b.category}
                            </span>
                            <span className={textMuted}>{b.date}</span>
                          </div>
                          <h3 className="font-bold text-sm truncate">
                            {lang === 'en' ? b.titleEn : b.titleNe}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => setSelectedBlog(b)}
                            title="Preview Blog"
                            className="p-2 rounded-lg text-[#0056B3] hover:bg-blue-500/10"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteBlog(b.id)}
                            title="Delete Blog"
                            className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* =====================================================================
          BLOG FULL READER MODAL
         ===================================================================== */}
      {selectedBlog && (
        <div
          onClick={() => setSelectedBlog(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'en' ? selectedBlog.titleEn : selectedBlog.titleNe}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-w-3xl w-full max-h-[88vh] overflow-y-auto rounded-2xl border shadow-2xl ${bgCard}`}
          >
            <div className={`p-6 sm:p-8 bg-gradient-to-r ${selectedBlog.gradient} text-white relative`}>
              <button
                onClick={() => setSelectedBlog(null)}
                aria-label="Close Reader"
                className="absolute top-4 right-4 p-2 rounded-full bg-black/25 hover:bg-black/40 text-white"
              >
                <X className="w-5 h-5" />
              </button>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-black/25">
                {selectedBlog.category}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold mt-3 leading-snug">
                {lang === 'en' ? selectedBlog.titleEn : selectedBlog.titleNe}
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-xs mt-3 opacity-90">
                <span>{selectedBlog.author}</span>
                <span>•</span>
                <span>{selectedBlog.date}</span>
                <span>•</span>
                <span>{selectedBlog.readTime}</span>
              </div>
            </div>

            {selectedBlog.mediaType === 'video' &&
              (selectedBlog.videoFile?.url || selectedBlog.videoUrl) && (
                <div className="p-6 sm:p-8 pb-0">
                  <video
                    src={selectedBlog.videoFile?.url || selectedBlog.videoUrl}
                    controls
                    className="w-full max-h-[55vh] rounded-xl bg-black"
                  />
                </div>
              )}

            {selectedBlog.mediaType !== 'video' &&
              (selectedBlog.photos?.length || selectedBlog.imageUrl) && (
                <div className="p-6 sm:p-8 pb-0 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedBlog.photos?.map((photo, index) => (
                    <img
                      key={`${photo.name}-${index}`}
                      src={photo.url}
                      alt={`${selectedBlog.titleEn} ${index + 1}`}
                      className="w-full max-h-[55vh] rounded-xl object-contain bg-slate-950"
                    />
                  ))}
                  {selectedBlog.imageUrl && (
                    <img
                      src={selectedBlog.imageUrl}
                      alt={selectedBlog.titleEn}
                      className="w-full max-h-[55vh] rounded-xl object-contain bg-slate-950"
                    />
                  )}
                </div>
              )}

            <div
              className="p-6 sm:p-8 blog-article"
              dangerouslySetInnerHTML={{
                __html: blogContentToHtml(
                  lang === 'en' ? selectedBlog.contentEn : selectedBlog.contentNe
                ),
              }}
            />

            <div
              className={`flex items-center justify-end border-t px-6 py-4 ${
                isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'
              }`}
            >
              <button
                type="button"
                onClick={() => setSelectedBlog(null)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0056B3] px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
                {lang === 'en' ? 'Close Article' : 'लेख बन्द गर्नुहोस्'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          GALLERY LIGHTBOX MODAL
         ===================================================================== */}
      {selectedGalleryItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'en' ? 'Gallery viewer' : 'ग्यालेरी'}
          className="fixed inset-0 z-50 bg-black/95 flex flex-col"
        >
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-xs font-bold uppercase tracking-widest text-white/50">
              {lang === 'en' ? 'Gallery' : 'ग्यालेरी'}
            </span>
            <button
              onClick={() => setSelectedGalleryItem(null)}
              aria-label="Close gallery"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {(() => {
            const isVideo =
              selectedGalleryItem.mediaType === 'video' &&
              (selectedGalleryItem.videoFile?.url || selectedGalleryItem.videoUrl);
            const slides = [
              ...(Array.isArray(selectedGalleryItem.photos) ? selectedGalleryItem.photos : []),
              ...(selectedGalleryItem.imageUrl ? [{ url: selectedGalleryItem.imageUrl, name: 'image-url' }] : []),
            ];
            const slideCount = isVideo ? 1 : slides.length;
            const goToSlide = (index) => {
              const el = galleryLightboxRef.current;
              if (!el) return;
              const clamped = Math.max(0, Math.min(slideCount - 1, index));
              el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
              setGalleryViewIndex(clamped);
            };

            return (
              <>
                <div className="relative flex-1 min-h-0 flex items-center">
                  {!isVideo && slideCount > 1 && (
                    <button
                      type="button"
                      aria-label="Previous photo"
                      onClick={() => goToSlide(galleryViewIndex - 1)}
                      className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                  )}

                  <div
                    ref={galleryLightboxRef}
                    onScroll={(event) => {
                      const el = event.currentTarget;
                      if (el.clientWidth) {
                        setGalleryViewIndex(Math.round(el.scrollLeft / el.clientWidth));
                      }
                    }}
                    className="h-full w-full overflow-x-auto snap-x snap-mandatory flex [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    {isVideo ? (
                      <div className="m-auto flex h-full w-full items-center justify-center px-4">
                        <video
                          src={selectedGalleryItem.videoFile?.url || selectedGalleryItem.videoUrl}
                          controls
                          autoPlay
                          className="max-h-full max-w-5xl w-full rounded-2xl bg-black"
                        />
                      </div>
                    ) : slides.length ? (
                      slides.map((slide, index) => (
                        <img
                          key={`${slide.name || slide.url}-${index}`}
                          src={slide.url}
                          alt={`${selectedGalleryItem.titleEn} ${index + 1}`}
                          className="h-full w-full shrink-0 snap-center object-contain"
                        />
                      ))
                    ) : (
                      <GalleryMedia
                        item={selectedGalleryItem}
                        className="m-auto h-full w-full max-w-5xl object-contain"
                      />
                    )}
                  </div>

                  {!isVideo && slideCount > 1 && (
                    <button
                      type="button"
                      aria-label="Next photo"
                      onClick={() => goToSlide(galleryViewIndex + 1)}
                      className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
                    >
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  )}
                </div>

                {!isVideo && slideCount > 1 && (
                  <div className="flex items-center justify-center gap-2 pb-4">
                    {slides.map((_, index) => (
                      <button
                        key={index}
                        type="button"
                        aria-label={`Go to photo ${index + 1}`}
                        onClick={() => goToSlide(index)}
                        className={`h-2 rounded-full transition-all ${
                          index === galleryViewIndex ? 'w-6 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}

      {noticeOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'en' ? 'Important notices' : 'महत्वपूर्ण सूचना'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setNoticeOpen(false)}
        >
          <div
            className={`flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border shadow-2xl sm:max-w-2xl ${bgCard}`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative shrink-0 rounded-t-3xl border-b border-slate-200 bg-white px-12 py-5 text-center text-slate-900 sm:px-16 sm:py-6">
              <button
                type="button"
                onClick={() => setNoticeOpen(false)}
                aria-label={lang === 'en' ? 'Close notices' : 'सूचना बन्द गर्नुहोस्'}
                className="absolute right-4 top-4 rounded-full bg-slate-100 p-2 text-slate-700 transition-colors hover:bg-slate-200 sm:right-6 sm:top-6"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0056B3]">
                  <Bell className="w-4 h-4" />
                  {lang === 'en' ? 'Important Notices' : 'महत्वपूर्ण सूचना'}
                </span>
                <h2 className="mt-2 text-xl font-extrabold sm:text-2xl">
                  {lang === 'en' ? 'Latest Update' : 'ताजा अपडेट'}
                </h2>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-6">
              {notices.length === 0 ? (
                <div className={`p-8 rounded-2xl border border-dashed text-center ${textMuted} ${
                  isDark ? 'border-slate-700' : 'border-slate-300'
                }`}>
                  {lang === 'en'
                    ? 'No important notices are available right now.'
                    : 'अहिले कुनै महत्वपूर्ण सूचना उपलब्ध छैन।'}
                </div>
              ) : (
                notices.map((notice, index) => (
                  <a
                    key={notice.id}
                    href={`/notice/${notice.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      lang === 'en'
                        ? `View notice: ${notice.title_en}`
                        : `सूचना हेर्नुहोस्: ${notice.title_ne}`
                    }
                    className={`profile-box-enter relative block cursor-pointer overflow-hidden rounded-2xl border p-5 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0056B3]/30 ${
                      isDark
                        ? 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
                        : 'border-slate-200 bg-slate-50 hover:border-[#0056B3]/50 hover:bg-white'
                    }`}
                    style={{ animation: `profileBoxFadeIn .55s ease-out ${index * 90}ms both` }}
                  >
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-[#0056B3]" />
                    <div className="flex items-start gap-3">
                      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0056B3]/10 text-[#0056B3] dark:text-white">
                        <Bell className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="break-words font-extrabold">
                          {lang === 'en' ? notice.title_en : notice.title_ne}
                        </h3>
                        <div
                          className={`notice-richtext mt-2 break-words leading-7 ${textMuted}`}
                          dangerouslySetInnerHTML={{
                            __html: blogContentToHtml(
                              lang === 'en' ? notice.message_en : notice.message_ne
                            ),
                          }}
                        />
                        <span className={`mt-3 block text-xs ${textMuted}`}>
                          {new Intl.DateTimeFormat(lang === 'ne' ? 'ne-NP' : 'en-US', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          }).format(new Date(notice.created_at))}
                        </span>
                        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0056B3]">
                          {lang === 'en' ? 'View full notice' : 'पूरा सूचना हेर्नुहोस्'}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </a>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          CORPORATE FOOTER
         ===================================================================== */}
      <footer
        className={`border-t transition-colors duration-300 ${
          isDark
            ? 'bg-slate-950 border-slate-800 text-slate-300'
            : 'bg-[#0B1F3A] border-slate-800 text-slate-200'
        }`}
      >
        <div className="site-container py-10 sm:py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 xl:gap-10">
            {/* Brand Column */}
            <div className="lg:col-span-5 space-y-4">
              <GrowaanshLogo isDark={true} brandConfig={brandConfig} />
              <p className="text-base lg:text-lg text-slate-200 leading-relaxed">{t.footer.desc}</p>
              <div className="flex items-start gap-2 text-sm sm:text-base lg:text-[1.0625rem] text-emerald-300 font-semibold leading-relaxed">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Butwal Sub-Metropolitan City - 11, Rupandehi, Nepal</span>
              </div>
              {t.footer.socialLinks && (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <SocialLink
                    name="whatsapp"
                    url={t.footer.socialLinks.whatsapp}
                    label="WhatsApp"
                  />
                  <SocialLink
                    name="facebook"
                    url={t.footer.socialLinks.facebook}
                    label="Facebook"
                  />
                  <SocialLink
                    name="gmail"
                    url={t.footer.socialLinks.gmail}
                    label="Gmail"
                  />
                  <SocialLink
                    name="linkedin"
                    url={t.footer.socialLinks.linkedin}
                    label="LinkedIn"
                  />
                  <SocialLink
                    name="tiktok"
                    url={t.footer.socialLinks.tiktok}
                    label="TikTok"
                  />
                  <SocialLink
                    name="twitter"
                    url={t.footer.socialLinks.twitter}
                    label="Twitter"
                  />
                </div>
              )}
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-base lg:text-lg font-extrabold uppercase tracking-wider text-white">
                {t.footer.quickLinks}
              </h4>
              <ul className="space-y-2 text-base lg:text-[1.0625rem] leading-7 text-slate-200">
                {navItems.map((item) => (
                  <li key={item.key}>
                    <button
                      onClick={() => setActivePage(item.key)}
                      className="hover:text-[#1DB954] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services Links */}
            <div className="lg:col-span-5 space-y-3">
              <h4 className="text-base lg:text-lg font-extrabold uppercase tracking-wider text-white">
                {t.footer.ourServices}
              </h4>
              <ul className="space-y-2 text-base lg:text-[1.0625rem] leading-7 text-slate-200">
                {t.servicesSection.items.slice(0, 5).map((s) => (
                  <li key={s.id}>
                    <button
                      onClick={() => setActivePage('services')}
                      className="hover:text-[#1DB954] transition-colors text-left cursor-pointer"
                    >
                      {s.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Bottom Bar */}
          <div className="mt-10 pt-5 border-t border-white/10 text-center text-sm sm:text-base lg:text-[1.0625rem] text-slate-300">
            <p>{t.footer.rights}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
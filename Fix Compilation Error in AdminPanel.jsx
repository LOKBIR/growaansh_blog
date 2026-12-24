import React, { useCallback, useState, useEffect, useRef } from 'react';
import {
  DEFAULT_BRAND_CONFIG,
  persistBrandConfig,
  readBrandConfig,
} from './brandConfig.js';
import { DEFAULT_TEAM_MEMBERS } from './defaultTeamMembers.js';
import RichTextEditor from './RichTextEditor.jsx';
import { blogContentToHtml, stripHtmlToText } from './richText.js';
import {
  FileText,
  Home as HomeIcon,
  Briefcase,
  Image as ImageIcon,
  ShieldCheck,
  Eye,
  Plus,
  Edit3,
  Trash2,
  Save,
  Sun,
  Moon,
  Globe,
  CheckCircle2,
  X,
  User,
  Calendar,
  Clock,
  RotateCcw,
  Menu,
  Languages,
  Phone,
  PanelBottom,
  LayoutDashboard,
  Bell,
  Users,
  MessageSquare,
  Mail,
  Copy,
  TrendingUp,
  LogOut,
  Upload,
  Video,
  Palette,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';

// ============================================================================
// 1. BRAND LOGO COMPONENT (Growaansh Blue #0056B3 & Green #1DB954)
// ============================================================================
export const GrowaanshLogo = ({ isDark, brandConfig = DEFAULT_BRAND_CONFIG }) => (
  <div className="flex items-center gap-3 select-none">
    <div
      className="flex items-center justify-center shrink-0 rounded-full border-2"
      style={{
        width: brandConfig.logoSize,
        height: brandConfig.logoSize,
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
          <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
            <rect x="14" y="12" width="72" height="17" rx="2" fill={brandConfig.primaryColor} />
            <path
              d="M14 37H32V56C32 67.598 41.402 77 53 77C62.8 77 71.03 70.28 73.35 61.2H50V44H86V56C86 76.4345 69.4345 93 49 93C29.67 93 14 77.33 14 58V37Z"
              fill={brandConfig.secondaryColor}
            />
          </svg>
        )}
      </div>
    </div>
    <div className="leading-none">
      <span
        className="font-extrabold tracking-tight"
        style={{
          fontSize: brandConfig.nameFontSize,
          color: isDark ? '#FFFFFF' : brandConfig.primaryColor,
        }}
      >
        {brandConfig.companyName}
      </span>
      <span
        className="block text-[10px] font-bold uppercase tracking-wider mt-0.5"
        style={{ color: isDark ? brandConfig.secondaryColor : '#111827' }}
      >
        {brandConfig.subtitle}
      </span>
    </div>
  </div>
);

// ============================================================================
// 2. INITIAL DATA FOR ADMIN CONTENT MANAGEMENT
// ============================================================================
const INITIAL_BLOGS = [
  {
    id: 1,
    category: 'Digital Marketing',
    date: 'Dec 16, 2026',
    readTime: '4 min read',
    author: 'Admin - Growaansh',
    gradient: 'from-[#0056B3] via-blue-600 to-[#1DB954]',
    titleEn: 'How Local Businesses in Butwal Can Scale with Digital Advertising in 2026',
    titleNe: '२०२६ मा बुटवलका स्थानीय व्यवसायले डिजिटल विज्ञापनबाट कसरी फड्को मार्न सक्छन्?',
    summaryEn:
      'Practical strategies for targeted Meta ads, local SEO, and high-converting visual storytelling in Lumbini.',
    summaryNe:
      'नेपाली व्यवसायका लागि लक्षित मेटा विज्ञापन, स्थानीय SEO र प्रभावकारी डिजिटल ब्रान्डिङका रणनीतिहरू।',
    contentEn:
      'Digital consumer behavior across Butwal and Lumbini Province has shifted rapidly toward mobile-first discovery.\n\nAt Growaansh Multipurpose Pvt. Ltd., we combine data-backed audience targeting with culturally resonant Nepali and English graphic creatives.',
    contentNe:
      'बुटवल तथा सम्पूर्ण लुम्बिनी प्रदेशमा उपभोक्ताहरूको डिजिटल बानी तीव्र रूपमा परिवर्तन भइरहेको छ।\n\nग्रोआश मल्टीप्रपोज प्रा.लि. मा हामी आकर्षक ग्राफिक डिजाइन र लक्षित डिजिटल विज्ञापनको संयोजनमार्फत व्यवसाय प्रवर्द्धन गर्दछौं।',
  },
  {
    id: 2,
    category: 'Graphic Design',
    date: 'Dec 15, 2026',
    readTime: '3 min read',
    author: 'Creative Studio',
    gradient: 'from-[#1DB954] via-emerald-600 to-[#0056B3]',
    titleEn: 'Color Psychology in Brand Identity: Why Blue & Green Inspire Trust',
    titleNe: 'ब्रान्ड पहिचानमा रङको मनोविज्ञान: नीलो र हरियो रङले किन विश्वास झल्काउँछ?',
    summaryEn:
      'How strategic color palettes and typography influence customer perception within seconds.',
    summaryNe:
      'ग्राहकको मनमा पहिलो छाप पार्न लोगो डिजाइन, टाइपोग्राफी र रङ छनोटको भूमिका कति महत्वपूर्ण हुन्छ?',
    contentEn:
      'Deep corporate blue signals reliability and technical competence, while vibrant emerald green communicates innovation and upward momentum.',
    contentNe:
      'नीलो रङले विश्वास र व्यावसायिकता झल्काउँछ भने हरियो रङले नवीनता र प्रगतिको सन्देश दिन्छ।',
  },
];

const INITIAL_SERVICES = [
  {
    id: 'graphic',
    titleEn: 'Graphic Designing',
    titleNe: 'ग्राफिक डिजाइनिङ',
    descEn: 'Logos, brand identities, social media creatives, print layouts, and visual storytelling.',
    descNe: 'आकर्षक लोगो, ब्रान्ड पहिचान, सोसल मिडिया पोस्टर र प्रिन्ट डिजाइनहरू।',
    deliverablesEn: 'Logo & Brand Identity, Social Media Kits, Print & Packaging',
    deliverablesNe: 'लोगो र ब्रान्डिङ, सोसल मिडिया डिजाइन, प्रिन्ट तथा प्याकेजिङ',
  },
  {
    id: 'marketing',
    titleEn: 'Digital Advertising & Marketing',
    titleNe: 'डिजिटल विज्ञापन तथा मार्केटिङ',
    descEn: 'Targeted social media campaigns, SEO, paid ads management, and brand growth strategies.',
    descNe: 'लक्षित ग्राहकसम्म पुग्न प्रभावकारी फेसबुक/इन्स्टाग्राम विज्ञापन र SEO सेवा।',
    deliverablesEn: 'Meta & Google Ads, SEO & Content Strategy, Brand Growth Campaigns',
    deliverablesNe: 'मेटा र गुगल विज्ञापन, SEO र कन्टेन्ट रणनीति, ब्रान्ड प्रवर्द्धन',
  },
  {
    id: 'events',
    titleEn: 'Event Organizing',
    titleNe: 'इभेन्ट अर्गनाइजिङ',
    descEn: 'Corporate summits, product launches, workshops, cultural shows, and stage management.',
    descNe: 'कर्पोरेट सेमिनार, वर्कसप, सांस्कृतिक कार्यक्रम र स्टेज व्यवस्थापन।',
    deliverablesEn: 'Corporate Conferences, Stage & Sound Setup, Brand Activations',
    deliverablesNe: 'कर्पोरेट सम्मेलन, स्टेज र साउन्ड व्यवस्थापन, ब्रान्ड एक्टिभेसन',
  },
  {
    id: 'web',
    titleEn: 'Web Development & IT Training',
    titleNe: 'वेब डेभलपमेन्ट तथा आईटी तालिम',
    descEn: 'Modern full-stack websites, custom web apps, and practical IT skill bootcamps.',
    descNe: 'आधुनिक वेबसाइट निर्माण, वेब एप्लिकेसन डेभलपमेन्ट र व्यावहारिक आईटी तालिम।',
    deliverablesEn: 'React & Node.js Web Apps, Corporate Websites, Hands-on IT Workshops',
    deliverablesNe: 'आधुनिक वेबसाइट निर्माण, वेब एप्लिकेसन, व्यावहारिक आईटी तालिम',
  },
  {
    id: 'media',
    titleEn: 'Photo, Video & Audio Production',
    titleNe: 'फोटो, भिडियो तथा ध्वनि रेकर्डिङ',
    descEn: 'Commercial photography, promo video production, studio audio recording, and editing.',
    descNe: 'व्यावसायिक फोटोग्राफी, प्रमोशनल भिडियो निर्माण र अडियो रेकर्डिङ सेवा।',
    deliverablesEn: 'Commercial Shoots, Promo & Event Videos, Studio Audio Recording',
    deliverablesNe: 'व्यावसायिक फोटोसुट, प्रमोशनल भिडियो, अडियो रेकर्डिङ',
  },
  {
    id: 'speaking',
    titleEn: 'Public Speaking & Leadership',
    titleNe: 'पब्लिक स्पिकिङ तथा नेतृत्व विकास',
    descEn: 'Communication coaching, MC/hosting services, and youth leadership bootcamps.',
    descNe: 'वाककला तालिम, कार्यक्रम सञ्चालन (MC) र युवा नेतृत्व विकास कार्यशाला।',
    deliverablesEn: 'Public Speaking Training, Event Hosting / MC, Corporate Soft Skills',
    deliverablesNe: 'पब्लिक स्पिकिङ तालिम, कार्यक्रम सञ्चालन, नेतृत्व विकास',
  },
];

const INITIAL_GALLERY = [
  {
    id: 1,
    category: 'Events',
    badge: 'Event Organizing',
    titleEn: 'Butwal Youth Leadership & Speaking Summit',
    titleNe: 'बुटवल युवा नेतृत्व तथा पब्लिक स्पिकिङ सम्मेलन',
    subtitleEn: 'Full Event Management & Stage Production • 350+ Attendees',
    subtitleNe: 'पूर्ण इभेन्ट व्यवस्थापन तथा स्टेज उत्पादन • ३५०+ सहभागी',
  },
  {
    id: 2,
    category: 'Graphic Design',
    badge: 'Graphic Design',
    titleEn: 'Corporate Rebranding & Visual Identity Kit',
    titleNe: 'कर्पोरेट रिब्रान्डिङ तथा भिजुअल आइडेन्टिटी किट',
    subtitleEn: 'Logo System, Brand Guidelines & Social Media Collateral',
    subtitleNe: 'लोगो डिजाइन, ब्रान्ड गाइडलाइन र सोसल मिडिया सामग्री',
  },
];

const INITIAL_MESSAGES = [
  {
    id: 1,
    name: 'Suman Thapa',
    phone: '+977 9847011223',
    email: 'suman.thapa@example.com',
    service: 'Event Organizing',
    message: 'We need full event management and MC hosting for a corporate summit in Butwal.',
    time: '10 mins ago',
    unread: true,
  },
  {
    id: 2,
    name: 'Aarati Sharma',
    phone: '+977 9857044556',
    email: 'aarati.sharma@example.com',
    service: 'Digital Advertising & Marketing',
    message: 'Looking for social media ad campaigns and graphic posters for our academy.',
    time: '1 hour ago',
    unread: true,
  },
  {
    id: 3,
    name: 'Bibek Gurung',
    phone: '+977 9812398765',
    email: 'bibek.gurung@example.com',
    service: 'Web Development & IT Training',
    message: 'Interested in building a responsive company website for our business in Rupandehi.',
    time: 'Yesterday',
    unread: false,
  },
];

const EMPTY_WEEKLY_VIEWS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => ({
  day,
  views: 0,
  visitors: 0,
}));

const formatNotificationTime = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const diffMinutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (diffMinutes < 1) return 'just now';
  if (diffMinutes < 60) return `${diffMinutes} min${diffMinutes === 1 ? '' : 's'} ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

async function saveAdminContent(content) {
  const persistedContent = structuredClone(content);
  const stripPreviewUrls = (items) => {
    if (!Array.isArray(items)) return;
    items.forEach((item) => {
      if (item?.videoFile && typeof item.videoFile === 'object') {
        delete item.videoFile.previewUrl;
      }
    });
  };
  stripPreviewUrls(persistedContent.blogs);
  stripPreviewUrls(persistedContent.blogDrafts);
  stripPreviewUrls(persistedContent.gallery);

  const response = await fetch('/api/admin/content', {
    method: 'PUT',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: persistedContent }),
  });
  const result = await response.json();

  if (!response.ok) {
    const error = new Error(result.error || 'Could not save admin content.');
    error.status = response.status;
    throw error;
  }

  return result;
}

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

const compressImageDataUrl = (dataUrl, maxDimension = 1600, quality = 0.85) =>
  new Promise((resolve) => {
    if (
      typeof dataUrl !== 'string' ||
      !dataUrl.startsWith('data:image/') ||
      dataUrl.startsWith('data:image/svg+xml') ||
      dataUrl.length < 400000
    ) {
      resolve(dataUrl);
      return;
    }

    const image = new Image();
    image.onload = () => {
      try {
        const scale = Math.min(1, maxDimension / Math.max(image.width, image.height, 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext('2d');
        if (!context) {
          resolve(dataUrl);
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/webp', quality);
        resolve(compressed.startsWith('data:image/webp') ? compressed : dataUrl);
      } catch {
        resolve(dataUrl);
      }
    };
    image.onerror = () => resolve(dataUrl);
    image.src = dataUrl;
  });

const readImageFileAsDataUrl = async (file) => {
  const dataUrl = await readFileAsDataUrl(file);
  if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name || '')) {
    return dataUrl;
  }
  return compressImageDataUrl(dataUrl);
};

const optimizeRemoteImageUrl = async (url) => {
  try {
    const response = await fetch(url, { redirect: 'follow' });
    if (!response.ok) return null;
    const blob = await response.blob();
    if (!blob.type.startsWith('image/')) return null;
    const dataUrl = await readFileAsDataUrl(blob);
    const optimized = await compressImageDataUrl(dataUrl);
    return typeof optimized === 'string' && optimized ? optimized : url;
  } catch {
    return url;
  }
};

const AdminGalleryThumb = ({ item }) => {
  const slides =
    item.mediaType === 'video'
      ? []
      : item.photos?.length
      ? item.photos.map((photo) => photo.url)
      : item.imageUrl
      ? [item.imageUrl]
      : [];
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    setSlideIndex(0);
  }, [item.id]);

  useEffect(() => {
    if (slides.length < 2) return undefined;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (!slides.length) {
    return <div className="w-full h-full min-h-32 bg-gradient-to-br from-[#0056B3] to-[#1DB954]" />;
  }

  return (
    <img
      key={`${item.id}-${slideIndex}`}
      src={slides[slideIndex]}
      alt=""
      className="w-full h-full object-cover"
      style={{ animation: 'galleryThumbFade .6s ease-out both' }}
    />
  );
};

function BlogReaderAnalytics({
  stats,
  days,
  date,
  onDaysChange,
  onDateChange,
  selectedBlogId,
  onBlogIdChange,
  blogs,
  loading,
  isDark,
  cardCls,
  inputCls,
  muted,
  lang,
}) {
  const rows = Array.isArray(stats?.blogs) ? stats.blogs : [];
  const maxViews = Math.max(1, ...rows.map((row) => row.views || 0));
  const filteredRows =
    selectedBlogId === 'all'
      ? rows
      : rows.filter((row) => String(row.blogId) === String(selectedBlogId));
  const selectedRow =
    selectedBlogId === 'all'
      ? null
      : rows.find((row) => String(row.blogId) === String(selectedBlogId)) || null;
  const shownViews = selectedBlogId === 'all' ? stats?.totalViews || 0 : selectedRow?.views || 0;
  const shownReaders = selectedBlogId === 'all' ? stats?.totalReaders || 0 : selectedRow?.readers || 0;

  const durationOptions = [
    { value: 1, en: 'Today', ne: 'आज' },
    { value: 7, en: '7 days', ne: '७ दिन' },
    { value: 30, en: '30 days', ne: '३० दिन' },
    { value: 0, en: 'All time', ne: 'सबै समय' },
  ];

  const formatDateTime = (value) => {
    if (!value) return '—';
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div className={`p-6 rounded-2xl border space-y-5 ${cardCls}`}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#1DB954]" />
            {lang === 'en' ? 'Blog Reader Analytics' : 'ब्लग पाठक विश्लेषण'}
          </h2>
          <p className={`text-xs mt-1 ${muted}`}>
            {lang === 'en'
              ? 'Real reads and views from public /blog pages.'
              : 'सार्वजनिक /blog पृष्ठबाट वास्तविक पढाइ र भ्यू।'}
          </p>
        </div>
        {loading && <span className={`text-xs font-bold ${muted}`}>{lang === 'en' ? 'Refreshing…' : 'अद्यावधिक हुँदैछ…'}</span>}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: lang === 'en' ? 'Total reads' : 'कुल पढाइ', value: stats?.totalViews || 0 },
          { label: lang === 'en' ? 'Unique readers' : 'अद्वितीय पाठक', value: stats?.totalReaders || 0 },
          { label: lang === 'en' ? 'Articles read' : 'पढिएका लेख', value: rows.length },
          { label: lang === 'en' ? 'Selected views' : 'छानिएको भ्यू', value: shownViews },
        ].map((item) => (
          <div
            key={item.label}
            className={`rounded-xl border px-4 py-3 ${isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'}`}
          >
            <div className="text-2xl font-extrabold text-[#0056B3] dark:text-[#1DB954]">{item.value}</div>
            <div className={`text-xs font-bold mt-1 ${muted}`}>{item.label}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-3">
        <div className={`flex flex-wrap gap-1.5 p-1 rounded-xl border ${isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-200 bg-slate-100'}`}>
          {durationOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onDaysChange(option.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                !date && days === option.value
                  ? 'bg-[#0056B3] text-white'
                  : isDark
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lang === 'en' ? option.en : option.ne}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={date || ''}
            onChange={(event) => onDateChange(event.target.value)}
            className={`px-3 py-2 rounded-xl text-sm border ${inputCls}`}
            aria-label={lang === 'en' ? 'Choose history date' : 'इतिहास मिति छान्नुहोस्'}
          />
          {date && (
            <button
              type="button"
              onClick={() => onDateChange('')}
              className="px-3 py-2 rounded-xl text-xs font-bold border border-sky-500 text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors cursor-pointer"
            >
              {lang === 'en' ? 'Clear date' : 'मिति हटाउनुहोस्'}
            </button>
          )}
        </div>

        <select
          value={selectedBlogId}
          onChange={(event) => onBlogIdChange(event.target.value)}
          className={`flex-1 px-3 py-2 rounded-xl text-sm border ${inputCls}`}
        >
          <option value="all">{lang === 'en' ? 'All blogs' : 'सबै ब्लग'}</option>
          {blogs.map((blog) => (
            <option key={blog.id} value={blog.id}>
              {blog.titleEn}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {filteredRows.length === 0 ? (
          <div className={`p-6 rounded-xl border text-center text-sm ${muted}`}>
            {loading
              ? lang === 'en'
                ? 'Loading reader stats…'
                : 'पाठक तथ्याङ्क लोड हुँदैछ…'
              : lang === 'en'
              ? 'No blog reads recorded for this filter yet.'
              : 'यस फिल्टरका लागि अहिलेसम्म कुनै ब्लग पढिएको छैन।'}
          </div>
        ) : (
          filteredRows.map((row) => (
            <div
              key={row.blogId}
              className={`p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{row.title}</div>
                  <div className={`text-[11px] mt-1 ${muted}`}>
                    {lang === 'en' ? 'Last read' : 'अन्तिम पढाइ'}: {formatDateTime(row.lastView)}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs font-bold shrink-0">
                  <span className="text-[#0056B3] dark:text-[#1DB954]">{row.views} {lang === 'en' ? 'reads' : 'पढाइ'}</span>
                  <span className={muted}>{row.readers} {lang === 'en' ? 'readers' : 'पाठक'}</span>
                </div>
              </div>
              <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0056B3] to-[#1DB954]"
                  style={{ width: `${Math.max(4, (row.views / maxViews) * 100)}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 3. STANDALONE ADMIN PANEL COMPONENT
// ============================================================================
export default function AdminPanel({ onNavigateToLanding, onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isDark, setIsDark] = useState(() => {
    try {
      return window.localStorage.getItem('growaansh_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [lang, setLang] = useState(() => {
    try {
      return window.localStorage.getItem('growaansh_lang') === 'ne' ? 'ne' : 'en';
    } catch {
      return 'en';
    }
  });
  const [sideOpen, setSideOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [now, setNow] = useState(() => new Date());
  const [contentLoadState, setContentLoadState] = useState('loading');
  const [contentSaveState, setContentSaveState] = useState('loading');
  const [brandConfig, setBrandConfig] = useState(readBrandConfig);

  // Dashboard Messages & Notifications State
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [inquiryDeleteTarget, setInquiryDeleteTarget] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [customerDeleteTarget, setCustomerDeleteTarget] = useState(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerFilter, setCustomerFilter] = useState('all');
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    service: 'Graphic Designing',
    message: '',
    status: 'New',
    priority: 'Medium',
    followUpDate: '',
    followUpTime: '',
    notes: '',
  });
  const [crmSearch, setCrmSearch] = useState('');
  const [crmStatusFilter, setCrmStatusFilter] = useState('All');
  const [viewStats, setViewStats] = useState({
    todayViews: 0,
    todayVisitors: 0,
    weekViews: 0,
    weekVisitors: 0,
    totalViews: 0,
    totalVisitors: 0,
    days: EMPTY_WEEKLY_VIEWS,
  });
  const [notices, setNotices] = useState([]);
  const [noticeForm, setNoticeForm] = useState({
    titleEn: '',
    messageEn: '',
    isActive: true,
  });
  const [noticeEditId, setNoticeEditId] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadNotices = async () => {
      try {
        const response = await fetch('/api/admin/notices', { credentials: 'same-origin' });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Could not load notices.');
        if (!cancelled) setNotices(result.notices);
      } catch (error) {
        if (!cancelled) console.error('Unable to load notices:', error);
      }
    };

    loadNotices();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    persistBrandConfig(brandConfig);
  }, [brandConfig]);

  useEffect(() => {
    try {
      window.localStorage.setItem('growaansh_theme', isDark ? 'dark' : 'light');
      window.localStorage.setItem('growaansh_lang', lang);
    } catch {
      // storage unavailable
    }
  }, [isDark, lang]);

  // Editor & Content Management State
  const [blogs, setBlogs] = useState(INITIAL_BLOGS);
  const [blogDrafts, setBlogDrafts] = useState([]);
  const [editingBlogId, setEditingBlogId] = useState(null);
  const [editingDraftId, setEditingDraftId] = useState(null);
  const [previewBlog, setPreviewBlog] = useState(null);
  const [blogAdminView, setBlogAdminView] = useState('editor');
  const [blogStats, setBlogStats] = useState({ blogs: [], totalViews: 0, totalReaders: 0, days: 7 });
  const [blogStatsDays, setBlogStatsDays] = useState(7);
  const [blogStatsDate, setBlogStatsDate] = useState('');
  const [blogStatsBlogId, setBlogStatsBlogId] = useState('all');
  const [blogStatsLoading, setBlogStatsLoading] = useState(false);
  const [blogForm, setBlogForm] = useState({
    titleEn: '',
    titleNe: '',
    category: 'Digital Marketing',
    author: 'Admin - Growaansh',
    summaryEn: '',
    summaryNe: '',
    contentEn: '',
    contentNe: '',
    mediaType: 'photos',
    photos: [],
    imageUrl: '',
    videoFile: null,
    videoUrl: '',
  });

  const [heroContent, setHeroContent] = useState({
    badgeEn: 'Butwal-11, Rupandehi, Creative & Tech Agency',
    badgeNe: 'बुटवल-११, रूपन्देही, सिर्जनात्मक तथा आईटी संस्था',
    title1En: 'Empowering Growth Through',
    title1Ne: 'सिर्जनशीलता र प्रविधिमार्फत',
    titleHighlightEn: 'Creativity & Innovation',
    titleHighlightNe: 'व्यवसायको दिगो विकास',
    subtitleEn:
      'From Graphic Designing, Digital Advertising, and Web Development to Event Organizing, Media Production, and Daily Blogs.',
    subtitleNe:
      'ग्राफिक डिजाइन, डिजिटल विज्ञापन, वेब डेभलपमेन्ट, आईटी तालिम, इभेन्ट अर्गनाइजिङ र दैनिक ब्लग सेवाहरू।',
    liveFeedImage: '',
  });
  const [confirmLiveFeedImageDelete, setConfirmLiveFeedImageDelete] = useState(false);
  const [viewLiveFeedImage, setViewLiveFeedImage] = useState(false);

  const [services, setServices] = useState(INITIAL_SERVICES);
  const [selectedServiceIdx, setSelectedServiceIdx] = useState(0);

  const [aboutContent, setAboutContent] = useState({
    leadEn:
      'Registered with head office in Butwal Sub-Metropolitan City Ward No. 11, Rupandehi, Nepal, Growaansh Multipurpose Pvt. Ltd. delivers creative, digital, training, and event solutions.',
    leadNe:
      'बुटवल उपमहानगरपालिका वडा नं. ११, रूपन्देहीमा कार्यालय रहेको ग्रोआश मल्टीप्रपोज प्रा.लि. सिर्जनात्मक, डिजिटल, तालिम तथा इभेन्ट सेवामा समर्पित छ।',
    missionEn:
      'To empower businesses, institutions, and youth with practical digital, media, and training solutions.',
    missionNe:
      'व्यावसायिक संस्था र युवाहरूलाई आधुनिक डिजिटल, मिडिया तथा तालिम सेवामार्फत सशक्त बनाउनु।',
    visionEn:
      'To become Lumbini Province and Nepal’s trusted multipurpose creative, IT, and knowledge hub.',
    visionNe:
      'लुम्बिनी प्रदेश तथा नेपालकै विश्वसनीय सिर्जनात्मक, आईटी तथा ज्ञानवर्द्धक संस्था बन्नु।',
    profileTitleEn: 'Official Corporate Profile',
    profileTitleNe: 'कम्पनीको आधिकारिक विवरण',
    companyNameEn: 'Growaansh Multipurpose Pvt. Ltd. (ग्रोआश मल्टीप्रपोज प्रा.लि.)',
    companyNameNe: 'ग्रोआश मल्टीप्रपोज प्रा.लि. (Growaansh Multipurpose Pvt. Ltd.)',
    registeredOfficeEn: 'Butwal Sub-Metropolitan City - 11, Rupandehi, Nepal',
    registeredOfficeNe: 'बुटवल उपमहानगरपालिका वडा नं. ११, रूपन्देही, नेपाल',
    natureOfBusinessEn: 'Service-Oriented (Digital, IT, Media, Events & Training)',
    natureOfBusinessNe: 'सेवामूलक (डिजिटल, आईटी, मिडिया, इभेन्ट तथा तालिम)',
    coreFocusEn: 'Client Growth & Daily Knowledge Publishing',
    coreFocusNe: 'ग्राहकको व्यवसाय वृद्धि र दैनिक ज्ञानवर्द्धक ब्लग प्रकाशन',
    locationTitleEn: 'Visit Our Office',
    locationTitleNe: '',
    locationAddressEn: 'Butwal Sub-Metropolitan City Ward No. 11, Rupandehi, Nepal',
    locationAddressNe: '',
    locationMapUrl: '',
    locationCoords: '',
  });

  const [teamMembers, setTeamMembers] = useState(DEFAULT_TEAM_MEMBERS);
  const [editingTeamId, setEditingTeamId] = useState(null);
  const [teamForm, setTeamForm] = useState({
    nameEn: '',
    nameNe: '',
    roleEn: '',
    roleNe: '',
    photo: '',
    experience: '',
    degreeEn: '',
    degreeNe: '',
    knowledgeEn: '',
    knowledgeNe: '',
    bioEn: '',
    bioNe: '',
    linkedin: '',
    facebook: '',
    instagram: '',
    tiktok: '',
    twitter: '',
    whatsapp: '',
  });
  const [teamDeleteTarget, setTeamDeleteTarget] = useState(null);

  const [gallery, setGallery] = useState(INITIAL_GALLERY);
  const [galleryFilter, setGalleryFilter] = useState('All');
  const [galleryViewer, setGalleryViewer] = useState(null);
  const [galleryDeleteTarget, setGalleryDeleteTarget] = useState(null);
  const [serviceDeleteTarget, setServiceDeleteTarget] = useState(null);
  const [editingGalleryId, setEditingGalleryId] = useState(null);
  const [galleryViewerIndex, setGalleryViewerIndex] = useState(0);
  const adminGalleryViewerRef = useRef(null);
  const [galleryForm, setGalleryForm] = useState({
    mediaType: 'photos',
    category: 'Events',
    badge: 'Event Organizing',
    titleEn: '',
    titleNe: '',
    subtitleEn: '',
    subtitleNe: '',
    descriptionEn: '',
    descriptionNe: '',
    photos: [],
    imageUrl: '',
    videoFile: null,
    videoUrl: '',
  });

  const [contactContent, setContactContent] = useState({
    phone: '+977 98XXXXXXXX',
    email: 'info@growaansh.com',
    officeEn: 'Butwal Sub-Metropolitan City, Ward No. 11, Rupandehi, Nepal',
    officeNe: 'बुटवल उपमहानगरपालिका वडा नं. ११, रूपन्देही, नेपाल',
    hoursEn: 'Sunday – Friday: 9:30 AM – 6:00 PM',
    hoursNe: 'आइतबार – शुक्रबार: बिहान ९:३० देखि साँझ ६:०० सम्म',
  });

  const [landingMeta, setLandingMeta] = useState({
    stat1Val: '500+',
    stat2Val: '50+',
    stat3Val: '10k+',
    stat4Val: '99%',
    footerDescEn:
      'Empowering businesses and individuals through graphic design, digital advertising, web development, IT training, event management, and daily knowledge blogs.',
    footerDescNe:
      'ग्राफिक डिजाइन, डिजिटल विज्ञापन, वेब डेभलपमेन्ट, आईटी तालिम, इभेन्ट व्यवस्थापन र दैनिक ब्लगमार्फत व्यवसाय प्रवर्द्धनमा समर्पित संस्था।',
    copyrightEn: '© 2026 Growaansh Multipurpose Pvt. Ltd. All rights reserved.',
    copyrightNe:
      '© २०२६ ग्रोआश मल्टीप्रपोज प्रा.लि. सर्वाधिकार सुरक्षित।',
    whatsappUrl: '',
    facebookUrl: '',
    gmailUrl: '',
    linkedinUrl: '',
    tiktokUrl: '',
    twitterUrl: '',
  });

  const translateEnToNepali = (text) => {
    if (!text) return '';

    const phraseMap = [
      ['Graphic Designing', 'ग्राफिक डिजाइनिङ'],
      ['Digital Advertising', 'डिजिटल विज्ञापन'],
      ['Web Development', 'वेब डेभलपमेन्ट'],
      ['IT Training', 'आईटी तालिम'],
      ['Event Organizing', 'इभेन्ट अर्गनाइजिङ'],
      ['Public Speaking', 'पब्लिक स्पिकिङ'],
      ['Butwal', 'बुटवल'],
      ['Rupandehi', 'रूपन्देही'],
      ['Growaansh Multipurpose Pvt. Ltd.', 'ग्रोआश मल्टीप्रपोज प्रा.लि.'],
    ];
    const wordMap = {
      office: 'कार्यालय',
      address: 'ठेगाना',
      company: 'कम्पनी',
      mission: 'लक्ष्य',
      vision: 'दूरदृष्टि',
      creative: 'सिर्जनात्मक',
      creativity: 'सिर्जनशीलता',
      innovation: 'नवीनता',
      technology: 'प्रविधि',
      empowering: 'सशक्त बनाउँदै',
      growth: 'विकास',
      modern: 'आधुनिक',
      website: 'वेबसाइट',
      websites: 'वेबसाइटहरू',
      logo: 'लोगो',
      logos: 'लोगोहरू',
      design: 'डिजाइन',
      digital: 'डिजिटल',
      advertising: 'विज्ञापन',
      event: 'इभेन्ट',
      events: 'इभेन्टहरू',
      media: 'मिडिया',
      daily: 'दैनिक',
      blog: 'ब्लग',
      blogs: 'ब्लगहरू',
      service: 'सेवा',
      services: 'सेवाहरू',
      and: 'र',
      in: 'मा',
      through: 'मार्फत',
      with: 'सँग',
    };
    let result = text;
    for (const [enPhrase, nePhrase] of phraseMap) {
      const escaped = enPhrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      result = result.replace(new RegExp(escaped, 'gi'), nePhrase);
    }
    result = result.replace(/\b[a-zA-Z]+\b/g, (token) => {
      const lower = token.toLowerCase();
      return wordMap[lower] !== undefined ? wordMap[lower] : token;
    });
    return result.replace(/\s{2,}/g, ' ').trim();
  };

  const buildTranslatedPayload = () => {
    const nextHero = {
      ...heroContent,
      badgeNe: translateEnToNepali(heroContent.badgeEn),
      title1Ne: translateEnToNepali(heroContent.title1En),
      titleHighlightNe: translateEnToNepali(heroContent.titleHighlightEn),
      subtitleNe: translateEnToNepali(heroContent.subtitleEn),
    };
    const nextServices = services.map((s) => ({
      ...s,
      titleNe: translateEnToNepali(s.titleEn),
      descNe: translateEnToNepali(s.descEn),
      deliverablesNe: translateEnToNepali(s.deliverablesEn),
    }));
    const nextAbout = {
      ...aboutContent,
      leadNe: translateEnToNepali(aboutContent.leadEn),
      missionNe: translateEnToNepali(aboutContent.missionEn),
      visionNe: translateEnToNepali(aboutContent.visionEn),
      profileTitleNe: translateEnToNepali(aboutContent.profileTitleEn),
      companyNameNe: translateEnToNepali(aboutContent.companyNameEn),
      registeredOfficeNe: translateEnToNepali(aboutContent.registeredOfficeEn),
      natureOfBusinessNe: translateEnToNepali(aboutContent.natureOfBusinessEn),
      coreFocusNe: translateEnToNepali(aboutContent.coreFocusEn),
      locationTitleNe: translateEnToNepali(aboutContent.locationTitleEn),
      locationAddressNe: translateEnToNepali(aboutContent.locationAddressEn),
    };
    const nextTeam = teamMembers.map((member) => ({
      ...member,
      nameNe: translateEnToNepali(member.nameEn),
      roleNe: translateEnToNepali(member.roleEn),
      degreeNe: translateEnToNepali(member.degreeEn),
      knowledgeNe: translateEnToNepali(member.knowledgeEn),
      bioNe: translateEnToNepali(member.bioEn),
    }));
    const nextContact = {
      ...contactContent,
      officeNe: translateEnToNepali(contactContent.officeEn),
      hoursNe: translateEnToNepali(contactContent.hoursEn),
    };
    const nextMeta = {
      ...landingMeta,
      footerDescNe: translateEnToNepali(landingMeta.footerDescEn),
      copyrightNe: translateEnToNepali(landingMeta.copyrightEn),
    };
    return {
      heroContent: nextHero,
      services: nextServices,
      blogs,
      aboutContent: nextAbout,
      teamMembers: nextTeam,
      gallery,
      contactContent: nextContact,
      landingMeta: nextMeta,
      brandConfig,
    };
  };

  const handleGoToLandingPage = async () => {
    const payload = buildTranslatedPayload();
    const landingWindow =
      typeof window !== 'undefined' ? window.open('about:blank', '_blank') : null;
    if (landingWindow) landingWindow.opener = null;
    persistBrandConfig(brandConfig);
    try {
      await saveAdminContent(payload);
    } catch (error) {
      if (landingWindow) landingWindow.close();
      console.error('Unable to publish saved admin content:', error);
      showToast('Could not save your changes to PostgreSQL. Please try again.');
      return;
    }

    setHeroContent(payload.heroContent);
    setServices(payload.services);
    setAboutContent(payload.aboutContent);
    setTeamMembers(payload.teamMembers);
    setContactContent(payload.contactContent);
    setLandingMeta(payload.landingMeta);
    if (landingWindow) {
      landingWindow.location.replace('/');
    } else if (typeof window !== 'undefined') {
      window.open('/', '_blank', 'noopener,noreferrer');
    }
    if (typeof onNavigateToLanding === 'function') {
      onNavigateToLanding(payload);
      return;
    }
    showToast(
      lang === 'en'
        ? 'Synced & opening public landing page...'
        : 'डाटा जोडियो र सार्वजनिक ल्यान्डिङ पेज खोलिँदैछ...'
    );
  };

  // Blog Handlers
  const resetBlogForm = () => {
    setEditingBlogId(null);
    setEditingDraftId(null);
    setBlogForm({
      titleEn: '',
      titleNe: '',
      category: 'Digital Marketing',
      author: 'Admin - Growaansh',
      summaryEn: '',
      summaryNe: '',
      contentEn: '',
      contentNe: '',
      mediaType: 'photos',
      photos: [],
      imageUrl: '',
      videoFile: null,
      videoUrl: '',
    });
  };

  const handlePublishOrUpdateBlog = (e) => {
    e.preventDefault();
    const contentPlainText = stripHtmlToText(blogForm.contentEn).trim();
    if (!blogForm.titleEn.trim() || !contentPlainText) return;

    const wordCount = contentPlainText.split(/\s+/).filter(Boolean).length;
    const readTime = `${Math.max(1, Math.ceil(wordCount / 200))} min read`;
    const summaryFallback = contentPlainText
      ? `${contentPlainText.slice(0, 110)}${contentPlainText.length > 110 ? '...' : ''}`
      : '';
    const publishedDate = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const autoTitleNe = translateEnToNepali(blogForm.titleEn) || blogForm.titleEn;
    const autoSummaryNe = translateEnToNepali(blogForm.summaryEn) || summaryFallback;
    const autoContentNe = translateEnToNepali(blogForm.contentEn) || blogForm.contentEn;

    if (editingDraftId) {
      const created = {
        id: Date.now(),
        category: blogForm.category,
        date: publishedDate,
        readTime,
        author: blogForm.author || 'Admin - Growaansh',
        gradient: 'from-[#0056B3] via-blue-600 to-[#1DB954]',
        titleEn: blogForm.titleEn,
        titleNe: autoTitleNe,
        summaryEn: blogForm.summaryEn.trim() || summaryFallback,
        summaryNe: autoSummaryNe,
        contentEn: blogForm.contentEn,
        contentNe: autoContentNe,
        mediaType: blogForm.mediaType,
        photos: blogForm.mediaType === 'photos' ? blogForm.photos : [],
        imageUrl: blogForm.mediaType === 'photos' ? blogForm.imageUrl.trim() : '',
        videoFile: blogForm.mediaType === 'video' ? blogForm.videoFile : null,
        videoUrl: blogForm.mediaType === 'video' ? blogForm.videoUrl.trim() : '',
      };

      setBlogs((prev) => [created, ...prev]);
      setBlogDrafts((prev) => prev.filter((draft) => draft.id !== editingDraftId));
      resetBlogForm();
      showToast(lang === 'en' ? 'Draft published live.' : 'मस्यौदा प्रत्यक्ष प्रकाशित गरियो।');
      return;
    }

    if (editingBlogId) {
      setBlogs((prev) =>
        prev.map((b) =>
          b.id === editingBlogId
            ? {
                ...b,
                category: blogForm.category,
                author: blogForm.author || 'Admin - Growaansh',
                titleEn: blogForm.titleEn,
                titleNe: autoTitleNe,
                summaryEn: blogForm.summaryEn.trim() || summaryFallback,
                summaryNe: autoSummaryNe,
                contentEn: blogForm.contentEn,
                contentNe: autoContentNe,
                readTime,
                mediaType: blogForm.mediaType,
                photos: blogForm.mediaType === 'photos' ? blogForm.photos : [],
                imageUrl: blogForm.mediaType === 'photos' ? blogForm.imageUrl.trim() : '',
                videoFile: blogForm.mediaType === 'video' ? blogForm.videoFile : null,
                videoUrl: blogForm.mediaType === 'video' ? blogForm.videoUrl.trim() : '',
              }
            : b
        )
      );
      resetBlogForm();
      showToast(lang === 'en' ? 'Daily blog updated.' : 'दैनिक ब्लग अद्यावधिक गरियो।');
      return;
    }

    const created = {
      id: Date.now(),
      category: blogForm.category,
      date: publishedDate,
      readTime,
      author: blogForm.author || 'Admin - Growaansh',
      gradient: 'from-[#0056B3] via-blue-600 to-[#1DB954]',
      titleEn: blogForm.titleEn,
      titleNe: autoTitleNe,
      summaryEn: blogForm.summaryEn.trim() || summaryFallback,
      summaryNe: autoSummaryNe,
      contentEn: blogForm.contentEn,
      contentNe: autoContentNe,
      mediaType: blogForm.mediaType,
      photos: blogForm.mediaType === 'photos' ? blogForm.photos : [],
      imageUrl: blogForm.mediaType === 'photos' ? blogForm.imageUrl.trim() : '',
      videoFile: blogForm.mediaType === 'video' ? blogForm.videoFile : null,
      videoUrl: blogForm.mediaType === 'video' ? blogForm.videoUrl.trim() : '',
    };

    setBlogs((prev) => [created, ...prev]);
    resetBlogForm();
    showToast(lang === 'en' ? 'New daily blog published.' : 'नयाँ दैनिक ब्लग प्रकाशित भयो।');
  };

  const handleEditBlog = (blog) => {
    setEditingBlogId(blog.id);
    setEditingDraftId(null);
    setBlogForm({
      titleEn: blog.titleEn,
      titleNe: blog.titleNe,
      category: blog.category,
      author: blog.author,
      summaryEn: blog.summaryEn,
      summaryNe: blog.summaryNe,
      contentEn: blogContentToHtml(blog.contentEn),
      contentNe: blog.contentNe,
      mediaType: blog.mediaType || 'photos',
      photos: blog.photos || [],
      imageUrl: blog.imageUrl || '',
      videoFile: blog.videoFile || null,
      videoUrl: blog.videoUrl || '',
    });
  };

  const handleDeleteBlog = (id) => {
    if (editingBlogId === id) resetBlogForm();
    setBlogs((prev) => prev.filter((b) => b.id !== id));
    showToast(lang === 'en' ? 'Blog post deleted.' : 'ब्लग हटाइयो।');
  };

  const handlePreviewBlogDraft = () => {
    const contentPlainText = stripHtmlToText(blogForm.contentEn).trim();
    if (!blogForm.titleEn.trim() || !contentPlainText) {
      showToast(
        lang === 'en'
          ? 'Add a title and article content before previewing.'
          : 'पूर्वावलोकन गर्नुअघि शीर्षक र लेख सामग्री थप्नुहोस्।'
      );
      return;
    }

    const wordCount = contentPlainText.split(/\s+/).filter(Boolean).length;
    const summaryFallback = contentPlainText
      ? `${contentPlainText.slice(0, 110)}${contentPlainText.length > 110 ? '...' : ''}`
      : '';

    setPreviewBlog({
      id: editingBlogId || `draft-${Date.now()}`,
      category: blogForm.category,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      readTime: `${Math.max(1, Math.ceil(wordCount / 200))} min read`,
      author: blogForm.author || 'Admin - Growaansh',
      gradient: 'from-[#0056B3] via-blue-600 to-[#1DB954]',
      titleEn: blogForm.titleEn,
      titleNe: translateEnToNepali(blogForm.titleEn) || blogForm.titleEn,
      summaryEn: blogForm.summaryEn.trim() || summaryFallback,
      summaryNe: translateEnToNepali(blogForm.summaryEn) || summaryFallback,
      contentEn: blogForm.contentEn,
      contentNe: translateEnToNepali(blogForm.contentEn) || blogForm.contentEn,
      mediaType: blogForm.mediaType,
      photos: blogForm.mediaType === 'photos' ? blogForm.photos : [],
      imageUrl: blogForm.mediaType === 'photos' ? blogForm.imageUrl.trim() : '',
      videoFile: blogForm.mediaType === 'video' ? blogForm.videoFile : null,
      videoUrl: blogForm.mediaType === 'video' ? blogForm.videoUrl.trim() : '',
    });
  };

  const handleSaveBlogDraft = () => {
    const contentPlainText = stripHtmlToText(blogForm.contentEn).trim();
    if (!blogForm.titleEn.trim() || !contentPlainText) {
      showToast(
        lang === 'en'
          ? 'Add a title and article content before saving a draft.'
          : 'मस्यौदा सुरक्षित गर्नुअघि शीर्षक र लेख सामग्री थप्नुहोस्।'
      );
      return;
    }

    const wordCount = contentPlainText.split(/\s+/).filter(Boolean).length;
    const summaryFallback = contentPlainText
      ? `${contentPlainText.slice(0, 110)}${contentPlainText.length > 110 ? '...' : ''}`
      : '';
    const now = new Date().toISOString();
    const draft = {
      id: editingDraftId || Date.now(),
      category: blogForm.category,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      updatedAt: now,
      readTime: `${Math.max(1, Math.ceil(wordCount / 200))} min read`,
      author: blogForm.author || 'Admin - Growaansh',
      gradient: 'from-[#0056B3] via-blue-600 to-[#1DB954]',
      titleEn: blogForm.titleEn,
      titleNe: translateEnToNepali(blogForm.titleEn) || blogForm.titleEn,
      summaryEn: blogForm.summaryEn.trim() || summaryFallback,
      summaryNe: translateEnToNepali(blogForm.summaryEn) || summaryFallback,
      contentEn: blogForm.contentEn,
      contentNe: translateEnToNepali(blogForm.contentEn) || blogForm.contentEn,
      mediaType: blogForm.mediaType,
      photos: blogForm.mediaType === 'photos' ? blogForm.photos : [],
      imageUrl: blogForm.mediaType === 'photos' ? blogForm.imageUrl.trim() : '',
      videoFile: blogForm.mediaType === 'video' ? blogForm.videoFile : null,
      videoUrl: blogForm.mediaType === 'video' ? blogForm.videoUrl.trim() : '',
    };

    setBlogDrafts((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === draft.id);
      if (existingIndex === -1) return [draft, ...prev];
      const next = [...prev];
      next[existingIndex] = draft;
      return next;
    });
    setEditingBlogId(null);
    setEditingDraftId(draft.id);

    showToast(lang === 'en' ? 'Draft saved.' : 'मस्यौदा सुरक्षित गरियो।');
  };

  const handleEditDraft = (draft) => {
    setEditingBlogId(null);
    setEditingDraftId(draft.id);
    setBlogForm({
      titleEn: draft.titleEn,
      titleNe: draft.titleNe,
      category: draft.category,
      author: draft.author,
      summaryEn: draft.summaryEn,
      summaryNe: draft.summaryNe,
      contentEn: blogContentToHtml(draft.contentEn),
      contentNe: draft.contentNe,
      mediaType: draft.mediaType || 'photos',
      photos: draft.photos || [],
      imageUrl: draft.imageUrl || '',
      videoFile: draft.videoFile || null,
      videoUrl: draft.videoUrl || '',
    });
    showToast(lang === 'en' ? 'Draft loaded for editing.' : 'सम्पादनका लागि मस्यौदा खोलियो।');
  };

  const handlePublishDraft = (draft) => {
    const created = {
      id: Date.now(),
      category: draft.category,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      readTime: draft.readTime || '4 min read',
      author: draft.author || 'Admin - Growaansh',
      gradient: draft.gradient || 'from-[#0056B3] via-blue-600 to-[#1DB954]',
      titleEn: draft.titleEn,
      titleNe: draft.titleNe,
      summaryEn: draft.summaryEn,
      summaryNe: draft.summaryNe,
      contentEn: draft.contentEn,
      contentNe: draft.contentNe,
      mediaType: draft.mediaType || 'photos',
      photos: draft.mediaType === 'photos' ? draft.photos || [] : [],
      imageUrl: draft.mediaType === 'photos' ? draft.imageUrl || '' : '',
      videoFile: draft.mediaType === 'video' ? draft.videoFile || null : null,
      videoUrl: draft.mediaType === 'video' ? draft.videoUrl || '' : '',
    };

    setBlogs((prev) => [created, ...prev]);
    setBlogDrafts((prev) => prev.filter((item) => item.id !== draft.id));
    if (editingDraftId === draft.id) resetBlogForm();
    showToast(lang === 'en' ? 'Draft published live.' : 'मस्यौदा प्रत्यक्ष प्रकाशित गरियो।');
  };

  const handleDeleteDraft = (id) => {
    setBlogDrafts((prev) => prev.filter((draft) => draft.id !== id));
    if (editingDraftId === id) resetBlogForm();
    showToast(lang === 'en' ? 'Draft deleted.' : 'मस्यौदा हटाइयो।');
  };

  const handleBlogPhotos = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    try {
      const photos = await Promise.all(
        files.map(async (file) => ({
          name: file.name,
          url: await readImageFileAsDataUrl(file),
        }))
      );
      setBlogForm((prev) => ({ ...prev, photos: [...prev.photos, ...photos] }));
    } catch (error) {
      console.error('Unable to preview selected blog photos:', error);
      showToast(lang === 'en' ? 'Could not read one of the selected photos.' : 'छानिएका फोटोहरू पढ्न सकिएन।');
    } finally {
      event.target.value = '';
    }
  };

  const handleBlogVideo = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      const previewUrl = URL.createObjectURL(file);
      setBlogForm((prev) => ({
        ...prev,
        videoFile: { name: file.name, url, previewUrl },
      }));
    } catch (error) {
      console.error('Unable to preview selected blog video:', error);
      showToast(lang === 'en' ? 'Could not read the selected video.' : 'छानिएको भिडियो पढ्न सकिएन।');
    } finally {
      event.target.value = '';
    }
  };

  const handleHeroLiveFeedUrlBlur = async (event) => {
    const url = event.target.value.trim();
    if (!/^https?:\/\//i.test(url)) return;
    const optimized = await optimizeRemoteImageUrl(url);
    if (optimized === null) {
      showToast(
        lang === 'en'
          ? 'That link is not a direct image file. Paste the actual image URL (.jpg, .png, .webp or .svg).'
          : 'यो लिङ्क प्रत्यक्ष तस्बिर फाइल होइन। वास्तविक तस्बिर URL (.jpg, .png, .webp वा .svg) टाँस्नुहोस्।'
      );
      return;
    }
    if (optimized && optimized !== url) {
      setHeroContent((prev) => ({ ...prev, liveFeedImage: optimized }));
      showToast(
        lang === 'en'
          ? 'Image optimized for fast loading.'
          : 'तस्बिर द्रुत लोडिङका लागि अनुकूलित गरियो।'
      );
    }
  };

  const handleHeroLiveFeedImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const imageUrl = await readImageFileAsDataUrl(file);
      setHeroContent((prev) => ({ ...prev, liveFeedImage: imageUrl }));
    } catch (error) {
      console.error('Unable to preview selected live feed image:', error);
      showToast(lang === 'en' ? 'Could not read the selected image.' : 'छानिएको फोटो पढ्न सकिएन।');
    } finally {
      event.target.value = '';
    }
  };

  const handleServiceImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const imageUrl = await readImageFileAsDataUrl(file);
      setServices((prev) =>
        prev.map((service, index) =>
          index === selectedServiceIdx ? { ...service, imageUrl } : service
        )
      );
    } catch (error) {
      console.error('Unable to preview selected service image:', error);
      showToast(lang === 'en' ? 'Could not read the selected image.' : 'छानिएको फोटो पढ्न सकिएन।');
    } finally {
      event.target.value = '';
    }
  };

  const handleAddService = () => {
    const newService = {
      id: `service-${Date.now()}`,
      titleEn: 'New Service',
      titleNe: translateEnToNepali('New Service'),
      descEn: 'Describe what this service includes and who it is for.',
      descNe: translateEnToNepali('Describe what this service includes and who it is for.'),
      deliverablesEn: '',
      deliverablesNe: '',
      imageUrl: '',
    };

    setServices((prev) => [...prev, newService]);
    setSelectedServiceIdx(services.length);
    showToast(lang === 'en' ? 'New service added. Fill the details and save.' : 'नयाँ सेवा थपियो। विवरण भर्नुहोस्।');
  };

  const handleDeleteService = () => {
    if (services.length <= 1) {
      showToast(lang === 'en' ? 'At least one service must remain.' : 'कम्तीमा एक सेवा रहनुपर्छ।');
      return;
    }

    setServices((prev) => prev.filter((_, index) => index !== selectedServiceIdx));
    setSelectedServiceIdx(Math.min(selectedServiceIdx, services.length - 2));
    showToast(lang === 'en' ? 'Service removed.' : 'सेवा हटाइयो।');
  };

  const handleConfirmDeleteService = () => {
    handleDeleteService();
    setServiceDeleteTarget(null);
  };

  const handleConfirmDeleteGallery = () => {
    if (!galleryDeleteTarget) return;
    setGallery((prev) => prev.filter((item) => item.id !== galleryDeleteTarget.id));
    setGalleryViewer((prev) => (prev?.id === galleryDeleteTarget.id ? null : prev));
    setGalleryDeleteTarget(null);
    showToast(lang === 'en' ? 'Gallery item deleted.' : 'ग्यालेरी वस्तु हटाइयो।');
  };

  useEffect(() => {
    setGalleryViewerIndex(0);
    adminGalleryViewerRef.current?.scrollTo({ left: 0 });
  }, [galleryViewer?.id]);

  const handleCreateNotice = async (event) => {
    event.preventDefault();
    if (
      !noticeForm.titleEn.trim() ||
      !stripHtmlToText(noticeForm.messageEn).trim()
    )
      return;

    const payload = {
      titleEn: noticeForm.titleEn.trim(),
      titleNe: translateEnToNepali(noticeForm.titleEn),
      messageEn: noticeForm.messageEn.trim(),
      messageNe: `<p>${translateEnToNepali(
        stripHtmlToText(noticeForm.messageEn)
      )}</p>`,
      isActive: noticeForm.isActive,
    };

    try {
      const isEditing = noticeEditId !== null;
      const response = await fetch(
        isEditing ? `/api/admin/notices/${noticeEditId}` : '/api/admin/notices',
        {
          method: isEditing ? 'PATCH' : 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || 'Could not save notice.');

      setNotices((prev) =>
        isEditing
          ? prev.map((item) => (item.id === result.notice.id ? result.notice : item))
          : [result.notice, ...prev]
      );
      setNoticeForm({ titleEn: '', messageEn: '', isActive: true });
      setNoticeEditId(null);
      showToast(
        lang === 'en'
          ? isEditing
            ? 'Notice updated.'
            : 'Important notice published.'
          : isEditing
            ? 'सूचना अद्यावधिक भयो।'
            : 'महत्वपूर्ण सूचना प्रकाशित भयो।'
      );
    } catch (error) {
      console.error('Unable to save notice:', error);
      showToast(
        lang === 'en' ? 'Could not save the notice.' : 'सूचना सुरक्षित गर्न सकिएन।'
      );
    }
  };

  const handleEditNotice = (notice) => {
    setNoticeEditId(notice.id);
    setNoticeForm({
      titleEn: notice.title_en || '',
      messageEn: notice.message_en || '',
      isActive: notice.is_active !== false,
    });
    showToast(lang === 'en' ? 'Editing notice.' : 'सूचना सम्पादन गर्दै।');
  };

  const handleCancelNoticeEdit = () => {
    setNoticeEditId(null);
    setNoticeForm({ titleEn: '', messageEn: '', isActive: true });
  };

  const handleAddInquiry = async (event) => {
    event.preventDefault();
    if (
      !inquiryForm.name.trim() ||
      !inquiryForm.email.trim() ||
      !inquiryForm.phone.trim() ||
      !inquiryForm.service.trim()
    ) {
      return;
    }

    try {
      const response = await fetch('/api/admin/inquiries', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...inquiryForm,
          followUpAt:
            inquiryForm.followUpDate && inquiryForm.followUpTime
              ? new Date(`${inquiryForm.followUpDate}T${inquiryForm.followUpTime}`).toISOString()
              : null,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not add inquiry.');

      const inquiry = result.inquiry;
      setMessages((prev) => [
        {
          id: inquiry.id,
          name: inquiry.name,
          phone: inquiry.phone,
          email: inquiry.email,
          service: inquiry.service,
          message: inquiry.message,
          status: inquiry.status,
          priority: inquiry.priority,
          follow_up_at: inquiry.follow_up_at || '',
          notes: inquiry.notes || '',
          is_read: inquiry.is_read === true,
          time: new Intl.DateTimeFormat(lang === 'ne' ? 'ne-NP' : 'en-US', {
            dateStyle: 'medium',
            timeStyle: 'short',
          }).format(new Date(inquiry.created_at)),
          unread: inquiry.is_read !== true,
        },
        ...prev,
      ]);
      setInquiryForm({
        name: '',
        email: '',
        phone: '',
        service: 'Graphic Designing',
        message: '',
        status: 'New',
        priority: 'Medium',
        followUpDate: '',
        followUpTime: '',
        notes: '',
      });
      setShowInquiryForm(false);
      showToast(lang === 'en' ? 'Inquiry added.' : 'सन्देश थपियो।');
    } catch (error) {
      console.error('Unable to add inquiry:', error);
      showToast(lang === 'en' ? 'Could not add the inquiry.' : 'सन्देश थप्न सकिएन।');
    }
  };

  const handleSaveCrm = async (inquiry) => {
    try {
      const response = await fetch(`/api/admin/inquiries/${inquiry.id}/crm`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: inquiry.status,
          priority: inquiry.priority,
          followUpAt: inquiry.follow_up_at || null,
          notes: inquiry.notes || '',
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not save CRM details.');

      setMessages((prev) =>
        prev.map((item) =>
          item.id === inquiry.id
            ? {
                ...item,
                status: result.inquiry.status,
                priority: result.inquiry.priority,
                follow_up_at: result.inquiry.follow_up_at || '',
                notes: result.inquiry.notes || '',
                is_read: typeof result.inquiry.is_read === 'boolean' ? result.inquiry.is_read : item.is_read,
                unread: result.inquiry.is_read ? false : item.unread,
              }
            : item
        )
      );
      showToast(lang === 'en' ? 'CRM details saved.' : 'CRM विवरण सुरक्षित गरियो।');
    } catch (error) {
      console.error('Unable to save CRM details:', error);
      showToast(lang === 'en' ? 'Could not save CRM details.' : 'CRM विवरण सुरक्षित गर्न सकिएन।');
    }
  };

  const handleMarkInquiryAsRead = async (inquiry) => {
    const previousInquiry = inquiry;
    const currentStatus = inquiry.status || 'New';
    const nextStatus = currentStatus === 'New' ? 'Contacted' : currentStatus;

    setMessages((prev) =>
      prev.map((item) =>
        item.id === inquiry.id
          ? { ...item, unread: false, is_read: true, status: nextStatus }
          : item
      )
    );

    try {
      const response = await fetch(`/api/admin/inquiries/${inquiry.id}/read`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ read: true }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not mark inquiry as read.');

      setMessages((prev) =>
        prev.map((item) =>
          item.id === inquiry.id
            ? {
                ...item,
                status: result.inquiry.status || nextStatus,
                is_read: result.inquiry.is_read === true,
                unread: false,
              }
            : item
        )
      );
      showToast(lang === 'en' ? 'Inquiry marked as read.' : 'सन्देश पढिएको चिन्ह लगाइयो।');
    } catch (error) {
      console.error('Unable to mark inquiry as read:', error);
      setMessages((prev) =>
        prev.map((item) =>
          item.id === inquiry.id
            ? {
                ...item,
                unread: previousInquiry.unread,
                is_read: previousInquiry.is_read === true,
                status: previousInquiry.status || 'New',
              }
            : item
        )
      );
      showToast(lang === 'en' ? 'Could not mark the inquiry as read.' : 'सन्देश पढिएको चिन्ह लगाउन सकिएन।');
    }
  };

  const handleUpdateInquiryStatus = async (inquiry, status) => {
    const previousInquiry = inquiry;
    const nextIsRead = status === 'Contacted' ? true : inquiry.is_read === true;

    setMessages((prev) =>
      prev.map((item) =>
        item.id === inquiry.id
          ? { ...item, status, is_read: nextIsRead, unread: nextIsRead ? false : item.unread }
          : item
      )
    );

    try {
      const response = await fetch(`/api/admin/inquiries/${inquiry.id}/crm`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          priority: inquiry.priority || 'Medium',
          followUpAt: inquiry.follow_up_at || null,
          notes: inquiry.notes || '',
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not update lead status.');

      setMessages((prev) =>
        prev.map((item) =>
          item.id === inquiry.id
            ? {
                ...item,
                status: result.inquiry.status,
                priority: result.inquiry.priority,
                follow_up_at: result.inquiry.follow_up_at || '',
                notes: result.inquiry.notes || '',
                is_read: typeof result.inquiry.is_read === 'boolean' ? result.inquiry.is_read : item.is_read,
                unread: result.inquiry.is_read ? false : item.unread,
              }
            : item
        )
      );
    } catch (error) {
      console.error('Unable to update lead status:', error);
      setMessages((prev) =>
        prev.map((item) =>
          item.id === inquiry.id
            ? {
                ...item,
                status: previousInquiry.status || 'New',
                is_read: previousInquiry.is_read === true,
                unread: previousInquiry.unread,
              }
            : item
        )
      );
      showToast(lang === 'en' ? 'Could not update the lead status.' : 'लिड स्थिति अद्यावधिक गर्न सकिएन।');
    }
  };

  const handleDeleteInquiry = async (id) => {
    try {
      const response = await fetch(`/api/admin/inquiries/${id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Could not delete inquiry.');
      }
      setMessages((prev) => prev.filter((item) => item.id !== id));
      showToast(lang === 'en' ? 'Inquiry deleted.' : 'सन्देश हटाइयो।');
    } catch (error) {
      console.error('Unable to delete inquiry:', error);
      showToast(lang === 'en' ? 'Could not delete the inquiry.' : 'सन्देश हटाउन सकिएन।');
    }
  };

  const handleConfirmDeleteInquiry = async () => {
    if (!inquiryDeleteTarget) return;
    await handleDeleteInquiry(inquiryDeleteTarget.id);
    setInquiryDeleteTarget(null);
  };

  const handleCopyInquiryValue = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      showToast(
        lang === 'en'
          ? `${label} copied to clipboard.`
          : `${label} क्लिपबोर्डमा कपी गरियो।`
      );
    } catch (error) {
      console.error(`Unable to copy ${label}:`, error);
      showToast(lang === 'en' ? `Could not copy ${label}.` : `${label} कपी गर्न सकिएन।`);
    }
  };

  const handleToggleNotice = async (notice) => {
    try {
      const response = await fetch(`/api/admin/notices/${notice.id}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !notice.is_active }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not update notice.');

      setNotices((prev) =>
        prev.map((item) => (item.id === notice.id ? result.notice : item))
      );
      showToast(lang === 'en' ? 'Notice status updated.' : 'सूचनाको स्थिति अद्यावधिक गरियो।');
    } catch (error) {
      console.error('Unable to update notice:', error);
      showToast(lang === 'en' ? 'Could not update the notice.' : 'सूचना अद्यावधिक गर्न सकिएन।');
    }
  };

  const handleDeleteNotice = async (id) => {
    try {
      const response = await fetch(`/api/admin/notices/${id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Could not delete notice.');
      }
      setNotices((prev) => prev.filter((notice) => notice.id !== id));
      showToast(lang === 'en' ? 'Notice deleted.' : 'सूचना हटाइयो।');
    } catch (error) {
      console.error('Unable to delete notice:', error);
      showToast(lang === 'en' ? 'Could not delete the notice.' : 'सूचना हटाउन सकिएन।');
    }
  };

  const handleMarkNotificationRead = async (notification) => {
    if (!notification.unread) return;

    setNotifications((prev) =>
      prev.map((item) => (item.id === notification.id ? { ...item, unread: false } : item))
    );

    try {
      const response = await fetch(`/api/admin/notifications/${notification.id}/read`, {
        method: 'PATCH',
        credentials: 'same-origin',
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Could not mark notification as read.');
      }
    } catch (error) {
      console.error('Unable to mark notification as read:', error);
      setNotifications((prev) =>
        prev.map((item) => (item.id === notification.id ? { ...item, unread: true } : item))
      );
      showToast(lang === 'en' ? 'Could not update the notification.' : 'सूचना अद्यावधिक गर्न सकिएन।');
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    if (unreadNotifCount === 0) return;

    const previousNotifications = notifications;
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));

    try {
      const response = await fetch('/api/admin/notifications/read-all', {
        method: 'POST',
        credentials: 'same-origin',
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Could not mark notifications as read.');
      }
    } catch (error) {
      console.error('Unable to mark all notifications as read:', error);
      setNotifications(previousNotifications);
      showToast(lang === 'en' ? 'Could not update notifications.' : 'सूचनाहरू अद्यावधिक गर्न सकिएन।');
    }
  };

  const handleBrandLogoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const customLogoUrl = await compressImageDataUrl(
        await readFileAsDataUrl(file),
        512,
        0.9
      );
      setBrandConfig((prev) => ({ ...prev, customLogoUrl }));
    } catch (error) {
      console.error('Unable to preview custom brand logo:', error);
      showToast(lang === 'en' ? 'Could not read the selected logo.' : 'छानिएको लोगो पढ्न सकिएन।');
    } finally {
      event.target.value = '';
    }
  };

  const emptyGalleryForm = {
    mediaType: 'photos',
    category: 'Events',
    badge: 'Event Organizing',
    titleEn: '',
    titleNe: '',
    subtitleEn: '',
    subtitleNe: '',
    descriptionEn: '',
    descriptionNe: '',
    photos: [],
    imageUrl: '',
    videoFile: null,
    videoUrl: '',
  };

  const resetGalleryForm = () => {
    setEditingGalleryId(null);
    setGalleryForm(emptyGalleryForm);
  };

  const handleEditGallery = (item) => {
    setEditingGalleryId(item.id);
    setGalleryForm({
      mediaType: item.mediaType || 'photos',
      category: item.category || 'Events',
      badge: item.badge || item.category || 'Event Organizing',
      titleEn: item.titleEn || '',
      titleNe: item.titleNe || '',
      subtitleEn: item.subtitleEn || '',
      subtitleNe: item.subtitleNe || '',
      descriptionEn: item.descriptionEn || item.subtitleEn || '',
      descriptionNe: item.descriptionNe || '',
      photos: Array.isArray(item.photos) ? item.photos : [],
      imageUrl: item.imageUrl || '',
      videoFile: item.videoFile || null,
      videoUrl: item.videoUrl || '',
    });
    setGalleryDeleteTarget(null);
    showToast(
      lang === 'en'
        ? `Editing "${item.titleEn}". Update the details and save.`
        : `"${item.titleEn}" सम्पादन हुँदैछ।`
    );
  };

  const handleAddGallery = (e) => {
    e.preventDefault();
    const caption = galleryForm.descriptionEn.trim() || galleryForm.subtitleEn.trim();
    if (!caption) {
      showToast(
        lang === 'en'
          ? 'Please write a caption or description.'
          : 'क्याप्शन वा विवरण लेख्नुहोस्।'
      );
      return;
    }
    const derivedTitle =
      galleryForm.titleEn.trim() ||
      caption.split(/\s+/).slice(0, 10).join(' ').replace(/[.,;:!?]+$/, '');
    const hasPhotos = galleryForm.photos.length > 0 || galleryForm.imageUrl.trim();
    const hasVideo = galleryForm.videoFile || galleryForm.videoUrl.trim();
    if ((galleryForm.mediaType === 'photos' && !hasPhotos) || (galleryForm.mediaType === 'video' && !hasVideo)) {
      showToast(
        lang === 'en'
          ? galleryForm.mediaType === 'photos'
            ? 'Add at least one photo or a photo URL.'
            : 'Add a video file or a video URL.'
          : galleryForm.mediaType === 'photos'
            ? 'कम्तीमा एउटा फोटो वा फोटो URL थप्नुहोस्।'
            : 'भिडियो फाइल वा भिडियो URL थप्नुहोस्।'
      );
      return;
    }

    const entry = {
      mediaType: galleryForm.mediaType,
      category: galleryForm.category,
      badge: galleryForm.badge || galleryForm.category,
      titleEn: derivedTitle,
      titleNe: translateEnToNepali(derivedTitle) || derivedTitle,
      subtitleEn: caption || 'Growaansh Multipurpose Pvt. Ltd. Showcase',
      subtitleNe:
        translateEnToNepali(caption) ||
        caption ||
        'ग्रोआश मल्टीप्रपोज प्रा.लि. को कार्य झलक',
      descriptionEn: caption || 'Growaansh Multipurpose Pvt. Ltd. showcase.',
      descriptionNe:
        translateEnToNepali(caption) ||
        caption ||
        'ग्रोआश मल्टीप्रपोज प्रा.लि. को कार्य झलक',
      photos: galleryForm.mediaType === 'photos' ? galleryForm.photos : [],
      imageUrl: galleryForm.mediaType === 'photos' ? galleryForm.imageUrl.trim() : '',
      videoFile: galleryForm.mediaType === 'video' ? galleryForm.videoFile : null,
      videoUrl: galleryForm.mediaType === 'video' ? galleryForm.videoUrl.trim() : '',
    };

    if (editingGalleryId) {
      setGallery((prev) =>
        prev.map((item) => (item.id === editingGalleryId ? { ...item, ...entry } : item))
      );
      showToast(lang === 'en' ? 'Gallery item updated.' : 'ग्यालेरी विवरण अद्यावधिक गरियो।');
    } else {
      setGallery((prev) => [{ id: Date.now(), ...entry }, ...prev]);
      showToast(lang === 'en' ? 'Gallery item added.' : 'ग्यालेरी विवरण थपियो।');
    }

    resetGalleryForm();
  };

  const handleGalleryPhotos = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    try {
      const photos = await Promise.all(
        files.map(async (file) => ({
          name: file.name,
          url: await readImageFileAsDataUrl(file),
        }))
      );
      setGalleryForm((prev) => ({ ...prev, photos: [...prev.photos, ...photos] }));
    } catch (error) {
      console.error('Unable to preview selected photos:', error);
      showToast(lang === 'en' ? 'Could not read one of the selected photos.' : 'छानिएका फोटोहरू पढ्न सकिएन।');
    } finally {
      event.target.value = '';
    }
  };

  const handleGalleryVideo = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      setGalleryForm((prev) => ({
        ...prev,
        videoFile: { name: file.name, url },
      }));
    } catch (error) {
      console.error('Unable to preview selected video:', error);
      showToast(lang === 'en' ? 'Could not read the selected video.' : 'छानिएको भिडियो पढ्न सकिएन।');
    } finally {
      event.target.value = '';
    }
  };

  const handleTeamPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const photo = await readImageFileAsDataUrl(file);
      setTeamForm((prev) => ({ ...prev, photo }));
    } catch (error) {
      console.error('Unable to preview team photo:', error);
      showToast(lang === 'en' ? 'Could not read the selected photo.' : 'छानिएको फोटो पढ्न सकिएन।');
    } finally {
      event.target.value = '';
    }
  };

  const resetTeamForm = () => {
    setEditingTeamId(null);
    setTeamForm({
      nameEn: '',
      nameNe: '',
      roleEn: '',
      roleNe: '',
      photo: '',
      experience: '',
      degreeEn: '',
      degreeNe: '',
      knowledgeEn: '',
      knowledgeNe: '',
      bioEn: '',
      bioNe: '',
      linkedin: '',
      facebook: '',
      instagram: '',
      tiktok: '',
      twitter: '',
      whatsapp: '',
    });
  };

  const handleSaveTeam = (event) => {
    event.preventDefault();
    if (!teamForm.nameEn.trim() || !teamForm.roleEn.trim()) return;

    const member = {
      ...teamForm,
      id: editingTeamId || Date.now(),
      nameNe: translateEnToNepali(teamForm.nameEn),
      roleNe: translateEnToNepali(teamForm.roleEn),
      degreeNe: translateEnToNepali(teamForm.degreeEn),
      knowledgeNe: translateEnToNepali(teamForm.knowledgeEn),
      bioNe: translateEnToNepali(teamForm.bioEn),
    };

    setTeamMembers((prev) =>
      editingTeamId
        ? prev.map((item) => (item.id === editingTeamId ? member : item))
        : [member, ...prev]
    );
    resetTeamForm();
    showToast(lang === 'en' ? 'Team member saved.' : 'टिम सदस्य सुरक्षित गरियो।');
  };

  const handleEditTeam = (member) => {
    setEditingTeamId(member.id);
    setTeamForm({ ...member });
    setTeamDeleteTarget(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      lang === 'en'
        ? `Editing ${member.nameEn}. Update the details and save.`
        : `${member.nameEn} सम्पादन हुँदैछ। विवरण परिवर्तन गरी सुरक्षित गर्नुहोस्।`
    );
  };

  const handleCancelTeamEdit = () => {
    resetTeamForm();
    showToast(lang === 'en' ? 'Edit cancelled.' : 'सम्पादन रद्द गरियो।');
  };

  const handleDeleteTeam = (id) => {
    setTeamMembers((prev) => prev.filter((member) => member.id !== id));
    if (editingTeamId === id) resetTeamForm();
    showToast(lang === 'en' ? 'Team member deleted.' : 'टिम सदस्य हटाइयो।');
  };

  const handleDeleteCustomer = async (id) => {
    try {
      const response = await fetch(`/api/admin/customers/${id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || 'Could not delete customer.');
      }
      setCustomers((prev) => prev.filter((customer) => customer.id !== id));
      showToast(lang === 'en' ? 'Customer deleted.' : 'ग्राहक हटाइयो।');
    } catch (error) {
      console.error('Unable to delete customer:', error);
      showToast(
        lang === 'en' ? 'Could not delete customer.' : 'ग्राहक हटाउन सकिएन।'
      );
    }
  };

  const handleConfirmDeleteCustomer = () => {
    if (!customerDeleteTarget) return;
    handleDeleteCustomer(customerDeleteTarget.id);
    setCustomerDeleteTarget(null);
  };

  const handleConfirmDeleteTeam = () => {
    if (!teamDeleteTarget) return;
    handleDeleteTeam(teamDeleteTarget.id);
    setTeamDeleteTarget(null);
  };

  const navTabs = [
    { id: 'dashboard', labelEn: 'Dashboard', labelNe: 'ड्यासबोर्ड', icon: LayoutDashboard },
    { id: 'notices', labelEn: 'Important Notices', labelNe: 'महत्वपूर्ण सूचना', icon: Bell },
    { id: 'inquiries', labelEn: 'Inquiries', labelNe: 'सन्देशहरू', icon: MessageSquare },
    { id: 'customers', labelEn: 'Customers', labelNe: 'ग्राहकहरू', icon: User },
    { id: 'crm', labelEn: 'CRM Techniques', labelNe: 'CRM प्रविधि', icon: TrendingUp },
    { id: 'home', labelEn: 'Home Hero', labelNe: 'गृहपृष्ठ हिरो', icon: HomeIcon },
    { id: 'brand', labelEn: 'Brand & Logo', labelNe: 'लोगो र ब्रान्ड', icon: Palette },
    { id: 'services', labelEn: 'Services', labelNe: 'सेवाहरू', icon: Briefcase },
    { id: 'blogs', labelEn: 'Daily Blogs', labelNe: 'दैनिक ब्लग', icon: FileText },
    { id: 'about', labelEn: 'About Us', labelNe: 'हाम्रो बारेमा', icon: ShieldCheck },
    { id: 'team', labelEn: 'Team Members', labelNe: 'टिम सदस्य', icon: Users },
    { id: 'gallery', labelEn: 'Gallery', labelNe: 'ग्यालेरी', icon: ImageIcon },
    { id: 'footer', labelEn: 'Footer & Stats', labelNe: 'फुटर र तथ्यांक', icon: PanelBottom },
  ];

  const unreadNotifCount = notifications.filter((n) => n.unread).length;
  const unreadMsgCount = messages.filter((m) => m.unread).length;
  const customerQuery = customerSearch.trim().toLowerCase();
  const filteredCustomers = customers.filter((customer) => {
    const hasAddress = Boolean(customer.address && customer.address.trim());
    if (customerFilter === 'withAddress' && !hasAddress) return false;
    if (customerFilter === 'withoutAddress' && hasAddress) return false;
    if (!customerQuery) return true;
    return [customer.full_name, customer.email, customer.phone, customer.address].some(
      (value) => (value || '').toLowerCase().includes(customerQuery)
    );
  });
  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const maxWeeklyViews = Math.max(1, ...viewStats.days.map((d) => d.views));

  const shellBg = isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900';
  const sideBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const cardCls = isDark
    ? 'bg-slate-900/90 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200/90 text-slate-900';
  const inputCls = isDark
    ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500 focus:border-[#1DB954] focus:outline-none'
    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-[#0056B3] focus:outline-none';
  const muted = isDark ? 'text-slate-400' : 'text-slate-600';

  const currentService = services[selectedServiceIdx] || services[0];
  const showToast = useCallback((message) => setToast(message), []);

  useEffect(() => {
    let cancelled = false;

    const loadContent = async () => {
      try {
        const response = await fetch('/api/admin/content', { credentials: 'same-origin' });
        const result = await response.json();

        if (response.status === 401) {
          if (typeof onLogout === 'function') await onLogout();
          return;
        }
        if (!response.ok) {
          throw new Error(result.error || 'Could not load saved admin content.');
        }
        if (cancelled) return;

        const content = result.content;
        if (content) {
          if (content.heroContent && typeof content.heroContent === 'object') {
            setHeroContent((current) => ({ ...current, ...content.heroContent }));
          }
          if (Array.isArray(content.services)) setServices(content.services);
          if (Array.isArray(content.blogs)) setBlogs(content.blogs);
          if (Array.isArray(content.blogDrafts)) setBlogDrafts(content.blogDrafts);
          if (content.aboutContent && typeof content.aboutContent === 'object') {
            setAboutContent((current) => ({ ...current, ...content.aboutContent }));
          }
          if (Array.isArray(content.teamMembers)) setTeamMembers(content.teamMembers);
          if (Array.isArray(content.gallery)) setGallery(content.gallery);
          if (content.contactContent && typeof content.contactContent === 'object') {
            setContactContent((current) => ({ ...current, ...content.contactContent }));
          }
          if (content.landingMeta && typeof content.landingMeta === 'object') {
            setLandingMeta((current) => ({ ...current, ...content.landingMeta }));
          }
          if (content.brandConfig && typeof content.brandConfig === 'object') {
            setBrandConfig((current) => ({ ...current, ...content.brandConfig }));
          }
        }
        setContentLoadState('loaded');
        setContentSaveState('idle');
      } catch (error) {
        if (cancelled) return;
        console.error('Unable to load saved admin content:', error);
        setContentLoadState('error');
        setContentSaveState('error');
        showToast('Could not load saved content. Your changes will not be saved.');
      }
    };

    loadContent();
    return () => {
      cancelled = true;
    };
  }, [onLogout, showToast]);

  useEffect(() => {
    let cancelled = false;

    const loadInquiries = async () => {
      try {
        const response = await fetch('/api/admin/inquiries', { credentials: 'same-origin' });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || 'Could not load contact inquiries.');
        }
        if (cancelled) return;

        setMessages(
          result.inquiries.map((inquiry) => ({
            id: inquiry.id,
            name: inquiry.name,
            phone: inquiry.phone,
            email: inquiry.email,
            service: inquiry.service,
            message: inquiry.message,
            status: inquiry.status || 'New',
            priority: inquiry.priority || 'Medium',
            follow_up_at: inquiry.follow_up_at || '',
            notes: inquiry.notes || '',
            is_read: inquiry.is_read === true,
            time: new Intl.DateTimeFormat(lang === 'ne' ? 'ne-NP' : 'en-US', {
              dateStyle: 'medium',
              timeStyle: 'short',
            }).format(new Date(inquiry.created_at)),
            unread: inquiry.is_read !== true,
          }))
        );
      } catch (error) {
        if (cancelled) return;
        console.error('Unable to load contact inquiries:', error);
      }
    };

    loadInquiries();
    return () => {
      cancelled = true;
    };
  }, [lang]);

  useEffect(() => {
    let cancelled = false;

    const loadCustomers = async () => {
      try {
        const response = await fetch('/api/admin/customers', { credentials: 'same-origin' });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || 'Could not load customers.');
        }
        if (cancelled) return;
        setCustomers(result.customers || []);
      } catch (error) {
        if (cancelled) return;
        console.error('Unable to load customers:', error);
      }
    };

    loadCustomers();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadViewStats = async () => {
      try {
        const response = await fetch('/api/admin/analytics/views', { credentials: 'same-origin' });
        if (response.status === 401) {
          if (typeof onLogout === 'function') await onLogout();
          return;
        }
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || 'Could not load page view analytics.');
        }
        if (!cancelled) setViewStats(result);
      } catch (error) {
        if (!cancelled) console.error('Unable to load page view analytics:', error);
      }
    };

    loadViewStats();
    const interval = setInterval(loadViewStats, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadNotifications = async () => {
      try {
        const response = await fetch('/api/admin/notifications', { credentials: 'same-origin' });
        if (response.status === 401) {
          if (typeof onLogout === 'function') await onLogout();
          return;
        }
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || 'Could not load admin notifications.');
        }
        if (cancelled) return;

        setNotifications(
          result.notifications.map((notification) => ({
            id: notification.id,
            type: notification.type,
            textEn: notification.text_en,
            textNe: notification.text_ne,
            time: formatNotificationTime(notification.created_at),
            unread: notification.is_read !== true,
          }))
        );
      } catch (error) {
        if (!cancelled) console.error('Unable to load admin notifications:', error);
      }
    };

    loadNotifications();
    const interval = setInterval(loadNotifications, 15000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const mediaMigrationDone = useRef(false);
  const pendingContentSaveRef = useRef(null);

  useEffect(() => {
    if (contentLoadState !== 'loaded' || mediaMigrationDone.current) return undefined;
    mediaMigrationDone.current = true;

    (async () => {
      try {
        const compressPhotos = async (items) =>
          Promise.all(
            (items || []).map(async (item) => ({
              ...item,
              photos: await Promise.all(
                (item.photos || []).map(async (photo) => ({
                  ...photo,
                  url: await compressImageDataUrl(photo?.url),
                }))
              ),
              imageUrl: item.imageUrl ? await compressImageDataUrl(item.imageUrl) : item.imageUrl,
            }))
          );

        const [nextGallery, nextBlogs, nextDrafts] = await Promise.all([
          compressPhotos(gallery),
          compressPhotos(blogs),
          compressPhotos(blogDrafts),
        ]);
        const nextServices = await Promise.all(
          services.map(async (service) => ({
            ...service,
            imageUrl: service.imageUrl ? await compressImageDataUrl(service.imageUrl) : service.imageUrl,
          }))
        );
        const nextTeam = await Promise.all(
          teamMembers.map(async (member) => ({
            ...member,
            photo: member.photo ? await compressImageDataUrl(member.photo) : member.photo,
          }))
        );
        const nextHero = heroContent.liveFeedImage
          ? {
              ...heroContent,
              liveFeedImage: await compressImageDataUrl(heroContent.liveFeedImage),
            }
          : heroContent;

        setGallery(nextGallery);
        setBlogs(nextBlogs);
        setBlogDrafts(nextDrafts);
        setServices(nextServices);
        setTeamMembers(nextTeam);
        setHeroContent(nextHero);
      } catch (error) {
        console.error('Unable to compress stored media:', error);
      }
    })();

    return undefined;
  }, [contentLoadState]);

  useEffect(() => {
    if (contentLoadState !== 'loaded') return undefined;

    const content = {
      heroContent,
      services,
      blogs,
      blogDrafts,
      aboutContent,
      teamMembers,
      gallery,
      contactContent,
      landingMeta,
      brandConfig,
    };
    pendingContentSaveRef.current = content;
    setContentSaveState('saving');
    const timer = setTimeout(async () => {
      try {
        await saveAdminContent(content);
        pendingContentSaveRef.current = null;
        setContentSaveState('saved');
      } catch (error) {
        console.error('Unable to save admin content:', error);
        setContentSaveState('error');
        if (error.status === 401 && typeof onLogout === 'function') {
          try {
            await onLogout();
          } catch (logoutError) {
            console.error('Unable to end the expired admin session:', logoutError);
            showToast('Your admin session expired. Reload and sign in again.');
          }
          return;
        }
        showToast('Could not save your changes to PostgreSQL. Please try again.');
      }
    }, 700);

    return () => clearTimeout(timer);
  }, [
    aboutContent,
    blogDrafts,
    blogs,
    brandConfig,
    contactContent,
    contentLoadState,
    gallery,
    heroContent,
    landingMeta,
    onLogout,
    services,
    teamMembers,
    showToast,
  ]);

  useEffect(
    () => () => {
      const pending = pendingContentSaveRef.current;
      if (pending) {
        pendingContentSaveRef.current = null;
        saveAdminContent(pending).catch((error) =>
          console.error('Unable to flush pending admin content save:', error)
        );
      }
    },
    []
  );

  useEffect(() => {
    if (activeTab !== 'blogs' || blogAdminView !== 'analytics') return undefined;

    let cancelled = false;
    const loadBlogStats = async () => {
      setBlogStatsLoading(true);
      try {
        const query = blogStatsDate
          ? `date=${encodeURIComponent(blogStatsDate)}`
          : `days=${blogStatsDays}`;
        const response = await fetch(`/api/admin/analytics/blogs?${query}`, {
          credentials: 'same-origin',
        });
        const result = await response.json();
        if (!cancelled && response.ok) setBlogStats(result);
      } catch (error) {
        if (!cancelled) console.error('Unable to load blog reader analytics:', error);
      } finally {
        if (!cancelled) setBlogStatsLoading(false);
      }
    };

    loadBlogStats();
    const interval = setInterval(loadBlogStats, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [activeTab, blogAdminView, blogStatsDays, blogStatsDate]);

  const handleLogout = async () => {
    if (typeof onLogout !== 'function') {
      showToast(lang === 'en' ? 'Admin logout is not configured.' : 'एडमिन लगआउट सेटअप गरिएको छैन।');
      return;
    }

    try {
      await onLogout();
    } catch (logoutError) {
      console.error('Admin sign-out failed:', logoutError);
      showToast(lang === 'en' ? 'Sign-out failed. Please try again.' : 'लगआउट असफल भयो। पुनः प्रयास गर्नुहोस्।');
    }
  };

  return (
    <div className={`min-h-screen flex ${shellBg} transition-colors duration-200`}>
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-[#0056B3] text-white text-xs sm:text-sm font-semibold shadow-xl">
          <CheckCircle2 className="w-4 h-4 text-[#1DB954] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {sideOpen && (
        <div
          onClick={() => setSideOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* SIDE NAVIGATION PANEL */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-72 shrink-0 border-r flex flex-col justify-between overflow-hidden p-4 transition-transform duration-200 ${sideBg} ${
          sideOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="min-h-0 flex-1 overflow-y-auto pr-1 space-y-6">
          <div className="flex items-center justify-between px-1 pt-1">
            <GrowaanshLogo isDark={isDark} brandConfig={brandConfig} />
            <button
              type="button"
              onClick={() => setSideOpen(false)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1.5">
            <div className={`px-3 text-[11px] font-extrabold uppercase tracking-wider ${muted}`}>
              {lang === 'en' ? 'Admin Side Panel' : 'एडमिन साइड प्यानल'}
            </div>
            {navTabs.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSideOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 cursor-pointer group ${
                    active
                      ? 'bg-gradient-to-r from-[#0056B3] to-blue-700 text-white shadow-md'
                      : isDark
                      ? 'text-slate-300 hover:bg-slate-800 hover:text-white hover:translate-x-1'
                      : 'text-slate-700 hover:bg-blue-50 hover:text-[#0056B3] hover:translate-x-1'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                    <span>{lang === 'en' ? item.labelEn : item.labelNe}</span>
                  </span>
                  {item.id === 'dashboard' && unreadNotifCount > 0 && (
                    <span
                      className={`px-2 py-0.5 text-[11px] font-extrabold rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-rose-500 text-white'
                      }`}
                    >
                      {unreadNotifCount}
                    </span>
                  )}
                  {item.id === 'blogs' && (
                    <span
                      className={`px-2 py-0.5 text-[11px] font-extrabold rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-[#1DB954]/15 text-[#1DB954]'
                      }`}
                    >
                      {blogs.length}
                    </span>
                  )}
                  {item.id === 'inquiries' && unreadMsgCount > 0 && (
                    <span
                      className={`px-2 py-0.5 text-[11px] font-extrabold rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-[#1DB954] text-white'
                      }`}
                    >
                      {unreadMsgCount}
                    </span>
                  )}
                  {item.id === 'notices' && notices.length > 0 && (
                    <span
                      className={`px-2 py-0.5 text-[11px] font-extrabold rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-[#1DB954] text-white'
                      }`}
                    >
                      {notices.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={`p-3.5 rounded-xl border ${
            isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <button
            type="button"
            onClick={handleGoToLandingPage}
            aria-label={lang === 'en' ? 'Open public landing page' : 'सार्वजनिक ल्यान्डिङ पेज खोल्नुहोस्'}
            title={lang === 'en' ? 'Open public landing page' : 'सार्वजनिक ल्यान्डिङ पेज खोल्नुहोस्'}
            className="group w-full flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#0056B3] to-[#1DB954] hover:opacity-95 hover:shadow-lg transition-all duration-300 cursor-pointer"
          >
            <Eye className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
            <span>{lang === 'en' ? 'Public Page' : 'सार्वजनिक पेज'}</span>
          </button>
        </div>
      </aside>

      {/* MAIN EDITOR AREA */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header
          className={`sticky top-0 z-30 h-16 border-b backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 ${
            isDark ? 'bg-slate-950/90 border-slate-800' : 'bg-white/95 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSideOpen(true)}
              aria-label="Open Menu"
              className={`lg:hidden p-2 rounded-xl border cursor-pointer ${
                isDark ? 'border-slate-800 hover:bg-slate-900' : 'border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="rounded-xl bg-gradient-to-r from-[#0056B3] to-blue-700 px-4 py-2 text-base sm:text-lg font-extrabold text-white shadow-md truncate">
              {navTabs.find((t) => t.id === activeTab)?.[lang === 'en' ? 'labelEn' : 'labelNe']}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <span
              aria-live="polite"
              className={`hidden items-center gap-1.5 text-[11px] font-semibold sm:inline-flex ${
                contentSaveState === 'error'
                  ? 'text-rose-600'
                  : contentSaveState === 'saved'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : muted
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  contentSaveState === 'error'
                    ? 'bg-rose-500'
                    : contentSaveState === 'saved'
                    ? 'bg-emerald-500'
                    : contentSaveState === 'saving'
                    ? 'animate-pulse bg-amber-500'
                    : 'bg-slate-400'
                }`}
              />
              {contentSaveState === 'loading'
                ? 'Loading content…'
                : contentSaveState === 'saving'
                ? 'Saving…'
                : contentSaveState === 'saved'
                ? 'Saved to database'
                : contentSaveState === 'error'
                ? 'Save failed'
                : ''}
            </span>

            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              aria-label="Notifications"
              className={`relative p-2 rounded-full border transition-all cursor-pointer ${
                isDark
                  ? 'bg-slate-900 border-slate-700 text-slate-200 hover:border-[#1DB954]'
                  : 'bg-slate-100 border-slate-300 text-slate-700 hover:border-[#0056B3]'
              }`}
            >
              <Bell className="w-4 h-4" />
              {unreadNotifCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                  {unreadNotifCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ne' : 'en')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                isDark
                  ? 'bg-slate-900 border-slate-700 text-slate-200'
                  : 'bg-slate-100 border-slate-300 text-slate-700'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-[#1DB954]" />
              <span>{lang === 'en' ? 'EN | ने' : 'ने | EN'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDark(!isDark)}
              aria-label="Toggle Theme"
              className={`p-2 rounded-full border transition-all cursor-pointer ${
                isDark
                  ? 'bg-slate-900 border-slate-700 text-amber-400'
                  : 'bg-slate-100 border-slate-300 text-slate-700'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label={lang === 'en' ? 'Log out' : 'लगआउट'}
              className={`flex items-center gap-1.5 px-2.5 py-2 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                isDark
                  ? 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-[#1DB954] hover:border-[#1DB954] hover:text-slate-950'
                  : 'bg-slate-100 border-slate-300 text-slate-700 hover:border-rose-500'
              }`}
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">
                {lang === 'en' ? 'Log out' : 'लगआउट'}
              </span>
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6 flex-1">
          {/* 0. DASHBOARD (Notifications, Live Date/Time, Views & Who Messaged) */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#0056B3] via-blue-700 to-[#1DB954] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/15 uppercase tracking-wider">
                    <Bell className="w-3 h-3" />
                    {lang === 'en' ? 'Growaansh Live Overview' : 'ग्रोआश लाइभ ड्यासबोर्ड'}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold mt-1.5">
                    {lang === 'en'
                      ? 'Welcome Back, Admin — Butwal-11'
                      : 'स्वागत छ, एडमिन — बुटवल-११'}
                  </h2>
                </div>
                <div
                  aria-label="Current date and time"
                  className="px-4 py-3 rounded-xl bg-black/20 backdrop-blur-xs border border-white/15 text-left sm:text-right shrink-0"
                >
                  <div className="flex items-center sm:justify-end gap-1.5 text-xs font-semibold opacity-90">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formattedDate}</span>
                  </div>
                  <div className="flex items-center sm:justify-end gap-1.5 text-lg sm:text-xl font-extrabold mt-0.5 tabular-nums">
                    <Clock className="w-4 h-4 text-emerald-300" />
                    <span>{formattedTime}</span>
                  </div>
                </div>
              </div>

              {/* Key Metrics Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className={`p-5 rounded-2xl border ${cardCls}`}>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold uppercase ${muted}`}>
                      {lang === 'en' ? 'Total Page Views' : 'कुल वेबसाइट भ्यू'}
                    </span>
                    <Users className="w-5 h-5 text-[#0056B3] dark:text-[#1DB954]" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold mt-2">
                    {viewStats.totalViews.toLocaleString()}
                  </div>
                  <div className="text-xs font-semibold text-[#1DB954] mt-1 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'en'
                        ? `${viewStats.todayViews.toLocaleString()} views today`
                        : `आज ${viewStats.todayViews.toLocaleString()} भ्यू`}
                    </span>
                  </div>
                </div>

                <div className={`p-5 rounded-2xl border ${cardCls}`}>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold uppercase ${muted}`}>
                      {lang === 'en' ? 'People Messaged' : 'म्यासेज गर्ने व्यक्ति'}
                    </span>
                    <MessageSquare className="w-5 h-5 text-[#1DB954]" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold mt-2">{messages.length}</div>
                  <div className={`text-xs font-semibold mt-1 ${muted}`}>
                    {unreadMsgCount}{' '}
                    {lang === 'en' ? 'unread inquiries' : 'नपढिएका सन्देशहरू'}
                  </div>
                </div>

                <div className={`p-5 rounded-2xl border ${cardCls}`}>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold uppercase ${muted}`}>
                      {lang === 'en' ? 'Notifications' : 'नोटिफिकेसन'}
                    </span>
                    <Bell className="w-5 h-5 text-rose-500" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold mt-2">{notifications.length}</div>
                  <div className="text-xs font-semibold text-rose-500 mt-1">
                    {unreadNotifCount} {lang === 'en' ? 'new alerts' : 'नयाँ सूचना'}
                  </div>
                </div>

              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Live Notifications Panel */}
                <div className={`lg:col-span-6 p-6 rounded-2xl border space-y-4 ${cardCls}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
                      <Bell className="w-4 h-4 text-rose-500" />
                      <span>{lang === 'en' ? 'Notifications' : 'नोटिफिकेसनहरू'}</span>
                    </h3>
                    {unreadNotifCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllNotificationsRead}
                        className="text-xs font-bold text-[#0056B3] dark:text-[#1DB954] hover:underline cursor-pointer"
                      >
                        {lang === 'en' ? 'Mark all read' : 'सबै पढिएको चिन्ह लगाउनुहोस्'}
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => handleMarkNotificationRead(n)}
                        className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                          n.unread
                            ? isDark
                              ? 'bg-[#0056B3]/15 border-[#0056B3]/50'
                              : 'bg-blue-50/80 border-blue-200'
                            : isDark
                            ? 'bg-slate-950/60 border-slate-800'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                              n.unread ? 'bg-[#1DB954]' : 'bg-slate-400'
                            }`}
                          />
                          <div>
                            <p className="text-xs sm:text-sm font-semibold">
                              {lang === 'en' ? n.textEn : n.textNe}
                            </p>
                            <span className={`text-[11px] ${muted}`}>{n.time}</span>
                          </div>
                        </div>
                        {n.unread && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#1DB954] text-white shrink-0">
                            NEW
                          </span>
                        )}
                      </div>
                    ))}
                    {notifications.length === 0 && (
                      <div className={`p-4 rounded-xl border text-sm ${muted}`}>
                        {lang === 'en'
                          ? 'No live notifications yet. New inquiries, subscribers, and view milestones will appear here.'
                          : 'अहिलेसम्म Notifications छैनन्। नयाँ सन्देश, सदस्य र भ्यू अपडेटहरू यहाँ देखिनेछन्।'}
                      </div>
                    )}
                  </div>
                </div>

                {/* Daily Views Chart */}
                <div className={`lg:col-span-6 p-6 rounded-2xl border space-y-4 ${cardCls}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold">
                        {lang === 'en' ? 'How Many People Viewed' : 'कति जनाले वेबसाइट हेरे'}
                      </h3>
                      <p className={`text-xs ${muted}`}>
                        {lang === 'en'
                          ? 'Daily visitor views across Growaansh pages'
                          : 'दैनिक भिजिटर तथा पेज भ्यू विवरण'}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#1DB954]/15 text-[#1DB954]">
                      {viewStats.weekViews.toLocaleString()} / wk
                    </span>
                  </div>

                  <div className="h-44 flex items-end justify-between gap-2 pt-3">
                    {viewStats.days.map((item) => {
                      const pct = Math.round((item.views / maxWeeklyViews) * 100);
                      return (
                        <div key={item.day} className="flex-1 flex flex-col items-center gap-1.5">
                          <span className="text-[11px] font-bold">{item.views}</span>
                          <div className="w-full h-32 rounded-lg bg-slate-200/60 dark:bg-slate-800/70 flex items-end p-0.5">
                            <div
                              style={{ height: `${pct}%` }}
                              className="w-full rounded-md bg-gradient-to-t from-[#0056B3] to-[#1DB954]"
                            />
                          </div>
                          <span className={`text-xs font-bold ${muted}`}>{item.day}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

            </div>
          )}

          {activeTab === 'inquiries' && (
            <div className={`rounded-2xl border overflow-hidden ${cardCls}`}>
              <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1DB954]">
                    {lang === 'en' ? 'Contact Inbox' : 'सम्पर्क इन्बक्स'}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold mt-1">
                    {lang === 'en' ? 'Who Messaged Us' : 'कसले म्यासेज पठाएका छन्'}
                  </h2>
                  <p className={`text-xs sm:text-sm mt-1 ${muted}`}>
                    {lang === 'en'
                      ? 'Review customer inquiries and contact them directly.'
                      : 'ग्राहकका सन्देश हेर्नुहोस् र सिधै सम्पर्क गर्नुहोस्।'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#0056B3]/10 text-[#0056B3] dark:text-[#1DB954]">
                    {messages.length} {lang === 'en' ? 'Inquiries' : 'सन्देश'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowInquiryForm(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#1DB954] hover:bg-emerald-600"
                  >
                    <Plus className="w-4 h-4" />
                    {lang === 'en' ? 'Add Inquiry' : 'सन्देश थप्नुहोस्'}
                  </button>
                </div>
              </div>

              {messages.length === 0 ? (
                <div className={`p-10 text-center ${muted}`}>
                  {lang === 'en'
                    ? 'No customer inquiries have been submitted yet.'
                    : 'अझसम्म कुनै ग्राहक सन्देश आएको छैन।'}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[960px] text-left text-sm">
                    <thead className={isDark ? 'bg-slate-950/70' : 'bg-slate-50'}>
                      <tr className={`text-xs uppercase tracking-wider ${muted}`}>
                        <th className="px-5 py-3 font-extrabold">S.N.</th>
                        <th className="px-5 py-3 font-extrabold">Customer</th>
                        <th className="px-5 py-3 font-extrabold">Contact</th>
                        <th className="px-5 py-3 font-extrabold">Service</th>
                        <th className="px-5 py-3 font-extrabold">Message</th>
                        <th className="px-5 py-3 font-extrabold">Date</th>
                        <th className="px-5 py-3 font-extrabold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {messages.map((inquiry, index) => (
                        <tr
                          key={inquiry.id}
                          className={`align-top transition-colors ${
                            isDark ? 'hover:bg-slate-950/50' : 'hover:bg-blue-50/40'
                          }`}
                        >
                          <td className="px-5 py-4 font-bold tabular-nums">{index + 1}</td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <span className="font-bold">{inquiry.name}</span>
                              {inquiry.unread && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#1DB954] text-white">
                                  NEW
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="space-y-1.5">
                              <a
                                href={`mailto:${inquiry.email}`}
                                className="flex items-center gap-1.5 text-[#0056B3] dark:text-blue-400 hover:underline"
                              >
                                <Mail className="w-3.5 h-3.5" />
                                {inquiry.email}
                              </a>
                              <a
                                href={`tel:${inquiry.phone.replace(/[^+0-9]/g, '')}`}
                                className="flex items-center gap-1.5 text-[#1DB954] hover:underline"
                              >
                                <Phone className="w-3.5 h-3.5" />
                                {inquiry.phone}
                              </a>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-bold bg-[#0056B3]/10 text-[#0056B3] dark:text-[#1DB954]">
                              {inquiry.service}
                            </span>
                          </td>
                          <td className="px-5 py-4 max-w-sm">
                            <p className={`line-clamp-3 leading-relaxed ${muted}`}>{inquiry.message}</p>
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 ${muted}`}>
                              <Clock className="w-3.5 h-3.5" />
                              {inquiry.time}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedInquiry(inquiry)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#0056B3] dark:text-blue-400 bg-[#0056B3]/10 hover:bg-[#0056B3]/20"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                {lang === 'en' ? 'View' : 'हेर्नुहोस्'}
                              </button>
                              {inquiry.unread && (
                                <button
                                  type="button"
                                  onClick={() => handleMarkInquiryAsRead(inquiry)}
                                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-[#1DB954] hover:bg-emerald-600"
                                >
                                  {lang === 'en' ? 'Mark Read' : 'पढियो'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setInquiryDeleteTarget(inquiry)}
                                aria-label={`Delete inquiry from ${inquiry.name}`}
                                className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/15"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'inquiries' && inquiryDeleteTarget && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
              <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardCls}`}>
                <h3 className="text-lg font-extrabold">
                  {lang === 'en' ? 'Delete inquiry?' : 'सन्देश हटाउने?'}
                </h3>
                <p className={`mt-2 text-sm ${muted}`}>
                  {lang === 'en'
                    ? `Are you sure you want to delete the inquiry from ${inquiryDeleteTarget.name}? This cannot be undone.`
                    : `${inquiryDeleteTarget.name} बाटको सन्देश हटाउने निश्चित हुनुहुन्छ? यो पुनर्स्थापना गर्न सकिँदैन।`}
                </p>
                <div className="mt-2 text-xs font-bold text-rose-500">
                  {inquiryDeleteTarget.service} • {inquiryDeleteTarget.time}
                </div>
                <div className="mt-6 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setInquiryDeleteTarget(null)}
                    className="px-4 py-2.5 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {lang === 'en' ? 'Cancel' : 'रद्द गर्नुहोस्'}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDeleteInquiry}
                    className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700"
                  >
                    {lang === 'en' ? 'Yes, Delete' : 'हो, हटाउनुहोस्'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'customers' && (
            <div className={`rounded-2xl border overflow-hidden ${cardCls}`}>
              <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1DB954]">
                    {lang === 'en' ? 'Customer Accounts' : 'ग्राहक खाताहरू'}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold mt-1">
                    {lang === 'en' ? 'Registered Customers' : 'दर्ता भएका ग्राहकहरू'}
                  </h2>
                  <p className={`text-xs sm:text-sm mt-1 ${muted}`}>
                    {lang === 'en'
                      ? 'People who signed up or logged in on the website.'
                      : 'वेबसाइटमा साइन अप वा लग इन गर्नेहरू'}
                  </p>
                </div>
                <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#0056B3]/10 text-[#0056B3] dark:text-[#1DB954] self-start sm:self-auto">
                  {filteredCustomers.length} {lang === 'en' ? 'Customers' : 'ग्राहक'}
                </span>
              </div>

              <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder={lang === 'en' ? 'Search name, email, phone or address…' : 'नाम, इमेल, फोन वा ठेगाना खोज्नुहोस्…'}
                  className={`flex-1 px-4 py-2.5 rounded-xl text-sm border ${inputCls}`}
                />
                <select
                  value={customerFilter}
                  onChange={(e) => setCustomerFilter(e.target.value)}
                  className={`px-4 py-2.5 rounded-xl text-sm border ${inputCls}`}
                >
                  <option value="all">{lang === 'en' ? 'All Customers' : 'सबै ग्राहक'}</option>
                  <option value="withAddress">{lang === 'en' ? 'With Address' : 'ठेगाना भएको'}</option>
                  <option value="withoutAddress">{lang === 'en' ? 'Without Address' : 'ठेगाना नभएको'}</option>
                </select>
              </div>

              {filteredCustomers.length === 0 ? (
                <div className={`p-10 text-center ${muted}`}>
                  {lang === 'en'
                    ? 'No customers have registered yet.'
                    : 'अझसम्म कुनै ग्राहक दर्ता भएको छैन।'}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className={isDark ? 'bg-slate-950/70' : 'bg-slate-50'}>
                      <tr className={`text-xs uppercase tracking-wider ${muted}`}>
                        <th className="px-5 py-3 font-extrabold">S.N.</th>
                        <th className="px-5 py-3 font-extrabold">{lang === 'en' ? 'Name' : 'नाम'}</th>
                        <th className="px-5 py-3 font-extrabold">{lang === 'en' ? 'Email' : 'इमेल'}</th>
                        <th className="px-5 py-3 font-extrabold">{lang === 'en' ? 'Contact' : 'सम्पर्क'}</th>
                        <th className="px-5 py-3 font-extrabold">{lang === 'en' ? 'Address' : 'ठेगाना'}</th>
                        <th className="px-5 py-3 font-extrabold">{lang === 'en' ? 'Joined' : 'दर्ता मिति'}</th>
                        <th className="px-5 py-3 font-extrabold text-right">{lang === 'en' ? 'Actions' : 'कार्य'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {filteredCustomers.map((customer, index) => (
                        <tr key={customer.id} className={`align-top transition-colors ${isDark ? 'hover:bg-slate-950/50' : 'hover:bg-blue-50/40'}`}>
                          <td className="px-5 py-4 font-bold tabular-nums">{index + 1}</td>
                          <td className="px-5 py-4 font-bold">{customer.full_name}</td>
                          <td className="px-5 py-4">{customer.email}</td>
                          <td className="px-5 py-4">{customer.phone || '—'}</td>
                          <td className="px-5 py-4">{customer.address || '—'}</td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            {new Intl.DateTimeFormat(lang === 'ne' ? 'ne-NP' : 'en-US', {
                              dateStyle: 'medium',
                            }).format(new Date(customer.created_at))}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <button
                              type="button"
                              onClick={() => setCustomerDeleteTarget(customer)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              {lang === 'en' ? 'Delete' : 'हटाउनुहोस्'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'customers' && customerDeleteTarget && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
              <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardCls}`}>
                <h3 className="text-lg font-extrabold">
                  {lang === 'en' ? 'Delete customer?' : 'ग्राहक हटाउने?'}
                </h3>
                <p className={`mt-2 text-sm ${muted}`}>
                  {lang === 'en'
                    ? `Are you sure you want to permanently delete ${customerDeleteTarget.full_name}? They will no longer be able to log in.`
                    : `${customerDeleteTarget.full_name} लाई स्थायी रूपमा हटाउने निश्चित हुनुहुन्छ? तिनीहरूले अब लग इन गर्न सक्ने छैनन्।`}
                </p>
                <div className="mt-2 text-xs font-bold text-rose-500">
                  {customerDeleteTarget.email}
                </div>
                <div className="mt-6 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setCustomerDeleteTarget(null)}
                    className="px-4 py-2.5 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {lang === 'en' ? 'Cancel' : 'रद्द गर्नुहोस्'}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDeleteCustomer}
                    className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700"
                  >
                    {lang === 'en' ? 'Yes, Delete' : 'हो, हटाउनुहोस्'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'crm' && (
            <div className="space-y-6">
              <div className={`p-6 rounded-2xl border ${cardCls}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1DB954]">
                      {lang === 'en' ? 'Customer Relationship Management' : 'ग्राहक सम्बन्ध व्यवस्थापन'}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold mt-1">
                      {lang === 'en' ? 'CRM Techniques & Lead Pipeline' : 'CRM प्रविधि र लिड पाइपलाइन'}
                    </h2>
                    <p className={`text-xs sm:text-sm mt-1 ${muted}`}>
                      {lang === 'en'
                        ? 'Track lead status, priority, follow-ups, and sales notes.'
                        : 'लिड स्थिति, प्राथमिकता, फलोअप र बिक्री नोटहरू व्यवस्थित गर्नुहोस्।'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['All', 'New', 'Contacted', 'Follow-up', 'Qualified', 'Converted', 'Closed'].map(
                      (status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setCrmStatusFilter(status)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                            crmStatusFilter === status
                              ? 'bg-[#0056B3] text-white'
                              : isDark
                                ? 'bg-slate-800 text-slate-300'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {status}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-5">
                  {[
                    ['New', 'bg-blue-500'],
                    ['Contacted', 'bg-cyan-500'],
                    ['Follow-up', 'bg-amber-500'],
                    ['Qualified', 'bg-[#0056B3]'],
                    ['Converted', 'bg-[#1DB954]'],
                    ['Closed', 'bg-slate-500'],
                  ].map(([status, color]) => (
                    <div
                      key={status}
                      className={`p-4 rounded-xl border ${isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200 bg-slate-50'}`}
                    >
                      <span className={`block w-2 h-2 rounded-full ${color}`} />
                      <span className={`block text-xs mt-2 ${muted}`}>{status}</span>
                      <strong className="text-xl">
                        {messages.filter((item) => item.status === status).length}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`rounded-2xl border overflow-hidden ${cardCls}`}>
                <div className="p-5 border-b border-slate-200 dark:border-slate-800">
                  <input
                    type="search"
                    value={crmSearch}
                    onChange={(event) => setCrmSearch(event.target.value)}
                    placeholder={
                      lang === 'en'
                        ? 'Search CRM leads by name, email, phone, or service...'
                        : 'नाम, इमेल, फोन वा सेवा अनुसार लिड खोज्नुहोस्...'
                    }
                    className={`w-full px-4 py-3 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1180px] text-left text-sm">
                    <thead className={isDark ? 'bg-slate-950/70' : 'bg-slate-50'}>
                      <tr className={`text-xs uppercase tracking-wider ${muted}`}>
                        <th className="px-5 py-3 font-extrabold">S.N.</th>
                        <th className="px-5 py-3 font-extrabold">Lead</th>
                        <th className="px-5 py-3 font-extrabold">Status</th>
                        <th className="px-5 py-3 font-extrabold">Priority</th>
                        <th className="px-5 py-3 font-extrabold">Follow-up</th>
                        <th className="px-5 py-3 font-extrabold">CRM Notes</th>
                        <th className="px-5 py-3 font-extrabold text-right">Save</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {messages
                        .filter((item) => {
                          const matchesStatus =
                            crmStatusFilter === 'All' || item.status === crmStatusFilter;
                          const query = crmSearch.trim().toLowerCase();
                          const matchesSearch =
                            !query ||
                            [item.name, item.email, item.phone, item.service]
                              .join(' ')
                              .toLowerCase()
                              .includes(query);
                          return matchesStatus && matchesSearch;
                        })
                        .map((inquiry) => {
                          const serialNumber =
                            messages.findIndex((item) => item.id === inquiry.id) + 1;
                          return (
                          <tr
                            key={inquiry.id}
                            className={`align-top ${isDark ? 'hover:bg-slate-950/50' : 'hover:bg-blue-50/40'}`}
                          >
                            <td className="px-5 py-4 font-bold tabular-nums">{serialNumber}</td>
                            <td className="px-5 py-4">
                              <div className="font-bold">{inquiry.name}</div>
                              <a
                                href={`mailto:${inquiry.email}`}
                                className="text-xs text-[#0056B3] dark:text-blue-400 hover:underline"
                              >
                                {inquiry.email}
                              </a>
                              <div className={`text-xs mt-1 ${muted}`}>{inquiry.service}</div>
                            </td>
                            <td className="px-5 py-4">
                              <select
                                value={inquiry.status || 'New'}
                                onChange={(event) => handleUpdateInquiryStatus(inquiry, event.target.value)}
                                className={`px-3 py-2 rounded-lg text-xs border ${inputCls}`}
                              >
                                {['New', 'Contacted', 'Follow-up', 'Qualified', 'Converted', 'Closed'].map(
                                  (status) => (
                                    <option key={status} value={status}>
                                      {status}
                                    </option>
                                  )
                                )}
                              </select>
                            </td>
                            <td className="px-5 py-4">
                              <select
                                value={inquiry.priority || 'Medium'}
                                onChange={(event) =>
                                  setMessages((prev) =>
                                    prev.map((item) =>
                                      item.id === inquiry.id
                                        ? { ...item, priority: event.target.value }
                                        : item
                                    )
                                  )
                                }
                                className={`px-3 py-2 rounded-lg text-xs border ${inputCls}`}
                              >
                                {['Low', 'Medium', 'High'].map((priority) => (
                                  <option key={priority} value={priority}>
                                    {priority}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex flex-col gap-2">
                                <input
                                  type="date"
                                  value={
                                    inquiry.follow_up_at
                                      ? new Date(inquiry.follow_up_at).toISOString().slice(0, 10)
                                      : ''
                                  }
                                  onChange={(event) => {
                                    const date = event.target.value;
                                    const time = inquiry.follow_up_at
                                      ? new Date(inquiry.follow_up_at).toISOString().slice(11, 16)
                                      : '09:00';
                                    setMessages((prev) =>
                                      prev.map((item) =>
                                        item.id === inquiry.id
                                          ? {
                                              ...item,
                                              follow_up_at: date
                                                ? new Date(`${date}T${time}`).toISOString()
                                                : '',
                                            }
                                          : item
                                      )
                                    );
                                  }}
                                  aria-label="Follow-up date"
                                  className={`px-3 py-2 rounded-lg text-xs border ${inputCls}`}
                                />
                                <input
                                  type="time"
                                  value={
                                    inquiry.follow_up_at
                                      ? new Date(inquiry.follow_up_at).toISOString().slice(11, 16)
                                      : ''
                                  }
                                  onChange={(event) => {
                                    const time = event.target.value;
                                    const date = inquiry.follow_up_at
                                      ? new Date(inquiry.follow_up_at).toISOString().slice(0, 10)
                                      : '';
                                    setMessages((prev) =>
                                      prev.map((item) =>
                                        item.id === inquiry.id
                                          ? {
                                              ...item,
                                              follow_up_at:
                                                date && time
                                                  ? new Date(`${date}T${time}`).toISOString()
                                                  : '',
                                            }
                                          : item
                                      )
                                    );
                                  }}
                                  aria-label="Follow-up time"
                                  className={`px-3 py-2 rounded-lg text-xs border ${inputCls}`}
                                />
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <textarea
                                rows={2}
                                value={inquiry.notes || ''}
                                onChange={(event) =>
                                  setMessages((prev) =>
                                    prev.map((item) =>
                                      item.id === inquiry.id
                                        ? { ...item, notes: event.target.value }
                                        : item
                                    )
                                  )
                                }
                                placeholder="Add follow-up notes..."
                                className={`w-64 px-3 py-2 rounded-lg text-xs border resize-none ${inputCls}`}
                              />
                            </td>
                            <td className="px-5 py-4 text-right">
                              <button
                                type="button"
                                onClick={() => handleSaveCrm(inquiry)}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-white bg-[#1DB954] hover:bg-emerald-600"
                              >
                                <Save className="w-3.5 h-3.5" />
                                {lang === 'en' ? 'Save' : 'सुरक्षित'}
                              </button>
                            </td>
                          </tr>
                          );
                        })
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notices' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleCreateNotice}
                className={`lg:col-span-5 p-6 rounded-2xl border space-y-4 ${cardCls}`}
              >
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1DB954]">
                    {lang === 'en' ? 'Public Popup Notice' : 'सार्वजनिक पपअप सूचना'}
                  </span>
                  <h2 className="text-xl font-extrabold mt-1">
                    {noticeEditId !== null
                      ? lang === 'en'
                        ? 'Edit Important Notice'
                        : 'महत्वपूर्ण सूचना सम्पादन गर्नुहोस्'
                      : lang === 'en'
                        ? 'Create Important Notice'
                        : 'महत्वपूर्ण सूचना बनाउनुहोस्'}
                  </h2>
                  <p className={`text-xs mt-1 ${muted}`}>
                    {lang === 'en'
                      ? 'Active notices appear in the public header popup.'
                      : 'सक्रिय सूचना सार्वजनिक हेडर पपअपमा देखिन्छ।'}
                  </p>
                </div>

                <label className="block text-xs font-bold uppercase">
                  {lang === 'en' ? 'Notice Title *' : 'सूचना शीर्षक *'}
                  <input
                    type="text"
                    required
                    value={noticeForm.titleEn}
                    onChange={(event) =>
                      setNoticeForm((prev) => ({ ...prev, titleEn: event.target.value }))
                    }
                    placeholder="Important announcement"
                    className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                  />
                </label>

                <div className="block text-xs font-bold uppercase">
                  {lang === 'en' ? 'Notice Message *' : 'सूचना सन्देश *'}
                  <div className="mt-1.5">
                    <RichTextEditor
                      value={noticeForm.messageEn}
                      onChange={(html) =>
                        setNoticeForm((prev) => ({ ...prev, messageEn: html }))
                      }
                      placeholder="Write the important public update..."
                      isDark={isDark}
                    />
                  </div>
                </div>

                <label className="flex items-center gap-3 text-sm font-bold">
                  <input
                    type="checkbox"
                    checked={noticeForm.isActive}
                    onChange={(event) =>
                      setNoticeForm((prev) => ({ ...prev, isActive: event.target.checked }))
                    }
                    className="w-4 h-4 accent-[#0056B3]"
                  />
                  {lang === 'en' ? 'Publish immediately' : 'तुरुन्त प्रकाशित गर्नुहोस्'}
                </label>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-[#1DB954] hover:bg-emerald-600"
                  >
                    <Bell className="w-4 h-4" />
                    {noticeEditId !== null
                      ? lang === 'en'
                        ? 'Update Notice'
                        : 'सूचना अद्यावधिक गर्नुहोस्'
                      : lang === 'en'
                        ? 'Publish Notice'
                        : 'सूचना प्रकाशित गर्नुहोस्'}
                  </button>
                  {noticeEditId !== null && (
                    <button
                      type="button"
                      onClick={handleCancelNoticeEdit}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-sky-500 hover:bg-sky-600 transition-colors"
                    >
                      {lang === 'en' ? 'Cancel' : 'रद्द गर्नुहोस्'}
                    </button>
                  )}
                </div>
              </form>

              <div className={`lg:col-span-7 p-6 rounded-2xl border ${cardCls}`}>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0056B3] dark:text-[#1DB954]">
                      {lang === 'en' ? 'Notice Manager' : 'सूचना व्यवस्थापक'}
                    </span>
                    <h2 className="text-xl font-extrabold mt-1">
                      {lang === 'en' ? 'Live Public Notices' : 'सक्रिय सार्वजनिक सूचना'}
                    </h2>
                  </div>
                  <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#0056B3]/10 text-[#0056B3] dark:text-[#1DB954]">
                    {notices.filter((notice) => notice.is_active).length} Live
                  </span>
                </div>

                {notices.length === 0 ? (
                  <div className={`p-10 rounded-xl border border-dashed text-center ${muted} ${isDark ? 'border-slate-700' : 'border-slate-300'}`}>
                    {lang === 'en'
                      ? 'No notices have been created yet.'
                      : 'अझसम्म कुनै सूचना बनाइएको छैन।'}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {notices.map((notice) => (
                      <article
                        key={notice.id}
                        className={`p-4 rounded-xl border ${
                          isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  notice.is_active ? 'bg-[#1DB954]' : 'bg-slate-400'
                                }`}
                              />
                              <h3 className="font-extrabold truncate">
                                {lang === 'en' ? notice.title_en : notice.title_ne}
                              </h3>
                            </div>
                            <p className={`text-sm mt-2 line-clamp-3 ${muted}`}>
                              {stripHtmlToText(
                                lang === 'en' ? notice.message_en : notice.message_ne
                              )}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditNotice(notice)}
                              aria-label="Edit notice"
                              className="p-2 rounded-lg text-[#0056B3] hover:bg-[#0056B3]/15"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteNotice(notice.id)}
                              aria-label="Delete notice"
                              className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/15"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-3 mt-4">
                          <span className={`text-xs ${muted}`}>
                            {new Intl.DateTimeFormat(lang === 'ne' ? 'ne-NP' : 'en-US', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            }).format(new Date(notice.created_at))}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleNotice(notice)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                              notice.is_active
                                ? 'bg-amber-500/15 text-amber-600 hover:bg-amber-500/25'
                                : 'bg-[#1DB954]/15 text-[#1DB954] hover:bg-[#1DB954]/25'
                            }`}
                          >
                            {notice.is_active
                              ? lang === 'en'
                                ? 'Pause'
                                : 'रोक्नुहोस्'
                              : lang === 'en'
                                ? 'Publish'
                                : 'प्रकाशित गर्नुहोस्'}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 1. HOME HERO EDITOR (English Only — Auto-Translated to Nepali) */}
          {activeTab === 'home' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setHeroContent((prev) => ({
                  ...prev,
                  badgeNe: translateEnToNepali(prev.badgeEn),
                  title1Ne: translateEnToNepali(prev.title1En),
                  titleHighlightNe: translateEnToNepali(prev.titleHighlightEn),
                  subtitleNe: translateEnToNepali(prev.subtitleEn),
                }));
                showToast(
                  lang === 'en'
                    ? 'Home Hero saved (Nepali auto-translated).'
                    : 'हिरो विवरण सुरक्षित गरियो।'
                );
              }}
              className={`p-6 rounded-2xl border space-y-4 ${cardCls}`}
            >
              <div>
                <h2 className="text-lg font-extrabold">
                  {lang === 'en' ? 'Home Hero Content Editor' : 'गृहपृष्ठ हिरो विवरण सम्पादन'}
                </h2>
                <p className={`text-xs mt-1 ${muted}`}>
                  {lang === 'en'
                    ? 'Write in English only — Nepali is translated automatically on the public site.'
                    : 'अंग्रेजीमा मात्र लेख्नुहोस् — नेपालीमा स्वतः अनुवाद हुनेछ।'}
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Top Badge</label>
                  <input
                    type="text"
                    value={heroContent.badgeEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHeroContent((prev) => ({
                        ...prev,
                        badgeEn: val,
                        badgeNe: translateEnToNepali(val),
                      }));
                    }}
                    placeholder="Hero Badge"
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">Headline Part 1</label>
                    <input
                      type="text"
                      value={heroContent.title1En}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHeroContent((prev) => ({
                          ...prev,
                          title1En: val,
                          title1Ne: translateEnToNepali(val),
                        }));
                      }}
                      placeholder="Headline Part 1"
                      className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">Highlighted Headline</label>
                    <input
                      type="text"
                      value={heroContent.titleHighlightEn}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHeroContent((prev) => ({
                          ...prev,
                          titleHighlightEn: val,
                          titleHighlightNe: translateEnToNepali(val),
                        }));
                      }}
                      placeholder="Highlighted Headline"
                      className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Hero Subtitle</label>
                  <textarea
                    rows={3}
                    value={heroContent.subtitleEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHeroContent((prev) => ({
                        ...prev,
                        subtitleEn: val,
                        subtitleNe: translateEnToNepali(val),
                      }));
                    }}
                    placeholder="Hero Subtitle"
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase">
                    {lang === 'en'
                      ? 'Live Updates Image (Daily Feed)'
                      : 'लाइभ अपडेट तस्बिर (दैनिक फिड)'}
                  </label>
                  <p className={`text-xs ${muted}`}>
                    {lang === 'en'
                      ? 'Shown inside the "Growaansh Daily Feed / LIVE UPDATES" card on the home hero.'
                      : 'गृहपृष्ठको "दैनिक फिड / लाइभ अपडेट" कार्डभित्र देखिन्छ।'}
                  </p>

                  {heroContent.liveFeedImage ? (
                    <div className="relative overflow-hidden rounded-2xl border border-slate-300 dark:border-slate-700">
                      <img
                        src={heroContent.liveFeedImage}
                        alt="Live updates"
                        className="w-full h-80 object-cover"
                      />
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-2 bg-gradient-to-t from-black/70 to-transparent p-3">
                        <button
                          type="button"
                          onClick={() => setViewLiveFeedImage(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white text-xs font-bold text-slate-800 hover:bg-slate-100"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          {lang === 'en' ? 'View' : 'हेर्नुहोस्'}
                        </button>
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white text-xs font-bold text-slate-800 cursor-pointer hover:bg-slate-100">
                          <Upload className="w-3.5 h-3.5" />
                          {lang === 'en' ? 'Change' : 'परिवर्तन'}
                          <input
                            type="file"
                            accept=".png,.svg,.jpg,.jpeg,.webp,image/png,image/svg+xml,image/jpeg,image/webp"
                            onChange={handleHeroLiveFeedImage}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => setConfirmLiveFeedImageDelete(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-500 text-xs font-bold text-white hover:bg-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {lang === 'en' ? 'Remove' : 'हटाउनुहोस्'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label
                      className={`flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 cursor-pointer transition ${
                        isDark
                          ? 'border-slate-700 hover:border-[#1DB954] bg-slate-950'
                          : 'border-slate-300 hover:border-[#0056B3] bg-slate-50'
                      }`}
                    >
                      <Upload className="w-5 h-5 text-[#1DB954]" />
                      <span className="text-sm font-bold">
                        {lang === 'en'
                          ? 'Upload PNG, JPG or WEBP'
                          : 'PNG, JPG वा WEBP अपलोड गर्नुहोस्'}
                      </span>
                      <input
                        type="file"
                        accept=".png,.svg,.jpg,.jpeg,.webp,image/png,image/svg+xml,image/jpeg,image/webp"
                        onChange={handleHeroLiveFeedImage}
                        className="hidden"
                      />
                    </label>
                  )}

                  <input
                    type="url"
                    value={heroContent.liveFeedImage || ''}
                    onChange={(e) =>
                      setHeroContent((prev) => ({ ...prev, liveFeedImage: e.target.value }))
                    }
                    onBlur={handleHeroLiveFeedUrlBlur}
                    placeholder="Optional image URL (https://...) — auto-optimized on paste"
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#1DB954] hover:bg-emerald-600 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{lang === 'en' ? 'Save Home Hero' : 'हिरो विवरण सुरक्षित गर्नुहोस्'}</span>
              </button>
            </form>
          )}

          {activeTab === 'home' && viewLiveFeedImage && heroContent.liveFeedImage && (
            <div className={`fixed inset-0 z-50 flex flex-col ${isDark ? 'bg-slate-950' : 'bg-slate-100'}`}>
              <div className={`flex items-center justify-between px-5 py-4 border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                <div>
                  <h2 className="text-lg font-extrabold">
                    {lang === 'en' ? 'Live Updates Image' : 'लाइभ अपडेट तस्बिर'}
                  </h2>
                  <p className={`text-xs ${muted}`}>
                    {lang === 'en'
                      ? 'Full preview of the image shown on the home hero.'
                      : 'गृहपृष्ठ हिरोमा देखिने तस्बिरको पूरा पूर्वावलोकन।'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setViewLiveFeedImage(false)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border ${inputCls}`}
                >
                  <X className="w-4 h-4" />
                  {lang === 'en' ? 'Close' : 'बन्द गर्नुहोस्'}
                </button>
              </div>
              <div className="flex-1 overflow-auto flex items-start justify-center p-4 sm:p-8">
                <img
                  src={heroContent.liveFeedImage}
                  alt="Live updates preview"
                  className="w-full max-w-xl h-auto rounded-xl shadow-2xl"
                />
              </div>
            </div>
          )}

          {activeTab === 'home' && confirmLiveFeedImageDelete && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
              <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardCls}`}>
                <h3 className="text-lg font-extrabold">
                  {lang === 'en' ? 'Remove live updates image?' : 'लाइभ अपडेट तस्बिर हटाउने?'}
                </h3>
                <p className={`mt-2 text-sm ${muted}`}>
                  {lang === 'en'
                    ? 'Are you sure? The image will be permanently deleted from the website and database.'
                    : 'तपाईं निश्चित हुनुहुन्छ? तस्बिर वेबसाइट र डाटाबेसबाट स्थायी रूपमा मेटिनेछ।'}
                </p>
                <div className="mt-6 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmLiveFeedImageDelete(false)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold border ${inputCls}`}
                  >
                    {lang === 'en' ? 'Cancel' : 'रद्द गर्नुहोस्'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHeroContent((prev) => ({ ...prev, liveFeedImage: '' }));
                      setConfirmLiveFeedImageDelete(false);
                    }}
                    className="px-4 py-2 rounded-xl text-sm font-bold text-white bg-rose-500 hover:bg-rose-600"
                  >
                    {lang === 'en' ? 'Yes, Delete' : 'हो, मेटाउनुहोस्'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'brand' && (
            <div className="space-y-6">
              <div className={`p-6 rounded-2xl border ${cardCls}`}>
                <div className="mb-5">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1DB954]">
                    {lang === 'en' ? 'Live Brand Preview' : 'लाइभ ब्रान्ड प्रिभ्यू'}
                  </span>
                  <h2 className="text-xl font-extrabold mt-1">
                    {lang === 'en' ? 'Logo & Company Identity' : 'लोगो र कम्पनी पहिचान'}
                  </h2>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    { label: lang === 'en' ? 'Light Background' : 'उज्यालो पृष्ठभूमि', dark: false },
                    { label: lang === 'en' ? 'Dark Background' : 'अँध्यारो पृष्ठभूमि', dark: true },
                  ].map((preview) => (
                    <div
                      key={preview.label}
                      className={`min-h-40 rounded-2xl border flex items-center justify-center p-6 ${
                        preview.dark
                          ? 'bg-slate-950 border-slate-800'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="text-center">
                        <span className={`block text-xs font-bold mb-4 ${preview.dark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {preview.label}
                        </span>
                        <GrowaanshLogo isDark={preview.dark} brandConfig={brandConfig} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  persistBrandConfig(brandConfig);
                  showToast(
                    lang === 'en'
                      ? 'Brand settings saved and synced.'
                      : 'ब्रान्ड सेटिङ सुरक्षित र सिंक गरियो।'
                  );
                }}
                className={`p-6 rounded-2xl border space-y-5 ${cardCls}`}
              >
                <div className="grid md:grid-cols-2 gap-4">
                  <label className="block text-xs font-bold uppercase">
                    {lang === 'en' ? 'Company Name' : 'कम्पनीको नाम'}
                    <input
                      type="text"
                      value={brandConfig.companyName}
                      onChange={(event) =>
                        setBrandConfig((prev) => ({ ...prev, companyName: event.target.value }))
                      }
                      className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                    />
                  </label>
                  <label className="block text-xs font-bold uppercase">
                    {lang === 'en' ? 'Tagline / Subtitle' : 'ट्यागलाइन / उपशीर्षक'}
                    <input
                      type="text"
                      value={brandConfig.subtitle}
                      onChange={(event) =>
                        setBrandConfig((prev) => ({ ...prev, subtitle: event.target.value }))
                      }
                      className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                    />
                  </label>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    {
                      key: 'primaryColor',
                      label: lang === 'en' ? 'Primary Color' : 'मुख्य रङ',
                    },
                    {
                      key: 'secondaryColor',
                      label: lang === 'en' ? 'Secondary Color' : 'दोस्रो रङ',
                    },
                  ].map((color) => (
                    <label key={color.key} className="block text-xs font-bold uppercase">
                      {color.label}
                      <div className="mt-1.5 flex gap-2">
                        <input
                          type="color"
                          value={brandConfig[color.key]}
                          onChange={(event) =>
                            setBrandConfig((prev) => ({ ...prev, [color.key]: event.target.value }))
                          }
                          className="w-12 h-10 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={brandConfig[color.key]}
                          onChange={(event) =>
                            setBrandConfig((prev) => ({ ...prev, [color.key]: event.target.value }))
                          }
                          placeholder="#0056B3"
                          className={`flex-1 px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                        />
                      </div>
                    </label>
                  ))}
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                  <label className="block text-xs font-bold uppercase">
                    <span className="flex items-center justify-between">
                      {lang === 'en' ? 'Logo Size' : 'लोगो आकार'}
                      <span className="text-[#0056B3] dark:text-[#1DB954]">{brandConfig.logoSize}px</span>
                    </span>
                    <input
                      type="range"
                      min="36"
                      max="80"
                      value={brandConfig.logoSize}
                      onChange={(event) =>
                        setBrandConfig((prev) => ({
                          ...prev,
                          logoSize: Number(event.target.value),
                        }))
                      }
                      className="mt-3 w-full accent-[#0056B3]"
                    />
                  </label>
                  <label className="block text-xs font-bold uppercase">
                    <span className="flex items-center justify-between">
                      {lang === 'en' ? 'Company Name Font Size' : 'कम्पनी नाम फन्ट आकार'}
                      <span className="text-[#0056B3] dark:text-[#1DB954]">
                        {brandConfig.nameFontSize}px
                      </span>
                    </span>
                    <input
                      type="range"
                      min="16"
                      max="32"
                      value={brandConfig.nameFontSize}
                      onChange={(event) =>
                        setBrandConfig((prev) => ({
                          ...prev,
                          nameFontSize: Number(event.target.value),
                        }))
                      }
                      className="mt-3 w-full accent-[#1DB954]"
                    />
                  </label>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase">
                    {lang === 'en' ? 'Custom Logo' : 'कस्टम लोगो'}
                  </label>
                  {brandConfig.customLogoUrl ? (
                    <div className={`relative rounded-2xl border p-5 flex items-center justify-center min-h-40 ${isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-200 bg-slate-50'}`}>
                      <img
                        src={brandConfig.customLogoUrl}
                        alt="Custom brand logo preview"
                        className="max-h-32 max-w-full object-contain"
                      />
                      <label className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0056B3] text-xs font-bold text-white cursor-pointer hover:bg-blue-700">
                        <Upload className="w-3.5 h-3.5" />
                        {lang === 'en' ? 'Change Logo' : 'लोगो परिवर्तन'}
                        <input
                          type="file"
                          accept=".png,.svg,.jpg,.jpeg,image/png,image/svg+xml,image/jpeg"
                          onChange={handleBrandLogoUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  ) : (
                    <label
                      className={`flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 cursor-pointer ${
                        isDark
                          ? 'border-slate-700 hover:border-[#1DB954]'
                          : 'border-slate-300 hover:border-[#0056B3]'
                      }`}
                    >
                      <Upload className="w-5 h-5 text-[#1DB954]" />
                      <span className="text-sm font-bold">
                        {lang === 'en' ? 'Upload PNG, SVG or JPG' : 'PNG, SVG वा JPG अपलोड गर्नुहोस्'}
                      </span>
                      <input
                        type="file"
                        accept=".png,.svg,.jpg,.jpeg,image/png,image/svg+xml,image/jpeg"
                        onChange={handleBrandLogoUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                  <input
                    type="text"
                    value={brandConfig.customLogoUrl}
                    onChange={(event) =>
                      setBrandConfig((prev) => ({ ...prev, customLogoUrl: event.target.value }))
                    }
                    placeholder="Optional logo image URL (https://...)"
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setBrandConfig((prev) => ({ ...prev, customLogoUrl: '' }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-500 hover:text-rose-600"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {lang === 'en' ? 'Reset to Default SVG Logo' : 'डिफल्ट SVG लोगोमा पुनः सेट गर्नुहोस्'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-[#1DB954] hover:bg-emerald-600"
                  >
                    <Save className="w-4 h-4" />
                    {lang === 'en' ? 'Save Brand Settings' : 'ब्रान्ड सेटिङ सुरक्षित गर्नुहोस्'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBrandConfig(DEFAULT_BRAND_CONFIG);
                      persistBrandConfig(DEFAULT_BRAND_CONFIG);
                      showToast(
                        lang === 'en' ? 'Brand defaults restored.' : 'डिफल्ट ब्रान्ड पुनः सेट गरियो।'
                      );
                    }}
                    className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold border ${
                      isDark
                        ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                        : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <RotateCcw className="w-4 h-4" />
                    {lang === 'en' ? 'Reset Defaults' : 'डिफल्टमा पुनः सेट गर्नुहोस्'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* 2. SERVICES EDITOR (English Only — Auto-Translated to Nepali) */}
          {activeTab === 'services' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className={`lg:col-span-4 p-5 rounded-2xl border space-y-2 ${cardCls}`}>
                <h2 className="text-xs font-extrabold uppercase tracking-wider mb-3">
                  {lang === 'en' ? 'Select Service' : 'सेवा छान्नुहोस्'}
                </h2>
                {services.map((srv, idx) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => setSelectedServiceIdx(idx)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                      selectedServiceIdx === idx
                        ? 'bg-[#0056B3] text-white'
                        : isDark
                        ? 'bg-slate-950/60 hover:bg-slate-800 text-slate-300'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    {idx + 1}. {srv.titleEn}
                  </button>
                ))}

                <div className="pt-3 space-y-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={handleAddService}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#0056B3] hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {lang === 'en' ? 'Add Service' : 'सेवा थप्नुहोस्'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setServiceDeleteTarget(services[selectedServiceIdx])}
                    disabled={services.length <= 1}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-rose-500 border border-rose-500/30 hover:bg-rose-500/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    {lang === 'en' ? 'Delete Selected' : 'छानिएको सेवा हटाउनुहोस्'}
                  </button>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setServices((prev) =>
                    prev.map((s, i) =>
                      i === selectedServiceIdx
                        ? {
                            ...s,
                            titleNe: translateEnToNepali(s.titleEn),
                            descNe: translateEnToNepali(s.descEn),
                            deliverablesNe: translateEnToNepali(s.deliverablesEn),
                          }
                        : s
                    )
                  );
                  showToast(
                    lang === 'en'
                      ? 'Service updated (Nepali auto-translated).'
                      : 'सेवाको विवरण सुरक्षित गरियो।'
                  );
                }}
                className={`lg:col-span-8 p-6 rounded-2xl border space-y-4 ${cardCls}`}
              >
                <div>
                  <h2 className="text-lg font-extrabold">
                    {lang === 'en' ? 'Edit Service Content' : 'सेवा विवरण सम्पादन'}
                  </h2>
                  <p className={`text-xs mt-1 ${muted}`}>
                    {lang === 'en'
                      ? 'Write in English only — Nepali is generated automatically.'
                      : 'अंग्रेजीमा मात्र लेख्नुहोस् — नेपाली स्वतः बन्नेछ।'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Service Title</label>
                  <input
                    type="text"
                    value={currentService.titleEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setServices((prev) =>
                        prev.map((s, i) =>
                          i === selectedServiceIdx
                            ? { ...s, titleEn: val, titleNe: translateEnToNepali(val) }
                            : s
                        )
                      );
                    }}
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={currentService.descEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setServices((prev) =>
                        prev.map((s, i) =>
                          i === selectedServiceIdx
                            ? { ...s, descEn: val, descNe: translateEnToNepali(val) }
                            : s
                        )
                      );
                    }}
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Key Deliverables (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={currentService.deliverablesEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setServices((prev) =>
                        prev.map((s, i) =>
                          i === selectedServiceIdx
                            ? {
                                ...s,
                                deliverablesEn: val,
                                deliverablesNe: translateEnToNepali(val),
                              }
                            : s
                        )
                      );
                    }}
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase">
                    {lang === 'en' ? 'Service Image / Cover Photo' : 'सेवा फोटो / कभर फोटो'}
                  </label>

                  {currentService.imageUrl ? (
                    <div className="relative overflow-hidden rounded-2xl border border-slate-300 dark:border-slate-700">
                      <img
                        src={currentService.imageUrl}
                        alt={currentService.titleEn}
                        className="w-full h-52 object-cover"
                      />
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-2 bg-gradient-to-t from-black/70 to-transparent p-3">
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white text-xs font-bold text-slate-800 cursor-pointer hover:bg-slate-100">
                          <Upload className="w-3.5 h-3.5" />
                          {lang === 'en' ? 'Change' : 'परिवर्तन'}
                          <input
                            type="file"
                            accept=".png,.svg,.jpg,.jpeg,.webp,image/png,image/svg+xml,image/jpeg,image/webp"
                            onChange={handleServiceImage}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setServices((prev) =>
                              prev.map((service, index) =>
                                index === selectedServiceIdx ? { ...service, imageUrl: '' } : service
                              )
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-500 text-xs font-bold text-white hover:bg-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {lang === 'en' ? 'Remove' : 'हटाउनुहोस्'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label
                      className={`flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 cursor-pointer transition ${
                        isDark
                          ? 'border-slate-700 hover:border-[#1DB954] bg-slate-950'
                          : 'border-slate-300 hover:border-[#0056B3] bg-slate-50'
                      }`}
                    >
                      <Upload className="w-5 h-5 text-[#1DB954]" />
                      <span className="text-sm font-bold">
                        {lang === 'en'
                          ? 'Upload PNG, JPG or WEBP'
                          : 'PNG, JPG वा WEBP अपलोड गर्नुहोस्'}
                      </span>
                      <input
                        type="file"
                        accept=".png,.svg,.jpg,.jpeg,.webp,image/png,image/svg+xml,image/jpeg,image/webp"
                        onChange={handleServiceImage}
                        className="hidden"
                      />
                    </label>
                  )}

                  <input
                    type="url"
                    value={currentService.imageUrl || ''}
                    onChange={(e) => {
                      const imageUrl = e.target.value;
                      setServices((prev) =>
                        prev.map((service, index) =>
                          index === selectedServiceIdx ? { ...service, imageUrl } : service
                        )
                      );
                    }}
                    placeholder="Optional image URL (https://...)"
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#1DB954] hover:bg-emerald-600 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{lang === 'en' ? 'Save Service' : 'सेवा सुरक्षित गर्नुहोस्'}</span>
                </button>
              </form>
            </div>
          )}

          {activeTab === 'services' && serviceDeleteTarget && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
              <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardCls}`}>
                <h3 className="text-lg font-extrabold">
                  {lang === 'en' ? 'Delete service?' : 'सेवा हटाउने?'}
                </h3>
                <p className={`mt-2 text-sm ${muted}`}>
                  {lang === 'en'
                    ? `Are you sure you want to delete "${serviceDeleteTarget.titleEn || 'this service'}"? This will remove it from the public website.`
                    : `"${serviceDeleteTarget.titleEn || 'यो सेवा'}" हटाउने निश्चित हुनुहुन्छ? यो सार्वजनिक वेबसाइटबाट हटिनेछ।`}
                </p>
                <div className="mt-6 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setServiceDeleteTarget(null)}
                    className="px-4 py-2.5 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {lang === 'en' ? 'Cancel' : 'रद्द गर्नुहोस्'}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDeleteService}
                    className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700"
                  >
                    {lang === 'en' ? 'Yes, Delete' : 'हो, हटाउनुहोस्'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. DAILY BLOGS WRITER & MANAGER (English Only — Auto-Translated to Nepali) */}
          {activeTab === 'blogs' && (
            <div className="space-y-4">
              <div className={`flex flex-wrap gap-2 p-1.5 rounded-2xl border ${isDark ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-white'}`}>
                <button
                  type="button"
                  onClick={() => setBlogAdminView('editor')}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                    blogAdminView === 'editor'
                      ? 'bg-[#0056B3] text-white'
                      : isDark
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  {lang === 'en' ? 'Write / Drafts' : 'लेख / मस्यौदा'}
                </button>
                <button
                  type="button"
                  onClick={() => setBlogAdminView('analytics')}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                    blogAdminView === 'analytics'
                      ? 'bg-[#1DB954] text-white'
                      : isDark
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <TrendingUp className="w-4 h-4" />
                  {lang === 'en' ? 'Reader Analytics' : 'पाठक विश्लेषण'}
                </button>
              </div>

              {blogAdminView === 'analytics' ? (
                <BlogReaderAnalytics
                  stats={blogStats}
                  days={blogStatsDays}
                  date={blogStatsDate}
                  onDaysChange={(value) => {
                    setBlogStatsDays(value);
                    setBlogStatsDate('');
                  }}
                  onDateChange={setBlogStatsDate}
                  selectedBlogId={blogStatsBlogId}
                  onBlogIdChange={setBlogStatsBlogId}
                  blogs={blogs}
                  loading={blogStatsLoading}
                  isDark={isDark}
                  cardCls={cardCls}
                  inputCls={inputCls}
                  muted={muted}
                  lang={lang}
                />
              ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handlePublishOrUpdateBlog}
                className={`lg:col-span-6 p-6 rounded-2xl border space-y-4 ${cardCls}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold flex items-center gap-2">
                    {editingBlogId ? (
                      <Edit3 className="w-5 h-5 text-[#0056B3]" />
                    ) : (
                      <Plus className="w-5 h-5 text-[#1DB954]" />
                    )}
                    <span>
                      {editingBlogId
                        ? lang === 'en'
                          ? 'Edit Daily Blog'
                          : 'दैनिक ब्लग सम्पादन'
                        : lang === 'en'
                        ? 'Write New Daily Blog'
                        : 'नयाँ दैनिक ब्लग लेख्नुहोस्'}
                    </span>
                  </h2>

                  {editingBlogId && (
                    <button
                      type="button"
                      onClick={resetBlogForm}
                      className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Blog Title *</label>
                  <input
                    type="text"
                    required
                    value={blogForm.titleEn}
                    onChange={(e) => setBlogForm({ ...blogForm, titleEn: e.target.value })}
                    placeholder="Enter blog headline..."
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">Category</label>
                    <select
                      value={blogForm.category}
                      onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                      className={`w-full px-3 py-2 rounded-xl text-sm border ${inputCls}`}
                    >
                      <option value="Digital Marketing">Digital Marketing</option>
                      <option value="Graphic Design">Graphic Design</option>
                      <option value="Event Organizing">Event Organizing</option>
                      <option value="IT & Web">IT & Web</option>
                      <option value="Public Speaking">Public Speaking</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">Author</label>
                    <input
                      type="text"
                      value={blogForm.author}
                      onChange={(e) => setBlogForm({ ...blogForm, author: e.target.value })}
                      className={`w-full px-3 py-2 rounded-xl text-sm border ${inputCls}`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Short Summary</label>
                  <input
                    type="text"
                    value={blogForm.summaryEn}
                    onChange={(e) => setBlogForm({ ...blogForm, summaryEn: e.target.value })}
                    placeholder="Brief excerpt..."
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Full Article *</label>
                  <RichTextEditor
                    value={blogForm.contentEn}
                    onChange={(html) => setBlogForm((prev) => ({ ...prev, contentEn: html }))}
                    placeholder="Write your daily blog like a newspaper article..."
                    isDark={isDark}
                  />
                  <p className={`mt-1 text-[11px] ${muted}`}>
                    {lang === 'en'
                      ? 'Use the toolbar for headings, bold, italic, underline, lists and font sizes. Nepali is auto-translated on publish.'
                      : 'शीर्षक, बोल्ड, इटालिक,रेखांकन, सूची र फन्ट साइजका लागि टुलबार प्रयोग गर्नुहोस्।'}
                  </p>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase">Blog Media</label>
                  <div className={`grid grid-cols-2 p-1 rounded-xl border ${isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-200 bg-slate-100'}`}>
                    <button
                      type="button"
                      onClick={() => setBlogForm((prev) => ({ ...prev, mediaType: 'photos' }))}
                      className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-bold ${
                        blogForm.mediaType === 'photos'
                          ? 'bg-[#0056B3] text-white'
                          : isDark
                            ? 'text-slate-300'
                            : 'text-slate-600'
                      }`}
                    >
                      <ImageIcon className="w-4 h-4" />
                      Photos
                    </button>
                    <button
                      type="button"
                      onClick={() => setBlogForm((prev) => ({ ...prev, mediaType: 'video' }))}
                      className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-bold ${
                        blogForm.mediaType === 'video'
                          ? 'bg-[#0056B3] text-white'
                          : isDark
                            ? 'text-slate-300'
                            : 'text-slate-600'
                      }`}
                    >
                      <Video className="w-4 h-4" />
                      Video
                    </button>
                  </div>

                  {blogForm.mediaType === 'photos' ? (
                    <div className="space-y-3">
                      <label
                        className={`flex items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-4 cursor-pointer ${
                          isDark
                            ? 'border-slate-700 hover:border-[#1DB954]'
                            : 'border-slate-300 hover:border-[#0056B3]'
                        }`}
                      >
                        <Upload className="w-4 h-4 text-[#1DB954]" />
                        <span className="text-sm font-bold">Upload multiple photos</span>
                        <input type="file" accept="image/*" multiple onChange={handleBlogPhotos} className="hidden" />
                      </label>

                      {blogForm.photos.length > 0 && (
                        <div className="grid grid-cols-4 gap-2">
                          {blogForm.photos.map((photo, index) => (
                            <div key={`${photo.name}-${index}`} className="relative aspect-square rounded-lg overflow-hidden">
                              <img src={photo.url} alt={photo.name} className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() =>
                                  setBlogForm((prev) => ({
                                    ...prev,
                                    photos: prev.photos.filter((_, photoIndex) => photoIndex !== index),
                                  }))
                                }
                                aria-label={`Remove ${photo.name}`}
                                className="absolute right-1 top-1 p-1 rounded-full bg-rose-500 text-white"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <input
                        type="url"
                        value={blogForm.imageUrl}
                        onChange={(e) => setBlogForm({ ...blogForm, imageUrl: e.target.value })}
                        placeholder="Optional image URL (https://...)"
                        className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                      />
                      {blogForm.imageUrl.trim() && (
                        <img
                          src={blogForm.imageUrl.trim()}
                          alt="Blog image URL preview"
                          className="w-full max-h-52 rounded-xl object-cover bg-slate-950"
                        />
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <label
                        className={`flex items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-4 cursor-pointer ${
                          isDark
                            ? 'border-slate-700 hover:border-[#1DB954]'
                            : 'border-slate-300 hover:border-[#0056B3]'
                        }`}
                      >
                        <Video className="w-4 h-4 text-[#1DB954]" />
                        <span className="text-sm font-bold">Upload MP4, MOV or WebM</span>
                        <input
                          type="file"
                          accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm"
                          onChange={handleBlogVideo}
                          className="hidden"
                        />
                      </label>

                      {blogForm.videoFile && (
                        <div className="relative rounded-xl overflow-hidden">
                          <video
                            src={blogForm.videoFile.previewUrl || blogForm.videoFile.url}
                            controls
                            preload="metadata"
                            className="w-full max-h-52 bg-black"
                          />
                          <button
                            type="button"
                            onClick={() => setBlogForm((prev) => ({ ...prev, videoFile: null }))}
                            aria-label="Remove selected video"
                            className="absolute right-2 top-2 p-1.5 rounded-full bg-rose-500 text-white"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      <input
                        type="url"
                        value={blogForm.videoUrl}
                        onChange={(e) => setBlogForm({ ...blogForm, videoUrl: e.target.value })}
                        placeholder="Optional video URL (https://...)"
                        className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                      />
                      {blogForm.videoUrl.trim() && (
                        <video
                          src={blogForm.videoUrl.trim()}
                          controls
                          preload="metadata"
                          className="w-full max-h-52 rounded-xl bg-black"
                        />
                      )}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={handlePreviewBlogDraft}
                    className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold border cursor-pointer ${
                      isDark
                        ? 'border-slate-700 text-slate-200 hover:border-[#0056B3] hover:text-[#0056B3]'
                        : 'border-slate-300 text-slate-700 hover:border-[#0056B3] hover:text-[#0056B3]'
                    }`}
                  >
                    <Eye className="w-4 h-4" />
                    {lang === 'en' ? 'Preview Article' : 'लेख पूर्वावलोकन'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetBlogForm();
                      showToast(
                        lang === 'en'
                          ? editingBlogId
                            ? 'Edit cancelled.'
                            : 'Draft cleared.'
                          : editingBlogId
                          ? 'सम्पादन रद्द गरियो।'
                          : 'मस्यौदा खाली गरियो।'
                      );
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-sky-500 hover:bg-sky-600 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    {editingBlogId
                      ? lang === 'en'
                        ? 'Cancel Edit'
                        : 'सम्पादन रद्द गर्नुहोस्'
                      : lang === 'en'
                      ? 'Cancel'
                      : 'रद्द गर्नुहोस्'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveBlogDraft}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    {editingDraftId
                      ? lang === 'en'
                        ? 'Update Draft'
                        : 'मस्यौदा अद्यावधिक'
                      : lang === 'en'
                      ? 'Save Draft'
                      : 'मस्यौदा सुरक्षित गर्नुहोस्'}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-[#1DB954] hover:bg-emerald-600 cursor-pointer"
                  >
                    {editingBlogId
                      ? lang === 'en'
                        ? 'Save Changes'
                        : 'परिवर्तन सुरक्षित गर्नुहोस्'
                      : editingDraftId
                      ? lang === 'en'
                        ? 'Publish Draft'
                        : 'मस्यौदा प्रकाशित गर्नुहोस्'
                      : lang === 'en'
                      ? 'Publish Daily Blog'
                      : 'दैनिक ब्लग प्रकाशित गर्नुहोस्'}
                  </button>
                </div>
              </form>

              <div className={`lg:col-span-6 p-6 rounded-2xl border space-y-4 ${cardCls}`}>
                <h2 className="text-lg font-extrabold">
                  {lang === 'en' ? 'Published Daily Blogs' : 'प्रकाशित दैनिक ब्लगहरू'}
                </h2>
                <div className="space-y-3">
                  {blogs.map((b) => (
                    <div
                      key={b.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                        isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-16 h-16 shrink-0 rounded-xl overflow-hidden ${isDark ? 'bg-slate-900' : 'bg-slate-200'}`}>
                          {b.mediaType === 'video' && (b.videoFile?.url || b.videoUrl) ? (
                            <video
                              src={b.videoFile?.previewUrl || b.videoFile?.url || b.videoUrl}
                              muted
                              preload="metadata"
                              className="w-full h-full object-cover"
                            />
                          ) : b.photos?.[0]?.url || b.imageUrl ? (
                            <img
                              src={b.photos?.[0]?.url || b.imageUrl}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className={`w-full h-full bg-gradient-to-br ${b.gradient}`} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-[11px] mb-1">
                            <span className="px-2 py-0.5 rounded font-bold bg-[#0056B3]/10 text-[#0056B3] dark:text-[#1DB954]">
                              {b.category}
                            </span>
                            <span className={muted}>{b.date}</span>
                          </div>
                          <div className="font-bold text-sm truncate">
                            {lang === 'en' ? b.titleEn : b.titleNe}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditBlog(b)}
                          className="p-2 rounded-lg text-amber-600 hover:bg-amber-500/15 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewBlog(b)}
                          className="p-2 rounded-lg text-[#0056B3] hover:bg-blue-500/15 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBlog(b.id)}
                          className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/15 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {blogDrafts.length > 0 && (
                  <div
                    className={`space-y-3 pt-4 border-t ${
                      isDark ? 'border-slate-800' : 'border-slate-200'
                    }`}
                  >
                    <h3 className="text-sm font-extrabold flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-500" />
                      {lang === 'en'
                        ? `Saved Drafts (${blogDrafts.length})`
                        : `सुरक्षित मस्यौदा (${blogDrafts.length})`}
                    </h3>
                    {blogDrafts.map((draft) => (
                      <div
                        key={draft.id}
                        className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                          isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-amber-50/70 border-amber-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-[11px] mb-1">
                            <span
                              className={`px-2 py-0.5 rounded font-bold ${
                                isDark ? 'bg-amber-500/15 text-amber-300' : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              {draft.category}
                            </span>
                            <span className={muted}>
                              {draft.updatedAt
                                ? new Date(draft.updatedAt).toLocaleString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: 'numeric',
                                    minute: '2-digit',
                                  })
                                : draft.date}
                            </span>
                          </div>
                          <div className="font-bold text-sm truncate">
                            {lang === 'en' ? draft.titleEn : draft.titleNe}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleEditDraft(draft)}
                            title={lang === 'en' ? 'Edit draft' : 'मस्यौदा सम्पादन'}
                            className="p-2 rounded-lg text-amber-600 hover:bg-amber-500/15 cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewBlog(draft)}
                            title={lang === 'en' ? 'Preview draft' : 'मस्यौदा पूर्वावलोकन'}
                            className="p-2 rounded-lg text-[#0056B3] hover:bg-blue-500/15 cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePublishDraft(draft)}
                            title={lang === 'en' ? 'Publish draft' : 'मस्यौदा प्रकाशित'}
                            className="p-2 rounded-lg text-[#1DB954] hover:bg-emerald-500/15 cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDraft(draft.id)}
                            title={lang === 'en' ? 'Delete draft' : 'मस्यौदा हटाउनुहोस्'}
                            className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/15 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
              )}
            </div>
          )}

          {/* 4. ABOUT US EDITOR (English Only — Auto-Translated to Nepali) */}
          {activeTab === 'about' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAboutContent((prev) => ({
                  ...prev,
                  leadNe: translateEnToNepali(prev.leadEn),
                  missionNe: translateEnToNepali(prev.missionEn),
                  visionNe: translateEnToNepali(prev.visionEn),
                  profileTitleNe: translateEnToNepali(prev.profileTitleEn),
                  companyNameNe: translateEnToNepali(prev.companyNameEn),
                  registeredOfficeNe: translateEnToNepali(prev.registeredOfficeEn),
                  natureOfBusinessNe: translateEnToNepali(prev.natureOfBusinessEn),
                  coreFocusNe: translateEnToNepali(prev.coreFocusEn),
                  locationTitleNe: translateEnToNepali(prev.locationTitleEn),
                  locationAddressNe: translateEnToNepali(prev.locationAddressEn),
                }));
                showToast(
                  lang === 'en'
                    ? 'About Us updated (Nepali auto-translated).'
                    : 'हाम्रो बारेमा खण्ड अद्यावधिक गरियो।'
                );
              }}
              className={`p-6 rounded-2xl border space-y-4 ${cardCls}`}
            >
              <div>
                <h2 className="text-lg font-extrabold">
                  {lang === 'en' ? 'About Us Content Editor' : 'हाम्रो बारेमा विवरण सम्पादन'}
                </h2>
                <p className={`text-xs mt-1 ${muted}`}>
                  {lang === 'en'
                    ? 'Write in English only — Nepali is translated automatically.'
                    : 'अंग्रेजीमा मात्र लेख्नुहोस् — नेपालीमा स्वतः अनुवाद हुनेछ।'}
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Company Overview</label>
                  <textarea
                    rows={3}
                    value={aboutContent.leadEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAboutContent((prev) => ({
                        ...prev,
                        leadEn: val,
                        leadNe: translateEnToNepali(val),
                      }));
                    }}
                    placeholder="Company Overview"
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Our Mission</label>
                  <textarea
                    rows={3}
                    value={aboutContent.missionEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAboutContent((prev) => ({
                        ...prev,
                        missionEn: val,
                        missionNe: translateEnToNepali(val),
                      }));
                    }}
                    placeholder="Mission"
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Our Vision</label>
                  <textarea
                    rows={3}
                    value={aboutContent.visionEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAboutContent((prev) => ({
                        ...prev,
                        visionEn: val,
                        visionNe: translateEnToNepali(val),
                      }));
                    }}
                    placeholder="Vision"
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>

                <div className={`pt-4 border-t ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0056B3] dark:text-[#1DB954]">
                    Official Corporate Profile
                  </h3>
                </div>

                {[
                  { key: 'profileTitleEn', label: 'Profile Section Title' },
                  { key: 'companyNameEn', label: 'Company Name' },
                  { key: 'registeredOfficeEn', label: 'Registered Office' },
                  { key: 'natureOfBusinessEn', label: 'Nature of Business' },
                  { key: 'coreFocusEn', label: 'Core Focus' },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="block text-xs font-bold uppercase mb-1">{field.label}</label>
                    <input
                      type="text"
                      value={aboutContent[field.key]}
                      onChange={(event) => {
                        const value = event.target.value;
                        setAboutContent((prev) => ({
                          ...prev,
                          [field.key]: value,
                          [field.key.replace('En', 'Ne')]: translateEnToNepali(value),
                        }));
                      }}
                      className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                    />
                  </div>
                ))}

                <div className={`pt-4 border-t ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0056B3] dark:text-[#1DB954]">
                    {lang === 'en' ? 'Office Location & Google Map' : 'कार्यालयको स्थान र गुगल नक्सा'}
                  </h3>
                  <p className={`text-xs mt-1 ${muted}`}>
                    {lang === 'en'
                      ? 'Shown on the public About Us page. Paste a Google Maps link or an embed URL.'
                      : 'सार्वजनिक हाम्रो बारेमा पृष्ठमा देखिन्छ। गुगल नक्सा लिङ्क वा embed URL टाँस्नुहोस्।'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    {lang === 'en' ? 'Location Title' : 'स्थान शीर्षक'}
                  </label>
                  <input
                    type="text"
                    value={aboutContent.locationTitleEn}
                    onChange={(event) =>
                      setAboutContent((prev) => ({
                        ...prev,
                        locationTitleEn: event.target.value,
                        locationTitleNe: translateEnToNepali(event.target.value),
                      }))
                    }
                    placeholder="Visit Our Office"
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    {lang === 'en' ? 'Office Address' : 'कार्यालय ठेगाना'}
                  </label>
                  <textarea
                    rows={2}
                    value={aboutContent.locationAddressEn}
                    onChange={(event) =>
                      setAboutContent((prev) => ({
                        ...prev,
                        locationAddressEn: event.target.value,
                        locationAddressNe: translateEnToNepali(event.target.value),
                      }))
                    }
                    placeholder="Butwal Sub-Metropolitan City Ward No. 11, Rupandehi, Nepal"
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    {lang === 'en' ? 'Google Maps URL / Embed URL' : 'गुगल नक्सा URL / Embed URL'}
                  </label>
                  <input
                    type="text"
                    value={aboutContent.locationMapUrl}
                    onChange={(event) =>
                      setAboutContent((prev) => ({ ...prev, locationMapUrl: event.target.value }))
                    }
                    placeholder="https://www.google.com/maps/embed?pb=... or https://maps.app.goo.gl/..."
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                  <p className={`text-[11px] mt-1 ${muted}`}>
                    {lang === 'en'
                      ? 'Tip: In Google Maps use Share → Embed a map for the best embedded result.'
                      : 'सुझाव: गुगल नक्सामा Share → Embed a map प्रयोग गर्नुस्।'}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    {lang === 'en' ? 'Exact Coordinates (optional)' : 'ठीक स्थान निर्देशाङ्क (वैकल्पिक)'}
                  </label>
                  <input
                    type="text"
                    value={aboutContent.locationCoords}
                    onChange={(event) =>
                      setAboutContent((prev) => ({ ...prev, locationCoords: event.target.value }))
                    }
                    placeholder="27.6989, 83.4516"
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                  <p className={`text-[11px] mt-1 ${muted}`}>
                    {lang === 'en'
                      ? 'For an exact pin: in Google Maps right-click the spot → copy the latitude,longitude numbers here.'
                      : 'ठीक पिनका लागि: गुगल नक्सामा स्थानमा right-click गरी latitude,longitude यहाँ टाँस्नुहोस्।'}
                  </p>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#1DB954] hover:bg-emerald-600 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{lang === 'en' ? 'Save About Us' : 'हाम्रो बारेमा सुरक्षित गर्नुहोस्'}</span>
              </button>
            </form>
          )}

          {activeTab === 'team' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveTeam}
                className={`p-6 rounded-2xl border space-y-5 ${cardCls}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1DB954]">
                      {lang === 'en' ? 'Company Team' : 'कम्पनी टिम'}
                    </span>
                    <h2 className="text-xl font-extrabold mt-1">
                      {editingTeamId
                        ? lang === 'en'
                          ? 'Edit Team Member'
                          : 'टिम सदस्य सम्पादन'
                        : lang === 'en'
                          ? 'Add Team Member'
                          : 'टिम सदस्य थप्नुहोस्'}
                    </h2>
                  </div>
                  {editingTeamId && (
                    <button
                      type="button"
                      onClick={resetTeamForm}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-xs font-bold uppercase">
                    Name *
                    <input
                      type="text"
                      required
                      value={teamForm.nameEn}
                      onChange={(event) =>
                        setTeamForm((prev) => ({ ...prev, nameEn: event.target.value }))
                      }
                      className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                    />
                  </label>
                  <label className="block text-xs font-bold uppercase">
                    Role / Position *
                    <input
                      type="text"
                      required
                      value={teamForm.roleEn}
                      onChange={(event) =>
                        setTeamForm((prev) => ({ ...prev, roleEn: event.target.value }))
                      }
                      className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-xs font-bold uppercase">
                    Experience
                    <input
                      type="text"
                      value={teamForm.experience}
                      onChange={(event) =>
                        setTeamForm((prev) => ({ ...prev, experience: event.target.value }))
                      }
                      placeholder="e.g. 5+ years"
                      className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                    />
                  </label>
                  <label className="block text-xs font-bold uppercase">
                    Degree / Education
                    <input
                      type="text"
                      value={teamForm.degreeEn}
                      onChange={(event) =>
                        setTeamForm((prev) => ({ ...prev, degreeEn: event.target.value }))
                      }
                      placeholder="e.g. BSc CSIT"
                      className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                    />
                  </label>
                </div>

                <label className="block text-xs font-bold uppercase">
                  Special Knowledge / Expertise
                  <input
                    type="text"
                    value={teamForm.knowledgeEn}
                    onChange={(event) =>
                      setTeamForm((prev) => ({ ...prev, knowledgeEn: event.target.value }))
                    }
                    placeholder="e.g. React, Node.js, Cybersecurity"
                    className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                  />
                </label>

                <label className="block text-xs font-bold uppercase">
                  Short Biography
                  <textarea
                    rows={3}
                    value={teamForm.bioEn}
                    onChange={(event) =>
                      setTeamForm((prev) => ({ ...prev, bioEn: event.target.value }))
                    }
                    className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border resize-none ${inputCls}`}
                  />
                </label>

                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase">Profile Photo</label>
                  {teamForm.photo ? (
                    <div className={`relative rounded-2xl border p-4 flex items-center justify-center ${isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-200 bg-slate-50'}`}>
                      <img
                        src={teamForm.photo}
                        alt="Team member preview"
                        className="h-auto max-h-72 w-full max-w-full rounded-2xl object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => setTeamForm((prev) => ({ ...prev, photo: '' }))}
                        className="absolute right-3 bottom-3 px-3 py-2 rounded-lg bg-rose-500 text-xs font-bold text-white"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <label
                      className={`flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 cursor-pointer ${
                        isDark
                          ? 'border-slate-700 hover:border-[#1DB954]'
                          : 'border-slate-300 hover:border-[#0056B3]'
                      }`}
                    >
                      <Upload className="w-5 h-5 text-[#1DB954]" />
                      <span className="text-sm font-bold">Upload profile photo</span>
                      <input
                        type="file"
                        accept=".png,.svg,.jpg,.jpeg,.webp,image/png,image/svg+xml,image/jpeg,image/webp"
                        onChange={handleTeamPhoto}
                        className="hidden"
                      />
                    </label>
                  )}
                  <input
                    type="text"
                    value={teamForm.photo}
                    onChange={(event) =>
                      setTeamForm((prev) => ({ ...prev, photo: event.target.value }))
                    }
                    placeholder="Optional photo URL"
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    ['linkedin', 'LinkedIn URL'],
                    ['facebook', 'Facebook URL'],
                    ['instagram', 'Instagram URL'],
                    ['tiktok', 'TikTok URL'],
                    ['twitter', 'Twitter / X URL'],
                    ['whatsapp', 'WhatsApp URL'],
                  ].map(([key, label]) => (
                    <label key={key} className="block text-xs font-bold uppercase">
                      {label}
                      <input
                        type="text"
                        value={teamForm[key]}
                        onChange={(event) =>
                          setTeamForm((prev) => ({ ...prev, [key]: event.target.value }))
                        }
                        placeholder="https://..."
                        className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                      />
                    </label>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-[#1DB954] hover:bg-emerald-600"
                  >
                    <Save className="w-4 h-4" />
                    {editingTeamId ? 'Update Team Member' : 'Add Team Member'}
                  </button>
                  {editingTeamId && (
                    <button
                      type="button"
                      onClick={handleCancelTeamEdit}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-sky-500 hover:bg-sky-600 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      {lang === 'en' ? 'Cancel Edit' : 'सम्पादन रद्द गर्नुहोस्'}
                    </button>
                  )}
                </div>
              </form>

              <div className={`rounded-2xl border overflow-hidden ${cardCls}`}>
                <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0056B3] dark:text-[#1DB954]">
                      Team Directory
                    </span>
                    <h2 className="text-xl font-extrabold mt-1">Company Team Members</h2>
                  </div>
                  <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#0056B3]/10 text-[#0056B3] dark:text-[#1DB954]">
                    {teamMembers.length} Members
                  </span>
                </div>

                {teamMembers.length === 0 ? (
                  <div className={`p-10 text-center ${muted}`}>No team members added yet.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1080px] text-left text-sm">
                      <thead className={isDark ? 'bg-slate-950/70' : 'bg-slate-50'}>
                        <tr className={`text-xs uppercase tracking-wider ${muted}`}>
                          <th className="px-5 py-3 font-extrabold">S.N.</th>
                          <th className="px-5 py-3 font-extrabold">Member</th>
                          <th className="px-5 py-3 font-extrabold">Role / Experience</th>
                          <th className="px-5 py-3 font-extrabold">Degree</th>
                          <th className="px-5 py-3 font-extrabold">Special Knowledge</th>
                          <th className="px-5 py-3 font-extrabold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {teamMembers.map((member, index) => (
                          <tr
                            key={member.id}
                            className={isDark ? 'hover:bg-slate-950/50' : 'hover:bg-blue-50/40'}
                          >
                            <td className="px-5 py-4 font-bold">{index + 1}</td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                {member.photo ? (
                                  <img
                                    src={member.photo}
                                    alt={member.nameEn}
                                    className="h-12 w-12 rounded-xl object-contain"
                                  />
                                ) : (
                                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#0056B3] to-[#1DB954] text-white">
                                    <User className="w-5 h-5" />
                                  </span>
                                )}
                                <div>
                                  <div className="font-bold">{member.nameEn}</div>
                                  <div className={`text-xs ${muted}`}>{member.bioEn}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <div className="font-bold">{member.roleEn}</div>
                              <div className={`text-xs mt-1 ${muted}`}>{member.experience}</div>
                            </td>
                            <td className="px-5 py-4">{member.degreeEn || '-'}</td>
                            <td className="px-5 py-4 max-w-xs">
                              <p className={`line-clamp-2 ${muted}`}>{member.knowledgeEn || '-'}</p>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleEditTeam(member)}
                                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-amber-600 hover:bg-amber-500/15"
                                >
                                  <Edit3 className="w-4 h-4" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setTeamDeleteTarget(member)}
                                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-rose-500 hover:bg-rose-500/15"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {teamDeleteTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                  <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardCls}`}>
                    <h3 className="text-lg font-extrabold">
                      {lang === 'en' ? 'Delete team member?' : 'टिम सदस्य हटाउने?'}
                    </h3>
                    <p className={`mt-2 text-sm ${muted}`}>
                      {lang === 'en'
                        ? `Are you sure you want to delete ${teamDeleteTarget.nameEn}? This will remove them from the public website.`
                        : `${teamDeleteTarget.nameEn} लाई हटाउने निश्चित हुनुहुन्छ? यो सार्वजनिक वेबसाइटबाट पनि हटिनेछ।`}
                    </p>
                    <div className="mt-6 flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setTeamDeleteTarget(null)}
                        className="px-4 py-2.5 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        {lang === 'en' ? 'Cancel' : 'रद्द गर्नुहोस्'}
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmDeleteTeam}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-rose-500 hover:bg-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                        {lang === 'en' ? 'Yes, Delete' : 'हो, हटाउनुहोस्'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. GALLERY MANAGER */}
          {activeTab === 'gallery' && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleAddGallery}
                  className={`lg:col-span-5 p-6 rounded-2xl border space-y-5 ${cardCls}`}
                >
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0056B3]">
                      {lang === 'en' ? 'Media Manager' : 'मिडिया व्यवस्थापक'}
                    </span>
                    <h2 className="text-xl font-extrabold mt-1">
                      {editingGalleryId
                        ? lang === 'en'
                          ? 'Edit Gallery Item'
                          : 'ग्यालेरी वस्तु सम्पादन'
                        : lang === 'en'
                        ? 'Add Gallery Item'
                        : 'ग्यालेरीमा नयाँ कार्य थप्नुहोस्'}
                    </h2>
                  </div>

                  <div className={`grid grid-cols-2 p-1 rounded-xl border ${isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-200 bg-slate-100'}`}>
                    <button
                      type="button"
                      onClick={() => setGalleryForm((prev) => ({ ...prev, mediaType: 'photos' }))}
                      className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold transition ${
                        galleryForm.mediaType === 'photos'
                          ? 'bg-[#0056B3] text-white shadow'
                          : isDark
                            ? 'text-slate-300'
                            : 'text-slate-600'
                      }`}
                    >
                      <ImageIcon className="w-4 h-4" />
                      {lang === 'en' ? 'Photos' : 'फोटो'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setGalleryForm((prev) => ({ ...prev, mediaType: 'video' }))}
                      className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold transition ${
                        galleryForm.mediaType === 'video'
                          ? 'bg-[#0056B3] text-white shadow'
                          : isDark
                            ? 'text-slate-300'
                            : 'text-slate-600'
                      }`}
                    >
                      <Video className="w-4 h-4" />
                      {lang === 'en' ? 'Video' : 'भिडियो'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="text-xs font-bold">
                      {lang === 'en' ? 'Category' : 'श्रेणी'}
                      <select
                        value={galleryForm.category}
                        onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                        className={`mt-1.5 w-full px-3 py-2.5 rounded-xl text-sm border ${inputCls}`}
                      >
                        <option value="Events">Events</option>
                        <option value="Graphic Design">Graphic Design</option>
                        <option value="Digital Marketing">Digital Marketing</option>
                        <option value="Media & IT">Media & IT</option>
                        <option value="IT & Web">IT & Web</option>
                        <option value="Public Speaking">Public Speaking</option>
                        <option value="Event Organizing">Event Organizing</option>
                      </select>
                    </label>
                    <label className="text-xs font-bold">
                      {lang === 'en' ? 'Badge label' : 'ब्याज लेबल'}
                      <input
                        type="text"
                        value={galleryForm.badge}
                        onChange={(e) => setGalleryForm({ ...galleryForm, badge: e.target.value })}
                        placeholder={lang === 'en' ? 'e.g. Event Organizing' : 'जस्तै: इभेन्ट अर्गनाइजिङ'}
                        className={`mt-1.5 w-full px-3 py-2.5 rounded-xl text-sm border ${inputCls}`}
                      />
                    </label>
                  </div>

                  <label className="block text-xs font-bold">
                    {lang === 'en' ? 'Caption / Description *' : 'क्याप्शन / विवरण *'}
                    <textarea
                      rows={4}
                      required
                      value={galleryForm.descriptionEn}
                      onChange={(e) => setGalleryForm({ ...galleryForm, descriptionEn: e.target.value })}
                      placeholder={lang === 'en' ? 'Describe the gallery item...' : 'ग्यालेरी विवरण लेख्नुहोस्...'}
                      className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border resize-none ${inputCls}`}
                    />
                  </label>

                  {galleryForm.mediaType === 'photos' ? (
                    <div className="space-y-3">
                      <label
                        className={`flex items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-5 cursor-pointer transition ${
                          isDark
                            ? 'border-slate-700 hover:border-[#1DB954] bg-slate-950'
                            : 'border-slate-300 hover:border-[#0056B3] bg-slate-50'
                        }`}
                      >
                        <Upload className="w-5 h-5 text-[#1DB954]" />
                        <span className="text-sm font-bold">
                          {lang === 'en' ? 'Upload multiple photos' : 'धेरै फोटो अपलोड गर्नुहोस्'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleGalleryPhotos}
                          className="hidden"
                        />
                      </label>

                      {galleryForm.photos.length > 0 && (
                        <div className="grid grid-cols-3 gap-2">
                          {galleryForm.photos.map((photo, index) => (
                            <div key={`${photo.name}-${index}`} className="relative group rounded-xl overflow-hidden aspect-square">
                              <img src={photo.url} alt={photo.name} className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() =>
                                  setGalleryForm((prev) => ({
                                    ...prev,
                                    photos: prev.photos.filter((_, photoIndex) => photoIndex !== index),
                                  }))
                                }
                                aria-label={`Remove ${photo.name}`}
                                className="absolute right-1.5 top-1.5 p-1 rounded-full bg-rose-500 text-white shadow"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <label className="block text-xs font-bold">
                        {lang === 'en' ? 'Optional image URL' : 'ऐच्छिक फोटो URL'}
                        <input
                          type="url"
                          value={galleryForm.imageUrl}
                          onChange={(e) => setGalleryForm({ ...galleryForm, imageUrl: e.target.value })}
                          placeholder="https://..."
                          className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                        />
                      </label>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <label
                        className={`flex items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-5 cursor-pointer transition ${
                          isDark
                            ? 'border-slate-700 hover:border-[#1DB954] bg-slate-950'
                            : 'border-slate-300 hover:border-[#0056B3] bg-slate-50'
                        }`}
                      >
                        <Video className="w-5 h-5 text-[#1DB954]" />
                        <span className="text-sm font-bold">
                          {lang === 'en' ? 'Upload MP4, MOV or WebM' : 'MP4, MOV वा WebM अपलोड गर्नुहोस्'}
                        </span>
                        <input
                          type="file"
                          accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm"
                          onChange={handleGalleryVideo}
                          className="hidden"
                        />
                      </label>

                      {galleryForm.videoFile && (
                        <div className={`relative rounded-xl overflow-hidden border ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
                          <video src={galleryForm.videoFile.url} controls className="w-full max-h-52 bg-black" />
                          <button
                            type="button"
                            onClick={() => setGalleryForm((prev) => ({ ...prev, videoFile: null }))}
                            aria-label="Remove selected video"
                            className="absolute right-2 top-2 p-1.5 rounded-full bg-rose-500 text-white shadow"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      <label className="block text-xs font-bold">
                        {lang === 'en' ? 'Optional video URL' : 'ऐच्छिक भिडियो URL'}
                        <input
                          type="url"
                          value={galleryForm.videoUrl}
                          onChange={(e) => setGalleryForm({ ...galleryForm, videoUrl: e.target.value })}
                          placeholder="https://..."
                          className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                        />
                      </label>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="flex-1 py-3 px-4 rounded-xl text-sm font-bold text-white bg-[#1DB954] hover:bg-emerald-600 cursor-pointer"
                    >
                      {editingGalleryId
                        ? lang === 'en'
                          ? 'Update Gallery Item'
                          : 'ग्यालेरी वस्तु अद्यावधिक गर्नुहोस्'
                        : lang === 'en'
                        ? 'Add Gallery Item'
                        : 'ग्यालेरीमा थप्नुहोस्'}
                    </button>
                    {editingGalleryId && (
                      <button
                        type="button"
                        onClick={resetGalleryForm}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-sky-500 hover:bg-sky-600 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        {lang === 'en' ? 'Cancel Edit' : 'सम्पादन रद्द गर्नुहोस्'}
                      </button>
                    )}
                  </div>
                </form>

                <div className={`lg:col-span-7 p-6 rounded-2xl border ${cardCls}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1DB954]">
                        {lang === 'en' ? 'Collection' : 'सङ्ग्रह'}
                      </span>
                      <h2 className="text-xl font-extrabold mt-1">
                        {lang === 'en' ? 'Gallery Items' : 'ग्यालेरी सूची'}
                      </h2>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                      {gallery.length} {lang === 'en' ? 'items' : 'वस्तु'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-5">
                    {[
                      'All',
                      'Events',
                      'Graphic Design',
                      'Digital Marketing',
                      'Media & IT',
                      'IT & Web',
                      'Public Speaking',
                      'Event Organizing',
                    ].map((category) => (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setGalleryFilter(category)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                          galleryFilter === category
                            ? 'bg-[#0056B3] text-white'
                            : isDark
                              ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {category === 'All' && lang === 'ne' ? 'सबै' : category}
                      </button>
                    ))}
                  </div>

                  {(() => {
                    const filteredItems = gallery.filter(
                      (item) => galleryFilter === 'All' || item.category === galleryFilter
                    );
                    return filteredItems.length === 0 ? (
                      <div className={`rounded-2xl border border-dashed p-8 text-center ${isDark ? 'border-slate-700 text-slate-400' : 'border-slate-300 text-slate-500'}`}>
                        {lang === 'en' ? 'No gallery items in this category.' : 'यस श्रेणीमा ग्यालेरी वस्तु छैन।'}
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                        <table className="w-full min-w-[900px] text-left text-sm">
                          <thead className={isDark ? 'bg-slate-950/70' : 'bg-slate-50'}>
                            <tr className={`text-xs uppercase tracking-wider ${muted}`}>
                              <th className="px-4 py-3 font-extrabold">S.N.</th>
                              <th className="px-4 py-3 font-extrabold">Image</th>
                              <th className="px-4 py-3 font-extrabold">Caption / Description</th>
                              <th className="px-4 py-3 font-extrabold">Category</th>
                              <th className="px-4 py-3 font-extrabold text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {filteredItems.map((item, index) => {
                              const mediaBadge =
                                item.mediaType === 'video'
                                  ? 'VIDEO'
                                  : item.photos?.length
                                    ? `${item.photos.length} PHOTO${item.photos.length === 1 ? '' : 'S'}`
                                    : item.imageUrl
                                      ? 'PHOTO'
                                      : 'GALLERY';
                              const thumbnail =
                                item.mediaType === 'video'
                                  ? item.videoFile?.url || item.videoUrl
                                  : item.photos?.[0]?.url || item.imageUrl;

                              return (
                                <tr
                                  key={item.id}
                                  className={isDark ? 'hover:bg-slate-950/50' : 'hover:bg-blue-50/40'}
                                >
                                  <td className="px-4 py-3 font-extrabold">{index + 1}</td>
                                  <td className="px-4 py-3">
                                    <div className={`relative h-16 w-24 overflow-hidden rounded-xl ${isDark ? 'bg-slate-900' : 'bg-slate-100'}`}>
                                      {item.mediaType === 'video' && thumbnail ? (
                                        <video src={thumbnail} muted preload="metadata" className="h-full w-full object-cover" />
                                      ) : item.mediaType !== 'video' ? (
                                        <AdminGalleryThumb item={item} />
                                      ) : (
                                        <div className="h-full w-full bg-gradient-to-br from-[#0056B3] to-[#1DB954]" />
                                      )}
                                      <span className="absolute left-1 top-1 rounded-full bg-[#0056B3] px-1.5 py-0.5 text-[9px] font-extrabold text-white shadow">
                                        {mediaBadge}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="max-w-xs px-4 py-3">
                                    <div className="font-bold">{lang === 'en' ? item.titleEn : item.titleNe}</div>
                                    <p className={`mt-1 line-clamp-2 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                      {lang === 'en'
                                        ? item.descriptionEn || item.subtitleEn
                                        : item.descriptionNe || item.subtitleNe}
                                    </p>
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="inline-block rounded-full bg-[#0056B3]/10 px-2.5 py-1 text-[10px] font-extrabold text-[#0056B3] dark:text-[#1DB954]">
                                      {item.badge || item.category}
                                    </span>
                                    <div className={`mt-1 text-[10px] font-bold ${muted}`}>
                                      {item.category}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="flex items-center justify-end gap-2">
                                      <button
                                        type="button"
                                        onClick={() => handleEditGallery(item)}
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-600 hover:bg-amber-500/20"
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                        {lang === 'en' ? 'Edit' : 'सम्पादन'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setGalleryViewer(item)}
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0056B3]/10 px-3 py-1.5 text-xs font-bold text-[#0056B3] hover:bg-[#0056B3]/20"
                                      >
                                        <Eye className="w-3.5 h-3.5" />
                                        {lang === 'en' ? 'View' : 'हेर्नुहोस्'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setGalleryDeleteTarget(item)}
                                        aria-label="Delete gallery item"
                                        className="rounded-lg p-2 text-rose-500 hover:bg-rose-500/15"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {galleryViewer && (
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Gallery media viewer"
                  className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
                  onClick={() => setGalleryViewer(null)}
                >
                  <div
                    className={`relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border shadow-2xl ${cardCls}`}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setGalleryViewer(null)}
                      aria-label="Close media viewer"
                      className={`absolute right-4 top-4 z-10 p-2 rounded-full shadow ${isDark ? 'bg-slate-800 text-white' : 'bg-white text-slate-700'}`}
                    >
                      <X className="w-5 h-5" />
                    </button>

                    <div className="p-6 sm:p-8">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#1DB954]">
                        {galleryViewer.category}
                      </span>
                      <h2 className="mt-2 pr-12 text-2xl sm:text-3xl font-extrabold">
                        {lang === 'en' ? galleryViewer.titleEn : galleryViewer.titleNe}
                      </h2>
                      <p className={`mt-2 text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {lang === 'en' ? galleryViewer.subtitleEn : galleryViewer.subtitleNe}
                      </p>

                      <div className="mt-6">
                        {galleryViewer.mediaType === 'video' ? (
                          <video
                            src={galleryViewer.videoFile?.url || galleryViewer.videoUrl}
                            controls
                            className="w-full max-h-[60vh] rounded-2xl bg-black"
                          />
                        ) : (
                          (() => {
                            const slides = [
                              ...(Array.isArray(galleryViewer.photos) ? galleryViewer.photos : []),
                              ...(galleryViewer.imageUrl
                                ? [{ url: galleryViewer.imageUrl, name: 'image-url' }]
                                : []),
                            ];
                            const slideCount = slides.length;
                            const goToSlide = (index) => {
                              const el = adminGalleryViewerRef.current;
                              if (!el) return;
                              const clamped = Math.max(0, Math.min(slideCount - 1, index));
                              el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
                              setGalleryViewerIndex(clamped);
                            };

                            if (!slideCount) {
                              return (
                                <div className="flex h-64 items-center justify-center rounded-2xl bg-slate-950 text-sm text-slate-400">
                                  {lang === 'en' ? 'No photos in this item.' : 'यस वस्तुमा फोटो छैन।'}
                                </div>
                              );
                            }

                            return (
                              <div>
                                <div className="relative">
                                  {slideCount > 1 && (
                                    <button
                                      type="button"
                                      aria-label="Previous photo"
                                      onClick={() => goToSlide(galleryViewerIndex - 1)}
                                      className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
                                    >
                                      <ArrowLeft className="w-4 h-4" />
                                    </button>
                                  )}
                                  <div
                                    ref={adminGalleryViewerRef}
                                    onScroll={(event) => {
                                      const el = event.currentTarget;
                                      if (el.clientWidth) {
                                        setGalleryViewerIndex(Math.round(el.scrollLeft / el.clientWidth));
                                      }
                                    }}
                                    className="flex snap-x snap-mandatory overflow-x-auto rounded-2xl bg-slate-950 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                                  >
                                    {slides.map((slide, index) => (
                                      <img
                                        key={`${slide.name || slide.url}-${index}`}
                                        src={slide.url}
                                        alt={`${galleryViewer.titleEn} ${index + 1}`}
                                        className="h-[55vh] w-full shrink-0 snap-center object-contain"
                                      />
                                    ))}
                                  </div>
                                  {slideCount > 1 && (
                                    <button
                                      type="button"
                                      aria-label="Next photo"
                                      onClick={() => goToSlide(galleryViewerIndex + 1)}
                                      className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
                                    >
                                      <ArrowRight className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                                {slideCount > 1 && (
                                  <div className="mt-3 flex items-center justify-center gap-1.5">
                                    {slides.map((_, index) => (
                                      <button
                                        key={index}
                                        type="button"
                                        aria-label={`Go to photo ${index + 1}`}
                                        onClick={() => goToSlide(index)}
                                        className={`h-1.5 rounded-full transition-all ${
                                          index === galleryViewerIndex ? 'w-5 bg-[#0056B3]' : 'w-1.5 bg-slate-400/50 hover:bg-slate-400'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })()
                        )}
                      </div>

                      <div className={`mt-6 rounded-2xl p-5 ${isDark ? 'bg-slate-950/70' : 'bg-slate-50'}`}>
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#0056B3]">
                          {lang === 'en' ? 'Description' : 'विवरण'}
                        </span>
                        <p className={`mt-2 whitespace-pre-wrap text-sm leading-7 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                          {lang === 'en'
                            ? galleryViewer.descriptionEn || galleryViewer.subtitleEn
                            : galleryViewer.descriptionNe || galleryViewer.subtitleNe}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'gallery' && galleryDeleteTarget && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
              <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardCls}`}>
                <h3 className="text-lg font-extrabold">
                  {lang === 'en' ? 'Delete gallery item?' : 'ग्यालेरी वस्तु हटाउने?'}
                </h3>
                <p className={`mt-2 text-sm ${muted}`}>
                  {lang === 'en'
                    ? `Are you sure you want to delete "${galleryDeleteTarget.titleEn || 'this item'}"? This will remove it from the public gallery.`
                    : `"${galleryDeleteTarget.titleEn || 'यो वस्तु'}" हटाउने निश्चित हुनुहुन्छ? यो सार्वजनिक ग्यालेरीबाट हटिनेछ।`}
                </p>
                <div className="mt-6 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setGalleryDeleteTarget(null)}
                    className="px-4 py-2.5 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {lang === 'en' ? 'Cancel' : 'रद्द गर्नुहोस्'}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDeleteGallery}
                    className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700"
                  >
                    {lang === 'en' ? 'Yes, Delete' : 'हो, हटाउनुहोस्'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 7. FOOTER & STATS EDITOR (English Only — Auto-Translated to Nepali) */}
          {activeTab === 'footer' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setLandingMeta((prev) => ({
                  ...prev,
                  footerDescNe: translateEnToNepali(prev.footerDescEn),
                  copyrightNe: translateEnToNepali(prev.copyrightEn),
                }));
                setContactContent((prev) => ({
                  ...prev,
                  officeNe: translateEnToNepali(prev.officeEn),
                  hoursNe: translateEnToNepali(prev.hoursEn),
                }));
                showToast(
                  lang === 'en'
                    ? 'Landing stats, footer & contact saved (Nepali auto-translated).'
                    : 'ल्यान्डिङ तथ्यांक, फुटर र सम्पर्क विवरण सुरक्षित गरियो।'
                );
              }}
              className={`p-6 rounded-2xl border space-y-4 ${cardCls}`}
            >
              <h2 className="text-lg font-extrabold text-[#0056B3] dark:text-[#1DB954]">
                {lang === 'en'
                  ? 'Landing Stats & Footer Editor'
                  : 'ल्यान्डिङ तथ्यांक र फुटर सम्पादन'}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Stat 1 Value</label>
                  <input
                    type="text"
                    value={landingMeta.stat1Val}
                    onChange={(e) => setLandingMeta({ ...landingMeta, stat1Val: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Stat 2 Value</label>
                  <input
                    type="text"
                    value={landingMeta.stat2Val}
                    onChange={(e) => setLandingMeta({ ...landingMeta, stat2Val: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Stat 3 Value</label>
                  <input
                    type="text"
                    value={landingMeta.stat3Val}
                    onChange={(e) => setLandingMeta({ ...landingMeta, stat3Val: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Stat 4 Value</label>
                  <input
                    type="text"
                    value={landingMeta.stat4Val}
                    onChange={(e) => setLandingMeta({ ...landingMeta, stat4Val: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">Footer Description</label>
                <textarea
                  rows={3}
                  value={landingMeta.footerDescEn}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLandingMeta((prev) => ({
                      ...prev,
                      footerDescEn: val,
                      footerDescNe: translateEnToNepali(val),
                    }));
                  }}
                  placeholder="Footer Description"
                  className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">Copyright Line</label>
                <input
                  type="text"
                  value={landingMeta.copyrightEn}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLandingMeta((prev) => ({
                      ...prev,
                      copyrightEn: val,
                      copyrightNe: translateEnToNepali(val),
                    }));
                  }}
                  placeholder="Copyright Line"
                  className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                />
              </div>

              <div className={`pt-4 border-t ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0056B3] dark:text-[#1DB954]">
                  {lang === 'en' ? 'Social Media Links' : 'सोसल मिडिया लिङ्कहरू'}
                </h3>
                <p className={`text-xs mt-1 ${muted}`}>
                  {lang === 'en'
                    ? 'Paste each public profile or contact URL.'
                    : 'प्रत्येक सार्वजनिक प्रोफाइल वा सम्पर्क URL टास्नुहोस्।'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { key: 'whatsappUrl', label: 'WhatsApp URL' },
                  { key: 'facebookUrl', label: 'Facebook URL' },
                  { key: 'gmailUrl', label: 'Gmail / Email URL' },
                  { key: 'linkedinUrl', label: 'LinkedIn URL' },
                  { key: 'tiktokUrl', label: 'TikTok URL' },
                  { key: 'twitterUrl', label: 'Twitter / X URL' },
                ].map((social) => (
                  <label key={social.key} className="block text-xs font-bold uppercase">
                    {social.label}
                    <input
                      type="text"
                      value={landingMeta[social.key]}
                      onChange={(event) =>
                        setLandingMeta((prev) => ({
                          ...prev,
                          [social.key]: event.target.value,
                        }))
                      }
                      placeholder="https://..."
                      className={`mt-1.5 w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                    />
                  </label>
                ))}
              </div>

              <div className={`pt-4 border-t ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0056B3] dark:text-[#1DB954]">
                  {lang === 'en' ? 'Contact Info' : 'सम्पर्क विवरण'}
                </h3>
                <p className={`text-xs mt-1 ${muted}`}>
                  {lang === 'en'
                    ? 'Phone, email, office address and working hours shown on the public Contact page.'
                    : 'सार्वजनिक सम्पर्क पृष्ठमा देखिने फोन, इमेल, कार्यालय ठेगाना र कार्य समय।'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    {lang === 'en' ? 'Phone / WhatsApp' : 'फोन / ह्वाट्सएप'}
                  </label>
                  <input
                    type="text"
                    value={contactContent.phone}
                    onChange={(e) => setContactContent({ ...contactContent, phone: e.target.value })}
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    {lang === 'en' ? 'Official Email' : 'आधिकारिक इमेल'}
                  </label>
                  <input
                    type="email"
                    value={contactContent.email}
                    onChange={(e) => setContactContent({ ...contactContent, email: e.target.value })}
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">Office Address</label>
                <input
                  type="text"
                  value={contactContent.officeEn}
                  onChange={(e) => {
                    const val = e.target.value;
                    setContactContent((prev) => ({
                      ...prev,
                      officeEn: val,
                      officeNe: translateEnToNepali(val),
                    }));
                  }}
                  placeholder="Office Address"
                  className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">Working Hours</label>
                <input
                  type="text"
                  value={contactContent.hoursEn}
                  onChange={(e) => {
                    const val = e.target.value;
                    setContactContent((prev) => ({
                      ...prev,
                      hoursEn: val,
                      hoursNe: translateEnToNepali(val),
                    }));
                  }}
                  placeholder="Working Hours"
                  className={`w-full px-3.5 py-2 rounded-xl text-sm border ${inputCls}`}
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#1DB954] hover:bg-emerald-600 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{lang === 'en' ? 'Save Stats & Footer' : 'तथ्यांक र फुटर सुरक्षित गर्नुहोस्'}</span>
              </button>
            </form>
          )}

        </main>
      </div>

      {showInquiryForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add inquiry"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setShowInquiryForm(false)}
        >
          <form
            onSubmit={handleAddInquiry}
            onClick={(event) => event.stopPropagation()}
            className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl ${cardCls}`}
          >
            <div className="relative p-5 sm:p-6 bg-[#0056B3] text-white rounded-t-3xl px-12 sm:px-16">
              <button
                type="button"
                onClick={() => setShowInquiryForm(false)}
                aria-label="Close add inquiry"
                className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white transition-colors hover:bg-white/25 sm:right-6 sm:top-6"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="text-center">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-100">
                  <MessageSquare className="w-4 h-4" />
                  {lang === 'en' ? 'Manual Lead Entry' : 'म्यानुअल लिड प्रविष्टि'}
                </span>
                <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                  {lang === 'en' ? 'Add New Inquiry' : 'नयाँ सन्देश थप्नुहोस्'}
                </h2>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block text-xs font-bold uppercase">
                  {lang === 'en' ? 'Customer Name *' : 'ग्राहकको नाम *'}
                  <input
                    type="text"
                    required
                    value={inquiryForm.name}
                    onChange={(event) =>
                      setInquiryForm((prev) => ({ ...prev, name: event.target.value }))
                    }
                    className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                  />
                </label>
                <label className="block text-xs font-bold uppercase">
                  {lang === 'en' ? 'Email *' : 'इमेल *'}
                  <input
                    type="email"
                    required
                    value={inquiryForm.email}
                    onChange={(event) =>
                      setInquiryForm((prev) => ({ ...prev, email: event.target.value }))
                    }
                    className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                  />
                </label>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block text-xs font-bold uppercase">
                  {lang === 'en' ? 'Phone *' : 'फोन *'}
                  <input
                    type="tel"
                    required
                    value={inquiryForm.phone}
                    onChange={(event) =>
                      setInquiryForm((prev) => ({ ...prev, phone: event.target.value }))
                    }
                    className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                  />
                </label>
                <label className="block text-xs font-bold uppercase">
                  {lang === 'en' ? 'Service *' : 'सेवा *'}
                  <select
                    value={inquiryForm.service}
                    onChange={(event) =>
                      setInquiryForm((prev) => ({ ...prev, service: event.target.value }))
                    }
                    className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                  >
                    {services.map((service) => (
                      <option key={service.id} value={service.titleEn}>
                        {service.titleEn}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block text-xs font-bold uppercase">
                {lang === 'en' ? 'Message' : 'सन्देश'}
                <textarea
                  rows={4}
                  value={inquiryForm.message}
                  onChange={(event) =>
                    setInquiryForm((prev) => ({ ...prev, message: event.target.value }))
                  }
                  className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border resize-none ${inputCls}`}
                />
              </label>

              <div className="grid sm:grid-cols-3 gap-4">
                <label className="block text-xs font-bold uppercase">
                  Status
                  <select
                    value={inquiryForm.status}
                    onChange={(event) =>
                      setInquiryForm((prev) => ({ ...prev, status: event.target.value }))
                    }
                    className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                  >
                    {['New', 'Contacted', 'Follow-up', 'Qualified', 'Converted', 'Closed'].map(
                      (status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      )
                    )}
                  </select>
                </label>
                <label className="block text-xs font-bold uppercase">
                  Priority
                  <select
                    value={inquiryForm.priority}
                    onChange={(event) =>
                      setInquiryForm((prev) => ({ ...prev, priority: event.target.value }))
                    }
                    className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                  >
                    {['Low', 'Medium', 'High'].map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block text-xs font-bold uppercase">
                    Follow-up Date
                    <input
                      type="date"
                      value={inquiryForm.followUpDate}
                      onChange={(event) =>
                        setInquiryForm((prev) => ({
                          ...prev,
                          followUpDate: event.target.value,
                        }))
                      }
                      className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                    />
                  </label>
                  <label className="block text-xs font-bold uppercase">
                    Follow-up Time
                    <input
                      type="time"
                      value={inquiryForm.followUpTime}
                      onChange={(event) =>
                        setInquiryForm((prev) => ({
                          ...prev,
                          followUpTime: event.target.value,
                        }))
                      }
                      className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border ${inputCls}`}
                    />
                  </label>
                </div>
              </div>

              <label className="block text-xs font-bold uppercase">
                CRM Notes
                <textarea
                  rows={3}
                  value={inquiryForm.notes}
                  onChange={(event) =>
                    setInquiryForm((prev) => ({ ...prev, notes: event.target.value }))
                  }
                  className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl text-sm border resize-none ${inputCls}`}
                />
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInquiryForm(false)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-bold border ${
                    isDark
                      ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {lang === 'en' ? 'Cancel' : 'रद्द गर्नुहोस्'}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#1DB954] hover:bg-emerald-600"
                >
                  <Plus className="w-4 h-4" />
                  {lang === 'en' ? 'Add Inquiry' : 'सन्देश थप्नुहोस्'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {selectedInquiry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Inquiry from ${selectedInquiry.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedInquiry(null)}
        >
          <div
            className={`w-full max-w-2xl overflow-hidden rounded-3xl border shadow-2xl ${
              isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative min-h-48 bg-gradient-to-r from-[#0056B3] via-blue-700 to-[#1DB954] px-6 py-7 text-white">
              <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-sm">
                <User className="w-3.5 h-3.5" />
                {lang === 'en' ? 'Customer Inquiry' : 'ग्राहकको सन्देश'}
              </span>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                aria-label="Close inquiry details"
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-700 shadow-md transition hover:scale-105 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex min-h-32 flex-col items-center justify-center pt-8 text-center">
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {selectedInquiry.name}
                </h2>
                <p className="mt-2 text-sm font-medium text-white/90 sm:text-base">
                  {selectedInquiry.service}
                </p>
              </div>
            </div>

            <div className="space-y-6 p-5 sm:p-7">
              <div className="grid gap-3 sm:grid-cols-2">
                <div
                  className={`flex items-center gap-3 rounded-2xl border p-4 shadow-sm ${
                    isDark ? 'border-slate-700 bg-slate-950/50' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0056B3]/10 text-[#0056B3] dark:text-blue-400">
                    <Mail className="w-5 h-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className={`block text-[10px] font-bold uppercase tracking-wider ${muted}`}>
                      {lang === 'en' ? 'Email' : 'इमेल'}
                    </span>
                    <a
                      href={`mailto:${selectedInquiry.email}`}
                      className="block truncate text-sm font-bold hover:underline"
                    >
                      {selectedInquiry.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyInquiryValue(selectedInquiry.email, lang === 'en' ? 'Email' : 'इमेल')
                    }
                    aria-label="Copy email"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-200 hover:text-[#0056B3] dark:hover:bg-slate-800"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>

                <a
                  href={`tel:${selectedInquiry.phone.replace(/[^+0-9]/g, '')}`}
                  className={`flex items-center gap-3 rounded-2xl border p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                    isDark ? 'border-slate-700 bg-slate-950/50' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1DB954]/10 text-[#1DB954]">
                    <Phone className="w-5 h-5" />
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-[10px] font-bold uppercase tracking-wider ${muted}`}>
                      {lang === 'en' ? 'Phone' : 'फोन'}
                    </span>
                    <span className="block text-sm font-bold hover:underline">
                      {selectedInquiry.phone}
                    </span>
                  </span>
                </a>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-slate-500" />
                  <span className={`text-xs font-extrabold uppercase tracking-wider ${muted}`}>
                    {lang === 'en' ? 'Full Message' : 'पूरा सन्देश'}
                  </span>
                </div>
                <div
                  className={`rounded-2xl border p-4 ${
                    isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <p className={`whitespace-pre-wrap text-sm leading-7 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                    {selectedInquiry.message || '-'}
                  </p>
                </div>
              </div>

              <div className={`flex items-center gap-2 text-xs font-medium ${muted}`}>
                <Clock className="w-4 h-4 text-slate-400" />
                <span>{selectedInquiry.time}</span>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
                <a
                  href={`mailto:${selectedInquiry.email}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0056B3] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
                >
                  <Mail className="w-4 h-4" />
                  {lang === 'en' ? 'Email Customer' : 'इमेल गर्नुहोस्'}
                </a>
                <a
                  href={`tel:${selectedInquiry.phone.replace(/[^+0-9]/g, '')}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1DB954] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-emerald-600 hover:shadow-lg"
                >
                  <Phone className="w-4 h-4" />
                  {lang === 'en' ? 'Call Customer' : 'फोन गर्नुहोस्'}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BLOG PREVIEW MODAL */}
      {previewBlog && (
        <div
          onClick={() => setPreviewBlog(null)}
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-w-3xl w-full max-h-[90vh] flex flex-col rounded-2xl border overflow-hidden shadow-2xl ${cardCls}`}
          >
            <div className="shrink-0 border-b border-slate-200 bg-white px-6 py-6 relative text-slate-900">
              <button
                type="button"
                onClick={() => setPreviewBlog(null)}
                aria-label="Close preview"
                className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                {previewBlog.category}
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-extrabold mt-2 leading-tight">
                {lang === 'en' ? previewBlog.titleEn : previewBlog.titleNe}
              </h3>
              <div className="flex flex-wrap items-center gap-3 text-xs mt-3 text-slate-500">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5" /> {previewBlog.author}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {previewBlog.date}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {previewBlog.readTime}
                </span>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto">
            {previewBlog.mediaType === 'video' &&
              (previewBlog.videoFile?.url || previewBlog.videoUrl) && (
                <div className="p-6 pb-0">
                  <video
                    src={
                      previewBlog.videoFile?.previewUrl ||
                      previewBlog.videoFile?.url ||
                      previewBlog.videoUrl
                    }
                    controls
                    className="w-full max-h-80 rounded-xl bg-black"
                  />
                </div>
              )}

            {previewBlog.mediaType !== 'video' &&
              (previewBlog.photos?.length || previewBlog.imageUrl) && (
                <div className="p-6 pb-0 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {previewBlog.photos?.map((photo, index) => (
                    <img
                      key={`${photo.name}-${index}`}
                      src={photo.url}
                      alt={`${previewBlog.titleEn} ${index + 1}`}
                      className="w-full max-h-80 rounded-xl object-contain bg-slate-950"
                    />
                  ))}
                  {previewBlog.imageUrl && (
                    <img
                      src={previewBlog.imageUrl}
                      alt={previewBlog.titleEn}
                      className="w-full max-h-80 rounded-xl object-contain bg-slate-950"
                    />
                  )}
                </div>
              )}

            <div
              className="p-6 sm:p-8 blog-article"
              dangerouslySetInnerHTML={{
                __html: blogContentToHtml(
                  lang === 'en' ? previewBlog.contentEn : previewBlog.contentNe
                ),
              }}
            />
            </div>

            <div
              className={`flex shrink-0 items-center justify-between gap-3 border-t px-6 py-4 ${
                isDark ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-slate-50'
              }`}
            >
              <p className={`text-xs ${muted}`}>
                {lang === 'en' ? 'Preview only — not published yet.' : 'पूर्वावलोकन मात्र — अझै प्रकाशित भएको छैन।'}
              </p>
              <button
                type="button"
                onClick={() => setPreviewBlog(null)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0056B3] px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
                {lang === 'en' ? 'Close Preview' : 'पूर्वावलोकन बन्द गर्नुहोस्'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
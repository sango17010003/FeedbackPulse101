import React, { Component, useEffect, useRef, useState } from 'react';
import {
  ShieldCheck, QrCode, Star, AlertTriangle, CheckCircle2, LogOut,
  Plus, Layers, CreditCard, Banknote, Smartphone, Clock,
  Lock, ExternalLink, Copy, Check, X, Building2, Sparkles, Edit3, Trash2,
  Download, UserCheck, ShieldAlert, RotateCcw, Instagram, MessageCircle, Youtube,
  User, BarChart3, RefreshCw, Globe, IndianRupee, Tag, Gift, HelpCircle, MessageSquareText,
  WifiOff
} from 'lucide-react';
import { supabase } from './supabaseClient';

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';
const OWNER_UPI_ID = '';

const RESTAURANT_BG_URL =
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=2074&q=80';

const PLANS_CATALOG_STORAGE_KEY = 'fp101_custom_plans_catalog_v1';

// Curated Survey Question Library across Business Categories (Owners pick any 3 or write up to 3 custom)
const QUESTION_LIBRARY = [
  // General & Hospitality
  { id: 'quality', category: 'General', en: 'Quality of Product / Service', hi: 'प्रोडक्ट / सर्विस की क्वालिटी', hinglish: 'Product / Service ki Quality', phraseEn: 'the quality here', phraseHi: 'यहाँ की क्वालिटी', phraseHinglish: 'yahan ki quality' },
  { id: 'staff', category: 'General', en: 'Staff Behavior & Speed', hi: 'स्टाफ का व्यवहार और सर्विस की स्पीड', hinglish: 'Staff ka Behaviour aur Service Speed', phraseEn: 'helpful and quick staff', phraseHi: 'स्टाफ का विनम्र व्यवहार और तेज़ सर्विस', phraseHinglish: 'staff ka polite behaviour aur fast service' },
  { id: 'cleanliness', category: 'General', en: 'Cleanliness & Overall Value', hi: 'साफ-सफाई और कुल मिलाकर अनुभव', hinglish: 'Safai (Cleanliness) aur Overall Value', phraseEn: 'cleanliness and fair pricing', phraseHi: 'साफ-सफाई और वाजिब दाम', phraseHinglish: 'cleanliness aur reasonable pricing' },
  { id: 'waiting', category: 'General', en: 'Waiting Time & Smooth Billing', hi: 'वेटिंग टाइम और आसान बिलिंग', hinglish: 'Waiting Time aur Smooth Billing', phraseEn: 'zero waiting hassle and smooth billing', phraseHi: 'बिना इंतज़ार के तेज़ और आसान बिलिंग', phraseHinglish: 'zero waiting hassle aur smooth billing' },
  // Food, Cafe & Restaurant
  { id: 'food_taste', category: 'Restaurant & Cafe', en: 'Food Taste & Freshness', hi: 'खाने का स्वाद और ताज़गी', hinglish: 'Khane ka Taste aur Freshness', phraseEn: 'fresh, flavorful food', phraseHi: 'ताज़ा और स्वादिष्ट खाना', phraseHinglish: 'fresh aur tasty khana' },
  { id: 'portion_menu', category: 'Restaurant & Cafe', en: 'Portion Size & Menu Variety', hi: 'क्वांटिटी और मेन्यू वैरायटी', hinglish: 'Portion Size aur Menu Variety', phraseEn: 'generous portions and good variety', phraseHi: 'भरपूर क्वांटिटी और बढ़िया मेन्यू', phraseHinglish: 'achhi quantity aur menu variety' },
  { id: 'ambience', category: 'Restaurant & Cafe', en: 'Ambience & Comfortable Seating', hi: 'माहौल और आरामदायक सिटिंग', hinglish: 'Ambience aur Comfortable Seating', phraseEn: 'a comfortable, welcoming atmosphere', phraseHi: 'शांत और आरामदायक माहौल', phraseHinglish: 'comfortable aur peaceful ambience' },
  { id: 'packaging', category: 'Restaurant & Cafe', en: 'Takeaway Packaging & Temperature', hi: 'पैकेजिंग और खाने की गर्माहट', hinglish: 'Takeaway Packaging aur Freshness', phraseEn: 'neat, spill-free packaging', phraseHi: 'साफ-सुथरी और बढ़िया पैकेजिंग', phraseHinglish: 'neat aur spill-free packaging' },
  // Salon, Spa & Wellness
  { id: 'stylist_skill', category: 'Salon & Spa', en: 'Stylist / Therapist Expertise', hi: 'स्टाइलिस्ट / थेरेपिस्ट का अनुभव', hinglish: 'Stylist / Therapist ki Expertise', phraseEn: 'skilled professionals who listen carefully', phraseHi: 'अनुभवी स्टाइलिस्ट और बढ़िया काम', phraseHinglish: 'experienced professionals aur badhiya kaam' },
  { id: 'hygiene_tools', category: 'Salon & Spa', en: 'Sanitized Tools & Hygiene', hi: 'सैनिटाइज़्ड टूल्स और हाइजीन', hinglish: 'Sanitized Tools aur Hygiene', phraseEn: 'spotless hygiene and fresh sanitized tools', phraseHi: 'पूरी साफ-सफाई और सैनिटाइज़्ड टूल्स', phraseHinglish: 'proper hygiene aur sanitized tools' },
  { id: 'products_used', category: 'Salon & Spa', en: 'Product Quality & Skin/Hair Care', hi: 'प्रोडक्ट क्वालिटी और केयर', hinglish: 'Product Quality aur Skin/Hair Care', phraseEn: 'genuine, gentle salon products', phraseHi: 'असली और सुरक्षित ब्यूटी प्रोडक्ट्स', phraseHinglish: 'genuine aur safe salon products' },
  // Clinic & Healthcare
  { id: 'doctor_care', category: 'Clinic & Healthcare', en: 'Doctor Attention & Clear Explanation', hi: 'डॉक्टर की सलाह और स्पष्ट जानकारी', hinglish: 'Doctor ki Advice aur Clear Explanation', phraseEn: 'patient, clear guidance from the doctor', phraseHi: 'डॉक्टर का ध्यानपूर्वक सुनना और सही सलाह देना', phraseHinglish: 'doctor ka patiently samjhana aur care' },
  { id: 'treatment_comfort', category: 'Clinic & Healthcare', en: 'Treatment Comfort & Relief', hi: 'इलाज में आराम और राहत', hinglish: 'Treatment Comfort aur Relief', phraseEn: 'gentle, reassuring treatment', phraseHi: 'आरामदायक और असरदार इलाज', phraseHinglish: 'comfortable aur effective treatment' },
  { id: 'clinic_hygiene', category: 'Clinic & Healthcare', en: 'Clinic Hygiene & Reception Support', hi: 'क्लिनिक की सफाई और रिसेप्शन सहयोग', hinglish: 'Clinic Hygiene aur Reception Support', phraseEn: 'a clean clinic and supportive reception team', phraseHi: 'साफ-सुथरा क्लिनिक और मददगार स्टाफ', phraseHinglish: 'clean clinic aur helpful reception staff' },
  // Retail, Electronics & Auto
  { id: 'product_collection', category: 'Retail & Showroom', en: 'Product Collection & Availability', hi: 'प्रोडक्ट कलेक्शन और उपलब्धता', hinglish: 'Product Collection aur Availability', phraseEn: 'a great collection with genuine stock', phraseHi: 'बढ़िया कलेक्शन और असली सामान', phraseHinglish: 'badhiya collection aur genuine stock' },
  { id: 'after_sales', category: 'Retail & Showroom', en: 'Guidance & After-Sales Support', hi: 'सही जानकारी और आफ्टर-सेल्स सपोर्ट', hinglish: 'Guidance aur After-Sales Support', phraseEn: 'honest guidance without pushy sales', phraseHi: 'सही मार्गदर्शन और भरोसेमंद सपोर्ट', phraseHinglish: 'honest guidance aur reliable support' },
];

const DEFAULT_STAND_QUESTIONS = [
  QUESTION_LIBRARY[0],
  QUESTION_LIBRARY[1],
  QUESTION_LIBRARY[2],
];

function normalizeStandQuestions(rawQuestions) {
  if (!Array.isArray(rawQuestions) || rawQuestions.length !== 3) {
    return DEFAULT_STAND_QUESTIONS;
  }
  return rawQuestions.map((item, idx) => {
    if (typeof item === 'string') {
      const found = QUESTION_LIBRARY.find((q) => q.id === item || q.en === item);
      if (found) return found;
      const cleanLabel = item.trim().slice(0, 90) || DEFAULT_STAND_QUESTIONS[idx].en;
      return {
        id: `custom_${idx}`,
        category: 'Custom',
        en: cleanLabel,
        hi: cleanLabel,
        hinglish: cleanLabel,
        phraseEn: cleanLabel.toLowerCase(),
        phraseHi: cleanLabel,
        phraseHinglish: cleanLabel,
      };
    }
    const labelEn = String(item?.en || DEFAULT_STAND_QUESTIONS[idx].en).trim().slice(0, 90);
    return {
      id: item?.id || `custom_${idx}`,
      category: item?.category || 'Custom',
      en: labelEn,
      hi: String(item?.hi || labelEn).trim().slice(0, 110),
      hinglish: String(item?.hinglish || labelEn).trim().slice(0, 110),
      phraseEn: String(item?.phraseEn || labelEn.toLowerCase()).trim().slice(0, 90),
      phraseHi: String(item?.phraseHi || labelEn).trim().slice(0, 110),
      phraseHinglish: String(item?.phraseHinglish || labelEn).trim().slice(0, 110),
    };
  });
}

// Pure helper to calculate duration in days, original price, bundle price, discount target, and final payable amounts
function computePlanMetrics({
  standPrice = 0,
  planAmount = 0,
  durationMonths = 3,
  bundlePrice = 0,
  discountTarget = 'ORIGINAL',
  discountType = 'FLAT',
  discountValue = 0,
  extraFreeMonth = false,
}) {
  const safeStandPrice = Math.max(0, Number(standPrice) || 0);
  const safePlanAmount = Math.max(0, Number(planAmount) || 0);
  const safeMonths = Math.max(1, Math.min(120, Math.round(Number(durationMonths) || 1)));
  const safeBundlePrice = Math.max(0, Number(bundlePrice) || 0);
  const safeDiscountVal = Math.max(0, Number(discountValue) || 0);

  const baseDays = safeMonths * 30;
  const bonusDays = extraFreeMonth ? 30 : 0;
  const totalDays = baseDays + bonusDays;

  const originalTotal = safeStandPrice + safePlanAmount;
  const effectiveTarget = discountTarget === 'BUNDLE' && safeBundlePrice > 0 ? 'BUNDLE' : 'ORIGINAL';
  const baseForDiscount = effectiveTarget === 'BUNDLE' ? safeBundlePrice : originalTotal;

  const rawDiscount =
    discountType === 'PERCENT'
      ? Math.round((baseForDiscount * Math.min(100, safeDiscountVal)) / 100)
      : safeDiscountVal;
  const appliedDiscount = Math.min(baseForDiscount, rawDiscount);

  const finalPrice =
    effectiveTarget === 'ORIGINAL' ? Math.max(0, originalTotal - appliedDiscount) : originalTotal;
  const finalBundlePrice =
    effectiveTarget === 'BUNDLE' ? Math.max(0, safeBundlePrice - appliedDiscount) : safeBundlePrice;

  return {
    standPrice: safeStandPrice,
    planAmount: safePlanAmount,
    durationMonths: safeMonths,
    baseDays,
    bonusDays,
    totalDays,
    bundlePrice: safeBundlePrice,
    finalBundlePrice,
    discountTarget: effectiveTarget,
    discountType,
    discountValue: safeDiscountVal,
    appliedDiscount,
    originalTotal,
    finalPrice,
    extraFreeMonth: Boolean(extraFreeMonth),
  };
}

function mapDbPlanRowToPlan(row) {
  if (!row) return null;
  const standPrice = Number(row.stand_price ?? row.standPrice ?? 0);
  const planAmount = Number(row.plan_amount ?? row.planAmount ?? 0);
  const durationMonths = Number(row.duration_months ?? row.durationMonths ?? 1);
  const baseDays = Number(row.base_days ?? row.baseDays ?? durationMonths * 30);
  const bonusDays = Number(row.bonus_days ?? row.bonusDays ?? 0);
  const totalDays = Number(row.total_days ?? row.totalDays ?? baseDays + bonusDays);
  const bundlePrice = Number(row.bundle_price ?? row.bundlePrice ?? 0);
  const finalBundlePrice = Number(row.final_bundle_price ?? row.finalBundlePrice ?? bundlePrice);
  const discountTarget = row.discount_target ?? row.discountTarget ?? 'ORIGINAL';
  const discountType = row.discount_type ?? row.discountType ?? 'FLAT';
  const discountValue = Number(row.discount_value ?? row.discountValue ?? 0);
  const appliedDiscount = Number(row.applied_discount ?? row.appliedDiscount ?? 0);
  const originalTotal = Number(row.original_total ?? row.originalTotal ?? standPrice + planAmount);
  const finalPrice = Number(row.final_price ?? row.finalPrice ?? originalTotal);
  const extraFreeMonth = Boolean(row.extra_free_month ?? row.extraFreeMonth ?? bonusDays >= 30);

  return {
    id: row.id,
    code: row.id,
    name: row.name,
    standPrice,
    planAmount,
    durationMonths,
    baseDays,
    bonusDays,
    totalDays,
    bundlePrice,
    finalBundlePrice,
    discountTarget,
    discountType,
    discountValue,
    appliedDiscount,
    originalTotal,
    finalPrice,
    extraFreeMonth,
    createdAt: row.created_at || row.createdAt || new Date().toISOString(),
  };
}

function getCachedPlansCatalog() {
  try {
    const raw = localStorage.getItem(PLANS_CATALOG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(mapDbPlanRowToPlan).filter(Boolean);
    }
  } catch {}
  return [];
}

function setCachedPlansCatalog(plansList) {
  try {
    localStorage.setItem(PLANS_CATALOG_STORAGE_KEY, JSON.stringify(plansList));
  } catch {}
}

async function fetchGlobalPlansCatalog() {
  try {
    const { data, error } = await supabase
      .from('subscription_plans')
      .select('id, name, stand_price, plan_amount, duration_months, base_days, bonus_days, total_days, bundle_price, final_bundle_price, discount_target, discount_type, discount_value, applied_discount, original_total, final_price, extra_free_month, created_at')
      .order('created_at', { ascending: false });
    if (!error && Array.isArray(data)) {
      const mapped = data.map(mapDbPlanRowToPlan).filter(Boolean);
      setCachedPlansCatalog(mapped);
      return mapped;
    }
  } catch {}
  return getCachedPlansCatalog();
}

function resolvePlanDetails(planType, planAmount, liveCatalog = null) {
  const catalog = Array.isArray(liveCatalog) ? liveCatalog : getCachedPlansCatalog();
  const matchedCatalog = catalog.find((p) => p.id === planType || p.code === planType);
  if (matchedCatalog) {
    const resolvedBundleFinal =
      matchedCatalog.finalBundlePrice !== undefined
        ? matchedCatalog.finalBundlePrice
        : matchedCatalog.bundlePrice || 0;
    return {
      id: matchedCatalog.id,
      label: matchedCatalog.name,
      months: matchedCatalog.durationMonths,
      days: matchedCatalog.totalDays,
      price: Number(planAmount) >= 0 && planAmount !== null ? Number(planAmount) : matchedCatalog.finalPrice,
      originalPrice: matchedCatalog.originalTotal,
      discountAmount: matchedCatalog.appliedDiscount,
      discountTarget: matchedCatalog.discountTarget || 'ORIGINAL',
      bundleOriginalPrice: matchedCatalog.bundlePrice || 0,
      bundlePrice: resolvedBundleFinal,
      extraFreeMonth: matchedCatalog.extraFreeMonth,
      badge: matchedCatalog.extraFreeMonth ? '+1 Month Free' : `${matchedCatalog.totalDays} Days`,
    };
  }
  if (typeof planType === 'string' && planType.startsWith('CUSTOM')) {
    const match = planType.match(/^CUSTOM_(\d+)D(?:_(.*))?$/);
    const days = match ? Math.max(1, Number(match[1])) : 30;
    const rawLabel = match && match[2] ? match[2].replace(/_/g, ' ') : `Custom (${days} Days)`;
    return {
      id: planType,
      label: rawLabel,
      months: Math.max(1, Math.round(days / 30)),
      days,
      price: Number(planAmount) >= 0 ? Number(planAmount) : 0,
      originalPrice: Number(planAmount) >= 0 ? Number(planAmount) : 0,
      discountAmount: 0,
      discountTarget: 'ORIGINAL',
      bundleOriginalPrice: 0,
      bundlePrice: 0,
      extraFreeMonth: false,
      badge: `${days} Days`,
    };
  }
  const legacyMap = {
    PLAN_3M: { label: '3 Months Plan', months: 3, days: 90, defaultPrice: 399 },
    PLAN_6M: { label: '6 Months Plan', months: 6, days: 180, defaultPrice: 699 },
    PLAN_12M: { label: '12 Months Plan', months: 12, days: 365, defaultPrice: 1199 },
    STAND_ONLY: { label: 'New Stand + 3M', months: 3, days: 90, defaultPrice: 799 },
  };
  if (legacyMap[planType]) {
    const leg = legacyMap[planType];
    const resolvedPrice = Number(planAmount) > 0 ? Number(planAmount) : leg.defaultPrice;
    return {
      id: planType,
      label: leg.label,
      months: leg.months,
      days: leg.days,
      price: resolvedPrice,
      originalPrice: resolvedPrice,
      discountAmount: 0,
      discountTarget: 'ORIGINAL',
      bundleOriginalPrice: 0,
      bundlePrice: 0,
      extraFreeMonth: false,
      badge: `${leg.days} Days`,
    };
  }
  return {
    id: planType || 'UNASSIGNED',
    label: planType || 'Custom Plan',
    months: 1,
    days: 30,
    price: Number(planAmount) >= 0 ? Number(planAmount) : 0,
    originalPrice: Number(planAmount) >= 0 ? Number(planAmount) : 0,
    discountAmount: 0,
    discountTarget: 'ORIGINAL',
    bundleOriginalPrice: 0,
    bundlePrice: 0,
    extraFreeMonth: false,
    badge: 'Active Plan',
  };
}

const SOCIAL_PREFIXES = {
  instagram: 'https://www.instagram.com/',
  whatsapp: 'https://wa.me/91',
  youtube: 'https://www.youtube.com/@',
};

function extractSocialHandle(fullUrl, platform) {
  const raw = (fullUrl || '').trim();
  if (!raw) return '';
  if (platform === 'instagram') {
    return raw
      .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
      .replace(/^@+/, '')
      .replace(/\/+$/, '');
  }
  if (platform === 'whatsapp') {
    const digits = raw
      .replace(/^https?:\/\/(wa\.me|api\.whatsapp\.com\/send\?phone=)\/?/i, '')
      .replace(/\D/g, '');
    return digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits.slice(-10);
  }
  if (platform === 'youtube') {
    return raw
      .replace(/^https?:\/\/(www\.)?youtube\.com\/@?/i, '')
      .replace(/^https?:\/\/youtu\.be\//i, '')
      .replace(/^@+/, '')
      .replace(/\/+$/, '');
  }
  return raw;
}

function buildSocialUrlFromHandle(inputVal, platform) {
  const clean = (inputVal || '').trim();
  if (!clean) return '';
  if (platform === 'instagram') {
    const handle = extractSocialHandle(clean, 'instagram').replace(/[^A-Za-z0-9_.\-]/g, '');
    return handle ? `${SOCIAL_PREFIXES.instagram}${handle}` : '';
  }
  if (platform === 'whatsapp') {
    const tenDigits = extractSocialHandle(clean, 'whatsapp').replace(/\D/g, '');
    if (tenDigits.length !== 10) return 'INVALID_WA_10_DIGITS';
    return `${SOCIAL_PREFIXES.whatsapp}${tenDigits}`;
  }
  if (platform === 'youtube') {
    const channel = extractSocialHandle(clean, 'youtube').replace(/[^A-Za-z0-9_.\-]/g, '');
    return channel ? `${SOCIAL_PREFIXES.youtube}${channel}` : '';
  }
  return '';
}

function sanitizeSocialUrl(rawUrl, platform) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return '';
    const host = parsed.hostname.toLowerCase();
    if (platform === 'instagram' && (host === 'instagram.com' || host === 'www.instagram.com')) {
      return parsed.href;
    }
    if (
      platform === 'whatsapp' &&
      (host === 'wa.me' || host === 'api.whatsapp.com' || host === 'chat.whatsapp.com')
    ) {
      return parsed.href;
    }
    if (
      platform === 'youtube' &&
      (host === 'youtube.com' || host === 'www.youtube.com' || host === 'youtu.be')
    ) {
      return parsed.href;
    }
  } catch {}
  return '';
}

const ALLOWED_GOOGLE_REVIEW_HOSTS = new Set([
  'search.google.com',
  'www.google.com',
  'google.com',
  'maps.google.com',
  'g.page',
  'maps.app.goo.gl',
]);

function normalizeSafeReviewUrl(rawInput) {
  const val = (rawInput || '').trim();
  if (!val) return '';
  if (val.startsWith('http://') || val.startsWith('https://')) {
    try {
      const parsed = new URL(val);
      if (parsed.protocol !== 'https:') return '';
      if (!ALLOWED_GOOGLE_REVIEW_HOSTS.has(parsed.hostname.toLowerCase())) return '';
      return parsed.href;
    } catch {
      return '';
    }
  }
  const cleanPlaceId = val.replace(/[^A-Za-z0-9_\-]/g, '');
  return cleanPlaceId ? `https://search.google.com/local/writereview?placeid=${cleanPlaceId}` : '';
}

const THEME = {
  card: 'rounded-3xl border border-white/25 bg-stone-950/90 backdrop-blur-2xl shadow-[0_25px_70px_rgba(0,0,0,0.88)] text-white',
  subCard: 'rounded-2xl border border-white/15 bg-stone-900/95 text-white',
  input: 'w-full px-3.5 py-2.5 rounded-xl border border-white/25 !bg-stone-900 !text-white placeholder-stone-400 text-sm focus:outline-none focus:border-amber-400',
  select: 'px-3 py-2 rounded-xl border border-white/25 !bg-stone-900 !text-white text-xs font-semibold',
  muted: 'text-stone-200',
  primaryBtn: 'bg-amber-400 hover:bg-amber-300 text-stone-950 font-extrabold shadow-lg transition',
  accentText: 'text-amber-300',
  dangerTitle: 'text-rose-300',
  dangerBtn: 'border border-rose-400/50 bg-rose-600/30 hover:bg-rose-600/45 text-rose-100 font-bold',
  badgePill: 'bg-amber-400/25 border border-amber-300/40 text-amber-200',
};

/* ==================== FAIL-SAFE ERROR BOUNDARY (PREVENTS WHITE SCREENS) ==================== */
class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error occurred.',
    };
  }

  componentDidCatch(_error, _info) {
    // Error captured safely in Fail-Safe UI without leaking stack traces to users
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-stone-950 text-white flex items-center justify-center p-4">
          <div className={`max-w-md w-full p-8 text-center space-y-4 ${THEME.card}`}>
            <div className="w-14 h-14 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-extrabold text-white">Fail-Safe Mode Active</h1>
            <p className={`text-xs leading-relaxed ${THEME.muted}`}>
              A temporary display error occurred. Your account and database records remain safe and untouched.
            </p>
            {import.meta.env.DEV && this.state.errorMessage && (
              <div className="p-3 rounded-xl bg-stone-900 border border-white/10 text-[11px] font-mono text-stone-300 break-words">
                {this.state.errorMessage}
              </div>
            )}
            <div className="flex gap-2 justify-center pt-2">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, errorMessage: '' })}
                className="px-4 py-2.5 rounded-xl border border-white/25 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold"
              >
                Retry View
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className={`px-4 py-2.5 rounded-xl text-xs ${THEME.primaryBtn}`}
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ==================== CLOUDFLARE TURNSTILE WIDGET (REF-STABILIZED) ==================== */
function TurnstileWidget({ onVerify, onExpire }) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const onVerifyRef = useRef(onVerify);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onVerifyRef.current = onVerify;
    onExpireRef.current = onExpire;
  }, [onVerify, onExpire]);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !containerRef.current) return;
    let cancelled = false;

    const renderWidget = () => {
      if (cancelled || !window.turnstile || !containerRef.current) return;
      if (widgetIdRef.current !== null) {
        try { window.turnstile.remove(widgetIdRef.current); } catch (_) {}
      }
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'dark',
        callback: (token) => onVerifyRef.current?.(token),
        'expired-callback': () => {
          onVerifyRef.current?.('');
          onExpireRef.current?.();
        },
        'error-callback': () => onVerifyRef.current?.(''),
      });
    };

    if (window.turnstile) {
      renderWidget();
    } else {
      const interval = setInterval(() => {
        if (window.turnstile) {
          clearInterval(interval);
          renderWidget();
        }
      }, 200);
      return () => { cancelled = true; clearInterval(interval); };
    }

    return () => {
      cancelled = true;
      if (widgetIdRef.current !== null && window.turnstile) {
        try { window.turnstile.remove(widgetIdRef.current); } catch (_) {}
      }
    };
  }, []);

  if (!TURNSTILE_SITE_KEY) return null;
  return <div ref={containerRef} className="flex justify-center my-2" />;
}

/* ==================== MAIN ROUTER & PERMANENT DARK RESTAURANT GLASS SHELL ==================== */
export default function App() {
  const [route, setRoute] = useState('home');
  const [standParam, setStandParam] = useState('');
  const [session, setSession] = useState(null);
  const [legalModal, setLegalModal] = useState(null);
  const [isOffline, setIsOffline] = useState(() => (typeof navigator !== 'undefined' ? !navigator.onLine : false));

  const [trackerChoice, setTrackerChoice] = useState(() => {
    try { return localStorage.getItem('fp101_tracker_consent') || ''; } catch { return ''; }
  });

  const handleTrackerDecision = (decision) => {
    const record = JSON.stringify({ choice: decision, timestamp: new Date().toISOString() });
    setTrackerChoice(record);
    try { localStorage.setItem('fp101_tracker_consent', record); } catch {}
  };

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      const path = window.location.pathname;
      if (path.startsWith('/r/')) {
        setRoute('rate');
        setStandParam(decodeURIComponent(path.replace('/r/', '').trim()));
      } else if (path.startsWith('/dashboard')) {
        setRoute('dashboard');
      } else {
        setRoute('home');
      }
    };
    syncRoute();
    window.addEventListener('popstate', syncRoute);

    supabase.auth.getSession().then(({ data }) => setSession(data.session)).catch(() => {});
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      window.removeEventListener('popstate', syncRoute);
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = legalModal ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [legalModal]);

  const navigate = (target, slug = '') => {
    const nextUrl = target === 'rate' ? `/r/${encodeURIComponent(slug)}` : target === 'dashboard' ? '/dashboard' : '/';
    if (window.location.pathname !== nextUrl) {
      window.history.pushState({}, '', nextUrl);
    }
    setStandParam(slug);
    setRoute(target);
    setLegalModal(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut({ scope: 'global' });
    navigate('home');
  };

  return (
    <AppErrorBoundary>
      <div
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          backgroundImage: `url('${RESTAURANT_BG_URL}')`,
        }}
        className="min-h-screen flex flex-col bg-stone-950 text-white bg-cover bg-center bg-fixed relative selection:bg-amber-400 selection:text-stone-950"
      >
        <div className="fixed inset-0 bg-gradient-to-b from-stone-950/[0.80] via-stone-950/[0.72] to-black/[0.86] backdrop-blur-[4px] pointer-events-none z-0" />

        {isOffline && (
          <div className="relative z-50 bg-amber-400 text-stone-950 text-xs font-extrabold px-4 py-2 flex items-center justify-center gap-2">
            <WifiOff className="w-4 h-4" />
            Offline / Fail-Safe Mode: Showing cached data. Please reconnect to submit feedback.
          </div>
        )}

        <header className="sticky top-0 z-40 border-b border-white/15 bg-stone-950/[0.88] backdrop-blur-2xl text-white">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('home')}
              title="Go to FeedbackPulse101 Home"
              className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-none"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-400 group-hover:bg-amber-300 text-stone-950 flex items-center justify-center shadow-md transition">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold tracking-tight text-base block leading-none text-white group-hover:text-amber-300 transition">
                  FeedbackPulse101
                </span>
                <span className={`text-[11px] font-medium ${THEME.muted}`}>Smart QR &amp; NFC Reputation</span>
              </div>
            </button>

            <div className="flex items-center gap-2.5">
              {session ? (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('dashboard')}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm ${THEME.primaryBtn}`}
                  >
                    Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    title="Sign Out All Devices"
                    className="p-2 rounded-xl border border-white/25 bg-stone-900 text-white hover:bg-stone-800"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className={`px-4 py-2 rounded-xl text-sm ${THEME.primaryBtn}`}
                >
                  Owner Sign In
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1">
          {route === 'home' && <HomePage onOpenSerial={(s) => navigate('rate', s)} />}
          {route === 'rate' && <GuestRatingPage slug={standParam} isOffline={isOffline} />}
          {route === 'dashboard' && <DashboardRouter session={session} onOpenLegal={setLegalModal} onGoHome={() => navigate('home')} />}
        </main>

        {!trackerChoice && (
          <div className="fixed bottom-4 inset-x-4 z-50 max-w-3xl mx-auto">
            <div className={`p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${THEME.card}`}>
              <div className="text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-white">
                  <ShieldCheck className={`w-4 h-4 ${THEME.accentText}`} /> Privacy &amp; Storage Notice (Zero Ad Trackers)
                </div>
                <p className={THEME.muted}>
                  We do <strong>not</strong> use advertising or analytics trackers. Only strictly necessary security &amp; login session storage is used when you sign in.
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleTrackerDecision('REJECTED_NON_ESSENTIAL')}
                  className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border border-white/30 bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition"
                >
                  Reject Non-Essential
                </button>
                <button
                  type="button"
                  onClick={() => handleTrackerDecision('ACCEPTED_ESSENTIAL')}
                  className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs ${THEME.primaryBtn}`}
                >
                  Accept Essential
                </button>
              </div>
            </div>
          </div>
        )}

        <footer className="relative z-10 border-t border-white/15 bg-stone-950/[0.92] backdrop-blur-2xl text-stone-200">
          <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
            <div className="grid sm:grid-cols-3 gap-8 text-xs">
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="flex items-center gap-2 text-left"
                >
                  <div className="w-7 h-7 rounded-lg bg-amber-400 text-stone-950 flex items-center justify-center">
                    <QrCode className="w-4 h-4" />
                  </div>
                  <span className="font-extrabold text-sm text-white">FeedbackPulse101</span>
                </button>
                <p className="text-stone-300 leading-relaxed">
                  Smart QR &amp; NFC Reputation Management for Restaurants, Retail Stores &amp; Clinics. MSME Registered Enterprise • Bhopal / Raisen, MP, India.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-[10px] font-bold">
                    DPDP Act 2023 Compliant
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200 text-[10px] font-bold">
                    SSL &amp; RLS Protected
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-extrabold text-white uppercase tracking-wider text-[11px]">Sales, Support &amp; Grievance</h4>
                <p className="text-stone-300">
                  <strong className="text-white">Phone / WhatsApp:</strong>{' '}
                  <a href="tel:+918827379677" className="text-amber-300 hover:underline font-bold">+91 8827379677</a>
                </p>
                <p className="text-stone-300">
                  <strong className="text-white">New Stand Orders &amp; Sales:</strong>{' '}
                  <a href="mailto:sales@feedbackpulse101.in" className="text-amber-300 hover:underline">sales@feedbackpulse101.in</a>
                </p>
                <p className="text-stone-300">
                  <strong className="text-white">Technical Support:</strong>{' '}
                  <a href="mailto:support@feedbackpulse101.in" className="text-amber-300 hover:underline">support@feedbackpulse101.in</a>
                </p>
                <p className="text-stone-300">
                  <strong className="text-white">DPDP Grievance Officer:</strong>{' '}
                  <a href="mailto:grievance@feedbackpulse101.in" className="text-amber-300 hover:underline">grievance@feedbackpulse101.in</a>
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-extrabold text-white uppercase tracking-wider text-[11px]">Policies &amp; Legal</h4>
                <div className="flex flex-col items-start gap-1.5 font-semibold text-stone-300">
                  <button type="button" onClick={() => setLegalModal('terms')} className="hover:text-amber-300 transition">
                    Terms &amp; Conditions
                  </button>
                  <button type="button" onClick={() => setLegalModal('privacy')} className="hover:text-amber-300 transition">
                    Privacy Policy &amp; Sub-Processors (DPDP 2023)
                  </button>
                  <button type="button" onClick={() => setLegalModal('refund')} className="hover:text-amber-300 transition">
                    Refund &amp; Cancellation Policy
                  </button>
                  <button type="button" onClick={() => setLegalModal('contact')} className="hover:text-amber-300 transition">
                    Contact &amp; Grievance Redressal
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-stone-400">
              <span>© {new Date().getFullYear()} FeedbackPulse101. All rights reserved.</span>
              <span>Zero Ad Trackers • 15-Day Account Recovery • Automated 15-Day Non-PII Owner Reports</span>
            </div>
          </div>
        </footer>

        {legalModal && <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />}
      </div>
    </AppErrorBoundary>
  );
}

/* ==================== 1. HOME PAGE ==================== */
function HomePage({ onOpenSerial }) {
  const [serial, setSerial] = useState('');
  const [catalog, setCatalog] = useState(() => getCachedPlansCatalog());

  useEffect(() => {
    fetchGlobalPlansCatalog().then((plans) => setCatalog(plans));
  }, []);

  const featuredBundlePlan = catalog.find((p) => (p.finalBundlePrice ?? p.bundlePrice) > 0);
  const featuredBundleDisplay = featuredBundlePlan
    ? (featuredBundlePlan.finalBundlePrice ?? featuredBundlePlan.bundlePrice)
    : 0;

  const handleOpen = (e) => {
    e.preventDefault();
    if (serial.trim()) onOpenSerial(serial.trim().toUpperCase());
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 sm:py-16 space-y-10">
      <div className={`p-8 sm:p-12 text-center max-w-3xl mx-auto space-y-5 ${THEME.card}`}>
        <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold ${THEME.badgePill}`}>
          <Sparkles className="w-3.5 h-3.5" /> Tap NFC or Scan QR • Instant Reputation Routing
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-white">
          Turn Happy Walk-Ins Into <span className={THEME.accentText}>5-Star Google Reviews</span>
        </h1>
        <p className={`text-sm sm:text-base max-w-xl mx-auto ${THEME.muted}`}>
          Delighted guests go straight to your Google Business review page with an AI-assisted review ready to paste. Unhappy guests share private feedback directly with the owner.
        </p>

        <form onSubmit={handleOpen} className="max-w-md mx-auto flex gap-2 pt-2">
          <input
            type="text"
            value={serial}
            onChange={(e) => setSerial(e.target.value)}
            placeholder="Enter Stand Serial (e.g. STAND3)"
            className={THEME.input}
          />
          <button type="submit" className={`px-5 py-2.5 rounded-xl text-sm shrink-0 ${THEME.primaryBtn}`}>
            Open Stand
          </button>
        </form>
      </div>

      <div className="grid sm:grid-cols-3 gap-5">
        {[
          { icon: Star, title: 'Smart Score Routing', desc: 'Custom 3-question 5-star survey routes happy guests to Google Reviews and private feedback to the owner.' },
          {
            icon: Layers,
            title: featuredBundleDisplay > 0
              ? `Multi-Floor Bundle Packs (₹${featuredBundleDisplay.toLocaleString('en-IN')})`
              : 'Flexible Custom & Multi-Floor Bundles',
            desc: 'Place stands at Reception, Tables & Billing—manage all stands in one unified owner dashboard.',
          },
          { icon: ShieldCheck, title: 'DPDP 2023 Compliant', desc: 'Zero ad trackers, encrypted PII storage, double-OTP parental verification, and 15-day account recovery.' },
        ].map((item, idx) => (
          <div key={idx} className={`p-6 space-y-2.5 ${THEME.card}`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${THEME.badgePill}`}>
              <item.icon className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-white">{item.title}</h3>
            <p className={`text-xs leading-relaxed ${THEME.muted}`}>{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 2. GUEST RATING PAGE (DYNAMIC QUESTIONS + 15-KEYWORD ROTATION + FAIL-SAFE) ==================== */
const GUEST_UI_TEXT = {
  en: {
    ratePrompt: 'Rate 3 quick questions below',
    aiHeader: 'Suggested Reviews (Tap to Auto-Fill & Copy)',
    refreshBtn: 'New 4 Reviews',
    copied: 'Copied!',
    placeholderLow: 'Tell us what went wrong so management can resolve it privately...',
    placeholderHigh: 'Tap any suggestion above or write your own review here (auto-copied for Google Reviews)...',
    copyAgain: 'Copy text again',
    submitting: 'Submitting...',
    rateAll: 'Rate All 3 Questions to Continue',
    submitLow: 'Submit Feedback',
    submitHigh: 'Copy Review & Continue to Google Maps',
    submitHighNoCopy: 'Continue to Google Maps',
    connectWith: 'Connect with',
    thankYouTitle: 'Thank You for Your Visit!',
    thankYouBody: (biz, stars) =>
      `We truly appreciate your honest review for ${biz} (${stars}/15 stars). Your feedback has been shared directly with the owner so we can improve your next experience.`,
    followUpLabel: 'Want the manager to reach out to resolve this? (Optional)',
    followUpPlaceholder: 'Phone or Email (optional)',
    sendBtn: 'Send',
    contactSent: 'Contact details sent privately to management!',
    closeDone: 'Feedback complete. You may now close this browser tab.',
    closeBtn: 'Close Page',
  },
  hi: {
    ratePrompt: 'नीचे दिए गए 3 आसान सवालों को रेट करें',
    aiHeader: 'रिव्यू सुझाव (चुनें और कॉपी करें)',
    refreshBtn: 'नए 4 रिव्यू',
    copied: 'कॉपी हो गया!',
    placeholderLow: 'हमें बताएं क्या कमी रही ताकि मैनेजमेंट तुरंत सुधार कर सके...',
    placeholderHigh: 'ऊपर दिए गए किसी भी सुझाव पर टैप करें या अपना अनुभव लिखें (Google Reviews के लिए अपने आप कॉपी होगा)...',
    copyAgain: 'दोबारा कॉपी करें',
    submitting: 'सबमिट हो रहा है...',
    rateAll: 'आगे बढ़ने के लिए तीनों सवालों को रेट करें',
    submitLow: 'फीडबैक सबमिट करें',
    submitHigh: 'रिव्यू कॉपी करें और Google Maps पर जाएं',
    submitHighNoCopy: 'Google Maps पर जाएं',
    connectWith: 'जुड़ें:',
    thankYouTitle: 'आपकी विज़िट के लिए धन्यवाद!',
    thankYouBody: (biz, stars) =>
      `${biz} के लिए आपके ईमानदार फीडबैक (${stars}/15 स्टार) के लिए बहुत-बहुत धन्यवाद। आपका संदेश सीधे ओनर को भेज दिया गया है ताकि अगली बार हम आपको और बेहतर सेवा दे सकें।`,
    followUpLabel: 'क्या आप चाहते हैं कि मैनेजर आपसे संपर्क करे? (वैकल्पिक)',
    followUpPlaceholder: 'फ़ोन नंबर या ईमेल (वैकल्पिक)',
    sendBtn: 'भेजें',
    contactSent: 'आपका संपर्क विवरण मैनेजमेंट को निजी रूप से भेज दिया गया है!',
    closeDone: 'फीडबैक पूरा हुआ। अब आप यह टैब बंद कर सकते हैं।',
    closeBtn: 'पेज बंद करें',
  },
  hinglish: {
    ratePrompt: 'Neeche diye gaye 3 quick questions ko rate karein',
    aiHeader: 'Suggested Reviews (Tap karein aur Auto-Copy karein)',
    refreshBtn: 'Naye 4 Reviews',
    copied: 'Copy ho gaya!',
    placeholderLow: 'Humein batayein kya kami rahi taaki management ise privately resolve kar sake...',
    placeholderHigh: 'Upar kisi bhi suggestion par tap karein ya apna review likhein (Google Reviews ke liye auto-copy hoga)...',
    copyAgain: 'Phir se copy karein',
    submitting: 'Submit ho raha hai...',
    rateAll: 'Aage badhne ke liye teeno questions rate karein',
    submitLow: 'Feedback Submit Karein',
    submitHigh: 'Review Copy Karein & Google Maps par Jayein',
    submitHighNoCopy: 'Google Maps par Jayein',
    connectWith: 'Connect karein:',
    thankYouTitle: 'Visit Karne Ke Liye Shukriya!',
    thankYouBody: (biz, stars) =>
      `${biz} ke liye aapke honest feedback (${stars}/15 stars) ka bahut-bahut shukriya. Aapka message directly owner ko bhej diya gaya hai taaki next time hum aur behtar service de sakein.`,
    followUpLabel: 'Kya aap chahte hain ki manager aapse contact kare? (Optional)',
    followUpPlaceholder: 'Phone ya Email (optional)',
    sendBtn: 'Bhejein',
    contactSent: 'Aapki contact details management ko privately bhej di gayi hain!',
    closeDone: 'Feedback complete ho gaya hai. Ab aap ye tab close kar sakte hain.',
    closeBtn: 'Page Close Karein',
  },
};

function buildHumanReviewPool(bizName, loc, lang, questionsList, rawKeywords = '', scores = [5, 5, 5]) {
  const qs = normalizeStandQuestions(questionsList);
  const keywords = String(rawKeywords || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean)
    .slice(0, 15);

  const rotatedKeywords = [...keywords];
  for (let i = rotatedKeywords.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [rotatedKeywords[i], rotatedKeywords[j]] = [rotatedKeywords[j], rotatedKeywords[i]];
  }

  const getKwPair = (offset) => {
    if (rotatedKeywords.length === 0) return { kw1: '', kw2: '' };
    const kw1 = rotatedKeywords[offset % rotatedKeywords.length];
    const kw2 =
      rotatedKeywords.length > 1
        ? rotatedKeywords[(offset + 1) % rotatedKeywords.length]
        : '';
    return { kw1, kw2: kw2 && kw2 !== kw1 ? kw2 : '' };
  };

  const ranked = qs
    .map((q, i) => ({ q, score: Number(scores[i]) || 5 }))
    .sort((a, b) => b.score - a.score);

  const place = loc ? ` in ${loc}` : '';
  const placeHi = loc ? ` (${loc})` : '';

  if (lang === 'hi') {
    const t1 = ranked[0].q.phraseHi;
    const t2 = ranked[1].q.phraseHi;
    const t3 = ranked[2].q.phraseHi;
    const kwLine = (offset) => {
      const { kw1, kw2 } = getKwPair(offset);
      return kw1 ? ` खासकर ${kw1}${kw2 ? ` और ${kw2}` : ''} वाकई बहुत पसंद आया।` : '';
    };
    return [
      `आज ${bizName}${placeHi} जाना हुआ और अनुभव सच में बहुत अच्छा रहा। ${t1} और ${t2} दोनों ही बढ़िया थे।${kwLine(0)} दोबारा ज़रूर आऊँगा।`,
      `${bizName} में आकर दिल खुश हो गया। यहाँ ${t1} पर पूरा ध्यान दिया जाता है और ${t3} भी बहुत अच्छा लगा।${kwLine(2)} मेरी तरफ़ से 5 स्टार!`,
      `अगर आप ${loc || 'इस एरिया'} में अच्छी जगह ढूंढ रहे हैं तो ${bizName} ज़रूर जाएं। ${t2} और ${t1} ने पूरा दिन बना दिया।${kwLine(4)}`,
      `${bizName}${placeHi} की सबसे अच्छी बात है ${t1}। साथ ही ${t2} भी बहुत बढ़िया रहा।${kwLine(6)} परिवार और दोस्तों के साथ आने लायक जगह है।`,
      `पहली बार ${bizName} आया था और अनुभव उम्मीद से भी बेहतर रहा। ${t1}, ${t2} और ${t3} — सब कुछ एकदम सही था।${kwLine(8)}`,
      `${bizName} का अनुभव वाकई यादगार रहा। ${t2} और ${t1} देखकर लगा कि यहाँ ग्राहकों का पूरा ख्याल रखा जाता है।${kwLine(10)}`,
    ];
  }

  if (lang === 'hinglish') {
    const t1 = ranked[0].q.phraseHinglish;
    const t2 = ranked[1].q.phraseHinglish;
    const t3 = ranked[2].q.phraseHinglish;
    const kwLine = (offset) => {
      const { kw1, kw2 } = getKwPair(offset);
      return kw1 ? ` Specially ${kw1}${kw2 ? ` aur ${kw2}` : ''} bahut pasand aaya.` : '';
    };
    return [
      `Aaj ${bizName}${placeHi} visit kiya aur experience kaafi accha raha. ${t1} aur ${t2} dono hi badhiya lage.${kwLine(0)} Next time phir zaroor aayenge.`,
      `${bizName} par aakar bahut accha laga. Yahan ${t1} par kaafi dhyan diya jata hai aur ${t3} bhi bilkul sahi tha.${kwLine(2)} Full 5 stars!`,
      `Agar aap ${loc || 'is area'} mein acchi jagah dekh rahe hain toh ${bizName} zaroor try karein. ${t2} aur ${t1} ne dil jeet liya.${kwLine(4)}`,
      `${bizName}${placeHi} ki sabse acchi baat hai ${t1}. Saath hi ${t2} bhi kaafi smooth raha.${kwLine(6)} Friends aur family ke liye best jagah hai.`,
      `First time ${bizName} aaya tha aur overall experience umeed se bhi better raha. ${t1} aur ${t3} dono zabardast the.${kwLine(8)}`,
      `${bizName} ka visit kaafi pleasant raha. ${t2} aur ${t1} dekh kar laga ki team har customer ka poora khayal rakhti hai.${kwLine(10)}`,
    ];
  }

  const t1 = ranked[0].q.phraseEn;
  const t2 = ranked[1].q.phraseEn;
  const t3 = ranked[2].q.phraseEn;
  const kwSnippet = (offset) => {
    const { kw1, kw2 } = getKwPair(offset);
    return kw1 ? ` Really enjoyed the ${kw1}${kw2 ? ` and ${kw2}` : ''} as well.` : '';
  };

  return [
    `Stopped by ${bizName}${place} today and had a really good experience. What stood out most was ${t1}, along with ${t2}.${kwSnippet(0)} Would gladly come back again.`,
    `Really happy with my visit to ${bizName}. You can tell they care about ${t1}, and ${t3} made the whole visit effortless.${kwSnippet(2)} Five stars from me.`,
    `If you're around ${loc || 'the area'}, ${bizName} is definitely worth a visit. I especially appreciated ${t2} and ${t1}.${kwSnippet(4)}`,
    `Had a great time at ${bizName}${place}. Everything felt well taken care of—especially ${t1} and ${t2}.${kwSnippet(6)} Easy 5-star recommendation.`,
    `Visited ${bizName} for the first time and came away genuinely impressed by ${t1} and ${t3}.${kwSnippet(8)} Will be recommending it to friends and family.`,
    `Smooth experience from start to finish at ${bizName}${place}. Loved ${t2}, and ${t1} really lived up to expectations.${kwSnippet(10)}`,
  ];
}

function pickFourRandomReviews(bizName, loc, lang, questionsList, rawKeywords, scores, excludeSet = new Set()) {
  const pool = buildHumanReviewPool(bizName, loc, lang, questionsList, rawKeywords, scores);
  const fresh = pool.filter((item) => !excludeSet.has(item));
  const source = fresh.length >= 4 ? fresh : pool;
  const shuffled = [...source];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, 4);
}

function GuestRatingPage({ slug, isOffline }) {
  const [stand, setStand] = useState(null);
  const [loading, setLoading] = useState(true);

  const [reviewLang, setReviewLang] = useState('en');
  const [aiSuggestions, setAiSuggestions] = useState([]);

  const [q1, setQ1] = useState(0);
  const [q2, setQ2] = useState(0);
  const [q3, setQ3] = useState(0);

  const [reviewText, setReviewText] = useState('');
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(null);
  const [copiedToast, setCopiedToast] = useState(false);

  const [contact, setContact] = useState('');
  const [lowScorePage, setLowScorePage] = useState(false);
  const [lastFeedbackId, setLastFeedbackId] = useState(null);
  const [privateSaved, setPrivateSaved] = useState(false);
  const [closedTabNotice, setClosedTabNotice] = useState(false);

  const [captchaToken, setCaptchaToken] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const loadStand = async () => {
      setLoading(true);
      try {
        const { data } = await supabase.rpc('get_public_stand_by_slug', { p_slug: slug });
        const resolved = Array.isArray(data) ? data[0] || null : data;
        setStand(resolved);
        if (resolved) {
          const activeQs = normalizeStandQuestions(resolved.survey_questions);
          setAiSuggestions(
            pickFourRandomReviews(resolved.business_name, resolved.location_label, 'en', activeQs, resolved.review_keywords, [5, 5, 5])
          );
        }
      } catch {
        setStand(null);
      }
      setLoading(false);
    };
    if (slug) loadStand();
  }, [slug]);

  const activeQuestions = normalizeStandQuestions(stand?.survey_questions);

  const regenerateWithScores = (nextScores, nextLang = reviewLang, excludePrev = false) => {
    if (!stand) return;
    const prevSet = excludePrev ? new Set(aiSuggestions) : new Set();
    const nextFour = pickFourRandomReviews(
      stand.business_name,
      stand.location_label,
      nextLang,
      activeQuestions,
      stand.review_keywords,
      nextScores,
      prevSet
    );
    setAiSuggestions(nextFour);
    setSelectedPresetIdx(null);
    return nextFour;
  };

  const handleStarClick = (questionIndex, starValue) => {
    const nextScores = [
      questionIndex === 0 ? starValue : q1 || 5,
      questionIndex === 1 ? starValue : q2 || 5,
      questionIndex === 2 ? starValue : q3 || 5,
    ];
    if (questionIndex === 0) setQ1(starValue);
    if (questionIndex === 1) setQ2(starValue);
    if (questionIndex === 2) setQ3(starValue);
    regenerateWithScores(nextScores, reviewLang, false);
  };

  const handleLanguageSwitch = (nextLang) => {
    if (nextLang === reviewLang) return;
    setReviewLang(nextLang);
    const currentScores = [q1 || 5, q2 || 5, q3 || 5];
    const nextFour = regenerateWithScores(currentScores, nextLang, false) || [];
    if (reviewText.trim()) {
      setReviewText(nextFour[0] || '');
      setSelectedPresetIdx(0);
    }
  };

  const handleShuffleReviews = () => {
    const currentScores = [q1 || 5, q2 || 5, q3 || 5];
    regenerateWithScores(currentScores, reviewLang, true);
  };

  const totalStars = Number(q1 || 0) + Number(q2 || 0) + Number(q3 || 0);
  const allAnswered = q1 > 0 && q2 > 0 && q3 > 0;
  const isLowRating = totalStars < 8;
  const ui = GUEST_UI_TEXT[reviewLang] || GUEST_UI_TEXT.en;

  const handleSelectPreset = async (text, idx) => {
    setSelectedPresetIdx(idx);
    setReviewText(text);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 3000);
    } catch {}
  };

  const copyReviewToClipboard = async (text) => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text.trim());
      setCopiedToast(true);
    } catch {}
  };

  const closePageSafely = () => {
    try {
      window.opener = null;
      window.open('', '_self');
      window.close();
    } catch {}
    try {
      window.history.replaceState(null, '', window.location.pathname);
    } catch {}
    setClosedTabNotice(true);
  };

  const recordFeedbackServerGated = async (rowPayload) => {
    try {
      const gateRes = await fetch('/api/submit-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...rowPayload,
          captchaToken,
        }),
      });
      if (gateRes.status !== 404 && gateRes.status !== 405) {
        const gateData = await gateRes.json().catch(() => ({}));
        if (!gateRes.ok) {
          return { error: { message: gateData.error || 'Unable to submit feedback right now.' }, id: null };
        }
        return { error: null, id: gateData.id || null };
      }
    } catch {
      if (isOffline) {
        return { error: { message: 'You appear to be offline. Please reconnect to the internet and tap Submit again.' }, id: null };
      }
      if (TURNSTILE_SITE_KEY) {
        return { error: { message: 'Security verification gate unreachable. Please check your connection and try again.' }, id: null };
      }
    }

    if (TURNSTILE_SITE_KEY) {
      return { error: { message: 'Server security verification endpoint unavailable.' }, id: null };
    }

    const { data, error } = await supabase.from('feedback_logs').insert(rowPayload).select('id').maybeSingle();
    return { error, id: data?.id || null };
  };

  const handleSurveySubmit = async (e) => {
    e.preventDefault();
    if (!allAnswered) {
      setErrorMsg('Please rate all 3 questions before continuing.');
      return;
    }
    if (TURNSTILE_SITE_KEY && !captchaToken) {
      setErrorMsg('Please complete the human verification check first.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    const lowScore = totalStars < 8;
    const topicLabels = activeQuestions.map((q) => q.en).join(' | ');
    const breakdownSummary = `[Q1:${q1}/5, Q2:${q2}/5, Q3:${q3}/5 | Total:${totalStars}/15 | Lang:${reviewLang.toUpperCase()} | Topics:${topicLabels}] ${reviewText.trim()}`;

    const { error, id } = await recordFeedbackServerGated({
      stand_id: stand.id,
      stand_slug: stand.stand_slug,
      rating_score: totalStars,
      feedback_text: breakdownSummary.slice(0, 1000),
      customer_contact: null,
      routed_to_google: !lowScore,
    });

    setSubmitting(false);

    if (error) {
      setCaptchaToken('');
      setErrorMsg(
        error.message.toLowerCase().includes('rate limit')
          ? 'Too many submissions. Please try again shortly.'
          : error.message || 'Unable to submit feedback right now.'
      );
      return;
    }

    if (lowScore) {
      setLastFeedbackId(id);
      setCaptchaToken('');
      setLowScorePage(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      await copyReviewToClipboard(reviewText);
      const safeTarget = normalizeSafeReviewUrl(stand.google_review_url);
      if (safeTarget) {
        setTimeout(() => {
          window.location.href = safeTarget;
        }, 700);
      }
    }
  };

  const saveFollowUpContact = async (e) => {
    e.preventDefault();
    if (!contact.trim()) {
      closePageSafely();
      return;
    }
    if (TURNSTILE_SITE_KEY && !lastFeedbackId) {
      setErrorMsg('Unable to attach contact details to this submission.');
      return;
    }
    if (TURNSTILE_SITE_KEY && !captchaToken) {
      setErrorMsg('Please complete the human verification check before sending contact details.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    const { error } = await recordFeedbackServerGated({
      follow_up_id: lastFeedbackId,
      stand_id: stand.id,
      stand_slug: stand.stand_slug,
      rating_score: totalStars || 1,
      feedback_text: `[Voluntary Follow-up | Total:${totalStars}/15] ${reviewText.trim()}`.slice(0, 1000),
      customer_contact: contact.trim().slice(0, 120),
      routed_to_google: false,
    });
    setSubmitting(false);
    if (!error) {
      setPrivateSaved(true);
    } else {
      setCaptchaToken('');
      setErrorMsg(error.message || 'Could not save contact details.');
    }
  };

  if (loading) return <div className="py-20 text-center text-sm text-white font-semibold">Loading survey...</div>;
  if (!stand || !stand.is_active) {
    return (
      <div className="max-w-md mx-auto my-16 px-4">
        <div className={`p-8 text-center space-y-2 ${THEME.card}`}>
          <AlertTriangle className={`w-8 h-8 mx-auto ${THEME.accentText}`} />
          <h2 className="font-bold text-lg text-white">Stand Inactive or Not Found</h2>
          <p className={`text-xs ${THEME.muted}`}>Please verify the QR serial code ({slug}) or contact the business.</p>
        </div>
      </div>
    );
  }

  const questionCards = [
    { label: `1. ${activeQuestions[0][reviewLang] || activeQuestions[0].en}`, value: q1 },
    { label: `2. ${activeQuestions[1][reviewLang] || activeQuestions[1].en}`, value: q2 },
    { label: `3. ${activeQuestions[2][reviewLang] || activeQuestions[2].en}`, value: q3 },
  ];

  const safeInstagram = sanitizeSocialUrl(stand.instagram_url, 'instagram');
  const safeWhatsapp = sanitizeSocialUrl(stand.whatsapp_url, 'whatsapp');
  const safeYoutube = sanitizeSocialUrl(stand.youtube_url, 'youtube');
  const hasSocialLinks = Boolean(safeInstagram || safeWhatsapp || safeYoutube);

  if (lowScorePage) {
    const canShowFollowUpForm = !privateSaved && (!TURNSTILE_SITE_KEY || Boolean(lastFeedbackId));
    return (
      <div className="max-w-md mx-auto my-10 px-4">
        <div className={`p-8 text-center space-y-5 ${THEME.card}`}>
          <div className="w-14 h-14 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-md">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-extrabold text-white">{ui.thankYouTitle}</h1>
            <p className={`text-xs sm:text-sm leading-relaxed ${THEME.muted}`}>
              {ui.thankYouBody(stand.business_name, totalStars)}
            </p>
          </div>

          {canShowFollowUpForm ? (
            <form onSubmit={saveFollowUpContact} className="space-y-2.5 text-left pt-2 border-t border-white/15">
              <label className={`block text-xs font-semibold ${THEME.muted}`}>{ui.followUpLabel}</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={120}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={ui.followUpPlaceholder}
                  className={THEME.input}
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className={`px-4 py-2 rounded-xl text-xs shrink-0 disabled:opacity-50 ${THEME.primaryBtn}`}
                >
                  {submitting ? '...' : ui.sendBtn}
                </button>
              </div>
              <TurnstileWidget onVerify={setCaptchaToken} />
              {errorMsg && <p className="text-[11px] font-bold text-rose-300">{errorMsg}</p>}
            </form>
          ) : privateSaved ? (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold">
              {ui.contactSent}
            </div>
          ) : null}

          <div className="pt-3 border-t border-white/15">
            {closedTabNotice ? (
              <div className="p-3 rounded-xl bg-stone-900 border border-white/15 text-stone-200 text-xs font-semibold">
                {ui.closeDone}
              </div>
            ) : (
              <button
                type="button"
                onClick={closePageSafely}
                className={`w-full py-3 px-4 rounded-xl text-xs ${THEME.primaryBtn}`}
              >
                {ui.closeBtn}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto my-8 px-4">
      <form onSubmit={handleSurveySubmit} className={`p-6 sm:p-8 space-y-5 ${THEME.card}`}>
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
          <span className={`text-[11px] font-bold inline-flex items-center gap-1 ${THEME.muted}`}>
            <Globe className="w-3.5 h-3.5 text-amber-300" /> Language
          </span>
          <div className="inline-flex rounded-xl border border-white/20 bg-stone-900 p-0.5 text-[11px] font-bold">
            {[
              { id: 'en', label: 'English' },
              { id: 'hi', label: 'हिंदी' },
              { id: 'hinglish', label: 'Hinglish' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleLanguageSwitch(opt.id)}
                className={`px-2.5 py-1 rounded-lg transition ${
                  reviewLang === opt.id
                    ? 'bg-amber-400 text-stone-950 font-extrabold'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="text-center space-y-1.5">
          <span className={`text-[11px] font-mono uppercase tracking-wider px-3 py-0.5 rounded-full font-bold ${THEME.badgePill}`}>
            {stand.stand_slug} {stand.location_label ? `• ${stand.location_label}` : ''}
          </span>
          <h1 className="text-2xl font-extrabold pt-1 text-white">{stand.business_name}</h1>
          <p className={`text-xs ${THEME.muted}`}>{ui.ratePrompt} ({totalStars}/15 Stars)</p>
        </div>

        <div className="space-y-3">
          {questionCards.map((q, idx) => (
            <div key={idx} className={`p-4 flex flex-col items-start gap-2.5 ${THEME.subCard}`}>
              <div className="w-full flex items-center justify-between">
                <span className="text-xs sm:text-sm font-bold text-white">{q.label}</span>
                <span className={`text-[11px] font-bold ${THEME.accentText}`}>{q.value}/5</span>
              </div>
              <div className="flex items-center gap-2.5">
                {[1, 2, 3, 4, 5].map((starNum) => (
                  <button
                    key={starNum}
                    type="button"
                    onClick={() => handleStarClick(idx, starNum)}
                    className="p-0.5 transition transform hover:scale-110"
                    aria-label={`${starNum} stars`}
                  >
                    <Star
                      className={`w-7 h-7 ${
                        starNum <= q.value ? 'fill-amber-400 text-amber-400' : 'text-stone-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2.5 pt-1">
          {!isLowRating && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className={`text-xs font-bold flex items-center gap-1.5 ${THEME.accentText}`}>
                  <Sparkles className="w-3.5 h-3.5" /> {ui.aiHeader}
                </label>
                <div className="flex items-center gap-2">
                  {copiedToast && (
                    <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1">
                      <Check className="w-3 h-3" /> {ui.copied}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleShuffleReviews}
                    className="px-2.5 py-1 rounded-lg border border-amber-300/40 bg-amber-400/15 hover:bg-amber-400/25 text-amber-200 text-[11px] font-bold inline-flex items-center gap-1 transition"
                  >
                    <RefreshCw className="w-3 h-3" /> {ui.refreshBtn}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {aiSuggestions.map((preset, idx) => (
                  <button
                    key={`${reviewLang}-${idx}`}
                    type="button"
                    onClick={() => handleSelectPreset(preset, idx)}
                    className={`text-left p-3 rounded-2xl border text-xs transition ${
                      selectedPresetIdx === idx
                        ? 'border-amber-300 bg-amber-400/25 text-white font-semibold'
                        : 'border-white/15 bg-stone-900/[0.95] hover:border-amber-300/60 text-stone-100'
                    }`}
                  >
                    “{preset}”
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="relative pt-1">
            <textarea
              rows={3}
              maxLength={1000}
              value={reviewText}
              onChange={(e) => { setReviewText(e.target.value); setSelectedPresetIdx(null); }}
              placeholder={isLowRating ? ui.placeholderLow : ui.placeholderHigh}
              className={THEME.input}
            />
            {reviewText.trim() && !isLowRating && (
              <button
                type="button"
                onClick={() => copyReviewToClipboard(reviewText)}
                className={`mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold hover:underline ${THEME.accentText}`}
              >
                <Copy className="w-3 h-3" /> {ui.copyAgain}
              </button>
            )}
          </div>
        </div>

        <TurnstileWidget onVerify={setCaptchaToken} />

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/25 border border-rose-400/40 text-rose-100 text-xs font-bold text-center">
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || !allAnswered}
          className={`w-full py-3.5 rounded-2xl text-sm disabled:opacity-45 ${THEME.primaryBtn}`}
        >
          {submitting
            ? ui.submitting
            : !allAnswered
            ? ui.rateAll
            : isLowRating
            ? ui.submitLow
            : reviewText.trim()
            ? ui.submitHigh
            : ui.submitHighNoCopy}
        </button>

        {hasSocialLinks && (
          <div className="pt-3 border-t border-white/15 flex flex-col gap-2.5">
            <span className={`text-[11px] font-semibold text-center ${THEME.muted}`}>
              {ui.connectWith} {stand.business_name}
            </span>

            {safeInstagram && (
              <a
                href={safeInstagram}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="w-full py-3 px-4 rounded-2xl border border-pink-400/40 bg-gradient-to-r from-pink-600/30 to-purple-600/30 hover:from-pink-600/45 hover:to-purple-600/45 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
              >
                <Instagram className="w-4 h-4 text-pink-300" /> Follow on Instagram
              </a>
            )}

            {safeWhatsapp && (
              <a
                href={safeWhatsapp}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="w-full py-3 px-4 rounded-2xl border border-emerald-400/40 bg-emerald-600/30 hover:bg-emerald-600/45 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
              >
                <MessageCircle className="w-4 h-4 text-emerald-300" /> Chat on WhatsApp
              </a>
            )}

            {safeYoutube && (
              <a
                href={safeYoutube}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="w-full py-3 px-4 rounded-2xl border border-red-400/40 bg-red-600/30 hover:bg-red-600/45 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
              >
                <Youtube className="w-4 h-4 text-red-300" /> Subscribe on YouTube
              </a>
            )}
          </div>
        )}
      </form>
    </div>
  );
}

/* ==================== 3. DASHBOARD ROUTER ==================== */
function DashboardRouter({ session, onOpenLegal, onGoHome }) {
  const [email, setEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(Array(8).fill(''));
  const [otpSent, setOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [verifyStage, setVerifyStage] = useState('idle');
  const [verifiedAt, setVerifiedAt] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [ageGroup, setAgeGroup] = useState('18_PLUS');
  const [parentEmail, setParentEmail] = useState('');
  const [parentOtpCode, setParentOtpCode] = useState('');
  const [parentOtpSent, setParentOtpSent] = useState(false);
  const [parentVerifiedAt, setParentVerifiedAt] = useState('');

  const [reloginNote, setReloginNote] = useState('');
  const [reloginRequestSent, setReloginRequestSent] = useState(false);
  const [reloginRequestBusy, setReloginRequestBusy] = useState(false);

  const inputRefs = useRef([]);

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [ownerFullName, setOwnerFullName] = useState('');

  const [tickTermsAt, setTickTermsAt] = useState('');
  const [tickPrivacyAt, setTickPrivacyAt] = useState('');
  const [tickAgeAt, setTickAgeAt] = useState('');
  const [tickMarketingAt, setTickMarketingAt] = useState('');

  const isUnder18Login = ageGroup === 'UNDER_18';

  const maskEmail = (raw) => {
    const [user, domain] = (raw || '').split('@');
    if (!domain) return raw;
    return `${user.slice(0, 2)}***@${domain}`;
  };

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setInterval(() => setResendTimer((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearInterval(t);
  }, [resendTimer]);

  const checkServerAdminStatus = async () => {
    try {
      const { data: rpcAdmin, error } = await supabase.rpc('is_current_user_admin');
      if (!error) return Boolean(rpcAdmin);
    } catch {}
    return false;
  };

  const fetchDecryptedOwnerProfile = async () => {
    try {
      const { data: rpcRows, error } = await supabase.rpc('get_my_decrypted_profile');
      if (!error && rpcRows) {
        return Array.isArray(rpcRows) ? rpcRows[0] || null : rpcRows;
      }
    } catch {}
    return null;
  };

  useEffect(() => {
    if (!session) {
      setProfile(null);
      return;
    }
    const fetchProfile = async () => {
      setProfileLoading(true);
      const serverIsAdmin = await checkServerAdminStatus();
      let data = await fetchDecryptedOwnerProfile();

      if (!data) {
        await supabase
          .from('owner_profiles')
          .upsert({ id: session.user.id, email: session.user.email }, { onConflict: 'id' });
        data = await fetchDecryptedOwnerProfile();
      }

      if (!data) {
        setProfile({
          id: session.user.id,
          email: maskEmail(session.user.email),
          is_super_admin: serverIsAdmin,
          account_status: 'ACTIVE',
        });
      } else {
        const resolvedProfile = {
          ...data,
          email: data.email || maskEmail(session.user.email),
          is_super_admin: Boolean(data.is_super_admin || serverIsAdmin),
        };
        setProfile(resolvedProfile);
        if (resolvedProfile.account_status === 'PENDING_DELETION_15D') {
          const { data: existingReq } = await supabase
            .from('account_relogin_requests')
            .select('id')
            .ilike('owner_email', session.user.email)
            .eq('status', 'PENDING_APPROVAL')
            .maybeSingle();
          if (existingReq) setReloginRequestSent(true);
        }
      }
      setProfileLoading(false);
    };
    fetchProfile();
  }, [session]);

  const requestOtpViaServerGate = async (targetEmail) => {
    const cleanTarget = targetEmail.trim().toLowerCase();
    const redirectUrl = `${window.location.origin}/dashboard`;

    try {
      const gateRes = await fetch('/api/auth-gate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanTarget,
          turnstileToken: captchaToken,
          redirectTo: redirectUrl,
        }),
      });
      if (gateRes.status !== 404 && gateRes.status !== 405) {
        const gateData = await gateRes.json().catch(() => ({}));
        if (!gateRes.ok) {
          return { error: { message: gateData.error || gateData.msg || 'Server verification failed.' } };
        }
        return { error: null };
      }
    } catch {
      if (TURNSTILE_SITE_KEY) {
        return { error: { message: 'Security verification gate unreachable. Please check your connection and try again.' } };
      }
    }

    if (TURNSTILE_SITE_KEY) {
      return { error: { message: 'Server security gate required for OTP dispatch.' } };
    }

    return supabase.auth.signInWithOtp({
      email: cleanTarget,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: redirectUrl,
      },
    });
  };

  const sendOtp = async (e) => {
    if (e) e.preventDefault();
    if (resendTimer > 0) return;
    if (TURNSTILE_SITE_KEY && !captchaToken) {
      setAuthError('Please complete the human verification check first.');
      return;
    }
    if (isUnder18Login) {
      if (!parentEmail.trim() || parentEmail.trim().toLowerCase() === email.trim().toLowerCase()) {
        setAuthError('Please enter a valid Parent/Guardian email address different from your own.');
        return;
      }
    }

    setAuthError('');
    setLoading(true);

    const { error } = await requestOtpViaServerGate(email);

    if (error) {
      setLoading(false);
      setCaptchaToken('');
      setAuthError(
        error.message.toLowerCase().includes('rate')
          ? 'Email rate limit reached in Supabase/Resend. Please wait 60 seconds and check your Spam folder.'
          : error.message
      );
      return;
    }

    if (isUnder18Login && parentEmail.trim()) {
      const { error: parentErr } = await requestOtpViaServerGate(parentEmail);
      if (parentErr) {
        setLoading(false);
        setCaptchaToken('');
        setAuthError(`Parent OTP error: ${parentErr.message}`);
        return;
      }
      setParentOtpSent(true);
    }

    setLoading(false);
    setOtpSent(true);
    setOtpDigits(Array(8).fill(''));
    setVerifyStage('idle');
    setResendTimer(60);
    setCaptchaToken('');
    setTimeout(() => inputRefs.current[0]?.focus(), 150);
  };

  const submitEightDigitCode = async (codeStr) => {
    if (codeStr.length !== 8 || verifyStage === 'verifying') return;
    if (isUnder18Login && parentOtpCode.trim().length < 8) {
      setAuthError('Please also enter the 8-digit Parent/Guardian OTP code below before verifying.');
      return;
    }

    setAuthError('');
    setVerifyStage('verifying');
    setLoading(true);

    if (isUnder18Login) {
      const { error: pErr } = await supabase.auth.verifyOtp({
        email: parentEmail.trim().toLowerCase(),
        token: parentOtpCode.trim(),
        type: 'email',
      });
      if (pErr) {
        setLoading(false);
        setVerifyStage('idle');
        setParentVerifiedAt('');
        setAuthError('Invalid or expired Parent/Guardian 8-digit OTP code.');
        return;
      }
      setParentVerifiedAt(new Date().toISOString());
    }

    const { data, error } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: codeStr,
      type: 'email',
    });

    setLoading(false);
    if (error) {
      setVerifyStage('idle');
      setOtpDigits(Array(8).fill(''));
      setCaptchaToken('');
      setParentVerifiedAt('');
      setAuthError('Invalid or expired 8-digit code. Please check your inbox or request a fresh code below.');
    } else {
      const nowIso = new Date().toISOString();
      setVerifiedAt(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
      setVerifyStage('verified');

      if (isUnder18Login && data?.user) {
        await supabase.from('owner_profiles').upsert({
          id: data.user.id,
          email: email.trim().toLowerCase(),
          is_under_18: true,
          parent_email: parentEmail.trim().toLowerCase(),
          parent_verified_at: nowIso,
        }, { onConflict: 'id' });
        await supabase.from('consent_audit_logs').insert({
          user_id: data.user.id,
          user_email: maskEmail(email.trim().toLowerCase()),
          consent_type: `PARENTAL_DOUBLE_OTP:${maskEmail(parentEmail.trim().toLowerCase())}`,
          granted: true,
          recorded_at: nowIso,
        });
      }

      setTimeout(() => setVerifyStage('confirmed'), 1100);
    }
  };

  const handleDigitChange = (idx, val) => {
    const clean = val.replace(/\D/g, '');
    if (!clean) {
      const next = [...otpDigits];
      next[idx] = '';
      setOtpDigits(next);
      return;
    }
    if (clean.length > 1) {
      const chars = clean.slice(0, 8).split('');
      const next = Array(8).fill('');
      chars.forEach((c, i) => { next[i] = c; });
      setOtpDigits(next);
      const focusIdx = Math.min(7, chars.length);
      inputRefs.current[focusIdx]?.focus();
      if (chars.length === 8 && (!isUnder18Login || parentOtpCode.length === 8)) {
        submitEightDigitCode(next.join(''));
      }
      return;
    }
    const next = [...otpDigits];
    next[idx] = clean;
    setOtpDigits(next);
    if (idx < 7) inputRefs.current[idx + 1]?.focus();
    const joined = next.join('');
    if (joined.length === 8 && !next.includes('') && (!isUnder18Login || parentOtpCode.length === 8)) {
      submitEightDigitCode(joined);
    }
  };

  const handleDigitKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const submitReloginPermissionRequest = async (e) => {
    e.preventDefault();
    setAuthError('');
    setReloginRequestBusy(true);
    const { error } = await supabase.from('account_relogin_requests').insert({
      user_id: session.user.id,
      owner_email: session.user.email.trim().toLowerCase(),
      payment_note: reloginNote.trim() || 'Requested service reactivation within 15-day recovery window',
      status: 'PENDING_APPROVAL',
    });
    setReloginRequestBusy(false);
    if (error) {
      setAuthError(error.message || 'Could not submit re-login request. Please try again.');
      return;
    }
    setReloginRequestSent(true);
  };

  const acceptLegalTerms = async (e) => {
    e.preventDefault();
    if (!tickTermsAt || !tickPrivacyAt || !tickAgeAt) return;
    setLoading(true);
    setAuthError('');

    const serverIsAdmin = await checkServerAdminStatus();

    const { error } = await supabase
      .from('owner_profiles')
      .upsert({
        id: session.user.id,
        email: session.user.email,
        full_name: ownerFullName.trim() || null,
        terms_accepted_at: tickTermsAt,
        privacy_accepted_at: tickPrivacyAt,
        age_verified_at: tickAgeAt,
        age_confirmed: true,
        marketing_consent: Boolean(tickMarketingAt),
        marketing_consent_at: tickMarketingAt || null,
      }, { onConflict: 'id' });

    if (error) {
      setLoading(false);
      setAuthError(error.message || 'Could not record consent timestamps. Please try again.');
      return;
    }

    const maskedAuditEmail = maskEmail(session.user.email);
    const auditRows = [
      { user_id: session.user.id, user_email: maskedAuditEmail, consent_type: 'TERMS_AND_CONDITIONS', granted: true, recorded_at: tickTermsAt },
      { user_id: session.user.id, user_email: maskedAuditEmail, consent_type: 'PRIVACY_POLICY_DPDP2023', granted: true, recorded_at: tickPrivacyAt },
      { user_id: session.user.id, user_email: maskedAuditEmail, consent_type: profile?.is_under_18 ? 'AGE_UNDER_18_PARENT_VERIFIED' : 'AGE_18_PLUS_CONFIRMED', granted: true, recorded_at: tickAgeAt },
      { user_id: session.user.id, user_email: maskedAuditEmail, consent_type: 'MARKETING_COMMUNICATIONS', granted: Boolean(tickMarketingAt), recorded_at: tickMarketingAt || new Date().toISOString() },
    ];
    await supabase.from('consent_audit_logs').insert(auditRows);

    const refreshed = await fetchDecryptedOwnerProfile();
    setLoading(false);

    setProfile({
      ...(refreshed || profile || {}),
      id: session.user.id,
      email: refreshed?.email || maskedAuditEmail,
      full_name: refreshed?.full_name || ownerFullName.trim() || null,
      terms_accepted_at: tickTermsAt,
      privacy_accepted_at: tickPrivacyAt,
      age_verified_at: tickAgeAt,
      is_super_admin: Boolean(refreshed?.is_super_admin || profile?.is_super_admin || serverIsAdmin),
    });
  };

  if (!session || verifyStage === 'verified' || verifyStage === 'confirmed') {
    const joinedCode = otpDigits.join('');
    return (
      <div className="min-h-[calc(100vh-8rem)] w-full flex items-center justify-center px-4 py-12">
        <div className={`w-full max-w-md p-6 sm:p-8 space-y-6 transition-all duration-500 ${THEME.card}`}>
          {verifyStage === 'confirmed' ? (
            <div className="text-center space-y-5 py-2">
              <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-md">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-extrabold tracking-tight text-white">You&apos;re verified</h2>
                <p className={`text-xs leading-relaxed ${THEME.muted}`}>
                  Your email is confirmed and this browser is now trusted. Welcome back.
                </p>
              </div>

              <div className="space-y-2.5 text-left">
                <div className={`p-3.5 flex items-center gap-3 ${THEME.subCard}`}>
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${THEME.badgePill}`}>
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Email confirmed</div>
                    <div className={`text-[11px] ${THEME.muted}`}>{maskEmail(email || session?.user?.email)}</div>
                  </div>
                </div>

                {parentVerifiedAt && (
                  <div className={`p-3.5 flex items-center gap-3 ${THEME.subCard}`}>
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${THEME.badgePill}`}>
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Parent / Guardian Double-OTP Verified</div>
                      <div className={`text-[11px] ${THEME.muted}`}>{maskEmail(parentEmail)} • Recorded</div>
                    </div>
                  </div>
                )}

                <div className={`p-3.5 flex items-center gap-3 ${THEME.subCard}`}>
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Device trusted</div>
                    <div className={`text-[11px] ${THEME.muted}`}>Verified at {verifiedAt || 'just now'} • RLS Active</div>
                  </div>
                </div>
              </div>

              <button type="button" onClick={() => setVerifyStage('idle')} className={`w-full py-3.5 rounded-2xl text-sm ${THEME.primaryBtn}`}>
                Continue →
              </button>
            </div>
          ) : !otpSent ? (
            <form onSubmit={sendOtp} className="space-y-4">
              <div className="text-center space-y-2">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto ${THEME.badgePill}`}>
                  <QrCode className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-extrabold tracking-tight text-white">Owner &amp; Admin Portal</h2>
                <p className={`text-xs ${THEME.muted}`}>
                  Enter your registered email &amp; select your age group to receive an 8-digit PIN
                </p>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-rose-500/25 border border-rose-400/40 text-rose-100 text-xs text-center font-bold">
                  {authError}
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold mb-1 text-white">Registered Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@yourrestaurant.com"
                    className={`${THEME.input} py-3 rounded-2xl`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-white">Select Your Age Group</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAgeGroup('18_PLUS')}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                        ageGroup === '18_PLUS'
                          ? 'border-amber-300 bg-amber-400/25 text-amber-200 ring-1 ring-amber-300'
                          : 'border-white/20 bg-stone-900 text-stone-300'
                      }`}
                    >
                      18 Years or Older
                    </button>
                    <button
                      type="button"
                      onClick={() => setAgeGroup('UNDER_18')}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                        ageGroup === 'UNDER_18'
                          ? 'border-amber-300 bg-amber-400/25 text-amber-200 ring-1 ring-amber-300'
                          : 'border-white/20 bg-stone-900 text-stone-300'
                      }`}
                    >
                      Below 18 (Parent OTP)
                    </button>
                  </div>
                </div>

                {isUnder18Login && (
                  <div className="space-y-1.5">
                    <label className={`block text-xs font-bold ${THEME.accentText}`}>
                      Parent / Legal Guardian Email (Double 8-Digit OTP Required)
                    </label>
                    <input
                      type="email"
                      required
                      value={parentEmail}
                      onChange={(e) => setParentEmail(e.target.value)}
                      placeholder="parent.guardian@email.com"
                      className={`${THEME.input} py-3 rounded-2xl`}
                    />
                  </div>
                )}

                <TurnstileWidget onVerify={setCaptchaToken} />
              </div>

              <button
                type="submit"
                disabled={loading || resendTimer > 0}
                className={`w-full py-3.5 rounded-2xl text-sm disabled:opacity-60 ${THEME.primaryBtn}`}
              >
                {loading
                  ? 'Sending 8-Digit Code...'
                  : isUnder18Login
                  ? 'Send Double OTPs (Owner + Parent)'
                  : 'Send 8-Digit Verification Code'}
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              <div className="text-center space-y-2">
                <div className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center ${THEME.badgePill}`}>
                  {verifyStage === 'verified' ? <Check className="w-6 h-6 stroke-[3]" /> : <Lock className="w-5 h-5" />}
                </div>
                <h2 className="text-2xl font-extrabold tracking-tight text-white">Check your inbox</h2>
                <p className={`text-xs ${THEME.muted}`}>
                  Enter the 8-digit code sent to <strong className="text-white">{maskEmail(email)}</strong>
                </p>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-rose-500/25 border border-rose-400/40 text-rose-100 text-xs text-center font-bold">
                  {authError}
                </div>
              )}

              <div className="grid grid-cols-8 gap-1.5 sm:gap-2 w-full pt-1">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (inputRefs.current[idx] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    value={digit}
                    disabled={verifyStage === 'verifying' || verifyStage === 'verified'}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                    className="h-12 sm:h-14 w-full rounded-xl text-center font-mono text-base sm:text-xl font-extrabold border bg-stone-900 border-white/30 text-white focus:border-amber-300 focus:outline-none"
                  />
                ))}
              </div>

              {isUnder18Login && parentOtpSent && (
                <div className={`p-3.5 space-y-2 ${THEME.subCard}`}>
                  <label className={`block text-xs font-bold ${THEME.accentText}`}>
                    Parent / Guardian 8-Digit OTP ({maskEmail(parentEmail)})
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    value={parentOtpCode}
                    onChange={(e) => setParentOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter Parent 8-digit PIN"
                    className={`${THEME.input} text-center font-mono text-base tracking-widest`}
                  />
                </div>
              )}

              <button
                type="button"
                disabled={
                  joinedCode.length < 8 ||
                  (isUnder18Login && parentOtpCode.length < 8) ||
                  verifyStage === 'verifying' ||
                  verifyStage === 'verified'
                }
                onClick={() => submitEightDigitCode(joinedCode)}
                className={`w-full py-3.5 rounded-2xl text-sm disabled:opacity-45 ${THEME.primaryBtn}`}
              >
                {verifyStage === 'verified' ? 'Verified ✓' : verifyStage === 'verifying' ? 'Verifying...' : 'Verify code'}
              </button>

              <div className={`text-center space-y-2 text-xs ${THEME.muted}`}>
                <div>
                  Didn&apos;t get a code?{' '}
                  {resendTimer > 0 ? (
                    <span className="font-bold text-white">Resend in 0:{resendTimer.toString().padStart(2, '0')}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setParentOtpSent(false);
                        setOtpDigits(Array(8).fill(''));
                        setParentOtpCode('');
                        setParentVerifiedAt('');
                        setVerifyStage('idle');
                        setCaptchaToken('');
                        setAuthError('');
                      }}
                      className={`font-bold hover:underline ${THEME.accentText}`}
                    >
                      Request a fresh code
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setParentOtpSent(false);
                    setOtpDigits(Array(8).fill(''));
                    setParentOtpCode('');
                    setParentVerifiedAt('');
                    setVerifyStage('idle');
                    setCaptchaToken('');
                    setAuthError('');
                  }}
                  className="text-[11px] underline text-stone-300 hover:text-white"
                >
                  Use a different email address
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (profileLoading || !profile) {
    return <div className="py-20 text-center text-sm text-white font-semibold">Verifying security profile...</div>;
  }

  if (!profile.is_super_admin && profile.account_status === 'PENDING_DELETION_15D') {
    const deleteDateStr = profile.scheduled_delete_at
      ? new Date(profile.scheduled_delete_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      : '15 days from deletion request';
    return (
      <div className="max-w-md mx-auto my-14 px-4">
        <div className={`p-8 text-center space-y-5 ${THEME.card}`}>
          <div className="w-14 h-14 rounded-full bg-rose-500/25 border border-rose-400/50 text-rose-300 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-white">Account Scheduled for Deletion</h2>
            <p className="text-xs leading-relaxed text-stone-100">
              Your account (<strong className="text-white">{maskEmail(session.user.email)}</strong>) is currently deactivated and scheduled for permanent deletion on{' '}
              <strong className="text-amber-300">{deleteDateStr}</strong>.
            </p>
            <p className="text-xs leading-relaxed text-stone-200">
              Dashboard access is locked. To restart your services within the 15-day recovery window, complete your renewal payment and request Super Admin access approval below:
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-rose-500/25 border border-rose-400/40 text-rose-100 text-xs font-bold">
              {authError}
            </div>
          )}

          {reloginRequestSent ? (
            <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold">
              Re-login access request recorded with timestamp! Super Admin will grant access &amp; restart your services once payment is verified.
            </div>
          ) : (
            <form onSubmit={submitReloginPermissionRequest} className="space-y-2.5 text-left">
              <input
                type="text"
                maxLength={140}
                value={reloginNote}
                onChange={(e) => setReloginNote(e.target.value)}
                placeholder="Payment UTR / Cash Ref or Plan Note (optional)"
                className={THEME.input}
              />
              <button
                type="submit"
                disabled={reloginRequestBusy}
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow"
              >
                {reloginRequestBusy ? 'Submitting Request...' : 'Request Re-Login Permission (Paid)'}
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={async () => {
              await supabase.auth.signOut({ scope: 'global' });
              onGoHome();
            }}
            className={`w-full py-3 rounded-2xl text-sm ${THEME.primaryBtn}`}
          >
            Sign Out &amp; Return Home
          </button>
        </div>
      </div>
    );
  }

  if (!profile.terms_accepted_at || !profile.privacy_accepted_at || !profile.age_verified_at) {
    const allRequiredChecked = Boolean(tickTermsAt && tickPrivacyAt && tickAgeAt);
    return (
      <div className="max-w-xl mx-auto my-10 px-4">
        <form onSubmit={acceptLegalTerms} className={`p-8 space-y-4 ${THEME.card}`}>
          <div className={`flex items-center gap-2 font-bold text-xs uppercase tracking-wider ${THEME.accentText}`}>
            <ShieldCheck className="w-4 h-4" /> DPDP Act 2023 Granular Consent &amp; Age Verification
          </div>
          <h2 className="text-xl font-extrabold text-white">Review &amp; Confirm Your Consents</h2>
          <p className={`text-xs ${THEME.muted}`}>
            No boxes are pre-ticked. Each box you select records your individual consent with an exact timestamp.
          </p>

          {authError && (
            <div className="p-3 rounded-xl bg-rose-500/25 border border-rose-400/40 text-rose-100 text-xs font-bold">
              {authError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold mb-1.5 text-white">Business Owner / Authorized Representative Name</label>
            <input
              type="text"
              required
              value={ownerFullName}
              onChange={(e) => setOwnerFullName(e.target.value)}
              placeholder="Enter your full legal name"
              className={THEME.input}
            />
          </div>

          <label className={`flex items-start gap-3 p-3.5 cursor-pointer select-none ${THEME.subCard}`}>
            <input
              type="checkbox"
              required
              checked={Boolean(tickTermsAt)}
              onChange={(e) => setTickTermsAt(e.target.checked ? new Date().toISOString() : '')}
              className="mt-0.5 w-4 h-4 rounded text-amber-400"
            />
            <div className="text-xs leading-relaxed text-white">
              <strong>[Required]</strong> I have read and accept the{' '}
              <button type="button" onClick={() => onOpenLegal('terms')} className={`underline font-bold ${THEME.accentText}`}>
                Terms &amp; Conditions
              </button>{' '}
              (including Consumer Protection Act / CCPA anti-review-gating guidelines).
              {tickTermsAt && <span className="block text-[10px] text-emerald-300 font-bold mt-0.5">Ticked at: {tickTermsAt}</span>}
            </div>
          </label>

          <label className={`flex items-start gap-3 p-3.5 cursor-pointer select-none ${THEME.subCard}`}>
            <input
              type="checkbox"
              required
              checked={Boolean(tickPrivacyAt)}
              onChange={(e) => setTickPrivacyAt(e.target.checked ? new Date().toISOString() : '')}
              className="mt-0.5 w-4 h-4 rounded text-amber-400"
            />
            <div className="text-xs leading-relaxed text-white">
              <strong>[Required]</strong> I have read and accept the{' '}
              <button type="button" onClick={() => onOpenLegal('privacy')} className={`underline font-bold ${THEME.accentText}`}>
                Privacy Policy, Sub-Processors &amp; 15-Day Deletion Policy (DPDP Act, 2023)
              </button>.
              {tickPrivacyAt && <span className="block text-[10px] text-emerald-300 font-bold mt-0.5">Ticked at: {tickPrivacyAt}</span>}
            </div>
          </label>

          <label className={`flex items-start gap-3 p-3.5 cursor-pointer select-none ${THEME.subCard}`}>
            <input
              type="checkbox"
              required
              checked={Boolean(tickAgeAt)}
              onChange={(e) => setTickAgeAt(e.target.checked ? new Date().toISOString() : '')}
              className="mt-0.5 w-4 h-4 rounded text-amber-400"
            />
            <div className="text-xs leading-relaxed text-white">
              <strong>[Required]</strong>{' '}
              {profile.is_under_18
                ? `I confirm verifiable Parental/Guardian consent was completed via double-OTP (${profile.parent_email}).`
                : 'I confirm that I am 18 years of age or older and legally authorized to bind my business.'}
              {tickAgeAt && <span className="block text-[10px] text-emerald-300 font-bold mt-0.5">Ticked at: {tickAgeAt}</span>}
            </div>
          </label>

          <label className={`flex items-start gap-3 p-3.5 cursor-pointer select-none ${THEME.subCard}`}>
            <input
              type="checkbox"
              checked={Boolean(tickMarketingAt)}
              onChange={(e) => setTickMarketingAt(e.target.checked ? new Date().toISOString() : '')}
              className="mt-0.5 w-4 h-4 rounded text-amber-400"
            />
            <div className="text-xs leading-relaxed text-white">
              <strong>[Optional — Separate Marketing Consent]</strong> I agree to receive occasional product updates and offers from FeedbackPulse101.
              {tickMarketingAt && <span className="block text-[10px] text-emerald-300 font-bold mt-0.5">Opted-in at: {tickMarketingAt}</span>}
            </div>
          </label>

          <button type="submit" disabled={!allRequiredChecked || loading} className={`w-full py-3.5 rounded-2xl text-sm disabled:opacity-45 ${THEME.primaryBtn}`}>
            {loading ? 'Recording Timestamps...' : 'Save Consent Timestamps & Enter Dashboard'}
          </button>
        </form>
      </div>
    );
  }

  if (profile.is_super_admin) {
    return <SuperAdminDashboard session={session} />;
  }

  return <ShopOwnerDashboard session={session} profile={profile} onGoHome={onGoHome} />;
}

/* ==================== 4. SUPER ADMIN DASHBOARD ==================== */
function SuperAdminDashboard({ session }) {
  const [stands, setStands] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [deletedHistory, setDeletedHistory] = useState([]);
  const [deletedStandsLog, setDeletedStandsLog] = useState([]);
  const [reloginRequests, setReloginRequests] = useState([]);
  const [ownerEmail, setOwnerEmail] = useState('');
  const [bizName, setBizName] = useState('');
  const [slug, setSlug] = useState('');
  const [locationLabel, setLocationLabel] = useState('');
  const [bundleName, setBundleName] = useState('');
  const [placeId, setPlaceId] = useState('');
  const [instagramHandle, setInstagramHandle] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [youtubeHandle, setYoutubeHandle] = useState('');
  const [payMethod, setPayMethod] = useState('CASH');

  const [plansCatalog, setPlansCatalog] = useState(() => getCachedPlansCatalog());
  const [selectedPlanId, setSelectedPlanId] = useState(() => {
    const existing = getCachedPlansCatalog();
    return existing[0]?.id || 'CUSTOM';
  });

  const [planBuilderOpen, setPlanBuilderOpen] = useState(true);
  const [savingPlanBusy, setSavingPlanBusy] = useState(false);
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanStandPrice, setNewPlanStandPrice] = useState(0);
  const [newPlanAmount, setNewPlanAmount] = useState(399);
  const [newPlanMonths, setNewPlanMonths] = useState(3);
  const [newPlanBundlePrice, setNewPlanBundlePrice] = useState(0);
  const [newPlanDiscountTarget, setNewPlanDiscountTarget] = useState('ORIGINAL');
  const [newPlanDiscountType, setNewPlanDiscountType] = useState('FLAT');
  const [newPlanDiscountValue, setNewPlanDiscountValue] = useState(0);
  const [newPlanExtraFreeMonth, setNewPlanExtraFreeMonth] = useState(false);

  const [customPlanLabel, setCustomPlanLabel] = useState('Custom Plan');
  const [customPlanMonths, setCustomPlanMonths] = useState(1);
  const [customPlanStandPrice, setCustomPlanStandPrice] = useState(0);
  const [customPlanPrice, setCustomPlanPrice] = useState(399);
  const [customPlanDiscount, setCustomPlanDiscount] = useState(0);
  const [customPlanFreeMonth, setCustomPlanFreeMonth] = useState(false);

  const [selectedForBundle, setSelectedForBundle] = useState([]);
  const [newBundleTitle, setNewBundleTitle] = useState('');
  const [customBundlePrice, setCustomBundlePrice] = useState(0);
  const [bundleDiscountType, setBundleDiscountType] = useState('FLAT');
  const [bundleDiscountValue, setBundleDiscountValue] = useState(0);
  const [customBundleMonths, setCustomBundleMonths] = useState(3);
  const [customBundleFreeMonth, setCustomBundleFreeMonth] = useState(false);

  const [msg, setMsg] = useState('');

  const [editStand, setEditStand] = useState(null);
  const [editForm, setEditForm] = useState({
    owner_email: '',
    current_masked_email: '',
    business_name: '',
    stand_slug: '',
    location_label: '',
    bundle_name: '',
    google_review_url: '',
    instagram_handle: '',
    whatsapp_number: '',
    youtube_handle: '',
    plan_type: 'CUSTOM',
    custom_plan_label: 'Custom Plan',
    custom_plan_days: 30,
    custom_plan_price: 399,
    expiry_date_input: '',
    is_active: true,
  });

  useEffect(() => {
    const hasOpenModal = Boolean(editStand);
    document.body.style.overflow = hasOpenModal ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [editStand]);

  const livePlanPreview = computePlanMetrics({
    standPrice: newPlanStandPrice,
    planAmount: newPlanAmount,
    durationMonths: newPlanMonths,
    bundlePrice: newPlanBundlePrice,
    discountTarget: newPlanDiscountTarget,
    discountType: newPlanDiscountType,
    discountValue: newPlanDiscountValue,
    extraFreeMonth: newPlanExtraFreeMonth,
  });

  const adhocCustomPreview = computePlanMetrics({
    standPrice: customPlanStandPrice,
    planAmount: customPlanPrice,
    durationMonths: customPlanMonths,
    bundlePrice: 0,
    discountTarget: 'ORIGINAL',
    discountType: 'FLAT',
    discountValue: customPlanDiscount,
    extraFreeMonth: customPlanFreeMonth,
  });

  const safeBundleOrig = Math.max(0, Number(customBundlePrice) || 0);
  const safeBundleDiscInput = Math.max(0, Number(bundleDiscountValue) || 0);
  const rawBundleDisc =
    bundleDiscountType === 'PERCENT'
      ? Math.round((safeBundleOrig * Math.min(100, safeBundleDiscInput)) / 100)
      : safeBundleDiscInput;
  const appliedBundleDiscount = Math.min(safeBundleOrig, rawBundleDisc);
  const finalDiscountedBundlePrice = Math.max(0, safeBundleOrig - appliedBundleDiscount);

  const syncPlansFromDatabase = async () => {
    const remotePlans = await fetchGlobalPlansCatalog();
    setPlansCatalog(remotePlans);
    setSelectedPlanId((prev) => {
      if (prev && prev !== 'CUSTOM' && remotePlans.some((p) => p.id === prev)) return prev;
      return remotePlans[0]?.id || 'CUSTOM';
    });
  };

  const handleCreateNewCatalogPlan = async (e) => {
    e.preventDefault();
    const safeTitle = (newPlanName || `${livePlanPreview.durationMonths} Months Plan`)
      .trim()
      .replace(/[^A-Za-z0-9 +\-₹()]/g, '');
    if (!safeTitle || savingPlanBusy) return;

    setSavingPlanBusy(true);
    const planId = `CUSTOM_${livePlanPreview.totalDays}D_${safeTitle.replace(/\s+/g, '_')}`;

    const dbRow = {
      id: planId,
      name: safeTitle,
      stand_price: livePlanPreview.standPrice,
      plan_amount: livePlanPreview.planAmount,
      duration_months: livePlanPreview.durationMonths,
      base_days: livePlanPreview.baseDays,
      bonus_days: livePlanPreview.bonusDays,
      total_days: livePlanPreview.totalDays,
      bundle_price: livePlanPreview.bundlePrice,
      final_bundle_price: livePlanPreview.finalBundlePrice,
      discount_target: livePlanPreview.discountTarget,
      discount_type: livePlanPreview.discountType,
      discount_value: livePlanPreview.discountValue,
      applied_discount: livePlanPreview.appliedDiscount,
      original_total: livePlanPreview.originalTotal,
      final_price: livePlanPreview.finalPrice,
      extra_free_month: livePlanPreview.extraFreeMonth,
    };

    const { data: savedRow, error } = await supabase
      .from('subscription_plans')
      .upsert(dbRow)
      .select('id, name, stand_price, plan_amount, duration_months, base_days, bonus_days, total_days, bundle_price, final_bundle_price, discount_target, discount_type, discount_value, applied_discount, original_total, final_price, extra_free_month, created_at')
      .single();

    setSavingPlanBusy(false);

    if (error) {
      setMsg(`Error saving plan to database: ${error.message}`);
      return;
    }

    const mappedEntry = mapDbPlanRowToPlan(savedRow || dbRow);
    const nextCatalog = [mappedEntry, ...plansCatalog.filter((p) => p.id !== planId)];
    setPlansCatalog(nextCatalog);
    setCachedPlansCatalog(nextCatalog);
    setSelectedPlanId(planId);

    if (livePlanPreview.bundlePrice > 0) {
      setCustomBundlePrice(livePlanPreview.bundlePrice);
      if (livePlanPreview.discountTarget === 'BUNDLE' && livePlanPreview.appliedDiscount > 0) {
        setBundleDiscountType(livePlanPreview.discountType);
        setBundleDiscountValue(livePlanPreview.discountValue);
      } else {
        setBundleDiscountValue(0);
      }
      setCustomBundleMonths(livePlanPreview.durationMonths);
    }

    setNewPlanName('');
    const discountSummary =
      livePlanPreview.appliedDiscount > 0
        ? livePlanPreview.discountTarget === 'BUNDLE'
          ? ` • Bundle ₹${livePlanPreview.bundlePrice} → ₹${livePlanPreview.finalBundlePrice} (Saved ₹${livePlanPreview.appliedDiscount})`
          : ` • Original ₹${livePlanPreview.originalTotal} → ₹${livePlanPreview.finalPrice} (Saved ₹${livePlanPreview.appliedDiscount})`
        : ` • Total ₹${livePlanPreview.finalPrice}`;
    setMsg(`Created & synced plan "${safeTitle}" (${livePlanPreview.totalDays} days) across all devices${discountSummary}`);
  };

  const handleDeleteCatalogPlan = async (planId) => {
    const { error } = await supabase.from('subscription_plans').delete().eq('id', planId);
    if (error) {
      setMsg(`Error deleting plan: ${error.message}`);
      return;
    }
    const nextCatalog = plansCatalog.filter((p) => p.id !== planId);
    setPlansCatalog(nextCatalog);
    setCachedPlansCatalog(nextCatalog);
    if (selectedPlanId === planId) {
      setSelectedPlanId(nextCatalog[0]?.id || 'CUSTOM');
    }
    setMsg('Removed plan from database catalog.');
  };

  const sendActivationEmailReceipt = async (payload) => {
    try {
      const { data: { session: adminSess } } = await supabase.auth.getSession();
      await fetch('/api/automated-emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSess?.access_token || ''}`,
        },
        body: JSON.stringify({ mode: 'ACTIVATION_RECEIPT', ...payload }),
      });
    } catch {}
  };

  const loadAllStands = async () => {
    await supabase.rpc('purge_expired_15d_deletions');
    await syncPlansFromDatabase();

    const { data } = await supabase
      .from('qr_stands')
      .select('id, owner_id, owner_email, business_name, stand_slug, location_label, bundle_name, google_review_url, instagram_url, whatsapp_url, youtube_url, plan_type, plan_amount, payment_method, payment_status, is_active, subscription_expires_at, survey_questions, review_keywords, created_at')
      .order('created_at', { ascending: false });
    setStands(data || []);

    const { data: inc } = await supabase
      .from('security_incidents')
      .select('id, title, details, detected_at, report_deadline_at, resolved')
      .eq('resolved', false)
      .order('detected_at', { ascending: false });
    setIncidents(inc || []);

    const { data: delH } = await supabase
      .from('deleted_accounts_history')
      .select('id, owner_email, owner_name, status, stands_deleted_count, feedback_deleted_count, permanent_delete_at, deleted_at')
      .order('deleted_at', { ascending: false })
      .limit(25);
    setDeletedHistory(delH || []);

    const { data: delStands } = await supabase
      .from('deleted_stands_history')
      .select('id, business_name, stand_slug, owner_email, bundle_name, deleted_feedback_count, deleted_at, deleted_by_email, integrity_sha256')
      .order('deleted_at', { ascending: false })
      .limit(50);
    setDeletedStandsLog(delStands || []);

    const { data: relReqs } = await supabase
      .from('account_relogin_requests')
      .select('id, owner_email, status, payment_note, requested_at, approved_at')
      .order('requested_at', { ascending: false })
      .limit(25);
    setReloginRequests(relReqs || []);
  };

  useEffect(() => { loadAllStands(); }, []);

  const resolveIncident = async (id) => {
    const { error } = await supabase.from('security_incidents').update({ resolved: true }).eq('id', id);
    if (error) {
      setMsg(`Could not close incident: ${error.message}`);
      return;
    }
    loadAllStands();
  };

  const handleGrantReloginAccess = async (reqId, emailAddr) => {
    const { error } = await supabase.rpc('grant_relogin_access', { p_request_id: reqId });
    if (error) setMsg(`Grant access error: ${error.message}`);
    else {
      setMsg(`Access granted & services restarted for ${emailAddr}!`);
      loadAllStands();
    }
  };

  const restoreOwnerAccount = async (historyId, emailAddr) => {
    const { error } = await supabase.rpc('restore_owner_after_payment', { p_history_id: historyId });
    if (error) setMsg(`Restore error: ${error.message}`);
    else {
      setMsg(`Payment confirmed! Restored account & stands for ${emailAddr}.`);
      loadAllStands();
    }
  };

  const assignNewStand = async (e) => {
    e.preventDefault();
    setMsg('');

    let planTypeToSave = selectedPlanId;
    let planLabelToUse = '';
    let planDaysToUse = 30;
    let planPriceToUse = 0;

    if (selectedPlanId === 'CUSTOM') {
      const safeTitle = (customPlanLabel || `Custom (${adhocCustomPreview.totalDays} Days)`)
        .trim()
        .replace(/[^A-Za-z0-9 +\-₹()]/g, '');
      planTypeToSave = `CUSTOM_${adhocCustomPreview.totalDays}D_${safeTitle.replace(/\s+/g, '_')}`;
      planLabelToUse = safeTitle;
      planDaysToUse = adhocCustomPreview.totalDays;
      planPriceToUse = adhocCustomPreview.finalPrice;
    } else {
      const chosen = plansCatalog.find((p) => p.id === selectedPlanId);
      if (!chosen) {
        setMsg('Please create or select a plan first.');
        return;
      }
      planTypeToSave = chosen.id;
      planLabelToUse = chosen.name;
      planDaysToUse = chosen.totalDays;
      planPriceToUse = chosen.finalPrice;
    }

    const reviewUrl = normalizeSafeReviewUrl(placeId);
    if (!reviewUrl) {
      setMsg('Google Review Link Error: Enter a valid Place ID or HTTPS Google review URL.');
      return;
    }

    const builtIg = buildSocialUrlFromHandle(instagramHandle, 'instagram');
    const builtWa = buildSocialUrlFromHandle(whatsappNumber, 'whatsapp');
    const builtYt = buildSocialUrlFromHandle(youtubeHandle, 'youtube');

    if (builtWa === 'INVALID_WA_10_DIGITS') {
      setMsg('WhatsApp Error: Enter a valid 10-digit Indian mobile number (automatically prefixed with +91).');
      return;
    }

    const cleanIg = sanitizeSocialUrl(builtIg, 'instagram');
    const cleanWa = sanitizeSocialUrl(builtWa, 'whatsapp');
    const cleanYt = sanitizeSocialUrl(builtYt, 'youtube');

    const expiryIso =
      planDaysToUse > 0
        ? new Date(Date.now() + planDaysToUse * 24 * 60 * 60 * 1000).toISOString()
        : null;

    const cleanOwner = ownerEmail.trim().toLowerCase();
    const cleanSlug = slug.trim().toUpperCase();
    const cleanBiz = bizName.trim();

    const { error } = await supabase.from('qr_stands').insert({
      owner_id: session.user.id,
      owner_email: cleanOwner,
      business_name: cleanBiz,
      stand_slug: cleanSlug,
      location_label: locationLabel.trim() || 'Main Counter',
      bundle_name: bundleName.trim() || null,
      google_review_url: reviewUrl,
      instagram_url: cleanIg || null,
      whatsapp_url: cleanWa || null,
      youtube_url: cleanYt || null,
      plan_type: planTypeToSave,
      plan_amount: planPriceToUse,
      payment_method: payMethod,
      payment_status: 'ACTIVE',
      subscription_expires_at: expiryIso,
    });

    if (error) setMsg(`Error: ${error.message}`);
    else {
      setMsg(`Stand ${cleanSlug} (${planLabelToUse} • ${planDaysToUse}d — ₹${planPriceToUse}) assigned to ${cleanOwner}!`);
      sendActivationEmailReceipt({
        ownerEmail: cleanOwner,
        standSlug: cleanSlug,
        businessName: cleanBiz,
        planLabel: `${planLabelToUse} (${planDaysToUse} Days)`,
        planAmount: planPriceToUse,
        paymentMethod: payMethod,
        expiresAt: expiryIso,
      });
      setSlug(''); setLocationLabel(''); setInstagramHandle(''); setWhatsappNumber(''); setYoutubeHandle('');
      loadAllStands();
    }
  };

  const openReassignModal = (s) => {
    const resolved = resolvePlanDetails(s.plan_type, s.plan_amount, plansCatalog);
    const inCatalog = plansCatalog.some((p) => p.id === s.plan_type);
    setEditStand(s);
    setEditForm({
      owner_email: '',
      current_masked_email: s.owner_email || 'Unassigned',
      business_name: s.business_name || '',
      stand_slug: s.stand_slug || '',
      location_label: s.location_label || '',
      bundle_name: s.bundle_name || '',
      google_review_url: s.google_review_url || '',
      instagram_handle: extractSocialHandle(s.instagram_url, 'instagram'),
      whatsapp_number: extractSocialHandle(s.whatsapp_url, 'whatsapp'),
      youtube_handle: extractSocialHandle(s.youtube_url, 'youtube'),
      plan_type: inCatalog ? s.plan_type : 'CUSTOM',
      custom_plan_label: resolved.label,
      custom_plan_days: resolved.days,
      custom_plan_price: resolved.price,
      expiry_date_input: s.subscription_expires_at ? new Date(s.subscription_expires_at).toISOString().slice(0, 10) : '',
      is_active: s.is_active !== false,
    });
  };

  const saveReassignedStand = async (e) => {
    e.preventDefault();
    if (!editStand) return;

    let planTypeToSave = editForm.plan_type;
    let planPriceToSave = 0;

    if (editForm.plan_type === 'CUSTOM') {
      const safeDays = Math.max(1, Math.min(3650, Number(editForm.custom_plan_days) || 30));
      const safePrice = Math.max(0, Number(editForm.custom_plan_price) || 0);
      const safeTitle = (editForm.custom_plan_label || `Custom (${safeDays} Days)`).trim().replace(/[^A-Za-z0-9 +\-₹()]/g, '');
      planTypeToSave = `CUSTOM_${safeDays}D_${safeTitle.replace(/\s+/g, '_')}`;
      planPriceToSave = safePrice;
    } else {
      const chosen = plansCatalog.find((p) => p.id === editForm.plan_type);
      planTypeToSave = chosen ? chosen.id : editForm.plan_type;
      planPriceToSave = chosen ? chosen.finalPrice : Number(editForm.custom_plan_price) || 0;
    }

    const normalizedReviewUrl = normalizeSafeReviewUrl(editForm.google_review_url);
    if (!normalizedReviewUrl) {
      setMsg('Google Review Link Error: Enter a valid Place ID or HTTPS Google review URL.');
      return;
    }

    const builtIg = buildSocialUrlFromHandle(editForm.instagram_handle, 'instagram');
    const builtWa = buildSocialUrlFromHandle(editForm.whatsapp_number, 'whatsapp');
    const builtYt = buildSocialUrlFromHandle(editForm.youtube_handle, 'youtube');

    if (builtWa === 'INVALID_WA_10_DIGITS') {
      setMsg('WhatsApp Error: Enter a valid 10-digit Indian mobile number.');
      return;
    }

    const cleanIg = sanitizeSocialUrl(builtIg, 'instagram');
    const cleanWa = sanitizeSocialUrl(builtWa, 'whatsapp');
    const cleanYt = sanitizeSocialUrl(builtYt, 'youtube');

    const nextExpiryIso = editForm.expiry_date_input
      ? new Date(`${editForm.expiry_date_input}T23:59:59.000Z`).toISOString()
      : editStand.subscription_expires_at;

    const updatePayload = {
      business_name: editForm.business_name.trim(),
      stand_slug: editForm.stand_slug.trim().toUpperCase(),
      location_label: editForm.location_label.trim() || 'Main Counter',
      bundle_name: editForm.bundle_name.trim() || null,
      google_review_url: normalizedReviewUrl,
      instagram_url: cleanIg || null,
      whatsapp_url: cleanWa || null,
      youtube_url: cleanYt || null,
      plan_type: planTypeToSave,
      plan_amount: planPriceToSave,
      subscription_expires_at: nextExpiryIso,
      is_active: editForm.is_active,
      payment_status: editForm.is_active ? 'ACTIVE' : 'CANCELLED',
      scheduled_delete_at: null,
    };

    const newOwnerClean = editForm.owner_email.trim().toLowerCase();
    if (newOwnerClean && !newOwnerClean.includes('***@')) {
      updatePayload.owner_email = newOwnerClean;
    }

    const { error } = await supabase
      .from('qr_stands')
      .update(updatePayload)
      .eq('id', editStand.id);

    if (error) setMsg(`Reassign error: ${error.message}`);
    else {
      setMsg(
        `Updated ${editForm.stand_slug.toUpperCase()}${
          newOwnerClean && !newOwnerClean.includes('***@') ? ` and reassigned to ${newOwnerClean}` : ''
        }!`
      );
      setEditStand(null);
      loadAllStands();
    }
  };

  const deleteStand = async (s) => {
    if (!window.confirm(`Permanently delete QR stand "${s.stand_slug}" (${s.business_name}) and archive its snapshot?`)) return;
    const { error } = await supabase.from('qr_stands').delete().eq('id', s.id);
    if (error) setMsg(`Delete error: ${error.message}`);
    else {
      setSelectedForBundle((prev) => prev.filter((id) => id !== s.id));
      setMsg(`Deleted stand ${s.stand_slug} and archived in Deleted Stands Log.`);
      loadAllStands();
    }
  };

  const bundleTotalDays =
    Math.max(1, Math.min(120, Math.round(Number(customBundleMonths) || 1))) * 30 +
    (customBundleFreeMonth ? 30 : 0);

  const createBundleFromSelected = async () => {
    if (!newBundleTitle.trim() || selectedForBundle.length === 0) return;
    const perStandAmount = Math.round(finalDiscountedBundlePrice / selectedForBundle.length);
    const cleanTitle = newBundleTitle.trim();
    const discountNote = appliedBundleDiscount > 0 ? ` (Was ₹${safeBundleOrig}, Off ₹${appliedBundleDiscount})` : '';
    const formattedBundleLabel = `${cleanTitle} (${selectedForBundle.length}-Pc ₹${finalDiscountedBundlePrice}${discountNote}${customBundleFreeMonth ? ' +1M Free' : ''})`;
    const customBundlePlanType = `CUSTOM_${bundleTotalDays}D_Bulk_${selectedForBundle.length}Pc`;
    const nextExpiryIso = new Date(Date.now() + bundleTotalDays * 24 * 60 * 60 * 1000).toISOString();

    const { error } = await supabase
      .from('qr_stands')
      .update({
        bundle_name: formattedBundleLabel,
        plan_type: customBundlePlanType,
        plan_amount: perStandAmount,
        subscription_expires_at: nextExpiryIso,
        payment_status: 'ACTIVE',
        is_active: true,
      })
      .in('id', selectedForBundle);

    if (error) {
      setMsg(`Bundle error: ${error.message}`);
      return;
    }

    setSelectedForBundle([]);
    setNewBundleTitle('');
    setMsg(`Bulk / Bundle Pack "${formattedBundleLabel}" (${bundleTotalDays} days) created and linked!`);
    loadAllStands();
  };

  const approveAndExtendPayment = async (stand) => {
    const planObj = resolvePlanDetails(stand.plan_type, stand.plan_amount, plansCatalog);
    const baseTime = Math.max(Date.now(), stand.subscription_expires_at ? new Date(stand.subscription_expires_at).getTime() : Date.now());
    const nextExpiry = planObj.days > 0
      ? new Date(baseTime + planObj.days * 24 * 60 * 60 * 1000).toISOString()
      : null;

    const { error } = await supabase
      .from('qr_stands')
      .update({
        payment_status: 'ACTIVE',
        is_active: true,
        scheduled_delete_at: null,
        subscription_expires_at: nextExpiry,
        expiry_reminder_sent_at: null,
      })
      .eq('id', stand.id);

    if (error) {
      setMsg(`Approval error: ${error.message}`);
      return;
    }

    const paidAmount = stand.plan_amount ?? planObj.price;
    setMsg(`Payment confirmed (₹${paidAmount}) & extended +${planObj.days} days for ${stand.stand_slug}.`);
    if (stand.owner_email && !stand.owner_email.includes('***@')) {
      sendActivationEmailReceipt({
        ownerEmail: stand.owner_email.trim().toLowerCase(),
        standSlug: stand.stand_slug,
        businessName: stand.business_name,
        planLabel: `${planObj.label} (${planObj.days} Days)`,
        planAmount: paidAmount,
        paymentMethod: stand.payment_method || 'CASH',
        expiresAt: nextExpiry,
      });
    }
    loadAllStands();
  };

  const toggleSelectStand = (id) => {
    setSelectedForBundle((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {incidents.length > 0 && (
        <div className="p-5 rounded-3xl bg-rose-600 text-white shadow-xl space-y-3">
          <div className="flex items-center gap-2 font-extrabold text-sm">
            <ShieldAlert className="w-5 h-5" />
            SECURITY BREACH / ANOMALY ALERT — 72-Hour Statutory Reporting Window Active
          </div>
          {incidents.map((inc) => (
            <div key={inc.id} className="p-3 rounded-2xl bg-black/25 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <strong>{inc.title}:</strong> {inc.details} <br />
                <span>
                  Detected: {new Date(inc.detected_at).toLocaleString('en-IN')} • Report Deadline (72h):{' '}
                  <strong>{new Date(inc.report_deadline_at).toLocaleString('en-IN')}</strong>
                </span>
              </div>
              <button onClick={() => resolveIncident(inc.id)} className="px-3 py-1.5 rounded-xl bg-white text-stone-950 font-bold">
                Acknowledge &amp; Close
              </button>
            </div>
          ))}
        </div>
      )}

      <div className={`p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4 ${THEME.card}`}>
        <div>
          <span className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${THEME.badgePill}`}>
            Super Admin Console
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2 text-white">Plan Builder, Stand Assignment, Bulk Bundles &amp; Approvals</h1>
          <p className={`text-xs mt-1 ${THEME.muted}`}>Set stand price, plan price &amp; bundle price first, then apply discount on either Original Price or Bundle Price</p>
        </div>

        <button
          type="button"
          onClick={() => setPlanBuilderOpen((prev) => !prev)}
          className={`px-4 py-3 rounded-2xl text-xs sm:text-sm inline-flex items-center gap-2 shrink-0 ${THEME.primaryBtn}`}
        >
          <IndianRupee className="w-4 h-4" /> {planBuilderOpen ? 'Hide Plan Builder' : 'Create New Plan & Pricing'}
        </button>
      </div>

      {msg && (
        <div className="p-4 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow flex items-center justify-between">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* ==================== SUPER ADMIN: CREATE NEW PLAN & OFFER PANEL ==================== */}
      {planBuilderOpen && (
        <div className={`p-6 space-y-5 ${THEME.card}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3">
            <div>
              <h2 className="font-extrabold text-base sm:text-lg flex items-center gap-2 text-white">
                <Tag className={`w-4 h-4 ${THEME.accentText}`} /> Create New Plan, Stand Rate, Bundle &amp; Discount Offer
              </h2>
              <p className={`text-xs ${THEME.muted}`}>
                1. Set Stand Price, Plan Amount, Months (→ Days) &amp; Bundle Price • 2. Choose whether to apply discount on <strong>Original Price</strong> or <strong>Bundle Price</strong>.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setNewPlanExtraFreeMonth((prev) => !prev)}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 border transition ${
                newPlanExtraFreeMonth
                  ? 'bg-emerald-500 text-stone-950 border-emerald-300 shadow-lg'
                  : 'bg-stone-900 text-emerald-300 border-emerald-400/40 hover:bg-emerald-500/15'
              }`}
            >
              <Gift className="w-4 h-4" />
              {newPlanExtraFreeMonth ? '✓ +1 Month Free Extra Service Active (+30d)' : '+ Give 1 Month Free Extra Service'}
            </button>
          </div>

          <form onSubmit={handleCreateNewCatalogPlan} className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-bold mb-1 text-white">Plan Name</label>
                <input
                  type="text"
                  required
                  value={newPlanName}
                  onChange={(e) => setNewPlanName(e.target.value)}
                  placeholder="e.g. Starter 3M + Stand / Gold Pack"
                  className={THEME.input}
                />
              </div>

              <div>
                <label className="block font-bold mb-1 text-white">Stand Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={newPlanStandPrice}
                  onChange={(e) => setNewPlanStandPrice(e.target.value)}
                  placeholder="e.g. 400 (or 0 for renewal only)"
                  className={THEME.input}
                />
              </div>

              <div>
                <label className="block font-bold mb-1 text-white">Plan Amount / Service Fee (₹)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={newPlanAmount}
                  onChange={(e) => setNewPlanAmount(e.target.value)}
                  placeholder="e.g. 399"
                  className={THEME.input}
                />
              </div>

              <div>
                <label className="block font-bold mb-1 text-amber-300">
                  Duration in Months → <span className="underline">{livePlanPreview.totalDays} Days</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  required
                  value={newPlanMonths}
                  onChange={(e) => setNewPlanMonths(e.target.value)}
                  placeholder="e.g. 3"
                  className={THEME.input}
                />
                <span className="block text-[10px] text-stone-300 mt-1">
                  {livePlanPreview.durationMonths} mo × 30d = {livePlanPreview.baseDays}d
                  {livePlanPreview.extraFreeMonth ? ' + 30d Free = ' + livePlanPreview.totalDays + 'd' : ''}
                </span>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold mb-1 text-amber-300">
                  Step 1 — Set Bundle Price First (₹ Optional, e.g. for 2-Pc or Multi-Stand Pack)
                </label>
                <input
                  type="number"
                  min={0}
                  value={newPlanBundlePrice}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setNewPlanBundlePrice(nextVal);
                    if (Number(nextVal) <= 0 && newPlanDiscountTarget === 'BUNDLE') {
                      setNewPlanDiscountTarget('ORIGINAL');
                    }
                  }}
                  placeholder="Enter Bundle Price first (e.g. 1499) if you want to give discount on Bundle Price"
                  className={THEME.input}
                />
              </div>
            </div>

            <div className={`p-4 grid sm:grid-cols-2 gap-4 items-center ${THEME.subCard}`}>
              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-amber-300">
                  Step 2 — Where do you want to give the discount?
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setNewPlanDiscountTarget('ORIGINAL')}
                    className={`py-2.5 px-3 rounded-xl border font-bold text-left transition ${
                      livePlanPreview.discountTarget === 'ORIGINAL'
                        ? 'border-amber-300 bg-amber-400/25 text-white ring-1 ring-amber-300'
                        : 'border-white/20 bg-stone-950 text-stone-300 hover:text-white'
                    }`}
                  >
                    <div>On Original Price</div>
                    <div className="text-[10px] text-stone-300 font-normal">
                      Stand + Plan (₹{livePlanPreview.originalTotal.toLocaleString('en-IN')})
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={livePlanPreview.bundlePrice <= 0}
                    onClick={() => setNewPlanDiscountTarget('BUNDLE')}
                    className={`py-2.5 px-3 rounded-xl border font-bold text-left transition disabled:opacity-40 ${
                      livePlanPreview.discountTarget === 'BUNDLE'
                        ? 'border-amber-300 bg-amber-400/25 text-white ring-1 ring-amber-300'
                        : 'border-white/20 bg-stone-950 text-stone-300 hover:text-white'
                    }`}
                  >
                    <div>On Bundle Price</div>
                    <div className="text-[10px] text-stone-300 font-normal">
                      {livePlanPreview.bundlePrice > 0
                        ? `Bundle (₹${livePlanPreview.bundlePrice.toLocaleString('en-IN')})`
                        : 'Set Bundle Price above first'}
                    </div>
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-white">
                  Discount on {livePlanPreview.discountTarget === 'BUNDLE' ? 'Bundle Price' : 'Original Price'}
                </label>
                <div className="flex gap-2">
                  <select
                    value={newPlanDiscountType}
                    onChange={(e) => setNewPlanDiscountType(e.target.value)}
                    className={THEME.select}
                  >
                    <option value="FLAT">₹ Flat Off</option>
                    <option value="PERCENT">% Off</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    value={newPlanDiscountValue}
                    onChange={(e) => setNewPlanDiscountValue(e.target.value)}
                    placeholder={newPlanDiscountType === 'PERCENT' ? 'e.g. 15' : 'e.g. 200'}
                    className={THEME.input}
                  />
                </div>
              </div>
            </div>

            <div className={`p-4 flex flex-wrap items-center justify-between gap-4 ${THEME.subCard}`}>
              <div className="space-y-1.5">
                <div className="text-[11px] uppercase tracking-wider font-bold text-stone-400">
                  Admin Live Price &amp; Validity Breakdown
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-400 block">Single Stand + Plan</span>
                    {livePlanPreview.appliedDiscount > 0 && livePlanPreview.discountTarget === 'ORIGINAL' ? (
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-bold text-rose-300 line-through">
                          ₹{livePlanPreview.originalTotal.toLocaleString('en-IN')}
                        </span>
                        <span className="text-2xl font-extrabold text-emerald-300">
                          ₹{livePlanPreview.finalPrice.toLocaleString('en-IN')}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold">
                          -₹{livePlanPreview.appliedDiscount.toLocaleString('en-IN')} Off
                        </span>
                      </div>
                    ) : (
                      <span className="text-2xl font-extrabold text-amber-300">
                        ₹{livePlanPreview.finalPrice.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>

                  {livePlanPreview.bundlePrice > 0 && (
                    <div className="pl-4 border-l border-white/15">
                      <span className="text-[10px] uppercase font-bold text-stone-400 block">Bundle Price</span>
                      {livePlanPreview.appliedDiscount > 0 && livePlanPreview.discountTarget === 'BUNDLE' ? (
                        <div className="flex items-baseline gap-2">
                          <span className="text-sm font-bold text-rose-300 line-through">
                            ₹{livePlanPreview.bundlePrice.toLocaleString('en-IN')}
                          </span>
                          <span className="text-2xl font-extrabold text-emerald-300">
                            ₹{livePlanPreview.finalBundlePrice.toLocaleString('en-IN')}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold">
                            -₹{livePlanPreview.appliedDiscount.toLocaleString('en-IN')} Off Bundle
                          </span>
                        </div>
                      ) : (
                        <span className="text-2xl font-extrabold text-amber-300">
                          ₹{livePlanPreview.finalBundlePrice.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="text-xs text-stone-200 font-semibold">
                  Stand ₹{livePlanPreview.standPrice} + Plan ₹{livePlanPreview.planAmount} •{' '}
                  <strong className="text-white">{livePlanPreview.totalDays} Days Total</strong>
                  {livePlanPreview.extraFreeMonth && (
                    <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-400/25 border border-amber-300/40 text-amber-200 text-[10px] font-bold">
                      Includes +1 Month (30d) Free!
                    </span>
                  )}
                </div>
              </div>

              <button type="submit" disabled={savingPlanBusy} className={`px-5 py-3 rounded-xl text-xs sm:text-sm shrink-0 disabled:opacity-50 ${THEME.primaryBtn}`}>
                {savingPlanBusy ? 'Saving to Cloud...' : '+ Save Plan for All Devices'}
              </button>
            </div>
          </form>

          <div className="space-y-2.5 pt-2 border-t border-white/15">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                Active Cloud Plans ({plansCatalog.length})
              </h3>
              {plansCatalog.length === 0 && (
                <span className="text-[11px] text-stone-300">No plans saved yet — create your first plan above.</span>
              )}
            </div>

            {plansCatalog.length > 0 && (
              <div className="grid sm:grid-cols-3 gap-3">
                {plansCatalog.map((plan) => {
                  const hasOrigDisc = plan.appliedDiscount > 0 && (plan.discountTarget || 'ORIGINAL') === 'ORIGINAL';
                  const hasBundleDisc = plan.appliedDiscount > 0 && plan.discountTarget === 'BUNDLE';
                  const displayFinalBundle = plan.finalBundlePrice ?? plan.bundlePrice;
                  return (
                    <div key={plan.id} className={`p-4 space-y-2 relative ${THEME.subCard}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-extrabold text-sm text-white">{plan.name}</div>
                          <div className="text-[11px] text-stone-300">
                            {plan.durationMonths} Mo ({plan.totalDays} Days)
                            {plan.extraFreeMonth && <span className="text-emerald-300 font-bold"> • +1M Free</span>}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteCatalogPlan(plan.id)}
                          title="Remove Plan"
                          className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 text-rose-200"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-baseline gap-2 pt-1">
                        {hasOrigDisc && (
                          <span className="text-xs line-through text-rose-300 font-bold">
                            ₹{plan.originalTotal.toLocaleString('en-IN')}
                          </span>
                        )}
                        <span className="text-lg font-extrabold text-amber-300">
                          ₹{plan.finalPrice.toLocaleString('en-IN')}
                        </span>
                        {hasOrigDisc && (
                          <span className="text-[10px] font-bold text-emerald-300">
                            (Save ₹{plan.appliedDiscount})
                          </span>
                        )}
                      </div>

                      {plan.bundlePrice > 0 && (
                        <div className="text-xs font-bold text-stone-200 flex items-baseline gap-1.5">
                          <span className="text-[10px] text-stone-400">Bundle:</span>
                          {hasBundleDisc && (
                            <span className="line-through text-rose-300 text-[11px]">
                              ₹{plan.bundlePrice.toLocaleString('en-IN')}
                            </span>
                          )}
                          <span className="text-emerald-300">
                            ₹{displayFinalBundle.toLocaleString('en-IN')}
                          </span>
                          {hasBundleDisc && (
                            <span className="text-[10px] text-emerald-300">(Save ₹{plan.appliedDiscount})</span>
                          )}
                        </div>
                      )}

                      <div className="text-[10px] text-stone-400">
                        Stand: ₹{plan.standPrice} • Plan: ₹{plan.planAmount}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h2 className="font-bold text-lg text-white drop-shadow">Re-Login Permission Requests ({reloginRequests.length})</h2>
        <div className={`divide-y divide-white/15 ${THEME.card}`}>
          {reloginRequests.length === 0 && (
            <p className={`p-5 text-xs ${THEME.muted}`}>No deleted-account re-login requests yet.</p>
          )}
          {reloginRequests.map((req) => (
            <div key={req.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <div className="text-white font-bold">
                  {req.owner_email} •{' '}
                  <span className={req.status === 'PENDING_APPROVAL' ? 'text-amber-300' : 'text-emerald-300'}>
                    {req.status}
                  </span>
                </div>
                <div className={THEME.muted}>
                  Note: {req.payment_note || '—'} • Requested: <strong>{new Date(req.requested_at).toLocaleString('en-IN')}</strong>
                  {req.approved_at && <> • Approved: <strong>{new Date(req.approved_at).toLocaleString('en-IN')}</strong></>}
                </div>
              </div>

              {req.status === 'PENDING_APPROVAL' && (
                <button
                  type="button"
                  onClick={() => handleGrantReloginAccess(req.id, req.owner_email)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5 shadow"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Grant Access &amp; Restart Services
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={assignNewStand} className={`p-6 space-y-4 ${THEME.card}`}>
        <h2 className="font-bold text-base flex items-center gap-2 text-white">
          <Plus className={`w-4 h-4 ${THEME.accentText}`} /> Assign New QR / NFC Stand to Shop Owner
        </h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <input type="email" required value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} placeholder="Shop Owner Email (Primary Key)" className={THEME.input} />
          <input type="text" required value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="Business / Restaurant Name" className={THEME.input} />
          <input type="text" required value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="Stand Serial (e.g. FP-101)" className={THEME.input} />
          <input type="text" value={locationLabel} onChange={(e) => setLocationLabel(e.target.value)} placeholder="Placement (e.g. Ground Floor / Table 1)" className={THEME.input} />
          <input type="text" value={bundleName} onChange={(e) => setBundleName(e.target.value)} placeholder="Bundle / Bulk Label (optional)" className={THEME.input} />
          <input type="text" required value={placeId} onChange={(e) => setPlaceId(e.target.value)} placeholder="Google Place ID or HTTPS Review Link" className={THEME.input} />

          <div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden focus-within:border-amber-400">
            <span className="px-2.5 py-2.5 text-[11px] font-mono text-pink-300 bg-white/5 border-r border-white/10 shrink-0 select-none">
              instagram.com/
            </span>
            <input
              type="text"
              value={instagramHandle}
              onChange={(e) => setInstagramHandle(e.target.value)}
              placeholder="username"
              className="w-full px-2.5 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs focus:outline-none"
            />
          </div>

          <div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden focus-within:border-amber-400">
            <span className="px-2.5 py-2.5 text-[11px] font-mono text-emerald-300 bg-white/5 border-r border-white/10 shrink-0 select-none">
              wa.me/+91
            </span>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="10-digit number"
              className="w-full px-2.5 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs font-mono focus:outline-none"
            />
          </div>

          <div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden focus-within:border-amber-400">
            <span className="px-2.5 py-2.5 text-[11px] font-mono text-red-300 bg-white/5 border-r border-white/10 shrink-0 select-none">
              youtube.com/@
            </span>
            <input
              type="text"
              value={youtubeHandle}
              onChange={(e) => setYoutubeHandle(e.target.value)}
              placeholder="channelname"
              className="w-full px-2.5 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs focus:outline-none"
            />
          </div>
        </div>

        {selectedPlanId === 'CUSTOM' && (
          <div className={`p-4 space-y-3 ${THEME.subCard}`}>
            <div className="grid sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1 text-amber-300">Custom Plan Name</label>
                <input
                  type="text"
                  required
                  value={customPlanLabel}
                  onChange={(e) => setCustomPlanLabel(e.target.value)}
                  placeholder="e.g. Cafe Promo"
                  className={THEME.input}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1 text-amber-300">Stand Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={customPlanStandPrice}
                  onChange={(e) => setCustomPlanStandPrice(e.target.value)}
                  className={THEME.input}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1 text-amber-300">Plan Amount (₹)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={customPlanPrice}
                  onChange={(e) => setCustomPlanPrice(e.target.value)}
                  className={THEME.input}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1 text-amber-300">
                  Months ({adhocCustomPreview.totalDays}d)
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  required
                  value={customPlanMonths}
                  onChange={(e) => setCustomPlanMonths(e.target.value)}
                  className={THEME.input}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1 text-amber-300">Discount (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={customPlanDiscount}
                  onChange={(e) => setCustomPlanDiscount(e.target.value)}
                  className={THEME.input}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <button
                type="button"
                onClick={() => setCustomPlanFreeMonth((prev) => !prev)}
                className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 border transition ${
                  customPlanFreeMonth
                    ? 'bg-emerald-500 text-stone-950 border-emerald-300'
                    : 'bg-stone-950 text-emerald-300 border-emerald-400/40'
                }`}
              >
                <Gift className="w-3.5 h-3.5" />
                {customPlanFreeMonth ? '✓ +1 Month Free Extra Service (+30d)' : '+ Give 1 Month Free Extra Service'}
              </button>

              <div className="font-bold">
                Original: <span className="line-through text-rose-300">₹{adhocCustomPreview.originalTotal}</span>{' '}
                → Final: <span className="text-emerald-300 text-sm">₹{adhocCustomPreview.finalPrice}</span> ({adhocCustomPreview.totalDays} days)
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold">Plan:</span>
              <select value={selectedPlanId} onChange={(e) => setSelectedPlanId(e.target.value)} className={THEME.select}>
                {plansCatalog.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.totalDays}d) — ₹{p.finalPrice}
                    {p.appliedDiscount > 0 && (p.discountTarget || 'ORIGINAL') === 'ORIGINAL'
                      ? ` (Was ₹${p.originalTotal})`
                      : ''}
                  </option>
                ))}
                <option value="CUSTOM">✨ One-Time Custom Plan (Months, Stand, Discount &amp; +1M Free)</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPlanId('CUSTOM')}
              className={`px-3 py-1.5 rounded-xl font-bold border transition ${
                selectedPlanId === 'CUSTOM'
                  ? 'bg-amber-400 text-stone-950 border-amber-300'
                  : 'bg-stone-900 text-amber-300 border-amber-400/40 hover:bg-amber-400/15'
              }`}
            >
              + Custom One-Time Offer
            </button>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold">Payment:</span>
              <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} className={THEME.select}>
                <option value="CASH">Cash Collected</option>
                <option value="UPI">UPI Payment</option>
              </select>
            </div>
          </div>
          <button type="submit" className={`px-5 py-2.5 rounded-xl text-sm ${THEME.primaryBtn}`}>
            Assign Stand to Owner
          </button>
        </div>
      </form>

      {/* Bundle & Bulk Order Pricing Builder */}
      <div className={`p-5 space-y-3 ${THEME.card}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Layers className={`w-4 h-4 ${THEME.accentText}`} />
              <span>Bundle &amp; Bulk Order Builder ({selectedForBundle.length} stands selected)</span>
            </div>
            <p className={`text-[11px] ${THEME.muted}`}>
              1. Select stands below &amp; set Total Bundle Price first • 2. Apply discount on Bundle Price &amp; optional +1 month free.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCustomBundleFreeMonth((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition ${
              customBundleFreeMonth
                ? 'bg-emerald-500 text-stone-950 border-emerald-300'
                : 'bg-stone-900 text-emerald-300 border-emerald-400/40'
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            {customBundleFreeMonth ? '✓ +1 Month Free Added (+30d)' : '+ Give 1 Month Free Service'}
          </button>
        </div>

        <div className="grid sm:grid-cols-5 gap-2.5 items-end">
          <div>
            <label className="block text-[11px] font-bold mb-1 text-stone-300">Bundle / Bulk Name</label>
            <input
              type="text"
              value={newBundleTitle}
              onChange={(e) => setNewBundleTitle(e.target.value)}
              placeholder="e.g. Cafe Multi-Stand Pack"
              className={`${THEME.input} text-xs`}
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1 text-amber-300">1. Set Bundle Price (₹)</label>
            <input
              type="number"
              min={0}
              value={customBundlePrice}
              onChange={(e) => setCustomBundlePrice(e.target.value)}
              placeholder="e.g. 1499"
              className={`${THEME.input} text-xs`}
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1 text-emerald-300">2. Discount on Bundle</label>
            <div className="flex gap-1">
              <select
                value={bundleDiscountType}
                onChange={(e) => setBundleDiscountType(e.target.value)}
                className={THEME.select}
              >
                <option value="FLAT">₹</option>
                <option value="PERCENT">%</option>
              </select>
              <input
                type="number"
                min={0}
                value={bundleDiscountValue}
                onChange={(e) => setBundleDiscountValue(e.target.value)}
                placeholder="0"
                className={`${THEME.input} text-xs`}
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1 text-stone-300">
              Months → <span className="text-amber-300">{bundleTotalDays} Days</span>
            </label>
            <input
              type="number"
              min={1}
              max={120}
              value={customBundleMonths}
              onChange={(e) => setCustomBundleMonths(e.target.value)}
              placeholder="e.g. 3"
              className={`${THEME.input} text-xs`}
            />
          </div>
          <button
            type="button"
            onClick={createBundleFromSelected}
            disabled={selectedForBundle.length === 0 || !newBundleTitle.trim()}
            className={`py-2.5 px-4 rounded-xl text-xs disabled:opacity-45 ${THEME.primaryBtn}`}
          >
            Create Bundle (₹{finalDiscountedBundlePrice})
          </button>
        </div>

        {safeBundleOrig > 0 && (
          <div className="text-xs text-stone-200 font-semibold pt-1">
            Bundle Summary: Original Bundle{' '}
            {appliedBundleDiscount > 0 ? (
              <>
                <span className="line-through text-rose-300">₹{safeBundleOrig.toLocaleString('en-IN')}</span> → Final Bundle{' '}
                <strong className="text-emerald-300">₹{finalDiscountedBundlePrice.toLocaleString('en-IN')}</strong>{' '}
                <span className="text-emerald-300">(Saved ₹{appliedBundleDiscount.toLocaleString('en-IN')})</span>
              </>
            ) : (
              <strong className="text-amber-300">₹{safeBundleOrig.toLocaleString('en-IN')}</strong>
            )}{' '}
            • Validity: <strong className="text-white">{bundleTotalDays} Days</strong>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="font-bold text-lg text-white drop-shadow">All Deployed Stands ({stands.length})</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {stands.map((s) => {
            const planObj = resolvePlanDetails(s.plan_type, s.plan_amount, plansCatalog);
            const activeFinalPrice = s.plan_amount ?? planObj.price;
            const hasDiscountDisplay = planObj.originalPrice > activeFinalPrice;
            return (
              <div key={s.id} className={`p-5 space-y-3 ${THEME.card}`}>
                <div className="flex items-start justify-between gap-2">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input type="checkbox" checked={selectedForBundle.includes(s.id)} onChange={() => toggleSelectStand(s.id)} className="rounded text-amber-400" />
                    <div>
                      <h3 className="font-bold text-sm text-white">{s.business_name} <span className={`text-xs font-normal ${THEME.muted}`}>({s.location_label || 'Main'})</span></h3>
                      <p className={`text-xs ${THEME.muted}`}>Owner: <strong className="text-white">{s.owner_email || 'Unassigned'}</strong></p>
                    </div>
                  </label>
                  <span className={`font-mono text-xs px-2.5 py-0.5 rounded-full font-bold ${THEME.badgePill}`}>{s.stand_slug}</span>
                </div>

                {s.bundle_name && (
                  <div className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${THEME.subCard}`}>
                    <Layers className={`w-3 h-3 ${THEME.accentText}`} /> Bundle: {s.bundle_name}
                  </div>
                )}

                <div className={`text-xs ${THEME.muted}`}>
                  Plan: <strong className="text-white">{planObj.label} • {planObj.days}d</strong> (
                  {hasDiscountDisplay && (
                    <span className="line-through text-rose-300 mr-1">₹{planObj.originalPrice}</span>
                  )}
                  <strong className="text-emerald-300">₹{activeFinalPrice}</strong>) • {s.payment_status} ({s.payment_method || 'CASH'})
                  {s.subscription_expires_at && <> • Exp: {new Date(s.subscription_expires_at).toLocaleDateString('en-IN')}</>}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-white/15 text-xs">
                  <button onClick={() => approveAndExtendPayment(s)} className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold">
                    Approve +{planObj.days}d
                  </button>
                  <button
                    onClick={() => openReassignModal(s)}
                    className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1 ${THEME.badgePill}`}
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Reassign / Custom Plan
                  </button>
                  <button
                    onClick={() => deleteStand(s)}
                    className={`px-3 py-1.5 rounded-xl inline-flex items-center gap-1 ml-auto ${THEME.dangerBtn}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Deleted Stands Audit Log */}
      <div className="space-y-3">
        <h2 className="font-bold text-lg text-white drop-shadow">Deleted Stands Audit Log ({deletedStandsLog.length})</h2>
        <div className={`divide-y divide-white/15 ${THEME.card}`}>
          {deletedStandsLog.length === 0 && (
            <p className={`p-5 text-xs ${THEME.muted}`}>No deleted stands recorded yet.</p>
          )}
          {deletedStandsLog.map((item) => (
            <div key={item.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <div className="text-white font-bold">
                  {item.business_name || 'Unnamed'} ({item.stand_slug}) • <span className="text-rose-300">DELETED</span>
                </div>
                <div className={THEME.muted}>
                  Owner: {item.owner_email || 'Unassigned'} • Bundle: {item.bundle_name || '—'} • Feedback Purged: {item.deleted_feedback_count} • Deleted on{' '}
                  <strong>{new Date(item.deleted_at).toLocaleString('en-IN')}</strong> by {item.deleted_by_email}
                </div>
              </div>
              <span className="font-mono text-[10px] text-stone-400">SHA256: {item.integrity_sha256?.slice(0, 12)}...</span>
            </div>
          ))}
        </div>
      </div>

      {/* 15-Day Deletion & Payment Recovery Ledger */}
      <div className="space-y-3">
        <h2 className="font-bold text-lg text-white drop-shadow">15-Day Account Deletion Ledger ({deletedHistory.length})</h2>
        <div className={`divide-y divide-white/15 ${THEME.card}`}>
          {deletedHistory.length === 0 && (
            <p className={`p-5 text-xs ${THEME.muted}`}>No account deletion requests recorded yet.</p>
          )}
          {deletedHistory.map((item) => (
            <div key={item.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <div className="text-white font-bold">
                  {item.owner_email} {item.owner_name ? `(${item.owner_name})` : ''} •{' '}
                  <span className={item.status === 'PENDING_15D_GRACE' ? 'text-amber-300' : item.status === 'RESTORED_AFTER_PAYMENT' ? 'text-emerald-300' : 'text-rose-300'}>
                    {item.status}
                  </span>
                </div>
                <div className={THEME.muted}>
                  Stands: {item.stands_deleted_count} • Feedback: {item.feedback_deleted_count} • Permanent Purge Date:{' '}
                  <strong>{new Date(item.permanent_delete_at).toLocaleDateString('en-IN')}</strong>
                </div>
              </div>

              {item.status === 'PENDING_15D_GRACE' && (
                <button
                  type="button"
                  onClick={() => restoreOwnerAccount(item.id, item.owner_email)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Grant Access &amp; Restart (Paid)
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {editStand && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] overscroll-contain">
          <form onSubmit={saveReassignedStand} className={`max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 space-y-4 ${THEME.card}`}>
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-base text-white">Reassign / Custom Plan — {editStand.stand_slug}</h3>
              <button type="button" onClick={() => setEditStand(null)} className="p-1 rounded-lg hover:bg-white/15"><X className="w-5 h-5" /></button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1 text-white">
                  Reassign Owner Email (Current: <span className="text-amber-300">{editForm.current_masked_email}</span> — leave blank to keep current)
                </label>
                <input
                  type="email"
                  value={editForm.owner_email}
                  onChange={(e) => setEditForm({ ...editForm, owner_email: e.target.value })}
                  placeholder="Enter new owner email only if changing ownership"
                  className={THEME.input}
                />
              </div>
              <div>
                <label className="block font-bold mb-1 text-white">Business Name</label>
                <input type="text" required value={editForm.business_name} onChange={(e) => setEditForm({ ...editForm, business_name: e.target.value })} className={THEME.input} />
              </div>
              <div>
                <label className="block font-bold mb-1 text-white">Stand Serial</label>
                <input type="text" required value={editForm.stand_slug} onChange={(e) => setEditForm({ ...editForm, stand_slug: e.target.value })} className={`${THEME.input} font-mono uppercase`} />
              </div>
              <div>
                <label className="block font-bold mb-1 text-white">Placement / Floor</label>
                <input type="text" value={editForm.location_label} onChange={(e) => setEditForm({ ...editForm, location_label: e.target.value })} className={THEME.input} />
              </div>
              <div>
                <label className="block font-bold mb-1 text-white">Bundle / Bulk Label</label>
                <input type="text" value={editForm.bundle_name} onChange={(e) => setEditForm({ ...editForm, bundle_name: e.target.value })} className={THEME.input} />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1 text-white">Google Place ID or HTTPS Review Link</label>
                <input type="text" required value={editForm.google_review_url} onChange={(e) => setEditForm({ ...editForm, google_review_url: e.target.value })} className={THEME.input} />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1 text-white">Instagram Username</label>
                <div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden focus-within:border-amber-400">
                  <span className="px-3 py-2.5 text-xs font-mono text-pink-300 bg-white/5 border-r border-white/10 shrink-0 select-none">
                    https://www.instagram.com/
                  </span>
                  <input
                    type="text"
                    value={editForm.instagram_handle}
                    onChange={(e) => setEditForm({ ...editForm, instagram_handle: e.target.value })}
                    placeholder="yourhandle"
                    className="w-full px-3 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1 text-white">WhatsApp (10-Digit)</label>
                <div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden focus-within:border-amber-400">
                  <span className="px-2.5 py-2.5 text-xs font-mono text-emerald-300 bg-white/5 border-r border-white/10 shrink-0 select-none">
                    https://wa.me/+91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={editForm.whatsapp_number}
                    onChange={(e) => setEditForm({ ...editForm, whatsapp_number: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    placeholder="8827379677"
                    className="w-full px-2.5 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1 text-white">YouTube Channel</label>
                <div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden focus-within:border-amber-400">
                  <span className="px-2.5 py-2.5 text-xs font-mono text-red-300 bg-white/5 border-r border-white/10 shrink-0 select-none">
                    youtube.com/@
                  </span>
                  <input
                    type="text"
                    value={editForm.youtube_handle}
                    onChange={(e) => setEditForm({ ...editForm, youtube_handle: e.target.value })}
                    placeholder="channelname"
                    className="w-full px-2.5 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1 text-white">Plan</label>
                <select value={editForm.plan_type} onChange={(e) => setEditForm({ ...editForm, plan_type: e.target.value })} className={`w-full ${THEME.select}`}>
                  {plansCatalog.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.totalDays}d) — ₹{p.finalPrice}</option>
                  ))}
                  <option value="CUSTOM">✨ Custom Plan (Custom Days &amp; Price)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1 text-white">Direct Expiry Date Override</label>
                <input
                  type="date"
                  value={editForm.expiry_date_input}
                  onChange={(e) => setEditForm({ ...editForm, expiry_date_input: e.target.value })}
                  className={THEME.input}
                />
              </div>

              {editForm.plan_type === 'CUSTOM' && (
                <div className={`sm:col-span-2 p-3 grid grid-cols-3 gap-2.5 ${THEME.subCard}`}>
                  <div>
                    <label className="block font-bold mb-1 text-amber-300">Custom Name</label>
                    <input
                      type="text"
                      required
                      value={editForm.custom_plan_label}
                      onChange={(e) => setEditForm({ ...editForm, custom_plan_label: e.target.value })}
                      className={THEME.input}
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1 text-amber-300">Days</label>
                    <input
                      type="number"
                      min={1}
                      max={3650}
                      required
                      value={editForm.custom_plan_days}
                      onChange={(e) => setEditForm({ ...editForm, custom_plan_days: e.target.value })}
                      className={THEME.input}
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1 text-amber-300">Price (₹)</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={editForm.custom_plan_price}
                      onChange={(e) => setEditForm({ ...editForm, custom_plan_price: e.target.value })}
                      className={THEME.input}
                    />
                  </div>
                </div>
              )}

              <div className="sm:col-span-2 flex items-center pt-1">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-white">
                  <input type="checkbox" checked={editForm.is_active} onChange={(e) => setEditForm({ ...editForm, is_active: e.target.checked })} className="rounded text-amber-400" />
                  Stand Active
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditStand(null)} className="px-4 py-2 rounded-xl border border-white/25 text-xs font-bold text-white">Cancel</button>
              <button type="submit" className={`px-5 py-2 rounded-xl text-xs ${THEME.primaryBtn}`}>Save &amp; Reassign QR</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ==================== 5. SHOP OWNER DASHBOARD ==================== */
function ShopOwnerDashboard({ session, profile, onGoHome }) {
  const [stands, setStands] = useState([]);
  const [logs, setLogs] = useState([]);
  const [activeBundleFilter, setActiveBundleFilter] = useState('ALL');
  const [copiedId, setCopiedId] = useState('');

  const [chartType, setChartType] = useState('PIE');
  const [showFeedbackInbox, setShowFeedbackInbox] = useState(false);
  const [analyticsStandId, setAnalyticsStandId] = useState('ALL');
  const [receive15dReports, setReceive15dReports] = useState(profile?.receive_15d_reports !== false);

  const [plansCatalog, setPlansCatalog] = useState(() => getCachedPlansCatalog());

  const [payStand, setPayStand] = useState(null);
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [selectedPayMethod, setSelectedPayMethod] = useState('CASH');
  const [payNotice, setPayNotice] = useState('');

  // Survey Questions & Keywords Modal State (Up to 3 custom questions + presets = 3 total, up to 15 keywords)
  const [questionModalStand, setQuestionModalStand] = useState(null);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState(['quality', 'staff', 'cleanliness']);
  const [customQuestion1, setCustomQuestion1] = useState('');
  const [customQuestion2, setCustomQuestion2] = useState('');
  const [customQuestion3, setCustomQuestion3] = useState('');
  const [reviewKeywordsInput, setReviewKeywordsInput] = useState('');
  const [questionCategoryFilter, setQuestionCategoryFilter] = useState('ALL');
  const [questionSaveError, setQuestionSaveError] = useState('');
  const [questionSaveBusy, setQuestionSaveBusy] = useState(false);

  const [socialModalStand, setSocialModalStand] = useState(null);
  const [ownerIgHandle, setOwnerIgHandle] = useState('');
  const [ownerWaNumber, setOwnerWaNumber] = useState('');
  const [ownerYtHandle, setOwnerYtHandle] = useState('');
  const [socialSaveError, setSocialSaveError] = useState('');

  const [ownerActionCaptcha, setOwnerActionCaptcha] = useState('');

  const [cancelStand, setCancelStand] = useState(null);
  const [cancelOtpSent, setCancelOtpSent] = useState(false);
  const [cancelOtpCode, setCancelOtpCode] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [cancelBusy, setCancelBusy] = useState(false);

  const [deleteAllModal, setDeleteAllModal] = useState(false);
  const [delOtpSent, setDelOtpSent] = useState(false);
  const [delOtpCode, setDelOtpCode] = useState('');
  const [delError, setDelError] = useState('');
  const [delBusy, setDelBusy] = useState(false);

  const maskOwnerEmail = (raw) => {
    const [user, domain] = (raw || '').split('@');
    if (!domain) return raw;
    return `${user.slice(0, 2)}***@${domain}`;
  };

  const loadOwnerData = async () => {
    const remotePlans = await fetchGlobalPlansCatalog();
    setPlansCatalog(remotePlans);

    const { data: sData } = await supabase
      .from('qr_stands')
      .select('id, stand_slug, business_name, location_label, bundle_name, google_review_url, instagram_url, whatsapp_url, youtube_url, plan_type, plan_amount, payment_method, payment_status, is_active, subscription_expires_at, survey_questions, review_keywords, created_at')
      .order('created_at', { ascending: false });

    const ownerStands = sData || [];
    setStands(ownerStands);

    if (ownerStands.length > 0) {
      const standIds = ownerStands.map((s) => s.id);
      const { data: lData } = await supabase
        .from('feedback_logs')
        .select('id, stand_id, rating_score, feedback_text, customer_contact, routed_to_google, created_at')
        .in('stand_id', standIds)
        .order('created_at', { ascending: false })
        .limit(100);
      setLogs(lData || []);
    } else {
      setLogs([]);
    }
  };

  useEffect(() => { loadOwnerData(); }, [session]);

  useEffect(() => {
    const hasOpenModal = Boolean(payStand || questionModalStand || socialModalStand || cancelStand || deleteAllModal);
    document.body.style.overflow = hasOpenModal ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [payStand, questionModalStand, socialModalStand, cancelStand, deleteAllModal]);

  const sendOwnerOtpViaGate = async () => {
    if (TURNSTILE_SITE_KEY && !ownerActionCaptcha) {
      return { error: { message: 'Please complete the human verification check first.' } };
    }
    try {
      const res = await fetch('/api/auth-gate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: session.user.email.trim().toLowerCase(),
          turnstileToken: ownerActionCaptcha,
          redirectTo: `${window.location.origin}/dashboard`,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { error: { message: data.error || data.msg || 'Verification gate failed.' } };
      return { error: null };
    } catch {
      return { error: { message: 'Verification gate unreachable. Please try again.' } };
    }
  };

  const toggle15dEmailPreference = async () => {
    const nextVal = !receive15dReports;
    const { error } = await supabase
      .from('owner_profiles')
      .update({ receive_15d_reports: nextVal })
      .eq('id', session.user.id);
    if (error) {
      setPayNotice(`Could not update email preference: ${error.message}`);
      return;
    }
    setReceive15dReports(nextVal);
    setPayNotice(nextVal ? '15-Day Automated Survey Report Emails enabled.' : '15-Day Automated Survey Report Emails paused.');
  };

  const openQuestionsModal = (s) => {
    const normalized = normalizeStandQuestions(s.survey_questions);
    const matchedIds = normalized
      .filter((q) => QUESTION_LIBRARY.some((lib) => lib.id === q.id))
      .map((q) => q.id);
    const customItems = normalized.filter((q) => !QUESTION_LIBRARY.some((lib) => lib.id === q.id));

    setQuestionModalStand(s);
    setSelectedQuestionIds(matchedIds.slice(0, 3));
    setCustomQuestion1(customItems[0] ? customItems[0].en : '');
    setCustomQuestion2(customItems[1] ? customItems[1].en : '');
    setCustomQuestion3(customItems[2] ? customItems[2].en : '');
    setReviewKeywordsInput(s.review_keywords || '');
    setQuestionCategoryFilter('ALL');
    setQuestionSaveError('');
  };

  const toggleQuestionChoice = (qId) => {
    setQuestionSaveError('');
    setSelectedQuestionIds((prev) => {
      if (prev.includes(qId)) {
        return prev.filter((id) => id !== qId);
      }
      const customCount =
        (customQuestion1.trim() ? 1 : 0) +
        (customQuestion2.trim() ? 1 : 0) +
        (customQuestion3.trim() ? 1 : 0);
      const maxSlots = Math.max(0, 3 - customCount);
      if (prev.length >= maxSlots) {
        setQuestionSaveError(
          maxSlots === 0
            ? 'You already entered 3 custom questions. Clear one custom question first to pick a preset.'
            : `You can select up to ${maxSlots} preset question(s) while using ${customCount} custom question(s). Uncheck one first.`
        );
        return prev;
      }
      return [...prev, qId];
    });
  };

  const saveStandQuestionsAndKeywords = async (e) => {
    e.preventDefault();
    if (!questionModalStand) return;

    const chosenObjects = selectedQuestionIds
      .map((id) => QUESTION_LIBRARY.find((q) => q.id === id))
      .filter(Boolean);

    const customEntries = [
      { id: 'custom_owner_1', val: customQuestion1 },
      { id: 'custom_owner_2', val: customQuestion2 },
      { id: 'custom_owner_3', val: customQuestion3 },
    ];

    customEntries.forEach((entry) => {
      const cleanCustom = entry.val.trim().replace(/[<>{}]/g, '').slice(0, 90);
      if (cleanCustom) {
        chosenObjects.push({
          id: entry.id,
          category: 'Custom',
          en: cleanCustom,
          hi: cleanCustom,
          hinglish: cleanCustom,
          phraseEn: cleanCustom.toLowerCase(),
          phraseHi: cleanCustom,
          phraseHinglish: cleanCustom,
        });
      }
    });

    if (chosenObjects.length !== 3) {
      setQuestionSaveError(`Please select or enter exactly 3 questions total (currently ${chosenObjects.length} selected).`);
      return;
    }

    const cleanKeywords = reviewKeywordsInput
      .split(',')
      .map((k) => k.trim().replace(/[<>{}]/g, ''))
      .filter(Boolean)
      .slice(0, 15)
      .join(', ')
      .slice(0, 300);

    setQuestionSaveBusy(true);
    setQuestionSaveError('');

    const { error } = await supabase
      .from('qr_stands')
      .update({
        survey_questions: chosenObjects,
        review_keywords: cleanKeywords || null,
      })
      .eq('id', questionModalStand.id);

    setQuestionSaveBusy(false);

    if (error) {
      setQuestionSaveError(error.message);
    } else {
      setPayNotice(`Saved 3 custom survey questions & up to 15 review keywords for ${questionModalStand.stand_slug}!`);
      setQuestionModalStand(null);
      loadOwnerData();
    }
  };

  const openSocialLinksModal = (s) => {
    setSocialModalStand(s);
    setOwnerIgHandle(extractSocialHandle(s.instagram_url, 'instagram'));
    setOwnerWaNumber(extractSocialHandle(s.whatsapp_url, 'whatsapp'));
    setOwnerYtHandle(extractSocialHandle(s.youtube_url, 'youtube'));
    setSocialSaveError('');
  };

  const saveOwnerSocialLinks = async (e) => {
    e.preventDefault();
    if (!socialModalStand) return;

    const builtIg = buildSocialUrlFromHandle(ownerIgHandle, 'instagram');
    const builtWa = buildSocialUrlFromHandle(ownerWaNumber, 'whatsapp');
    const builtYt = buildSocialUrlFromHandle(ownerYtHandle, 'youtube');

    if (builtWa === 'INVALID_WA_10_DIGITS') {
      setSocialSaveError('Please enter a valid 10-digit WhatsApp mobile number (digits only; +91 is added automatically).');
      return;
    }

    const cleanIg = sanitizeSocialUrl(builtIg, 'instagram');
    const cleanWa = sanitizeSocialUrl(builtWa, 'whatsapp');
    const cleanYt = sanitizeSocialUrl(builtYt, 'youtube');

    if ((ownerIgHandle.trim() && !cleanIg) || (ownerWaNumber.trim() && !cleanWa) || (ownerYtHandle.trim() && !cleanYt)) {
      setSocialSaveError('Invalid characters detected in social media handle. Please enter only your username/channel or 10-digit number.');
      return;
    }

    const { error } = await supabase
      .from('qr_stands')
      .update({
        instagram_url: cleanIg || null,
        whatsapp_url: cleanWa || null,
        youtube_url: cleanYt || null,
      })
      .eq('id', socialModalStand.id);

    if (error) {
      setSocialSaveError(error.message);
    } else {
      setPayNotice(`Saved Instagram, WhatsApp & YouTube buttons for ${socialModalStand.stand_slug}.`);
      setSocialModalStand(null);
      loadOwnerData();
    }
  };

  const downloadOwnerData = async () => {
    const { data: consentLogs } = await supabase
      .from('consent_audit_logs')
      .select('id, user_email, consent_type, granted, recorded_at')
      .eq('user_id', session.user.id);

    const safeProfile = {
      ...profile,
      email: maskOwnerEmail(session.user.email),
      full_name: profile?.full_name && !profile.full_name.includes('@') ? profile.full_name : null,
    };

    const exportPayload = {
      exported_at: new Date().toISOString(),
      retention_policy: 'Account deletion enters a 15-day payment recovery window before permanent erasure.',
      owner_profile: safeProfile,
      consent_timestamps: consentLogs || [],
      assigned_qr_stands: stands,
      feedback_records: logs,
    };

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FeedbackPulse101-Data-Export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const initiateDeleteAllOtp = async () => {
    if (delBusy) return;
    setDelError('');
    setDelBusy(true);
    const { error } = await sendOwnerOtpViaGate();
    setDelBusy(false);
    setOwnerActionCaptcha('');
    if (error) setDelError(error.message);
    else setDelOtpSent(true);
  };

  const confirmDeleteAllWithOtp = async (e) => {
    e.preventDefault();
    setDelError('');
    setDelBusy(true);

    const { error: otpErr } = await supabase.auth.verifyOtp({
      email: session.user.email,
      token: delOtpCode.trim(),
      type: 'email',
    });

    if (otpErr) {
      setDelBusy(false);
      setDelError('Invalid or expired 8-digit OTP PIN. Please request a fresh code and try again.');
      return;
    }

    const { error: rpcErr } = await supabase.rpc('request_owner_account_deletion');
    if (rpcErr) {
      setDelBusy(false);
      setDelError(`Account deletion error: ${rpcErr.message}`);
      return;
    }

    setStands([]);
    setLogs([]);
    setDelBusy(false);
    setDeleteAllModal(false);
    await supabase.auth.signOut({ scope: 'global' });
    onGoHome();
  };

  const getDaysLeft = (isoDate) => {
    if (!isoDate) return 0;
    const targetTime = new Date(isoDate).getTime();
    if (Number.isNaN(targetTime)) return 0;
    return Math.max(0, Math.ceil((targetTime - Date.now()) / (1000 * 60 * 60 * 24)));
  };

  const expiringSoonStands = stands.filter(
    (s) => s.is_active && getDaysLeft(s.subscription_expires_at) <= 7
  );
  const bundleNames = Array.from(new Set(stands.map((s) => s.bundle_name).filter(Boolean)));
  const visibleStands = activeBundleFilter === 'ALL'
    ? stands
    : stands.filter((s) => s.bundle_name === activeBundleFilter);

  const selectedPlanObj = resolvePlanDetails(
    selectedPlanId || payStand?.plan_type,
    payStand?.plan_type === selectedPlanId ? payStand?.plan_amount : null,
    plansCatalog
  );

  const fifteenDaysAgoMs = Date.now() - 15 * 24 * 60 * 60 * 1000;
  const recent15dLogs = logs.filter((l) => {
    const isWithin15d = new Date(l.created_at).getTime() >= fifteenDaysAgoMs;
    const matchesStand = analyticsStandId === 'ALL' || l.stand_id === analyticsStandId;
    return isWithin15d && matchesStand;
  });

  const pos15d = recent15dLogs.filter((l) => l.rating_score >= 8).length;
  const priv15d = recent15dLogs.length - pos15d;
  const posAngle = recent15dLogs.length > 0 ? Math.round((pos15d / recent15dLogs.length) * 360) : 180;
  const avgStars15d = recent15dLogs.length > 0
    ? (recent15dLogs.reduce((sum, l) => sum + Number(l.rating_score || 0), 0) / (recent15dLogs.length * 3)).toFixed(1)
    : '0.0';

  const last15Dates = Array.from({ length: 15 }, (_, idx) => {
    const d = new Date(Date.now() - (14 - idx) * 24 * 60 * 60 * 1000);
    const key = d.toLocaleDateString('en-CA');
    const dayLogs = recent15dLogs.filter((l) => new Date(l.created_at).toLocaleDateString('en-CA') === key);
    return {
      dateKey: key,
      shortDate: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      total: dayLogs.length,
      positive: dayLogs.filter((l) => l.rating_score >= 8).length,
      privateCount: dayLogs.filter((l) => l.rating_score < 8).length,
    };
  });
  const maxDateCount = Math.max(1, ...last15Dates.map((d) => d.total));

  const openRenewalModal = async (stand) => {
    setPayStand(stand);
    setSelectedPlanId(stand.plan_type || plansCatalog[0]?.id || '');
    setSelectedPayMethod('CASH');
    const freshPlans = await fetchGlobalPlansCatalog();
    setPlansCatalog(freshPlans);
  };

  const submitIndividualPayment = async () => {
    if (!payStand || !selectedPlanObj?.id) return;

    const { error } = await supabase
      .from('qr_stands')
      .update({
        plan_type: selectedPlanObj.id,
        plan_amount: selectedPlanObj.price,
        payment_method: selectedPayMethod,
        payment_status: selectedPayMethod === 'CASH' ? 'CASH_PENDING_COLLECTION' : 'UPI_PENDING_VERIFY',
      })
      .eq('id', payStand.id);

    if (error) {
      setPayNotice(`Error recording renewal: ${error.message}`);
      return;
    }

    setPayNotice(
      selectedPayMethod === 'CASH'
        ? `Cash renewal request (${selectedPlanObj.label} • ${selectedPlanObj.days}d — ₹${selectedPlanObj.price}) recorded for ${payStand.stand_slug}.`
        : `UPI renewal (${selectedPlanObj.label} • ${selectedPlanObj.days}d — ₹${selectedPlanObj.price}) submitted for ${payStand.stand_slug}.`
    );
    setPayStand(null);
    loadOwnerData();
  };

  const initiateCancelOtp = async () => {
    if (cancelBusy) return;
    setCancelError('');
    setCancelBusy(true);
    const { error } = await sendOwnerOtpViaGate();
    setCancelBusy(false);
    setOwnerActionCaptcha('');
    if (error) setCancelError(error.message);
    else setCancelOtpSent(true);
  };

  const confirmCancelWithOtp = async (e) => {
    e.preventDefault();
    setCancelError('');
    setCancelBusy(true);
    const { error } = await supabase.auth.verifyOtp({
      email: session.user.email,
      token: cancelOtpCode.trim(),
      type: 'email',
    });
    if (error) {
      setCancelBusy(false);
      setCancelError('Invalid or expired 8-digit OTP PIN.');
      return;
    }

    const { error: cancelDbErr } = await supabase
      .from('qr_stands')
      .update({ is_active: false, payment_status: 'CANCELLED' })
      .eq('id', cancelStand.id);

    setCancelBusy(false);
    if (cancelDbErr) {
      setCancelError(cancelDbErr.message || 'Could not cancel subscription.');
      return;
    }

    setCancelStand(null);
    setCancelOtpSent(false);
    setCancelOtpCode('');
    setPayNotice(`Subscription for stand ${cancelStand.stand_slug} has been cancelled after OTP verification.`);
    loadOwnerData();
  };

  const assignedStandPlan = payStand
    ? resolvePlanDetails(payStand.plan_type, payStand.plan_amount, plansCatalog)
    : null;

  const questionCategories = ['ALL', ...Array.from(new Set(QUESTION_LIBRARY.map((q) => q.category)))];
  const filteredQuestionLibrary =
    questionCategoryFilter === 'ALL'
      ? QUESTION_LIBRARY
      : QUESTION_LIBRARY.filter((q) => q.category === questionCategoryFilter);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <a href="#section-account" className={`px-3.5 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 ${THEME.card}`}>
          <User className="w-3.5 h-3.5 text-amber-300" /> 1. My Account
        </a>
        <a href="#section-analytics" className={`px-3.5 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 ${THEME.card}`}>
          <BarChart3 className="w-3.5 h-3.5 text-amber-300" /> 2. Review Analysis
        </a>
        <a href="#section-stands" className={`px-3.5 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 ${THEME.card}`}>
          <CreditCard className="w-3.5 h-3.5 text-amber-300" /> 3. Payment Plans &amp; QR Stands
        </a>
        <button
          type="button"
          onClick={() => {
            setShowFeedbackInbox((prev) => {
              const next = !prev;
              if (next) {
                setTimeout(() => {
                  document.getElementById('section-feedback')?.scrollIntoView({ behavior: 'smooth' });
                }, 60);
              }
              return next;
            });
          }}
          className={`px-3.5 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 transition ${
            showFeedbackInbox ? THEME.primaryBtn : THEME.card
          }`}
        >
          <MessageSquareText className={`w-3.5 h-3.5 ${showFeedbackInbox ? 'text-stone-950' : 'text-amber-300'}`} />
          4. Customer Feedback ({logs.length})
        </button>
      </div>

      {expiringSoonStands.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-400 text-stone-950 font-semibold flex flex-wrap items-center justify-between gap-3 shadow">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 shrink-0" />
            <div className="text-xs sm:text-sm">
              <strong>Subscription Renewal Reminder (Within 7 Days):</strong>{' '}
              {expiringSoonStands.map((s) => `${s.stand_slug} (${getDaysLeft(s.subscription_expires_at)}d left)`).join(', ')}.
            </div>
          </div>
          <button
            onClick={() => openRenewalModal(expiringSoonStands[0])}
            className="px-4 py-2 rounded-xl bg-stone-950 text-white text-xs font-bold"
          >
            Renew Subscription Now
          </button>
        </div>
      )}

      {payNotice && (
        <div className="p-4 rounded-2xl bg-emerald-600 text-white text-xs font-bold flex justify-between items-center shadow">
          <span>{payNotice}</span>
          <button onClick={() => setPayNotice('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* ==================== SECTION 1: MY ACCOUNT & DATA PRIVACY ==================== */}
      <section id="section-account" className={`p-6 sm:p-7 space-y-4 ${THEME.card}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${THEME.badgePill}`}>
              <User className="w-3 h-3" /> 1. My Account &amp; Privacy
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Shop Owner Dashboard</h1>
            <p className={`text-xs ${THEME.muted}`}>
              {profile.full_name && !profile.full_name.includes('@') ? (
                <strong className="text-white">{profile.full_name} • </strong>
              ) : null}
              {profile.email || maskOwnerEmail(session.user.email)} • {stands.length} Assigned QR/NFC Stand(s)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={toggle15dEmailPreference}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                receive15dReports
                  ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/20 bg-stone-900 text-stone-300'
              }`}
            >
              15d Report Email: {receive15dReports ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={downloadOwnerData}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition ${THEME.subCard}`}
            >
              <Download className={`w-3.5 h-3.5 ${THEME.accentText}`} /> Download My Data
            </button>

            <button
              type="button"
              onClick={() => { setDeleteAllModal(true); setDelOtpSent(false); setDelOtpCode(''); setDelError(''); setOwnerActionCaptcha(''); }}
              className={`px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 transition ${THEME.dangerBtn}`}
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete Account &amp; Data
            </button>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: REVIEW ANALYSIS & COLLAPSIBLE FEEDBACK INBOX ==================== */}
      <section id="section-analytics" className="space-y-4">
        <div className={`p-6 space-y-5 ${THEME.card}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${THEME.badgePill}`}>
                <BarChart3 className="w-3 h-3" /> 2. Review Analysis
              </span>
              <h2 className="font-extrabold text-lg text-white">Last 15 Days Survey &amp; Star Analytics</h2>
              <p className={`text-xs ${THEME.muted}`}>
                Average Rating: <strong className="text-amber-300">{avgStars15d} / 5.0 ★</strong> • Stand-wise &amp; date-wise performance
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={analyticsStandId}
                onChange={(e) => setAnalyticsStandId(e.target.value)}
                className={THEME.select}
              >
                <option value="ALL">All Stands ({stands.length})</option>
                {stands.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.business_name} ({s.stand_slug})
                  </option>
                ))}
              </select>

              <div className="inline-flex rounded-xl border border-white/20 bg-stone-900 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setChartType('PIE')}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    chartType === 'PIE' ? 'bg-amber-400 text-stone-950' : 'text-stone-300 hover:text-white'
                  }`}
                >
                  Pie Chart
                </button>
                <button
                  type="button"
                  onClick={() => setChartType('BAR')}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    chartType === 'BAR' ? 'bg-amber-400 text-stone-950' : 'text-stone-300 hover:text-white'
                  }`}
                >
                  Bar Graph
                </button>
              </div>
            </div>
          </div>

          {chartType === 'PIE' ? (
            <div className="grid sm:grid-cols-2 gap-6 items-center pt-2">
              <div className="flex flex-col items-center justify-center gap-3">
                <div
                  style={{
                    background:
                      recent15dLogs.length === 0
                        ? '#292524'
                        : `conic-gradient(#10b981 0deg ${posAngle}deg, #f43f5e ${posAngle}deg 360deg)`,
                  }}
                  className="w-44 h-44 rounded-full flex items-center justify-center shadow-inner border border-white/15"
                >
                  <div className="w-28 h-28 rounded-full bg-stone-950 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-extrabold text-white">{recent15dLogs.length}</span>
                    <span className="text-[10px] uppercase tracking-wider text-stone-300">15d Surveys</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className={`p-3.5 flex items-center justify-between ${THEME.subCard}`}>
                  <span className="flex items-center gap-2 font-bold text-emerald-300">
                    <span className="w-3 h-3 rounded-full bg-emerald-500" /> Google-Routed (8–15★)
                  </span>
                  <span className="font-extrabold text-white">
                    {pos15d} ({recent15dLogs.length ? Math.round((pos15d / recent15dLogs.length) * 100) : 0}%)
                  </span>
                </div>
                <div className={`p-3.5 flex items-center justify-between ${THEME.subCard}`}>
                  <span className="flex items-center gap-2 font-bold text-rose-300">
                    <span className="w-3 h-3 rounded-full bg-rose-500" /> Private Resolution (&lt;8★)
                  </span>
                  <span className="font-extrabold text-white">
                    {priv15d} ({recent15dLogs.length ? Math.round((priv15d / recent15dLogs.length) * 100) : 0}%)
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="pt-2 space-y-3">
              <div className="h-44 flex items-end gap-1.5 sm:gap-2 pt-4 px-2 border-b border-white/15">
                {last15Dates.map((d) => {
                  const heightPct = Math.round((d.total / maxDateCount) * 100);
                  return (
                    <div key={d.dateKey} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                      <span className="text-[10px] font-bold text-amber-300">{d.total > 0 ? d.total : ''}</span>
                      <div
                        title={`${d.shortDate}: ${d.total} total (${d.positive} Google, ${d.privateCount} Private)`}
                        style={{ height: `${Math.max(d.total > 0 ? 10 : 3, heightPct)}%` }}
                        className={`w-full rounded-t-lg transition-all ${
                          d.total > 0 ? 'bg-amber-400 hover:bg-amber-300' : 'bg-stone-800'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between text-[10px] font-mono text-stone-300 px-1">
                <span>{last15Dates[0]?.shortDate}</span>
                <span>{last15Dates[7]?.shortDate}</span>
                <span>{last15Dates[14]?.shortDate}</span>
              </div>
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-2.5 pt-2 border-t border-white/15 text-xs">
            {stands.map((s) => {
              const sCount = logs.filter((l) => l.stand_id === s.id && new Date(l.created_at).getTime() >= fifteenDaysAgoMs).length;
              return (
                <div key={s.id} className={`p-3 flex items-center justify-between ${THEME.subCard}`}>
                  <span className="font-bold text-white truncate">
                    {s.business_name} <span className="text-amber-300 font-mono">({s.stand_slug})</span>
                  </span>
                  <span className="font-extrabold text-emerald-300 shrink-0">{sCount} / 15d</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Collapsible Customer Feedback Inbox */}
        <div id="section-feedback" className={`p-4 sm:p-5 space-y-3 ${THEME.card}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${THEME.badgePill}`}>
                <MessageSquareText className="w-3 h-3" /> 4. Customer Feedback Inbox ({logs.length})
              </span>
              <p className="text-[11px] text-stone-300 mt-1">
                Auto-retention policy: non-essential feedback auto-purges after 365 days
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowFeedbackInbox((prev) => !prev)}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition ${
                showFeedbackInbox
                  ? 'border border-white/25 bg-stone-900 hover:bg-stone-800 text-white'
                  : THEME.primaryBtn
              }`}
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              {showFeedbackInbox ? 'Hide Customer Feedback' : `View All Customer Feedback (${logs.length})`}
            </button>
          </div>

          {showFeedbackInbox && (
            <div className="divide-y divide-white/15 border-t border-white/15 pt-2">
              {logs.length === 0 && <p className={`py-4 text-xs ${THEME.muted}`}>No guest ratings recorded yet.</p>}
              {logs.map((l) => (
                <div key={l.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        l.rating_score >= 8
                          ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                          : 'bg-rose-500/25 text-rose-200 border border-rose-400/40'
                      }`}>
                        Score: {l.rating_score}/15
                      </span>
                      <span className={`text-xs ${THEME.muted}`}>{new Date(l.created_at).toLocaleString('en-IN')}</span>
                    </div>
                    <p className="text-sm mt-1 text-white">{l.feedback_text || 'Rated without written note'}</p>
                    {l.customer_contact && <p className={`text-xs font-bold mt-0.5 ${THEME.accentText}`}>Guest Contact: {l.customer_contact}</p>}
                  </div>
                  <span className={`text-xs font-bold ${THEME.muted}`}>{l.routed_to_google ? 'Routed to Google' : 'Private Resolution'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ==================== SECTION 3: PAYMENT PLANS & QR STANDS ==================== */}
      <section id="section-stands" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${THEME.badgePill}`}>
              <CreditCard className="w-3 h-3" /> 3. Payment Plans &amp; QR Stands
            </span>
            <h2 className="font-extrabold text-lg text-white drop-shadow mt-1">
              Your QR &amp; NFC Stands ({visibleStands.length})
            </h2>
          </div>
        </div>

        {bundleNames.length > 0 && (
          <div className={`p-4 space-y-3 ${THEME.card}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-white flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-amber-300" /> QR Bundles &amp; Bulk Packs:
                </span>
                <button
                  onClick={() => setActiveBundleFilter('ALL')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${activeBundleFilter === 'ALL' ? THEME.primaryBtn : 'bg-stone-900 border border-white/20 text-white'}`}
                >
                  All Stands ({stands.length})
                </button>
                {bundleNames.map((b) => (
                  <button
                    key={b}
                    onClick={() => setActiveBundleFilter(b)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${activeBundleFilter === b ? THEME.primaryBtn : 'bg-stone-900 border border-white/20 text-white'}`}
                  >
                    {b} ({stands.filter((s) => s.bundle_name === b).length} Stands)
                  </button>
                ))}
              </div>
            </div>

            {activeBundleFilter !== 'ALL' && (
              <div className="p-3 rounded-xl bg-amber-400/15 border border-amber-300/30 text-xs text-amber-100 flex flex-wrap items-center justify-between gap-2">
                <span>
                  Showing all <strong>{visibleStands.length}</strong> stands included in bundle <strong>{activeBundleFilter}</strong>
                </span>
                <span className="font-mono font-bold">
                  {visibleStands.map((s) => s.stand_slug).join(' + ')}
                </span>
              </div>
            )}
          </div>
        )}

        {visibleStands.length === 0 ? (
          <div className={`p-8 text-center text-sm ${THEME.card}`}>
            No QR stands are linked to <strong className="text-white">{profile.email || maskOwnerEmail(session.user.email)}</strong> yet. Contact sales@feedbackpulse101.in or +91 8827379677 to order or link your stand.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {visibleStands.map((s) => {
              const daysLeft = getDaysLeft(s.subscription_expires_at);
              const shareUrl = `${window.location.origin}/r/${s.stand_slug}`;
              const currentPlan = resolvePlanDetails(s.plan_type, s.plan_amount, plansCatalog);
              const standQs = normalizeStandQuestions(s.survey_questions);
              const expiryDateLabel = s.subscription_expires_at
                ? new Date(s.subscription_expires_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                : 'Active';
              return (
                <div key={s.id} className={`p-6 space-y-4 ${THEME.card}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Building2 className={`w-4 h-4 ${THEME.accentText}`} />
                        <h3 className="font-extrabold text-base text-white">{s.business_name}</h3>
                      </div>
                      <p className={`text-xs mt-0.5 ${THEME.muted}`}>
                        Placement: <strong className="text-white">{s.location_label || 'Main Counter'}</strong> • Serial: <span className={`font-mono font-bold ${THEME.accentText}`}>{s.stand_slug}</span>
                      </p>
                      <p className={`text-[11px] mt-0.5 ${THEME.muted}`}>
                        Current Plan: <strong className="text-white">{currentPlan.label} (₹{s.plan_amount ?? currentPlan.price})</strong> • Valid Until: <strong className="text-white">{expiryDateLabel}</strong>
                      </p>
                      {s.bundle_name && (
                        <span className={`inline-flex items-center gap-1 mt-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${THEME.subCard}`}>
                          <Layers className={`w-3 h-3 ${THEME.accentText}`} /> Bundle: {s.bundle_name}
                        </span>
                      )}
                    </div>

                    <span className={`text-xs font-bold px-3 py-1 rounded-full shrink-0 ${
                      !s.is_active
                        ? 'bg-rose-500/25 text-rose-200 border border-rose-400/40'
                        : daysLeft <= 7
                        ? 'bg-amber-400/25 text-amber-200 border border-amber-300/40'
                        : 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                    }`}>
                      {!s.is_active ? 'Cancelled' : `${daysLeft} days left`}
                    </span>
                  </div>

                  <div className={`p-3 text-[11px] space-y-1 ${THEME.subCard}`}>
                    <div className="font-bold text-amber-300 flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5" /> Active 3 Survey Questions:
                    </div>
                    <div className="text-stone-200 truncate">
                      1. {standQs[0].en} • 2. {standQs[1].en} • 3. {standQs[2].en}
                    </div>
                    {s.review_keywords && (
                      <div className="text-emerald-300 font-semibold truncate">
                        Keywords: {s.review_keywords}
                      </div>
                    )}
                  </div>

                  <div className={`flex items-center justify-between gap-2 p-2.5 text-xs ${THEME.subCard}`}>
                    <span className="truncate font-mono text-stone-200">{shareUrl}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => { navigator.clipboard.writeText(shareUrl); setCopiedId(s.id); setTimeout(() => setCopiedId(''), 1500); }}
                        className="p-1.5 rounded-lg border border-white/20 hover:bg-white/15"
                        title="Copy Link"
                      >
                        {copiedId === s.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <a href={shareUrl} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg border border-white/20 hover:bg-white/15" title="Open Stand">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/15">
                    <button
                      onClick={() => openRenewalModal(s)}
                      className={`flex-1 py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 ${THEME.primaryBtn}`}
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      Plans &amp; Pay ({daysLeft}d left)
                    </button>

                    <button
                      type="button"
                      onClick={() => openQuestionsModal(s)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 ${THEME.badgePill}`}
                    >
                      <HelpCircle className="w-3.5 h-3.5" /> 3 Questions
                    </button>

                    <button
                      type="button"
                      onClick={() => openSocialLinksModal(s)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold ${THEME.badgePill}`}
                    >
                      Social Links
                    </button>

                    {s.is_active && (
                      <button
                        onClick={() => { setCancelStand(s); setCancelOtpSent(false); setCancelOtpCode(''); setCancelError(''); setOwnerActionCaptcha(''); }}
                        className={`py-2.5 px-3 rounded-xl text-xs ${THEME.dangerBtn}`}
                      >
                        Cancel Subscription
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* MODAL: Customize 3 Survey Questions (Up to 3 Custom + Presets) & Up to 15 Review Keywords */}
      {questionModalStand && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] overscroll-contain">
          <form onSubmit={saveStandQuestionsAndKeywords} className={`max-w-xl w-full max-h-[88vh] flex flex-col overflow-hidden ${THEME.card}`}>
            <div className="p-5 pb-3 border-b border-white/15 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-extrabold text-base text-white">Choose 3 Survey Questions &amp; Keywords — {questionModalStand.stand_slug}</h3>
                <p className="text-[11px] text-stone-300 mt-0.5">
                  Pick presets or write up to 3 custom questions (3 total). Up to 15 keywords rotate across suggested guest reviews.
                </p>
              </div>
              <button type="button" onClick={() => setQuestionModalStand(null)} className="p-1 rounded-lg hover:bg-white/15">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
              {questionSaveError && (
                <div className="p-3 rounded-xl bg-rose-500/25 border border-rose-400/40 text-rose-100 font-bold">
                  {questionSaveError}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {questionCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setQuestionCategoryFilter(cat)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition ${
                      questionCategoryFilter === cat
                        ? 'bg-amber-400 text-stone-950'
                        : 'bg-stone-900 border border-white/15 text-stone-300 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-amber-300">
                    Select Preset Questions (
                    {selectedQuestionIds.length +
                      (customQuestion1.trim() ? 1 : 0) +
                      (customQuestion2.trim() ? 1 : 0) +
                      (customQuestion3.trim() ? 1 : 0)}{' '}
                    / 3 Total Selected)
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-2">
                  {filteredQuestionLibrary.map((q) => {
                    const checked = selectedQuestionIds.includes(q.id);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => toggleQuestionChoice(q.id)}
                        className={`p-3 rounded-xl border text-left transition flex items-start gap-2.5 ${
                          checked
                            ? 'border-amber-300 bg-amber-400/20 text-white font-bold'
                            : 'border-white/15 bg-stone-900 text-stone-200 hover:border-white/35'
                        }`}
                      >
                        <span className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center text-[10px] shrink-0 ${
                          checked ? 'bg-amber-400 text-stone-950 font-extrabold' : 'border border-white/30'
                        }`}>
                          {checked ? '✓' : ''}
                        </span>
                        <div>
                          <div>{q.en}</div>
                          <div className="text-[10px] text-stone-400 font-normal mt-0.5">{q.category}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className={`p-3.5 space-y-2.5 ${THEME.subCard}`}>
                <label className="block font-bold text-amber-300">
                  Optional: Write Up to 3 Custom Questions (Each custom question replaces 1 preset slot)
                </label>
                <input
                  type="text"
                  maxLength={90}
                  value={customQuestion1}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomQuestion1(val);
                    const nextCustomCount =
                      (val.trim() ? 1 : 0) +
                      (customQuestion2.trim() ? 1 : 0) +
                      (customQuestion3.trim() ? 1 : 0);
                    const allowedPresets = Math.max(0, 3 - nextCustomCount);
                    if (selectedQuestionIds.length > allowedPresets) {
                      setSelectedQuestionIds((prev) => prev.slice(0, allowedPresets));
                    }
                  }}
                  placeholder="Custom Question 1 (e.g. Cold Coffee & Sandwich Taste)"
                  className={THEME.input}
                />
                <input
                  type="text"
                  maxLength={90}
                  value={customQuestion2}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomQuestion2(val);
                    const nextCustomCount =
                      (customQuestion1.trim() ? 1 : 0) +
                      (val.trim() ? 1 : 0) +
                      (customQuestion3.trim() ? 1 : 0);
                    const allowedPresets = Math.max(0, 3 - nextCustomCount);
                    if (selectedQuestionIds.length > allowedPresets) {
                      setSelectedQuestionIds((prev) => prev.slice(0, allowedPresets));
                    }
                  }}
                  placeholder="Custom Question 2 (e.g. Sweets Freshness & Packaging)"
                  className={THEME.input}
                />
                <input
                  type="text"
                  maxLength={90}
                  value={customQuestion3}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomQuestion3(val);
                    const nextCustomCount =
                      (customQuestion1.trim() ? 1 : 0) +
                      (customQuestion2.trim() ? 1 : 0) +
                      (val.trim() ? 1 : 0);
                    const allowedPresets = Math.max(0, 3 - nextCustomCount);
                    if (selectedQuestionIds.length > allowedPresets) {
                      setSelectedQuestionIds((prev) => prev.slice(0, allowedPresets));
                    }
                  }}
                  placeholder="Custom Question 3 (e.g. Parking & Seating Comfort)"
                  className={THEME.input}
                />
              </div>

              <div className={`p-3.5 space-y-1.5 ${THEME.subCard}`}>
                <label className="block font-bold text-emerald-300">
                  Business Highlight Keywords (Up to 15, comma-separated)
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={reviewKeywordsInput}
                  onChange={(e) => setReviewKeywordsInput(e.target.value)}
                  placeholder="e.g. paneer tikka, filter coffee, cold coffee, quick billing, clean seating..."
                  className={THEME.input}
                />
                <p className="text-[11px] text-stone-300">
                  All saved keywords (up to 15) are randomly rotated across suggested guest reviews in English, हिंदी, and Hinglish.
                </p>
              </div>
            </div>

            <div className="p-5 pt-3 border-t border-white/15 shrink-0 bg-stone-950/95">
              <button
                type="submit"
                disabled={questionSaveBusy}
                className={`w-full py-3 rounded-2xl text-sm disabled:opacity-50 ${THEME.primaryBtn}`}
              >
                {questionSaveBusy ? 'Saving Questions...' : 'Save 3 Questions & 15 Keywords'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 1: Subscription Renewal */}
      {payStand && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] overscroll-contain">
          <div className={`max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden ${THEME.card}`}>
            <div className="p-5 pb-3 border-b border-white/15 flex justify-between items-center shrink-0">
              <h3 className="font-extrabold text-base text-white">Renew Subscription — {payStand.stand_slug}</h3>
              <button onClick={() => setPayStand(null)} className="p-1 rounded-lg hover:bg-white/15"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              <p className={`text-xs ${THEME.muted}`}>
                Location: <strong className="text-white">{payStand.location_label || 'Main'}</strong> • Time Left: <strong className="text-amber-300">{getDaysLeft(payStand.subscription_expires_at)} days</strong>. Select a plan below:
              </p>

              {assignedStandPlan && (
                <button
                  type="button"
                  onClick={() => setSelectedPlanId(assignedStandPlan.id)}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition ${
                    selectedPlanId === assignedStandPlan.id
                      ? 'border-amber-300 bg-amber-400/25 ring-1 ring-amber-300'
                      : 'border-white/20 bg-stone-900'
                  }`}
                >
                  <div>
                    <div className="text-xs font-extrabold text-white">
                      {assignedStandPlan.label} ({assignedStandPlan.days} Days)
                    </div>
                    <div className={`text-[11px] ${THEME.muted}`}>Your current assigned subscription plan</div>
                  </div>
                  <div className="text-right">
                    {assignedStandPlan.originalPrice > assignedStandPlan.price && (
                      <span className="block text-[11px] line-through text-rose-300 font-bold">
                        ₹{assignedStandPlan.originalPrice}
                      </span>
                    )}
                    <span className={`text-sm font-extrabold ${THEME.accentText}`}>₹{assignedStandPlan.price}</span>
                  </div>
                </button>
              )}

              {plansCatalog.filter((p) => p.id !== assignedStandPlan?.id).length > 0 && (
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {plansCatalog
                    .filter((p) => p.id !== assignedStandPlan?.id)
                    .map((plan) => {
                      const hasOrigDisc = plan.appliedDiscount > 0 && (plan.discountTarget || 'ORIGINAL') === 'ORIGINAL';
                      const hasBundleDisc = plan.appliedDiscount > 0 && plan.discountTarget === 'BUNDLE';
                      const displayFinalBundle = plan.finalBundlePrice ?? plan.bundlePrice;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => setSelectedPlanId(plan.id)}
                          className={`p-3 rounded-2xl border text-left space-y-1 transition ${
                            selectedPlanId === plan.id
                              ? 'border-amber-300 bg-amber-400/25 ring-1 ring-amber-300'
                              : 'border-white/20 bg-stone-900'
                          }`}
                        >
                          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${THEME.badgePill}`}>
                            {plan.extraFreeMonth ? '+1 Month Free' : `${plan.totalDays} Days`}
                          </span>
                          <div className="font-extrabold text-sm pt-0.5 text-white">{plan.name}</div>
                          <div className="flex items-baseline gap-1.5">
                            {hasOrigDisc && (
                              <span className="text-xs line-through text-rose-300 font-bold">₹{plan.originalTotal}</span>
                            )}
                            <span className={`text-base font-extrabold ${THEME.accentText}`}>₹{plan.finalPrice}</span>
                          </div>
                          {plan.bundlePrice > 0 && (
                            <div className="text-[10px] text-emerald-300 font-bold">
                              Bundle:{' '}
                              {hasBundleDisc && (
                                <span className="line-through text-rose-300 mr-1">₹{plan.bundlePrice}</span>
                              )}
                              ₹{displayFinalBundle}
                            </div>
                          )}
                          <div className={`text-[10px] ${THEME.muted}`}>
                            {plan.durationMonths} Mo ({plan.totalDays} Days)
                          </div>
                        </button>
                      );
                    })}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedPayMethod('CASH')}
                  className={`p-3.5 rounded-2xl border text-left space-y-1 ${selectedPayMethod === 'CASH' ? 'border-amber-300 bg-amber-400/25' : 'border-white/20 bg-stone-900'}`}
                >
                  <Banknote className="w-5 h-5 text-emerald-400" />
                  <div className="font-bold text-xs text-white">Pay in Cash</div>
                  <div className={`text-[11px] ${THEME.muted}`}>In-person cash collection</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPayMethod('UPI')}
                  className={`p-3.5 rounded-2xl border text-left space-y-1 ${selectedPayMethod === 'UPI' ? 'border-amber-300 bg-amber-400/25' : 'border-white/20 bg-stone-900'}`}
                >
                  <Smartphone className={`w-5 h-5 ${THEME.accentText}`} />
                  <div className="font-bold text-xs text-white">Pay via UPI</div>
                  <div className={`text-[11px] ${THEME.muted}`}>{OWNER_UPI_ID || 'Direct UPI transfer'}</div>
                </button>
              </div>
            </div>

            <div className="p-5 pt-3 border-t border-white/15 shrink-0 bg-stone-950/95">
              <button
                type="button"
                onClick={submitIndividualPayment}
                className={`w-full py-3 rounded-2xl text-sm ${THEME.primaryBtn}`}
              >
                Confirm {selectedPlanObj.label} (₹{selectedPlanObj.price}) via {selectedPayMethod}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Configure Verified Instagram, WhatsApp & YouTube Links */}
      {socialModalStand && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] overscroll-contain">
          <form onSubmit={saveOwnerSocialLinks} className={`max-w-md w-full p-6 space-y-4 ${THEME.card}`}>
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-base text-white">Social Buttons — {socialModalStand.stand_slug}</h3>
              <button type="button" onClick={() => setSocialModalStand(null)} className="p-1 rounded-lg hover:bg-white/15"><X className="w-5 h-5" /></button>
            </div>
            <p className={`text-xs ${THEME.muted}`}>
              Just type your Instagram username, 10-digit WhatsApp number, or YouTube channel handle—the full HTTPS link is built automatically. Leave any box empty to hide that button.
            </p>
            {socialSaveError && (
              <div className="p-3 rounded-xl bg-rose-500/25 border border-rose-400/40 text-rose-100 text-xs font-bold">
                {socialSaveError}
              </div>
            )}
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1 text-white">Instagram Username</label>
                <div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden focus-within:border-amber-400">
                  <span className="px-3 py-2.5 text-xs font-mono text-pink-300 bg-white/5 border-r border-white/10 shrink-0 select-none">
                    https://www.instagram.com/
                  </span>
                  <input
                    type="text"
                    value={ownerIgHandle}
                    onChange={(e) => setOwnerIgHandle(e.target.value)}
                    placeholder="yourhandle"
                    className="w-full px-3 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1 text-white">WhatsApp Number (10 Digits)</label>
                <div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden focus-within:border-amber-400">
                  <span className="px-3 py-2.5 text-xs font-mono text-emerald-300 bg-white/5 border-r border-white/10 shrink-0 select-none">
                    https://wa.me/+91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={ownerWaNumber}
                    onChange={(e) => setOwnerWaNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="8827379677"
                    className="w-full px-3 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1 text-white">YouTube Channel Name</label>
                <div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden focus-within:border-amber-400">
                  <span className="px-3 py-2.5 text-xs font-mono text-red-300 bg-white/5 border-r border-white/10 shrink-0 select-none">
                    https://www.youtube.com/@
                  </span>
                  <input
                    type="text"
                    value={ownerYtHandle}
                    onChange={(e) => setOwnerYtHandle(e.target.value)}
                    placeholder="yourchannel"
                    className="w-full px-3 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs focus:outline-none"
                  />
                </div>
              </div>
            </div>
            <button type="submit" className={`w-full py-3 rounded-2xl text-sm ${THEME.primaryBtn}`}>
              Save Social Buttons
            </button>
          </form>
        </div>
      )}

      {/* MODAL 2: OTP-Verified Subscription Cancellation */}
      {cancelStand && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] overscroll-contain">
          <div className={`max-w-md w-full p-6 space-y-4 ${THEME.card}`}>
            <div className="flex justify-between items-center">
              <h3 className={`font-extrabold text-base ${THEME.dangerTitle}`}>Cancel Subscription — {cancelStand.stand_slug}</h3>
              <button onClick={() => setCancelStand(null)} className="p-1 rounded-lg hover:bg-white/15"><X className="w-5 h-5" /></button>
            </div>
            <p className={`text-xs ${THEME.muted}`}>
              Cancelling requires verifying an <strong>8-digit OTP PIN</strong> sent to <strong className="text-white">{profile.email || maskOwnerEmail(session.user.email)}</strong>.
            </p>
            {cancelError && <div className="p-3 rounded-xl bg-rose-500/25 border border-rose-400/40 text-rose-100 text-xs font-bold">{cancelError}</div>}
            {!cancelOtpSent ? (
              <>
                <TurnstileWidget onVerify={setOwnerActionCaptcha} />
                <button onClick={initiateCancelOtp} disabled={cancelBusy} className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm">
                  {cancelBusy ? 'Sending OTP PIN...' : 'Send Cancellation PIN to My Email'}
                </button>
              </>
            ) : (
              <form onSubmit={confirmCancelWithOtp} className="space-y-3">
                <input
                  type="text"
                  required
                  maxLength={8}
                  value={cancelOtpCode}
                  onChange={(e) => setCancelOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 8-digit OTP PIN"
                  className={`${THEME.input} text-center font-mono text-base tracking-widest`}
                />
                <button type="submit" disabled={cancelBusy || cancelOtpCode.length < 8} className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm">
                  {cancelBusy ? 'Verifying...' : 'Verify PIN & Cancel Stand'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL 3: OTP-Verified Account Deletion */}
      {deleteAllModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] overscroll-contain">
          <div className={`max-w-md w-full p-6 space-y-4 ${THEME.card}`}>
            <div className="flex justify-between items-center">
              <h3 className={`font-extrabold text-base ${THEME.dangerTitle}`}>Delete Account &amp; All Data</h3>
              <button onClick={() => setDeleteAllModal(false)} className="p-1 rounded-lg hover:bg-white/15"><X className="w-5 h-5" /></button>
            </div>
            <p className={`text-xs leading-relaxed ${THEME.muted}`}>
              Confirming with your <strong className="text-white">8-digit OTP PIN</strong> will immediately sign you out, deactivate your stands, and lock dashboard re-login. If you do not renew payment within <strong className="text-amber-300">15 days</strong>, all your data will be permanently deleted.
            </p>
            {delError && <div className="p-3 rounded-xl bg-rose-500/25 border border-rose-400/40 text-rose-100 text-xs font-bold">{delError}</div>}
            {!delOtpSent ? (
              <>
                <TurnstileWidget onVerify={setOwnerActionCaptcha} />
                <button onClick={initiateDeleteAllOtp} disabled={delBusy} className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow">
                  {delBusy ? 'Sending Deletion OTP...' : 'Send 8-Digit Deletion OTP to My Email'}
                </button>
              </>
            ) : (
              <form onSubmit={confirmDeleteAllWithOtp} className="space-y-3">
                <input
                  type="text"
                  required
                  maxLength={8}
                  value={delOtpCode}
                  onChange={(e) => setDelOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 8-digit OTP PIN"
                  className={`${THEME.input} text-center font-mono text-base tracking-widest`}
                />
                <button type="submit" disabled={delBusy || delOtpCode.length < 8} className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow">
                  {delBusy ? 'Deleting & Signing Out...' : 'Verify OTP, Delete Account & Sign Out'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 6. COMPREHENSIVE DPDP 2023 PRIVACY POLICY & TERMS MODAL ==================== */
function LegalModal({ type, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] overscroll-contain">
      <div className={`max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-4 ${THEME.card}`}>
        <div className="flex justify-between items-center sticky top-0 pb-2 border-b border-white/15">
          <h3 className="font-extrabold text-base sm:text-lg text-white">
            {type === 'terms' && 'Terms & Conditions — FeedbackPulse101'}
            {type === 'privacy' && 'Privacy Policy, Sub-Processors & Breach Policy (DPDP Act, 2023)'}
            {type === 'refund' && 'Refund & Cancellation Policy'}
            {type === 'contact' && 'Contact, Sales & Grievance Officer'}
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/15"><X className="w-5 h-5" /></button>
        </div>

        {type === 'terms' && (
          <div className={`text-xs sm:text-sm space-y-3 leading-relaxed ${THEME.muted}`}>
            <p><strong className="text-white">1. Scope of Service:</strong> FeedbackPulse101 (MSME Registered Enterprise, Bhopal/Raisen, MP, India) provides QR &amp; NFC stand routing software and merchant dashboards.</p>
            <p><strong className="text-white">2. Eligibility &amp; Parental Verification:</strong> Users must be 18+ years old, or complete verifiable Parent/Guardian double-OTP verification prior to account activation.</p>
            <p><strong className="text-white">3. Anti-Review-Gating &amp; Consumer Protection Compliance:</strong> In compliance with the Consumer Protection Act, 2019 and CCPA Guidelines, merchants must never fabricate reviews, offer cash/discounts in exchange for positive ratings, or coerce customers.</p>
          </div>
        )}

        {type === 'privacy' && (
          <div className={`text-xs sm:text-sm space-y-3 leading-relaxed ${THEME.muted}`}>
            <p><strong className="text-white">1. Data Minimization &amp; Zero Ad Trackers:</strong> We collect only strictly required business owner credentials (email, name, stand configuration) and voluntary guest survey ratings. Zero advertising or behavioral tracking cookies are used.</p>
            <p><strong className="text-white">2. Granular Consent &amp; Timestamps:</strong> All consents (Terms, Privacy, Age/Parental Double-OTP, and separate optional Marketing) are unchecked by default and logged with exact ISO timestamps.</p>
            <p><strong className="text-white">3. Account Deletion &amp; 15-Day Recovery Window:</strong> When an owner triggers OTP-verified account deletion, they are immediately signed out and dashboard access is locked. Accounts can only be restored after payment and Super Admin approval within <strong className="text-white">15 days</strong>; after 15 days, all data is permanently purged.</p>
            <p><strong className="text-white">4. Authorized Sub-Processors (DPDP Section 8(2) DPAs Executed):</strong></p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong className="text-white">Cloudflare, Inc.</strong> — CDN Hosting, DNS, SSL/TLS &amp; Turnstile Bot Protection (Global Edge)</li>
              <li><strong className="text-white">Supabase, Inc.</strong> — PostgreSQL Database, Row-Level Security &amp; OTP Auth (AWS Cloud)</li>
              <li><strong className="text-white">Resend, Inc.</strong> — Transactional 8-Digit OTP &amp; 15-Day Non-PII Survey Report Email Delivery (US/Global Cloud)</li>
              <li><strong className="text-white">Google LLC (Google Maps)</strong> — Destination review platform when guests voluntarily choose to post publicly</li>
            </ul>
            <p><strong className="text-white">5. 72-Hour Data Breach Notification:</strong> Automated anomaly alerts trigger immediately upon detection, and any confirmed personal data breach is reported within <strong className="text-white">72 hours</strong> to the Data Protection Board of India and affected users.</p>
          </div>
        )}

        {type === 'refund' && (
          <div className={`text-xs sm:text-sm space-y-3 leading-relaxed ${THEME.muted}`}>
            <p>Physical QR/NFC stands include transit-damage replacement. Active subscription plans and custom multi-stand bundles can be cancelled anytime in the Owner Dashboard via 8-digit OTP verification prior to the next billing cycle.</p>
          </div>
        )}

        {type === 'contact' && (
          <div className={`text-xs sm:text-sm space-y-3 leading-relaxed ${THEME.muted}`}>
            <p><strong className="text-white">Enterprise Name:</strong> FeedbackPulse101 (MSME Registered Enterprise)</p>
            <p><strong className="text-white">Location:</strong> Bhopal / Raisen, Madhya Pradesh, India</p>
            <p><strong className="text-white">Phone &amp; WhatsApp Support:</strong> +91 8827379677</p>
            <p><strong className="text-white">Sales &amp; New Stand Orders:</strong> sales@feedbackpulse101.in</p>
            <p><strong className="text-white">Technical Support:</strong> support@feedbackpulse101.in</p>
            <p><strong className="text-white">DPDP Privacy &amp; Grievance Officer:</strong> grievance@feedbackpulse101.in (Response within 48 hours)</p>
          </div>
        )}
      </div>
    </div>
  );
}

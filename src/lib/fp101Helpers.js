import { supabase } from './supabaseClient';

export const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';
export const OWNER_UPI_ID = '';

export const RESTAURANT_BG_URL =
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=2074&q=80';

export const PLANS_CATALOG_STORAGE_KEY = 'fp101_custom_plans_catalog_v1';

export const QUESTION_LIBRARY = [
  { id: 'quality', category: 'General', en: 'Quality of Product / Service', hi: 'प्रोडक्ट / सर्विस की क्वालिटी', hinglish: 'Product / Service ki Quality', phraseEn: 'the quality here', phraseHi: 'यहाँ की क्वालिटी', phraseHinglish: 'yahan ki quality' },
  { id: 'staff', category: 'General', en: 'Staff Behavior & Speed', hi: 'स्टाफ का व्यवहार और सर्विस की स्पीड', hinglish: 'Staff ka Behaviour aur Service Speed', phraseEn: 'helpful and quick staff', phraseHi: 'स्टाफ का विनम्र व्यवहार और तेज़ सर्विस', phraseHinglish: 'staff ka polite behaviour aur fast service' },
  { id: 'cleanliness', category: 'General', en: 'Cleanliness & Overall Value', hi: 'साफ-सफाई और कुल मिलाकर अनुभव', hinglish: 'Safai (Cleanliness) aur Overall Value', phraseEn: 'cleanliness and fair pricing', phraseHi: 'साफ-सफाई और वाजिब दाम', phraseHinglish: 'cleanliness aur reasonable pricing' },
  { id: 'waiting', category: 'General', en: 'Waiting Time & Smooth Billing', hi: 'वेटिंग टाइम और आसान बिलिंग', hinglish: 'Waiting Time aur Smooth Billing', phraseEn: 'zero waiting hassle and smooth billing', phraseHi: 'बिना इंतज़ार के तेज़ और आसान बिलिंग', phraseHinglish: 'zero waiting hassle aur smooth billing' },
  { id: 'food_taste', category: 'Restaurant & Cafe', en: 'Food Taste & Freshness', hi: 'खाने का स्वाद और ताज़गी', hinglish: 'Khane ka Taste aur Freshness', phraseEn: 'fresh, flavorful food', phraseHi: 'ताज़ा और स्वादिष्ट खाना', phraseHinglish: 'fresh aur tasty khana' },
  { id: 'portion_menu', category: 'Restaurant & Cafe', en: 'Portion Size & Menu Variety', hi: 'क्वांटिटी और मेन्यू वैरायटी', hinglish: 'Portion Size aur Menu Variety', phraseEn: 'generous portions and good variety', phraseHi: 'भरपूर क्वांटिटी और बढ़िया मेन्यू', phraseHinglish: 'achhi quantity aur menu variety' },
  { id: 'ambience', category: 'Restaurant & Cafe', en: 'Ambience & Comfortable Seating', hi: 'माहौल और आरामदायक सिटिंग', hinglish: 'Ambience aur Comfortable Seating', phraseEn: 'a comfortable, welcoming atmosphere', phraseHi: 'शांत और आरामदायक माहौल', phraseHinglish: 'comfortable aur peaceful ambience' },
  { id: 'packaging', category: 'Restaurant & Cafe', en: 'Takeaway Packaging & Temperature', hi: 'पैकेजिंग और खाने की गर्माहट', hinglish: 'Takeaway Packaging aur Freshness', phraseEn: 'neat, spill-free packaging', phraseHi: 'साफ-सुथरी और बढ़िया पैकेजिंग', phraseHinglish: 'neat aur spill-free packaging' },
  { id: 'stylist_skill', category: 'Salon & Spa', en: 'Stylist / Therapist Expertise', hi: 'स्टाइलिस्ट / थेरेपिस्ट का अनुभव', hinglish: 'Stylist / Therapist ki Expertise', phraseEn: 'skilled professionals who listen carefully', phraseHi: 'अनुभवी स्टाइलिस्ट और बढ़िया काम', phraseHinglish: 'experienced professionals aur badhiya kaam' },
  { id: 'hygiene_tools', category: 'Salon & Spa', en: 'Sanitized Tools & Hygiene', hi: 'सैनिटाइज़्ड टूल्स और हाइजीन', hinglish: 'Sanitized Tools aur Hygiene', phraseEn: 'spotless hygiene and fresh sanitized tools', phraseHi: 'पूरी साफ-सफाई और सैनिटाइज़्ड टूल्स', phraseHinglish: 'proper hygiene aur sanitized tools' },
  { id: 'products_used', category: 'Salon & Spa', en: 'Product Quality & Skin/Hair Care', hi: 'प्रोडक्ट क्वालिटी और केयर', hinglish: 'Product Quality aur Skin/Hair Care', phraseEn: 'genuine, gentle salon products', phraseHi: 'असली और सुरक्षित ब्यूटी प्रोडक्ट्स', phraseHinglish: 'genuine aur safe salon products' },
  { id: 'doctor_care', category: 'Clinic & Healthcare', en: 'Doctor Attention & Clear Explanation', hi: 'डॉक्टर की सलाह और स्पष्ट जानकारी', hinglish: 'Doctor ki Advice aur Clear Explanation', phraseEn: 'patient, clear guidance from the doctor', phraseHi: 'डॉक्टर का ध्यानपूर्वक सुनना और सही सलाह देना', phraseHinglish: 'doctor ka patiently samjhana aur care' },
  { id: 'treatment_comfort', category: 'Clinic & Healthcare', en: 'Treatment Comfort & Relief', hi: 'इलाज में आराम और राहत', hinglish: 'Treatment Comfort aur Relief', phraseEn: 'gentle, reassuring treatment', phraseHi: 'आरामदायक और असरदार इलाज', phraseHinglish: 'comfortable aur effective treatment' },
  { id: 'clinic_hygiene', category: 'Clinic & Healthcare', en: 'Clinic Hygiene & Reception Support', hi: 'क्लिनिक की सफाई और रिसेप्शन सहयोग', hinglish: 'Clinic Hygiene aur Reception Support', phraseEn: 'a clean clinic and supportive reception team', phraseHi: 'साफ-सुथरा क्लिनिक और मददगार स्टाफ', phraseHinglish: 'clean clinic aur helpful reception staff' },
  { id: 'product_collection', category: 'Retail & Showroom', en: 'Product Collection & Availability', hi: 'प्रोडक्ट कलेक्शन और उपलब्धता', hinglish: 'Product Collection aur Availability', phraseEn: 'a great collection with genuine stock', phraseHi: 'बढ़िया कलेक्शन और असली सामान', phraseHinglish: 'badhiya collection aur genuine stock' },
  { id: 'after_sales', category: 'Retail & Showroom', en: 'Guidance & After-Sales Support', hi: 'सही जानकारी और आफ्टर-सेल्स सपोर्ट', hinglish: 'Guidance aur After-Sales Support', phraseEn: 'honest guidance without pushy sales', phraseHi: 'सही मार्गदर्शन और भरोसेमंद सपोर्ट', phraseHinglish: 'honest guidance aur reliable support' },
];

export const DEFAULT_STAND_QUESTIONS = [
  QUESTION_LIBRARY[0],
  QUESTION_LIBRARY[1],
  QUESTION_LIBRARY[2],
];

export const THEME = {
  card: 'rounded-3xl border border-white/25 bg-stone-950/95 shadow-[0_25px_70px_rgba(0,0,0,0.88)] text-white',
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

export function normalizeStandQuestions(rawQuestions) {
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

export function computePlanMetrics({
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

export function mapDbPlanRowToPlan(row) {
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

export function getCachedPlansCatalog() {
  try {
    const raw = localStorage.getItem(PLANS_CATALOG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(mapDbPlanRowToPlan).filter(Boolean);
    }
  } catch {}
  return [];
}

export function setCachedPlansCatalog(plansList) {
  try {
    localStorage.setItem(PLANS_CATALOG_STORAGE_KEY, JSON.stringify(plansList));
  } catch {}
}

export async function fetchGlobalPlansCatalog() {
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

export function resolvePlanDetails(planType, planAmount, liveCatalog = null) {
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

export function extractSocialHandle(fullUrl, platform) {
  const raw = (fullUrl || '').trim();
  if (!raw) return '';
  if (platform === 'instagram') {
    return raw.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@+/, '').replace(/\/+$/, '');
  }
  if (platform === 'whatsapp') {
    const digits = raw.replace(/^https?:\/\/(wa\.me|api\.whatsapp\.com\/send\?phone=)\/?/i, '').replace(/\D/g, '');
    return digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits.slice(-10);
  }
  if (platform === 'youtube') {
    return raw.replace(/^https?:\/\/(www\.)?youtube\.com\/@?/i, '').replace(/^https?:\/\/youtu\.be\//i, '').replace(/^@+/, '').replace(/\/+$/, '');
  }
  return raw;
}

export function buildSocialUrlFromHandle(inputVal, platform) {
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

export function sanitizeSocialUrl(rawUrl, platform) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return '';
    const host = parsed.hostname.toLowerCase();
    if (platform === 'instagram' && (host === 'instagram.com' || host === 'www.instagram.com')) return parsed.href;
    if (platform === 'whatsapp' && (host === 'wa.me' || host === 'api.whatsapp.com' || host === 'chat.whatsapp.com')) return parsed.href;
    if (platform === 'youtube' && (host === 'youtube.com' || host === 'www.youtube.com' || host === 'youtu.be')) return parsed.href;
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

export function normalizeSafeReviewUrl(rawInput) {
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

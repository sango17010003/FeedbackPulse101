import React, { useEffect, useState } from 'react';
import {
  Star, AlertTriangle, CheckCircle2, Copy, Check, Sparkles, RefreshCw, Globe,
  Instagram, MessageCircle, Youtube
} from 'lucide-react';
import { supabase } from '../supabaseClient';
import TurnstileWidget from '../components/TurnstileWidget';
import {
  TURNSTILE_SITE_KEY,
  THEME,
  normalizeStandQuestions,
  sanitizeSocialUrl,
  normalizeSafeReviewUrl,
} from '../lib/fp101Helpers';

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
  const keywords = String(rawKeywords || '').split(',').map((k) => k.trim()).filter(Boolean).slice(0, 15);
  const rotatedKeywords = [...keywords];
  for (let i = rotatedKeywords.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [rotatedKeywords[i], rotatedKeywords[j]] = [rotatedKeywords[j], rotatedKeywords[i]];
  }
  const getKwPair = (offset) => {
    if (rotatedKeywords.length === 0) return { kw1: '', kw2: '' };
    const kw1 = rotatedKeywords[offset % rotatedKeywords.length];
    const kw2 = rotatedKeywords.length > 1 ? rotatedKeywords[(offset + 1) % rotatedKeywords.length] : '';
    return { kw1, kw2: kw2 && kw2 !== kw1 ? kw2 : '' };
  };
  const ranked = qs.map((q, i) => ({ q, score: Number(scores[i]) || 5 })).sort((a, b) => b.score - a.score);
  const place = loc ? ` in ${loc}` : '';
  const placeHi = loc ? ` (${loc})` : '';

  if (lang === 'hi') {
    const [t1, t2, t3] = [ranked[0].q.phraseHi, ranked[1].q.phraseHi, ranked[2].q.phraseHi];
    const kwLine = (offset) => { const { kw1, kw2 } = getKwPair(offset); return kw1 ? ` खासकर ${kw1}${kw2 ? ` और ${kw2}` : ''} वाकई बहुत पसंद आया।` : ''; };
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
    const [t1, t2, t3] = [ranked[0].q.phraseHinglish, ranked[1].q.phraseHinglish, ranked[2].q.phraseHinglish];
    const kwLine = (offset) => { const { kw1, kw2 } = getKwPair(offset); return kw1 ? ` Specially ${kw1}${kw2 ? ` aur ${kw2}` : ''} bahut pasand aaya.` : ''; };
    return [
      `Aaj ${bizName}${placeHi} visit kiya aur experience kaafi accha raha. ${t1} aur ${t2} dono hi badhiya lage.${kwLine(0)} Next time phir zaroor aayenge.`,
      `${bizName} par aakar bahut accha laga. Yahan ${t1} par kaafi dhyan diya jata hai aur ${t3} bhi bilkul sahi tha.${kwLine(2)} Full 5 stars!`,
      `Agar aap ${loc || 'is area'} mein acchi jagah dekh rahe hain toh ${bizName} zaroor try karein. ${t2} aur ${t1} ne dil jeet liya.${kwLine(4)}`,
      `${bizName}${placeHi} ki sabse acchi baat hai ${t1}. Saath hi ${t2} bhi kaafi smooth raha.${kwLine(6)} Friends aur family ke liye best jagah hai.`,
      `First time ${bizName} aaya tha aur overall experience umeed se bhi better raha. ${t1} aur ${t3} dono zabardast the.${kwLine(8)}`,
      `${bizName} ka visit kaafi pleasant raha. ${t2} aur ${t1} dekh kar laga ki team har customer ka poora khayal rakhti hai.${kwLine(10)}`,
    ];
  }
  const [t1, t2, t3] = [ranked[0].q.phraseEn, ranked[1].q.phraseEn, ranked[2].q.phraseEn];
  const kwSnippet = (offset) => { const { kw1, kw2 } = getKwPair(offset); return kw1 ? ` Really enjoyed the ${kw1}${kw2 ? ` and ${kw2}` : ''} as well.` : ''; };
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

export default function GuestRatingPage({ slug, isOffline }) {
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
          setAiSuggestions(pickFourRandomReviews(resolved.business_name, resolved.location_label, 'en', activeQs, resolved.review_keywords, [5, 5, 5]));
        }
      } catch { setStand(null); }
      setLoading(false);
    };
    if (slug) loadStand();
  }, [slug]);

  const activeQuestions = normalizeStandQuestions(stand?.survey_questions);
  const regenerateWithScores = (nextScores, nextLang = reviewLang, excludePrev = false) => {
    if (!stand) return;
    const prevSet = excludePrev ? new Set(aiSuggestions) : new Set();
    const nextFour = pickFourRandomReviews(stand.business_name, stand.location_label, nextLang, activeQuestions, stand.review_keywords, nextScores, prevSet);
    setAiSuggestions(nextFour);
    setSelectedPresetIdx(null);
    return nextFour;
  };

  const handleStarClick = (questionIndex, starValue) => {
    const nextScores = [questionIndex === 0 ? starValue : q1 || 5, questionIndex === 1 ? starValue : q2 || 5, questionIndex === 2 ? starValue : q3 || 5];
    if (questionIndex === 0) setQ1(starValue);
    if (questionIndex === 1) setQ2(starValue);
    if (questionIndex === 2) setQ3(starValue);
    regenerateWithScores(nextScores, reviewLang, false);
  };

  const handleLanguageSwitch = (nextLang) => {
    if (nextLang === reviewLang) return;
    setReviewLang(nextLang);
    const nextFour = regenerateWithScores([q1 || 5, q2 || 5, q3 || 5], nextLang, false) || [];
    if (reviewText.trim()) { setReviewText(nextFour[0] || ''); setSelectedPresetIdx(0); }
  };

  const handleShuffleReviews = () => regenerateWithScores([q1 || 5, q2 || 5, q3 || 5], reviewLang, true);
  const totalStars = Number(q1 || 0) + Number(q2 || 0) + Number(q3 || 0);
  const allAnswered = q1 > 0 && q2 > 0 && q3 > 0;
  const isLowRating = totalStars < 8;
  const ui = GUEST_UI_TEXT[reviewLang] || GUEST_UI_TEXT.en;

  const handleSelectPreset = async (text, idx) => {
    setSelectedPresetIdx(idx); setReviewText(text);
    try { await navigator.clipboard.writeText(text); setCopiedToast(true); setTimeout(() => setCopiedToast(false), 3000); } catch {}
  };

  const copyReviewToClipboard = async (text) => {
    if (!text.trim()) return;
    try { await navigator.clipboard.writeText(text.trim()); setCopiedToast(true); } catch {}
  };

  const closePageSafely = () => {
    try { window.opener = null; window.open('', '_self'); window.close(); } catch {}
    try { window.history.replaceState(null, '', window.location.pathname); } catch {}
    setClosedTabNotice(true);
  };

  const recordFeedbackServerGated = async (rowPayload) => {
    try {
      const gateRes = await fetch('/api/submit-feedback', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...rowPayload, captchaToken }),
      });
      if (gateRes.status !== 404 && gateRes.status !== 405) {
        const gateData = await gateRes.json().catch(() => ({}));
        if (!gateRes.ok) return { error: { message: gateData.error || 'Unable to submit feedback right now.' }, id: null };
        return { error: null, id: gateData.id || null };
      }
    } catch {
      if (isOffline) return { error: { message: 'You appear to be offline. Please reconnect to the internet and tap Submit again.' }, id: null };
      if (TURNSTILE_SITE_KEY) return { error: { message: 'Security verification gate unreachable. Please check your connection and try again.' }, id: null };
    }
    if (TURNSTILE_SITE_KEY) return { error: { message: 'Server security verification endpoint unavailable.' }, id: null };
    const { data, error } = await supabase.from('feedback_logs').insert(rowPayload).select('id').maybeSingle();
    return { error, id: data?.id || null };
  };

  const handleSurveySubmit = async (e) => {
    e.preventDefault();
    if (!allAnswered) return setErrorMsg('Please rate all 3 questions before continuing.');
    if (TURNSTILE_SITE_KEY && !captchaToken) return setErrorMsg('Please complete the human verification check first.');
    setSubmitting(true); setErrorMsg('');
    const lowScore = totalStars < 8;
    const topicLabels = activeQuestions.map((q) => q.en).join(' | ');
    const breakdownSummary = `[Q1:${q1}/5, Q2:${q2}/5, Q3:${q3}/5 | Total:${totalStars}/15 | Lang:${reviewLang.toUpperCase()} | Topics:${topicLabels}] ${reviewText.trim()}`;
    const { error, id } = await recordFeedbackServerGated({
      stand_id: stand.id, stand_slug: stand.stand_slug, rating_score: totalStars,
      feedback_text: breakdownSummary.slice(0, 1000), customer_contact: null, routed_to_google: !lowScore,
    });
    setSubmitting(false);
    if (error) { setCaptchaToken(''); setErrorMsg(error.message.toLowerCase().includes('rate limit') ? 'Too many submissions. Please try again shortly.' : error.message); return; }
    if (lowScore) { setLastFeedbackId(id); setCaptchaToken(''); setLowScorePage(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else { await copyReviewToClipboard(reviewText); const safeTarget = normalizeSafeReviewUrl(stand.google_review_url); if (safeTarget) setTimeout(() => { window.location.href = safeTarget; }, 700); }
  };

  const saveFollowUpContact = async (e) => {
    e.preventDefault();
    if (!contact.trim()) return closePageSafely();
    if (TURNSTILE_SITE_KEY && !lastFeedbackId) return setErrorMsg('Unable to attach contact details to this submission.');
    if (TURNSTILE_SITE_KEY && !captchaToken) return setErrorMsg('Please complete the human verification check before sending contact details.');
    setSubmitting(true); setErrorMsg('');
    const { error } = await recordFeedbackServerGated({
      follow_up_id: lastFeedbackId, stand_id: stand.id, stand_slug: stand.stand_slug, rating_score: totalStars || 1,
      feedback_text: `[Voluntary Follow-up | Total:${totalStars}/15] ${reviewText.trim()}`.slice(0, 1000),
      customer_contact: contact.trim().slice(0, 120), routed_to_google: false,
    });
    setSubmitting(false);
    if (!error) setPrivateSaved(true); else { setCaptchaToken(''); setErrorMsg(error.message || 'Could not save contact details.'); }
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
          <div className="w-14 h-14 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-md"><CheckCircle2 className="w-7 h-7" /></div>
          <div className="space-y-2">
            <h1 className="text-xl font-extrabold text-white">{ui.thankYouTitle}</h1>
            <p className={`text-xs sm:text-sm leading-relaxed ${THEME.muted}`}>{ui.thankYouBody(stand.business_name, totalStars)}</p>
          </div>
          {canShowFollowUpForm ? (
            <form onSubmit={saveFollowUpContact} className="space-y-2.5 text-left pt-2 border-t border-white/15">
              <label className={`block text-xs font-semibold ${THEME.muted}`}>{ui.followUpLabel}</label>
              <div className="flex gap-2">
                <input type="text" maxLength={120} value={contact} onChange={(e) => setContact(e.target.value)} placeholder={ui.followUpPlaceholder} className={THEME.input} />
                <button type="submit" disabled={submitting} className={`px-4 py-2 rounded-xl text-xs shrink-0 disabled:opacity-50 ${THEME.primaryBtn}`}>{submitting ? '...' : ui.sendBtn}</button>
              </div>
              <TurnstileWidget onVerify={setCaptchaToken} />
              {errorMsg && <p className="text-[11px] font-bold text-rose-300">{errorMsg}</p>}
            </form>
          ) : privateSaved ? (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold">{ui.contactSent}</div>
          ) : null}
          <div className="pt-3 border-t border-white/15">
            {closedTabNotice ? <div className="p-3 rounded-xl bg-stone-900 border border-white/15 text-stone-200 text-xs font-semibold">{ui.closeDone}</div>
              : <button type="button" onClick={closePageSafely} className={`w-full py-3 px-4 rounded-xl text-xs ${THEME.primaryBtn}`}>{ui.closeBtn}</button>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto my-8 px-4">
      <form onSubmit={handleSurveySubmit} className={`p-6 sm:p-8 space-y-5 ${THEME.card}`}>
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
          <span className={`text-[11px] font-bold inline-flex items-center gap-1 ${THEME.muted}`}><Globe className="w-3.5 h-3.5 text-amber-300" /> Language</span>
          <div className="inline-flex rounded-xl border border-white/20 bg-stone-900 p-0.5 text-[11px] font-bold">
            {[{ id: 'en', label: 'English' }, { id: 'hi', label: 'हिंदी' }, { id: 'hinglish', label: 'Hinglish' }].map((opt) => (
              <button key={opt.id} type="button" onClick={() => handleLanguageSwitch(opt.id)} className={`px-2.5 py-1 rounded-lg transition ${reviewLang === opt.id ? 'bg-amber-400 text-stone-950 font-extrabold' : 'text-stone-300 hover:text-white'}`}>{opt.label}</button>
            ))}
          </div>
        </div>
        <div className="text-center space-y-1.5">
          <span className={`text-[11px] font-mono uppercase tracking-wider px-3 py-0.5 rounded-full font-bold ${THEME.badgePill}`}>{stand.stand_slug} {stand.location_label ? `• ${stand.location_label}` : ''}</span>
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
                  <button key={starNum} type="button" onClick={() => handleStarClick(idx, starNum)} className="p-0.5 transition transform hover:scale-110" aria-label={`${starNum} stars`}>
                    <Star className={`w-7 h-7 ${starNum <= q.value ? 'fill-amber-400 text-amber-400' : 'text-stone-600'}`} />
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
                <label className={`text-xs font-bold flex items-center gap-1.5 ${THEME.accentText}`}><Sparkles className="w-3.5 h-3.5" /> {ui.aiHeader}</label>
                <div className="flex items-center gap-2">
                  {copiedToast && <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1"><Check className="w-3 h-3" /> {ui.copied}</span>}
                  <button type="button" onClick={handleShuffleReviews} className="px-2.5 py-1 rounded-lg border border-amber-300/40 bg-amber-400/15 hover:bg-amber-400/25 text-amber-200 text-[11px] font-bold inline-flex items-center gap-1 transition"><RefreshCw className="w-3 h-3" /> {ui.refreshBtn}</button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {aiSuggestions.map((preset, idx) => (
                  <button key={`${reviewLang}-${idx}`} type="button" onClick={() => handleSelectPreset(preset, idx)} className={`text-left p-3 rounded-2xl border text-xs transition ${selectedPresetIdx === idx ? 'border-amber-300 bg-amber-400/25 text-white font-semibold' : 'border-white/15 bg-stone-900/[0.95] hover:border-amber-300/60 text-stone-100'}`}>“{preset}”</button>
                ))}
              </div>
            </>
          )}
          <div className="relative pt-1">
            <textarea rows={3} maxLength={1000} value={reviewText} onChange={(e) => { setReviewText(e.target.value); setSelectedPresetIdx(null); }} placeholder={isLowRating ? ui.placeholderLow : ui.placeholderHigh} className={THEME.input} />
            {reviewText.trim() && !isLowRating && (
              <button type="button" onClick={() => copyReviewToClipboard(reviewText)} className={`mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold hover:underline ${THEME.accentText}`}><Copy className="w-3 h-3" /> {ui.copyAgain}</button>
            )}
          </div>
        </div>
        <TurnstileWidget onVerify={setCaptchaToken} />
        {errorMsg && <div className="p-3 rounded-xl bg-rose-500/25 border border-rose-400/40 text-rose-100 text-xs font-bold text-center">{errorMsg}</div>}
        <button type="submit" disabled={submitting || !allAnswered} className={`w-full py-3.5 rounded-2xl text-sm disabled:opacity-45 ${THEME.primaryBtn}`}>
          {submitting ? ui.submitting : !allAnswered ? ui.rateAll : isLowRating ? ui.submitLow : reviewText.trim() ? ui.submitHigh : ui.submitHighNoCopy}
        </button>
        {hasSocialLinks && (
          <div className="pt-3 border-t border-white/15 flex flex-col gap-2.5">
            <span className={`text-[11px] font-semibold text-center ${THEME.muted}`}>{ui.connectWith} {stand.business_name}</span>
            {safeInstagram && <a href={safeInstagram} target="_blank" rel="noopener noreferrer nofollow" className="w-full py-3 px-4 rounded-2xl border border-pink-400/40 bg-gradient-to-r from-pink-600/30 to-purple-600/30 text-white text-xs font-bold flex items-center justify-center gap-2 transition"><Instagram className="w-4 h-4 text-pink-300" /> Follow on Instagram</a>}
            {safeWhatsapp && <a href={safeWhatsapp} target="_blank" rel="noopener noreferrer nofollow" className="w-full py-3 px-4 rounded-2xl border border-emerald-400/40 bg-emerald-600/30 text-white text-xs font-bold flex items-center justify-center gap-2 transition"><MessageCircle className="w-4 h-4 text-emerald-300" /> Chat on WhatsApp</a>}
            {safeYoutube && <a href={safeYoutube} target="_blank" rel="noopener noreferrer nofollow" className="w-full py-3 px-4 rounded-2xl border border-red-400/40 bg-red-600/30 text-white text-xs font-bold flex items-center justify-center gap-2 transition"><Youtube className="w-4 h-4 text-red-300" /> Subscribe on YouTube</a>}
          </div>
        )}
      </form>
    </div>
  );
}

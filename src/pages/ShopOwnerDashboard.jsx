import React, { useEffect, useState } from 'react';
import {
  Layers, CreditCard, Banknote, Smartphone, Clock,
  ExternalLink, Copy, Check, X, Building2, Trash2,
  Download, User, BarChart3, HelpCircle, MessageSquareText
} from 'lucide-react';
import { supabase } from '../supabaseClient';
import TurnstileWidget from '../components/TurnstileWidget';
import {
  TURNSTILE_SITE_KEY,
  OWNER_UPI_ID,
  QUESTION_LIBRARY,
  THEME,
  normalizeStandQuestions,
  getCachedPlansCatalog,
  fetchGlobalPlansCatalog,
  resolvePlanDetails,
  extractSocialHandle,
  buildSocialUrlFromHandle,
  sanitizeSocialUrl,
} from '../lib/fp101Helpers';

export default function ShopOwnerDashboard({ session, profile, onGoHome }) {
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
    const matchedIds = normalized.filter((q) => QUESTION_LIBRARY.some((lib) => lib.id === q.id)).map((q) => q.id);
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
      if (prev.includes(qId)) return prev.filter((id) => id !== qId);
      const customCount = (customQuestion1.trim() ? 1 : 0) + (customQuestion2.trim() ? 1 : 0) + (customQuestion3.trim() ? 1 : 0);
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

    const chosenObjects = selectedQuestionIds.map((id) => QUESTION_LIBRARY.find((q) => q.id === id)).filter(Boolean);
    [
      { id: 'custom_owner_1', val: customQuestion1 },
      { id: 'custom_owner_2', val: customQuestion2 },
      { id: 'custom_owner_3', val: customQuestion3 },
    ].forEach((entry) => {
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

    const cleanKeywords = reviewKeywordsInput.split(',').map((k) => k.trim().replace(/[<>{}]/g, '')).filter(Boolean).slice(0, 15).join(', ').slice(0, 300);
    setQuestionSaveBusy(true);
    setQuestionSaveError('');

    const { error } = await supabase
      .from('qr_stands')
      .update({ survey_questions: chosenObjects, review_keywords: cleanKeywords || null })
      .eq('id', questionModalStand.id);

    setQuestionSaveBusy(false);
    if (error) setQuestionSaveError(error.message);
    else {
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
      .update({ instagram_url: cleanIg || null, whatsapp_url: cleanWa || null, youtube_url: cleanYt || null })
      .eq('id', socialModalStand.id);

    if (error) setSocialSaveError(error.message);
    else {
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

    const { error: otpErr } = await supabase.auth.verifyOtp({ email: session.user.email, token: delOtpCode.trim(), type: 'email' });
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

  const expiringSoonStands = stands.filter((s) => s.is_active && getDaysLeft(s.subscription_expires_at) <= 7);
  const bundleNames = Array.from(new Set(stands.map((s) => s.bundle_name).filter(Boolean)));
  const visibleStands = activeBundleFilter === 'ALL' ? stands : stands.filter((s) => s.bundle_name === activeBundleFilter);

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
    const { error } = await supabase.auth.verifyOtp({ email: session.user.email, token: cancelOtpCode.trim(), type: 'email' });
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

  const assignedStandPlan = payStand ? resolvePlanDetails(payStand.plan_type, payStand.plan_amount, plansCatalog) : null;
  const questionCategories = ['ALL', ...Array.from(new Set(QUESTION_LIBRARY.map((q) => q.category)))];
  const filteredQuestionLibrary = questionCategoryFilter === 'ALL' ? QUESTION_LIBRARY : QUESTION_LIBRARY.filter((q) => q.category === questionCategoryFilter);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <a href="#section-account" className={`px-3.5 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 ${THEME.card}`}><User className="w-3.5 h-3.5 text-amber-300" /> 1. My Account</a>
        <a href="#section-analytics" className={`px-3.5 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 ${THEME.card}`}><BarChart3 className="w-3.5 h-3.5 text-amber-300" /> 2. Review Analysis</a>
        <a href="#section-stands" className={`px-3.5 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 ${THEME.card}`}><CreditCard className="w-3.5 h-3.5 text-amber-300" /> 3. Payment Plans &amp; QR Stands</a>
        <button
          type="button"
          onClick={() => {
            setShowFeedbackInbox((prev) => {
              const next = !prev;
              if (next) setTimeout(() => document.getElementById('section-feedback')?.scrollIntoView({ behavior: 'smooth' }), 60);
              return next;
            });
          }}
          className={`px-3.5 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 transition ${showFeedbackInbox ? THEME.primaryBtn : THEME.card}`}
        >
          <MessageSquareText className={`w-3.5 h-3.5 ${showFeedbackInbox ? 'text-stone-950' : 'text-amber-300'}`} /> 4. Customer Feedback ({logs.length})
        </button>
      </div>

      {expiringSoonStands.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-400 text-stone-950 font-semibold flex flex-wrap items-center justify-between gap-3 shadow">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 shrink-0" />
            <div className="text-xs sm:text-sm"><strong>Subscription Renewal Reminder (Within 7 Days):</strong> {expiringSoonStands.map((s) => `${s.stand_slug} (${getDaysLeft(s.subscription_expires_at)}d left)`).join(', ')}.</div>
          </div>
          <button onClick={() => openRenewalModal(expiringSoonStands[0])} className="px-4 py-2 rounded-xl bg-stone-950 text-white text-xs font-bold">Renew Subscription Now</button>
        </div>
      )}

      {payNotice && (
        <div className="p-4 rounded-2xl bg-emerald-600 text-white text-xs font-bold flex justify-between items-center shadow">
          <span>{payNotice}</span>
          <button onClick={() => setPayNotice('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      <section id="section-account" className={`p-6 sm:p-7 space-y-4 ${THEME.card}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${THEME.badgePill}`}><User className="w-3 h-3" /> 1. My Account &amp; Privacy</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Shop Owner Dashboard</h1>
            <p className={`text-xs ${THEME.muted}`}>
              {profile.full_name && !profile.full_name.includes('@') ? <strong className="text-white">{profile.full_name} • </strong> : null}
              {profile.email || maskOwnerEmail(session.user.email)} • {stands.length} Assigned QR/NFC Stand(s)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={toggle15dEmailPreference} className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${receive15dReports ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-200' : 'border-white/20 bg-stone-900 text-stone-300'}`}>15d Report Email: {receive15dReports ? 'ON' : 'OFF'}</button>
            <button type="button" onClick={downloadOwnerData} className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition ${THEME.subCard}`}><Download className={`w-3.5 h-3.5 ${THEME.accentText}`} /> Download My Data</button>
            <button type="button" onClick={() => { setDeleteAllModal(true); setDelOtpSent(false); setDelOtpCode(''); setDelError(''); setOwnerActionCaptcha(''); }} className={`px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 transition ${THEME.dangerBtn}`}><Trash2 className="w-3.5 h-3.5" /> Delete Account &amp; Data</button>
          </div>
        </div>
      </section>

      <section id="section-analytics" className="space-y-4">
        <div className={`p-6 space-y-5 ${THEME.card}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${THEME.badgePill}`}><BarChart3 className="w-3 h-3" /> 2. Review Analysis</span>
              <h2 className="font-extrabold text-lg text-white">Last 15 Days Survey &amp; Star Analytics</h2>
              <p className={`text-xs ${THEME.muted}`}>Average Rating: <strong className="text-amber-300">{avgStars15d} / 5.0 ★</strong> • Stand-wise &amp; date-wise performance</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select value={analyticsStandId} onChange={(e) => setAnalyticsStandId(e.target.value)} className={THEME.select}>
                <option value="ALL">All Stands ({stands.length})</option>
                {stands.map((s) => <option key={s.id} value={s.id}>{s.business_name} ({s.stand_slug})</option>)}
              </select>
              <div className="inline-flex rounded-xl border border-white/20 bg-stone-900 p-1 text-xs font-bold">
                <button type="button" onClick={() => setChartType('PIE')} className={`px-3 py-1.5 rounded-lg transition ${chartType === 'PIE' ? 'bg-amber-400 text-stone-950' : 'text-stone-300 hover:text-white'}`}>Pie Chart</button>
                <button type="button" onClick={() => setChartType('BAR')} className={`px-3 py-1.5 rounded-lg transition ${chartType === 'BAR' ? 'bg-amber-400 text-stone-950' : 'text-stone-300 hover:text-white'}`}>Bar Graph</button>
              </div>
            </div>
          </div>
          {chartType === 'PIE' ? (
            <div className="grid sm:grid-cols-2 gap-6 items-center pt-2">
              <div className="flex flex-col items-center justify-center gap-3">
                <div style={{ background: recent15dLogs.length === 0 ? '#292524' : `conic-gradient(#10b981 0deg ${posAngle}deg, #f43f5e ${posAngle}deg 360deg)` }} className="w-44 h-44 rounded-full flex items-center justify-center shadow-inner border border-white/15">
                  <div className="w-28 h-28 rounded-full bg-stone-950 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-extrabold text-white">{recent15dLogs.length}</span>
                    <span className="text-[10px] uppercase tracking-wider text-stone-300">15d Surveys</span>
                  </div>
                </div>
              </div>
              <div className="space-y-3 text-xs">
                <div className={`p-3.5 flex items-center justify-between ${THEME.subCard}`}><span className="flex items-center gap-2 font-bold text-emerald-300"><span className="w-3 h-3 rounded-full bg-emerald-500" /> Google-Routed (8–15★)</span><span className="font-extrabold text-white">{pos15d} ({recent15dLogs.length ? Math.round((pos15d / recent15dLogs.length) * 100) : 0}%)</span></div>
                <div className={`p-3.5 flex items-center justify-between ${THEME.subCard}`}><span className="flex items-center gap-2 font-bold text-rose-300"><span className="w-3 h-3 rounded-full bg-rose-500" /> Private Resolution (&lt;8★)</span><span className="font-extrabold text-white">{priv15d} ({recent15dLogs.length ? Math.round((priv15d / recent15dLogs.length) * 100) : 0}%)</span></div>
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
                      <div title={`${d.shortDate}: ${d.total} total (${d.positive} Google, ${d.privateCount} Private)`} style={{ height: `${Math.max(d.total > 0 ? 10 : 3, heightPct)}%` }} className={`w-full rounded-t-lg transition-all ${d.total > 0 ? 'bg-amber-400 hover:bg-amber-300' : 'bg-stone-800'}`} />
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between text-[10px] font-mono text-stone-300 px-1"><span>{last15Dates[0]?.shortDate}</span><span>{last15Dates[7]?.shortDate}</span><span>{last15Dates[14]?.shortDate}</span></div>
            </div>
          )}
          <div className="grid sm:grid-cols-3 gap-2.5 pt-2 border-t border-white/15 text-xs">
            {stands.map((s) => {
              const sCount = logs.filter((l) => l.stand_id === s.id && new Date(l.created_at).getTime() >= fifteenDaysAgoMs).length;
              return (
                <div key={s.id} className={`p-3 flex items-center justify-between ${THEME.subCard}`}>
                  <span className="font-bold text-white truncate">{s.business_name} <span className="text-amber-300 font-mono">({s.stand_slug})</span></span>
                  <span className="font-extrabold text-emerald-300 shrink-0">{sCount} / 15d</span>
                </div>
              );
            })}
          </div>
        </div>

        <div id="section-feedback" className={`p-4 sm:p-5 space-y-3 ${THEME.card}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${THEME.badgePill}`}><MessageSquareText className="w-3 h-3" /> 4. Customer Feedback Inbox ({logs.length})</span>
              <p className="text-[11px] text-stone-300 mt-1">Auto-retention policy: non-essential feedback auto-purges after 365 days</p>
            </div>
            <button type="button" onClick={() => setShowFeedbackInbox((prev) => !prev)} className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition ${showFeedbackInbox ? 'border border-white/25 bg-stone-900 hover:bg-stone-800 text-white' : THEME.primaryBtn}`}>
              <MessageSquareText className="w-3.5 h-3.5" />{showFeedbackInbox ? 'Hide Customer Feedback' : `View All Customer Feedback (${logs.length})`}
            </button>
          </div>
          {showFeedbackInbox && (
            <div className="divide-y divide-white/15 border-t border-white/15 pt-2">
              {logs.length === 0 && <p className={`py-4 text-xs ${THEME.muted}`}>No guest ratings recorded yet.</p>}
              {logs.map((l) => (
                <div key={l.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${l.rating_score >= 8 ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40' : 'bg-rose-500/25 text-rose-200 border border-rose-400/40'}`}>Score: {l.rating_score}/15</span>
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

      <section id="section-stands" className="space-y-4">
        <div>
          <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${THEME.badgePill}`}><CreditCard className="w-3 h-3" /> 3. Payment Plans &amp; QR Stands</span>
          <h2 className="font-extrabold text-lg text-white drop-shadow mt-1">Your QR &amp; NFC Stands ({visibleStands.length})</h2>
        </div>

        {bundleNames.length > 0 && (
          <div className={`p-4 space-y-3 ${THEME.card}`}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-white flex items-center gap-1"><Layers className="w-3.5 h-3.5 text-amber-300" /> QR Bundles &amp; Bulk Packs:</span>
              <button onClick={() => setActiveBundleFilter('ALL')} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${activeBundleFilter === 'ALL' ? THEME.primaryBtn : 'bg-stone-900 border border-white/20 text-white'}`}>All Stands ({stands.length})</button>
              {bundleNames.map((b) => <button key={b} onClick={() => setActiveBundleFilter(b)} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${activeBundleFilter === b ? THEME.primaryBtn : 'bg-stone-900 border border-white/20 text-white'}`}>{b} ({stands.filter((s) => s.bundle_name === b).length} Stands)</button>)}
            </div>
            {activeBundleFilter !== 'ALL' && (
              <div className="p-3 rounded-xl bg-amber-400/15 border border-amber-300/30 text-xs text-amber-100 flex flex-wrap items-center justify-between gap-2">
                <span>Showing all <strong>{visibleStands.length}</strong> stands included in bundle <strong>{activeBundleFilter}</strong></span>
                <span className="font-mono font-bold">{visibleStands.map((s) => s.stand_slug).join(' + ')}</span>
              </div>
            )}
          </div>
        )}

        {visibleStands.length === 0 ? (
          <div className={`p-8 text-center text-sm ${THEME.card}`}>No QR stands are linked to <strong className="text-white">{profile.email || maskOwnerEmail(session.user.email)}</strong> yet. Contact sales@feedbackpulse101.in or +91 8827379677 to order or link your stand.</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {visibleStands.map((s) => {
              const daysLeft = getDaysLeft(s.subscription_expires_at);
              const shareUrl = `${window.location.origin}/r/${s.stand_slug}`;
              const currentPlan = resolvePlanDetails(s.plan_type, s.plan_amount, plansCatalog);
              const standQs = normalizeStandQuestions(s.survey_questions);
              const expiryDateLabel = s.subscription_expires_at ? new Date(s.subscription_expires_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Active';
              return (
                <div key={s.id} className={`p-6 space-y-4 ${THEME.card}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2"><Building2 className={`w-4 h-4 ${THEME.accentText}`} /><h3 className="font-extrabold text-base text-white">{s.business_name}</h3></div>
                      <p className={`text-xs mt-0.5 ${THEME.muted}`}>Placement: <strong className="text-white">{s.location_label || 'Main Counter'}</strong> • Serial: <span className={`font-mono font-bold ${THEME.accentText}`}>{s.stand_slug}</span></p>
                      <p className={`text-[11px] mt-0.5 ${THEME.muted}`}>Current Plan: <strong className="text-white">{currentPlan.label} (₹{s.plan_amount ?? currentPlan.price})</strong> • Valid Until: <strong className="text-white">{expiryDateLabel}</strong></p>
                      {s.bundle_name && <span className={`inline-flex items-center gap-1 mt-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${THEME.subCard}`}><Layers className={`w-3 h-3 ${THEME.accentText}`} /> Bundle: {s.bundle_name}</span>}
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full shrink-0 ${!s.is_active ? 'bg-rose-500/25 text-rose-200 border border-rose-400/40' : daysLeft <= 7 ? 'bg-amber-400/25 text-amber-200 border border-amber-300/40' : 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'}`}>{!s.is_active ? 'Cancelled' : `${daysLeft} days left`}</span>
                  </div>
                  <div className={`p-3 text-[11px] space-y-1 ${THEME.subCard}`}>
                    <div className="font-bold text-amber-300 flex items-center gap-1"><HelpCircle className="w-3.5 h-3.5" /> Active 3 Survey Questions:</div>
                    <div className="text-stone-200 truncate">1. {standQs[0].en} • 2. {standQs[1].en} • 3. {standQs[2].en}</div>
                    {s.review_keywords && <div className="text-emerald-300 font-semibold truncate">Keywords: {s.review_keywords}</div>}
                  </div>
                  <div className={`flex items-center justify-between gap-2 p-2.5 text-xs ${THEME.subCard}`}>
                    <span className="truncate font-mono text-stone-200">{shareUrl}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button onClick={() => { navigator.clipboard.writeText(shareUrl); setCopiedId(s.id); setTimeout(() => setCopiedId(''), 1500); }} className="p-1.5 rounded-lg border border-white/20 hover:bg-white/15" title="Copy Link">{copiedId === s.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}</button>
                      <a href={shareUrl} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg border border-white/20 hover:bg-white/15" title="Open Stand"><ExternalLink className="w-3.5 h-3.5" /></a>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/15">
                    <button onClick={() => openRenewalModal(s)} className={`flex-1 py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 ${THEME.primaryBtn}`}><CreditCard className="w-3.5 h-3.5" /> Plans &amp; Pay ({daysLeft}d left)</button>
                    <button type="button" onClick={() => openQuestionsModal(s)} className={`py-2.5 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 ${THEME.badgePill}`}><HelpCircle className="w-3.5 h-3.5" /> 3 Questions</button>
                    <button type="button" onClick={() => openSocialLinksModal(s)} className={`py-2.5 px-3 rounded-xl text-xs font-bold ${THEME.badgePill}`}>Social Links</button>
                    {s.is_active && <button onClick={() => { setCancelStand(s); setCancelOtpSent(false); setCancelOtpCode(''); setCancelError(''); setOwnerActionCaptcha(''); }} className={`py-2.5 px-3 rounded-xl text-xs ${THEME.dangerBtn}`}>Cancel Subscription</button>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {questionModalStand && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] overscroll-contain">
          <form onSubmit={saveStandQuestionsAndKeywords} className={`max-w-xl w-full max-h-[88vh] flex flex-col overflow-hidden ${THEME.card}`}>
            <div className="p-5 pb-3 border-b border-white/15 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-extrabold text-base text-white">Choose 3 Survey Questions &amp; Keywords — {questionModalStand.stand_slug}</h3>
                <p className="text-[11px] text-stone-300 mt-0.5">Pick presets or write up to 3 custom questions (3 total). Up to 15 keywords rotate across suggested guest reviews.</p>
              </div>
              <button type="button" onClick={() => setQuestionModalStand(null)} className="p-1 rounded-lg hover:bg-white/15"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
              {questionSaveError && <div className="p-3 rounded-xl bg-rose-500/25 border border-rose-400/40 text-rose-100 font-bold">{questionSaveError}</div>}
              <div className="flex flex-wrap gap-1.5">
                {questionCategories.map((cat) => (
                  <button key={cat} type="button" onClick={() => setQuestionCategoryFilter(cat)} className={`px-2.5 py-1 rounded-lg font-bold transition ${questionCategoryFilter === cat ? 'bg-amber-400 text-stone-950' : 'bg-stone-900 border border-white/15 text-stone-300 hover:text-white'}`}>{cat}</button>
                ))}
              </div>
              <div className="space-y-2">
                <span className="font-extrabold text-amber-300 block">Select Preset Questions ({selectedQuestionIds.length + (customQuestion1.trim() ? 1 : 0) + (customQuestion2.trim() ? 1 : 0) + (customQuestion3.trim() ? 1 : 0)} / 3 Total Selected)</span>
                <div className="grid sm:grid-cols-2 gap-2">
                  {filteredQuestionLibrary.map((q) => {
                    const checked = selectedQuestionIds.includes(q.id);
                    return (
                      <button key={q.id} type="button" onClick={() => toggleQuestionChoice(q.id)} className={`p-3 rounded-xl border text-left transition flex items-start gap-2.5 ${checked ? 'border-amber-300 bg-amber-400/20 text-white font-bold' : 'border-white/15 bg-stone-900 text-stone-200 hover:border-white/35'}`}>
                        <span className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center text-[10px] shrink-0 ${checked ? 'bg-amber-400 text-stone-950 font-extrabold' : 'border border-white/30'}`}>{checked ? '✓' : ''}</span>
                        <div><div>{q.en}</div><div className="text-[10px] text-stone-400 font-normal mt-0.5">{q.category}</div></div>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className={`p-3.5 space-y-2.5 ${THEME.subCard}`}>
                <label className="block font-bold text-amber-300">Optional: Write Up to 3 Custom Questions (Each custom question replaces 1 preset slot)</label>
                <input type="text" maxLength={90} value={customQuestion1} onChange={(e) => { const val = e.target.value; setCustomQuestion1(val); const c = (val.trim() ? 1 : 0) + (customQuestion2.trim() ? 1 : 0) + (customQuestion3.trim() ? 1 : 0); if (selectedQuestionIds.length > Math.max(0, 3 - c)) setSelectedQuestionIds((p) => p.slice(0, Math.max(0, 3 - c))); }} placeholder="Custom Question 1 (e.g. Cold Coffee & Sandwich Taste)" className={THEME.input} />
                <input type="text" maxLength={90} value={customQuestion2} onChange={(e) => { const val = e.target.value; setCustomQuestion2(val); const c = (customQuestion1.trim() ? 1 : 0) + (val.trim() ? 1 : 0) + (customQuestion3.trim() ? 1 : 0); if (selectedQuestionIds.length > Math.max(0, 3 - c)) setSelectedQuestionIds((p) => p.slice(0, Math.max(0, 3 - c))); }} placeholder="Custom Question 2 (e.g. Sweets Freshness & Packaging)" className={THEME.input} />
                <input type="text" maxLength={90} value={customQuestion3} onChange={(e) => { const val = e.target.value; setCustomQuestion3(val); const c = (customQuestion1.trim() ? 1 : 0) + (customQuestion2.trim() ? 1 : 0) + (val.trim() ? 1 : 0); if (selectedQuestionIds.length > Math.max(0, 3 - c)) setSelectedQuestionIds((p) => p.slice(0, Math.max(0, 3 - c))); }} placeholder="Custom Question 3 (e.g. Parking & Seating Comfort)" className={THEME.input} />
              </div>
              <div className={`p-3.5 space-y-1.5 ${THEME.subCard}`}>
                <label className="block font-bold text-emerald-300">Business Highlight Keywords (Up to 15, comma-separated)</label>
                <input type="text" maxLength={300} value={reviewKeywordsInput} onChange={(e) => setReviewKeywordsInput(e.target.value)} placeholder="e.g. paneer tikka, filter coffee, cold coffee, quick billing, clean seating..." className={THEME.input} />
                <p className="text-[11px] text-stone-300">All saved keywords (up to 15) are randomly rotated across suggested guest reviews in English, हिंदी, and Hinglish.</p>
              </div>
            </div>
            <div className="p-5 pt-3 border-t border-white/15 shrink-0 bg-stone-950/95">
              <button type="submit" disabled={questionSaveBusy} className={`w-full py-3 rounded-2xl text-sm disabled:opacity-50 ${THEME.primaryBtn}`}>{questionSaveBusy ? 'Saving Questions...' : 'Save 3 Questions & 15 Keywords'}</button>
            </div>
          </form>
        </div>
      )}

      {payStand && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] overscroll-contain">
          <div className={`max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden ${THEME.card}`}>
            <div className="p-5 pb-3 border-b border-white/15 flex justify-between items-center shrink-0">
              <h3 className="font-extrabold text-base text-white">Renew Subscription — {payStand.stand_slug}</h3>
              <button onClick={() => setPayStand(null)} className="p-1 rounded-lg hover:bg-white/15"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              <p className={`text-xs ${THEME.muted}`}>Location: <strong className="text-white">{payStand.location_label || 'Main'}</strong> • Time Left: <strong className="text-amber-300">{getDaysLeft(payStand.subscription_expires_at)} days</strong>. Select a plan below:</p>
              {assignedStandPlan && (
                <button type="button" onClick={() => setSelectedPlanId(assignedStandPlan.id)} className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition ${selectedPlanId === assignedStandPlan.id ? 'border-amber-300 bg-amber-400/25 ring-1 ring-amber-300' : 'border-white/20 bg-stone-900'}`}>
                  <div><div className="text-xs font-extrabold text-white">{assignedStandPlan.label} ({assignedStandPlan.days} Days)</div><div className={`text-[11px] ${THEME.muted}`}>Your current assigned subscription plan</div></div>
                  <div className="text-right">{assignedStandPlan.originalPrice > assignedStandPlan.price && <span className="block text-[11px] line-through text-rose-300 font-bold">₹{assignedStandPlan.originalPrice}</span>}<span className={`text-sm font-extrabold ${THEME.accentText}`}>₹{assignedStandPlan.price}</span></div>
                </button>
              )}
              {plansCatalog.filter((p) => p.id !== assignedStandPlan?.id).length > 0 && (
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {plansCatalog.filter((p) => p.id !== assignedStandPlan?.id).map((plan) => {
                    const hasOrigDisc = plan.appliedDiscount > 0 && (plan.discountTarget || 'ORIGINAL') === 'ORIGINAL';
                    const hasBundleDisc = plan.appliedDiscount > 0 && plan.discountTarget === 'BUNDLE';
                    const displayFinalBundle = plan.finalBundlePrice ?? plan.bundlePrice;
                    return (
                      <button key={plan.id} type="button" onClick={() => setSelectedPlanId(plan.id)} className={`p-3 rounded-2xl border text-left space-y-1 transition ${selectedPlanId === plan.id ? 'border-amber-300 bg-amber-400/25 ring-1 ring-amber-300' : 'border-white/20 bg-stone-900'}`}>
                        <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${THEME.badgePill}`}>{plan.extraFreeMonth ? '+1 Month Free' : `${plan.totalDays} Days`}</span>
                        <div className="font-extrabold text-sm pt-0.5 text-white">{plan.name}</div>
                        <div className="flex items-baseline gap-1.5">{hasOrigDisc && <span className="text-xs line-through text-rose-300 font-bold">₹{plan.originalTotal}</span>}<span className={`text-base font-extrabold ${THEME.accentText}`}>₹{plan.finalPrice}</span></div>
                        {plan.bundlePrice > 0 && <div className="text-[10px] text-emerald-300 font-bold">Bundle: {hasBundleDisc && <span className="line-through text-rose-300 mr-1">₹{plan.bundlePrice}</span>}₹{displayFinalBundle}</div>}
                        <div className={`text-[10px] ${THEME.muted}`}>{plan.durationMonths} Mo ({plan.totalDays} Days)</div>
                      </button>
                    );
                  })}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button type="button" onClick={() => setSelectedPayMethod('CASH')} className={`p-3.5 rounded-2xl border text-left space-y-1 ${selectedPayMethod === 'CASH' ? 'border-amber-300 bg-amber-400/25' : 'border-white/20 bg-stone-900'}`}><Banknote className="w-5 h-5 text-emerald-400" /><div className="font-bold text-xs text-white">Pay in Cash</div><div className={`text-[11px] ${THEME.muted}`}>In-person cash collection</div></button>
                <button type="button" onClick={() => setSelectedPayMethod('UPI')} className={`p-3.5 rounded-2xl border text-left space-y-1 ${selectedPayMethod === 'UPI' ? 'border-amber-300 bg-amber-400/25' : 'border-white/20 bg-stone-900'}`}><Smartphone className={`w-5 h-5 ${THEME.accentText}`} /><div className="font-bold text-xs text-white">Pay via UPI</div><div className={`text-[11px] ${THEME.muted}`}>{OWNER_UPI_ID || 'Direct UPI transfer'}</div></button>
              </div>
            </div>
            <div className="p-5 pt-3 border-t border-white/15 shrink-0 bg-stone-950/95">
              <button type="button" onClick={submitIndividualPayment} className={`w-full py-3 rounded-2xl text-sm ${THEME.primaryBtn}`}>Confirm {selectedPlanObj.label} (₹{selectedPlanObj.price}) via {selectedPayMethod}</button>
            </div>
          </div>
        </div>
      )}

      {socialModalStand && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] overscroll-contain">
          <form onSubmit={saveOwnerSocialLinks} className={`max-w-md w-full p-6 space-y-4 ${THEME.card}`}>
            <div className="flex justify-between items-center"><h3 className="font-extrabold text-base text-white">Social Buttons — {socialModalStand.stand_slug}</h3><button type="button" onClick={() => setSocialModalStand(null)} className="p-1 rounded-lg hover:bg-white/15"><X className="w-5 h-5" /></button></div>
            <p className={`text-xs ${THEME.muted}`}>Just type your Instagram username, 10-digit WhatsApp number, or YouTube channel handle—the full HTTPS link is built automatically. Leave any box empty to hide that button.</p>
            {socialSaveError && <div className="p-3 rounded-xl bg-rose-500/25 border border-rose-400/40 text-rose-100 text-xs font-bold">{socialSaveError}</div>}
            <div className="space-y-3 text-xs">
              <div><label className="block font-bold mb-1 text-white">Instagram Username</label><div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden"><span className="px-3 py-2.5 text-xs font-mono text-pink-300 bg-white/5 border-r border-white/10 shrink-0 select-none">https://www.instagram.com/</span><input type="text" value={ownerIgHandle} onChange={(e) => setOwnerIgHandle(e.target.value)} placeholder="yourhandle" className="w-full px-3 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs focus:outline-none" /></div></div>
              <div><label className="block font-bold mb-1 text-white">WhatsApp Number (10 Digits)</label><div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden"><span className="px-3 py-2.5 text-xs font-mono text-emerald-300 bg-white/5 border-r border-white/10 shrink-0 select-none">https://wa.me/+91</span><input type="tel" inputMode="numeric" maxLength={10} value={ownerWaNumber} onChange={(e) => setOwnerWaNumber(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="8827379677" className="w-full px-3 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs font-mono focus:outline-none" /></div></div>
              <div><label className="block font-bold mb-1 text-white">YouTube Channel Name</label><div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden"><span className="px-3 py-2.5 text-xs font-mono text-red-300 bg-white/5 border-r border-white/10 shrink-0 select-none">https://www.youtube.com/@</span><input type="text" value={ownerYtHandle} onChange={(e) => setOwnerYtHandle(e.target.value)} placeholder="yourchannel" className="w-full px-3 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs focus:outline-none" /></div></div>
            </div>
            <button type="submit" className={`w-full py-3 rounded-2xl text-sm ${THEME.primaryBtn}`}>Save Social Buttons</button>
          </form>
        </div>
      )}

      {cancelStand && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] overscroll-contain">
          <div className={`max-w-md w-full p-6 space-y-4 ${THEME.card}`}>
            <div className="flex justify-between items-center"><h3 className={`font-extrabold text-base ${THEME.dangerTitle}`}>Cancel Subscription — {cancelStand.stand_slug}</h3><button onClick={() => setCancelStand(null)} className="p-1 rounded-lg hover:bg-white/15"><X className="w-5 h-5" /></button></div>
            <p className={`text-xs ${THEME.muted}`}>Cancelling requires verifying an <strong>8-digit OTP PIN</strong> sent to <strong className="text-white">{profile.email || maskOwnerEmail(session.user.email)}</strong>.</p>
            {cancelError && <div className="p-3 rounded-xl bg-rose-500/25 border border-rose-400/40 text-rose-100 text-xs font-bold">{cancelError}</div>}
            {!cancelOtpSent ? (
              <>
                <TurnstileWidget onVerify={setOwnerActionCaptcha} />
                <button onClick={initiateCancelOtp} disabled={cancelBusy} className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm">{cancelBusy ? 'Sending OTP PIN...' : 'Send Cancellation PIN to My Email'}</button>
              </>
            ) : (
              <form onSubmit={confirmCancelWithOtp} className="space-y-3">
                <input type="text" required maxLength={8} value={cancelOtpCode} onChange={(e) => setCancelOtpCode(e.target.value.replace(/\D/g, ''))} placeholder="Enter 8-digit OTP PIN" className={`${THEME.input} text-center font-mono text-base tracking-widest`} />
                <button type="submit" disabled={cancelBusy || cancelOtpCode.length < 8} className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm">{cancelBusy ? 'Verifying...' : 'Verify PIN & Cancel Stand'}</button>
              </form>
            )}
          </div>
        </div>
      )}

      {deleteAllModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] overscroll-contain">
          <div className={`max-w-md w-full p-6 space-y-4 ${THEME.card}`}>
            <div className="flex justify-between items-center"><h3 className={`font-extrabold text-base ${THEME.dangerTitle}`}>Delete Account &amp; All Data</h3><button onClick={() => setDeleteAllModal(false)} className="p-1 rounded-lg hover:bg-white/15"><X className="w-5 h-5" /></button></div>
            <p className={`text-xs leading-relaxed ${THEME.muted}`}>Confirming with your <strong className="text-white">8-digit OTP PIN</strong> will immediately sign you out, deactivate your stands, and lock dashboard re-login. If you do not renew payment within <strong className="text-amber-300">15 days</strong>, all your data will be permanently deleted.</p>
            {delError && <div className="p-3 rounded-xl bg-rose-500/25 border border-rose-400/40 text-rose-100 text-xs font-bold">{delError}</div>}
            {!delOtpSent ? (
              <>
                <TurnstileWidget onVerify={setOwnerActionCaptcha} />
                <button onClick={initiateDeleteAllOtp} disabled={delBusy} className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow">{delBusy ? 'Sending Deletion OTP...' : 'Send 8-Digit Deletion OTP to My Email'}</button>
              </>
            ) : (
              <form onSubmit={confirmDeleteAllWithOtp} className="space-y-3">
                <input type="text" required maxLength={8} value={delOtpCode} onChange={(e) => setDelOtpCode(e.target.value.replace(/\D/g, ''))} placeholder="Enter 8-digit OTP PIN" className={`${THEME.input} text-center font-mono text-base tracking-widest`} />
                <button type="submit" disabled={delBusy || delOtpCode.length < 8} className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow">{delBusy ? 'Deleting & Signing Out...' : 'Verify OTP, Delete Account & Sign Out'}</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

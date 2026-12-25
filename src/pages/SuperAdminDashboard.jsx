import React, { useEffect, useState } from 'react';
import {
  Plus, Layers, X, Edit3, Trash2, ShieldAlert, RotateCcw,
  IndianRupee, Tag, Gift
} from 'lucide-react';
import { supabase } from '../supabaseClient';
import {
  THEME,
  computePlanMetrics,
  mapDbPlanRowToPlan,
  getCachedPlansCatalog,
  setCachedPlansCatalog,
  fetchGlobalPlansCatalog,
  resolvePlanDetails,
  extractSocialHandle,
  buildSocialUrlFromHandle,
  sanitizeSocialUrl,
  normalizeSafeReviewUrl,
} from '../lib/fp101Helpers';

export default function SuperAdminDashboard({ session }) {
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
                <input type="text" required value={newPlanName} onChange={(e) => setNewPlanName(e.target.value)} placeholder="e.g. Starter 3M + Stand / Gold Pack" className={THEME.input} />
              </div>
              <div>
                <label className="block font-bold mb-1 text-white">Stand Price (₹)</label>
                <input type="number" min={0} required value={newPlanStandPrice} onChange={(e) => setNewPlanStandPrice(e.target.value)} placeholder="e.g. 400 (or 0 for renewal only)" className={THEME.input} />
              </div>
              <div>
                <label className="block font-bold mb-1 text-white">Plan Amount / Service Fee (₹)</label>
                <input type="number" min={0} required value={newPlanAmount} onChange={(e) => setNewPlanAmount(e.target.value)} placeholder="e.g. 399" className={THEME.input} />
              </div>
              <div>
                <label className="block font-bold mb-1 text-amber-300">Duration in Months → <span className="underline">{livePlanPreview.totalDays} Days</span></label>
                <input type="number" min={1} max={120} required value={newPlanMonths} onChange={(e) => setNewPlanMonths(e.target.value)} placeholder="e.g. 3" className={THEME.input} />
                <span className="block text-[10px] text-stone-300 mt-1">
                  {livePlanPreview.durationMonths} mo × 30d = {livePlanPreview.baseDays}d
                  {livePlanPreview.extraFreeMonth ? ` + 30d Free = ${livePlanPreview.totalDays}d` : ''}
                </span>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1 text-amber-300">Step 1 — Set Bundle Price First (₹ Optional, e.g. for 2-Pc or Multi-Stand Pack)</label>
                <input
                  type="number" min={0} value={newPlanBundlePrice}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setNewPlanBundlePrice(nextVal);
                    if (Number(nextVal) <= 0 && newPlanDiscountTarget === 'BUNDLE') setNewPlanDiscountTarget('ORIGINAL');
                  }}
                  placeholder="Enter Bundle Price first (e.g. 1499) if you want to give discount on Bundle Price"
                  className={THEME.input}
                />
              </div>
            </div>

            <div className={`p-4 grid sm:grid-cols-2 gap-4 items-center ${THEME.subCard}`}>
              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-amber-300">Step 2 — Where do you want to give the discount?</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button type="button" onClick={() => setNewPlanDiscountTarget('ORIGINAL')} className={`py-2.5 px-3 rounded-xl border font-bold text-left transition ${livePlanPreview.discountTarget === 'ORIGINAL' ? 'border-amber-300 bg-amber-400/25 text-white ring-1 ring-amber-300' : 'border-white/20 bg-stone-950 text-stone-300 hover:text-white'}`}>
                    <div>On Original Price</div>
                    <div className="text-[10px] text-stone-300 font-normal">Stand + Plan (₹{livePlanPreview.originalTotal.toLocaleString('en-IN')})</div>
                  </button>
                  <button type="button" disabled={livePlanPreview.bundlePrice <= 0} onClick={() => setNewPlanDiscountTarget('BUNDLE')} className={`py-2.5 px-3 rounded-xl border font-bold text-left transition disabled:opacity-40 ${livePlanPreview.discountTarget === 'BUNDLE' ? 'border-amber-300 bg-amber-400/25 text-white ring-1 ring-amber-300' : 'border-white/20 bg-stone-950 text-stone-300 hover:text-white'}`}>
                    <div>On Bundle Price</div>
                    <div className="text-[10px] text-stone-300 font-normal">{livePlanPreview.bundlePrice > 0 ? `Bundle (₹${livePlanPreview.bundlePrice.toLocaleString('en-IN')})` : 'Set Bundle Price above first'}</div>
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-white">Discount on {livePlanPreview.discountTarget === 'BUNDLE' ? 'Bundle Price' : 'Original Price'}</label>
                <div className="flex gap-2">
                  <select value={newPlanDiscountType} onChange={(e) => setNewPlanDiscountType(e.target.value)} className={THEME.select}>
                    <option value="FLAT">₹ Flat Off</option>
                    <option value="PERCENT">% Off</option>
                  </select>
                  <input type="number" min={0} value={newPlanDiscountValue} onChange={(e) => setNewPlanDiscountValue(e.target.value)} placeholder={newPlanDiscountType === 'PERCENT' ? 'e.g. 15' : 'e.g. 200'} className={THEME.input} />
                </div>
              </div>
            </div>

            <div className={`p-4 flex flex-wrap items-center justify-between gap-4 ${THEME.subCard}`}>
              <div className="space-y-1.5">
                <div className="text-[11px] uppercase tracking-wider font-bold text-stone-400">Admin Live Price &amp; Validity Breakdown</div>
                <div className="flex flex-wrap items-center gap-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-400 block">Single Stand + Plan</span>
                    {livePlanPreview.appliedDiscount > 0 && livePlanPreview.discountTarget === 'ORIGINAL' ? (
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-bold text-rose-300 line-through">₹{livePlanPreview.originalTotal.toLocaleString('en-IN')}</span>
                        <span className="text-2xl font-extrabold text-emerald-300">₹{livePlanPreview.finalPrice.toLocaleString('en-IN')}</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold">-₹{livePlanPreview.appliedDiscount.toLocaleString('en-IN')} Off</span>
                      </div>
                    ) : <span className="text-2xl font-extrabold text-amber-300">₹{livePlanPreview.finalPrice.toLocaleString('en-IN')}</span>}
                  </div>
                  {livePlanPreview.bundlePrice > 0 && (
                    <div className="pl-4 border-l border-white/15">
                      <span className="text-[10px] uppercase font-bold text-stone-400 block">Bundle Price</span>
                      {livePlanPreview.appliedDiscount > 0 && livePlanPreview.discountTarget === 'BUNDLE' ? (
                        <div className="flex items-baseline gap-2">
                          <span className="text-sm font-bold text-rose-300 line-through">₹{livePlanPreview.bundlePrice.toLocaleString('en-IN')}</span>
                          <span className="text-2xl font-extrabold text-emerald-300">₹{livePlanPreview.finalBundlePrice.toLocaleString('en-IN')}</span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold">-₹{livePlanPreview.appliedDiscount.toLocaleString('en-IN')} Off Bundle</span>
                        </div>
                      ) : <span className="text-2xl font-extrabold text-amber-300">₹{livePlanPreview.finalBundlePrice.toLocaleString('en-IN')}</span>}
                    </div>
                  )}
                </div>
                <div className="text-xs text-stone-200 font-semibold">
                  Stand ₹{livePlanPreview.standPrice} + Plan ₹{livePlanPreview.planAmount} • <strong className="text-white">{livePlanPreview.totalDays} Days Total</strong>
                  {livePlanPreview.extraFreeMonth && <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-400/25 border border-amber-300/40 text-amber-200 text-[10px] font-bold">Includes +1 Month (30d) Free!</span>}
                </div>
              </div>
              <button type="submit" disabled={savingPlanBusy} className={`px-5 py-3 rounded-xl text-xs sm:text-sm shrink-0 disabled:opacity-50 ${THEME.primaryBtn}`}>
                {savingPlanBusy ? 'Saving to Cloud...' : '+ Save Plan for All Devices'}
              </button>
            </div>
          </form>

          <div className="space-y-2.5 pt-2 border-t border-white/15">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">Active Cloud Plans ({plansCatalog.length})</h3>
              {plansCatalog.length === 0 && <span className="text-[11px] text-stone-300">No plans saved yet — create your first plan above.</span>}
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
                          <div className="text-[11px] text-stone-300">{plan.durationMonths} Mo ({plan.totalDays} Days){plan.extraFreeMonth && <span className="text-emerald-300 font-bold"> • +1M Free</span>}</div>
                        </div>
                        <button type="button" onClick={() => handleDeleteCatalogPlan(plan.id)} title="Remove Plan" className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 text-rose-200"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                      <div className="flex items-baseline gap-2 pt-1">
                        {hasOrigDisc && <span className="text-xs line-through text-rose-300 font-bold">₹{plan.originalTotal.toLocaleString('en-IN')}</span>}
                        <span className="text-lg font-extrabold text-amber-300">₹{plan.finalPrice.toLocaleString('en-IN')}</span>
                        {hasOrigDisc && <span className="text-[10px] font-bold text-emerald-300">(Save ₹{plan.appliedDiscount})</span>}
                      </div>
                      {plan.bundlePrice > 0 && (
                        <div className="text-xs font-bold text-stone-200 flex items-baseline gap-1.5">
                          <span className="text-[10px] text-stone-400">Bundle:</span>
                          {hasBundleDisc && <span className="line-through text-rose-300 text-[11px]">₹{plan.bundlePrice.toLocaleString('en-IN')}</span>}
                          <span className="text-emerald-300">₹{displayFinalBundle.toLocaleString('en-IN')}</span>
                          {hasBundleDisc && <span className="text-[10px] text-emerald-300">(Save ₹{plan.appliedDiscount})</span>}
                        </div>
                      )}
                      <div className="text-[10px] text-stone-400">Stand: ₹{plan.standPrice} • Plan: ₹{plan.planAmount}</div>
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
          {reloginRequests.length === 0 && <p className={`p-5 text-xs ${THEME.muted}`}>No deleted-account re-login requests yet.</p>}
          {reloginRequests.map((req) => (
            <div key={req.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <div className="text-white font-bold">{req.owner_email} • <span className={req.status === 'PENDING_APPROVAL' ? 'text-amber-300' : 'text-emerald-300'}>{req.status}</span></div>
                <div className={THEME.muted}>
                  Note: {req.payment_note || '—'} • Requested: <strong>{new Date(req.requested_at).toLocaleString('en-IN')}</strong>
                  {req.approved_at && <> • Approved: <strong>{new Date(req.approved_at).toLocaleString('en-IN')}</strong></>}
                </div>
              </div>
              {req.status === 'PENDING_APPROVAL' && (
                <button type="button" onClick={() => handleGrantReloginAccess(req.id, req.owner_email)} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5 shadow">
                  <RotateCcw className="w-3.5 h-3.5" /> Grant Access &amp; Restart Services
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={assignNewStand} className={`p-6 space-y-4 ${THEME.card}`}>
        <h2 className="font-bold text-base flex items-center gap-2 text-white"><Plus className={`w-4 h-4 ${THEME.accentText}`} /> Assign New QR / NFC Stand to Shop Owner</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <input type="email" required value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} placeholder="Shop Owner Email (Primary Key)" className={THEME.input} />
          <input type="text" required value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="Business / Restaurant Name" className={THEME.input} />
          <input type="text" required value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="Stand Serial (e.g. FP-101)" className={THEME.input} />
          <input type="text" value={locationLabel} onChange={(e) => setLocationLabel(e.target.value)} placeholder="Placement (e.g. Ground Floor / Table 1)" className={THEME.input} />
          <input type="text" value={bundleName} onChange={(e) => setBundleName(e.target.value)} placeholder="Bundle / Bulk Label (optional)" className={THEME.input} />
          <input type="text" required value={placeId} onChange={(e) => setPlaceId(e.target.value)} placeholder="Google Place ID or HTTPS Review Link" className={THEME.input} />
          <div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden focus-within:border-amber-400">
            <span className="px-2.5 py-2.5 text-[11px] font-mono text-pink-300 bg-white/5 border-r border-white/10 shrink-0 select-none">instagram.com/</span>
            <input type="text" value={instagramHandle} onChange={(e) => setInstagramHandle(e.target.value)} placeholder="username" className="w-full px-2.5 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs focus:outline-none" />
          </div>
          <div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden focus-within:border-amber-400">
            <span className="px-2.5 py-2.5 text-[11px] font-mono text-emerald-300 bg-white/5 border-r border-white/10 shrink-0 select-none">wa.me/+91</span>
            <input type="tel" inputMode="numeric" maxLength={10} value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit number" className="w-full px-2.5 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs font-mono focus:outline-none" />
          </div>
          <div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden focus-within:border-amber-400">
            <span className="px-2.5 py-2.5 text-[11px] font-mono text-red-300 bg-white/5 border-r border-white/10 shrink-0 select-none">youtube.com/@</span>
            <input type="text" value={youtubeHandle} onChange={(e) => setYoutubeHandle(e.target.value)} placeholder="channelname" className="w-full px-2.5 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs focus:outline-none" />
          </div>
        </div>

        {selectedPlanId === 'CUSTOM' && (
          <div className={`p-4 space-y-3 ${THEME.subCard}`}>
            <div className="grid sm:grid-cols-5 gap-3">
              <div><label className="block text-[11px] font-bold mb-1 text-amber-300">Custom Plan Name</label><input type="text" required value={customPlanLabel} onChange={(e) => setCustomPlanLabel(e.target.value)} placeholder="e.g. Cafe Promo" className={THEME.input} /></div>
              <div><label className="block text-[11px] font-bold mb-1 text-amber-300">Stand Price (₹)</label><input type="number" min={0} required value={customPlanStandPrice} onChange={(e) => setCustomPlanStandPrice(e.target.value)} className={THEME.input} /></div>
              <div><label className="block text-[11px] font-bold mb-1 text-amber-300">Plan Amount (₹)</label><input type="number" min={0} required value={customPlanPrice} onChange={(e) => setCustomPlanPrice(e.target.value)} className={THEME.input} /></div>
              <div><label className="block text-[11px] font-bold mb-1 text-amber-300">Months ({adhocCustomPreview.totalDays}d)</label><input type="number" min={1} max={120} required value={customPlanMonths} onChange={(e) => setCustomPlanMonths(e.target.value)} className={THEME.input} /></div>
              <div><label className="block text-[11px] font-bold mb-1 text-amber-300">Discount (₹)</label><input type="number" min={0} value={customPlanDiscount} onChange={(e) => setCustomPlanDiscount(e.target.value)} className={THEME.input} /></div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <button type="button" onClick={() => setCustomPlanFreeMonth((prev) => !prev)} className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 border transition ${customPlanFreeMonth ? 'bg-emerald-500 text-stone-950 border-emerald-300' : 'bg-stone-950 text-emerald-300 border-emerald-400/40'}`}>
                <Gift className="w-3.5 h-3.5" />{customPlanFreeMonth ? '✓ +1 Month Free Extra Service (+30d)' : '+ Give 1 Month Free Extra Service'}
              </button>
              <div className="font-bold">Original: <span className="line-through text-rose-300">₹{adhocCustomPreview.originalTotal}</span> → Final: <span className="text-emerald-300 text-sm">₹{adhocCustomPreview.finalPrice}</span> ({adhocCustomPreview.totalDays} days)</div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold">Plan:</span>
              <select value={selectedPlanId} onChange={(e) => setSelectedPlanId(e.target.value)} className={THEME.select}>
                {plansCatalog.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.totalDays}d) — ₹{p.finalPrice}{p.appliedDiscount > 0 && (p.discountTarget || 'ORIGINAL') === 'ORIGINAL' ? ` (Was ₹${p.originalTotal})` : ''}</option>
                ))}
                <option value="CUSTOM">✨ One-Time Custom Plan (Months, Stand, Discount &amp; +1M Free)</option>
              </select>
            </div>
            <button type="button" onClick={() => setSelectedPlanId('CUSTOM')} className={`px-3 py-1.5 rounded-xl font-bold border transition ${selectedPlanId === 'CUSTOM' ? 'bg-amber-400 text-stone-950 border-amber-300' : 'bg-stone-900 text-amber-300 border-amber-400/40 hover:bg-amber-400/15'}`}>+ Custom One-Time Offer</button>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold">Payment:</span>
              <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} className={THEME.select}>
                <option value="CASH">Cash Collected</option>
                <option value="UPI">UPI Payment</option>
              </select>
            </div>
          </div>
          <button type="submit" className={`px-5 py-2.5 rounded-xl text-sm ${THEME.primaryBtn}`}>Assign Stand to Owner</button>
        </div>
      </form>

      <div className={`p-5 space-y-3 ${THEME.card}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-sm font-bold text-white"><Layers className={`w-4 h-4 ${THEME.accentText}`} /><span>Bundle &amp; Bulk Order Builder ({selectedForBundle.length} stands selected)</span></div>
            <p className={`text-[11px] ${THEME.muted}`}>1. Select stands below &amp; set Total Bundle Price first • 2. Apply discount on Bundle Price &amp; optional +1 month free.</p>
          </div>
          <button type="button" onClick={() => setCustomBundleFreeMonth((prev) => !prev)} className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition ${customBundleFreeMonth ? 'bg-emerald-500 text-stone-950 border-emerald-300' : 'bg-stone-900 text-emerald-300 border-emerald-400/40'}`}>
            <Gift className="w-3.5 h-3.5" />{customBundleFreeMonth ? '✓ +1 Month Free Added (+30d)' : '+ Give 1 Month Free Service'}
          </button>
        </div>
        <div className="grid sm:grid-cols-5 gap-2.5 items-end">
          <div><label className="block text-[11px] font-bold mb-1 text-stone-300">Bundle / Bulk Name</label><input type="text" value={newBundleTitle} onChange={(e) => setNewBundleTitle(e.target.value)} placeholder="e.g. Cafe Multi-Stand Pack" className={`${THEME.input} text-xs`} /></div>
          <div><label className="block text-[11px] font-bold mb-1 text-amber-300">1. Set Bundle Price (₹)</label><input type="number" min={0} value={customBundlePrice} onChange={(e) => setCustomBundlePrice(e.target.value)} placeholder="e.g. 1499" className={`${THEME.input} text-xs`} /></div>
          <div>
            <label className="block text-[11px] font-bold mb-1 text-emerald-300">2. Discount on Bundle</label>
            <div className="flex gap-1">
              <select value={bundleDiscountType} onChange={(e) => setBundleDiscountType(e.target.value)} className={THEME.select}><option value="FLAT">₹</option><option value="PERCENT">%</option></select>
              <input type="number" min={0} value={bundleDiscountValue} onChange={(e) => setBundleDiscountValue(e.target.value)} placeholder="0" className={`${THEME.input} text-xs`} />
            </div>
          </div>
          <div><label className="block text-[11px] font-bold mb-1 text-stone-300">Months → <span className="text-amber-300">{bundleTotalDays} Days</span></label><input type="number" min={1} max={120} value={customBundleMonths} onChange={(e) => setCustomBundleMonths(e.target.value)} placeholder="e.g. 3" className={`${THEME.input} text-xs`} /></div>
          <button type="button" onClick={createBundleFromSelected} disabled={selectedForBundle.length === 0 || !newBundleTitle.trim()} className={`py-2.5 px-4 rounded-xl text-xs disabled:opacity-45 ${THEME.primaryBtn}`}>Create Bundle (₹{finalDiscountedBundlePrice})</button>
        </div>
        {safeBundleOrig > 0 && (
          <div className="text-xs text-stone-200 font-semibold pt-1">
            Bundle Summary: Original Bundle {appliedBundleDiscount > 0 ? (<><span className="line-through text-rose-300">₹{safeBundleOrig.toLocaleString('en-IN')}</span> → Final Bundle <strong className="text-emerald-300">₹{finalDiscountedBundlePrice.toLocaleString('en-IN')}</strong> <span className="text-emerald-300">(Saved ₹{appliedBundleDiscount.toLocaleString('en-IN')})</span></>) : <strong className="text-amber-300">₹{safeBundleOrig.toLocaleString('en-IN')}</strong>} • Validity: <strong className="text-white">{bundleTotalDays} Days</strong>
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
                {s.bundle_name && <div className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${THEME.subCard}`}><Layers className={`w-3 h-3 ${THEME.accentText}`} /> Bundle: {s.bundle_name}</div>}
                <div className={`text-xs ${THEME.muted}`}>
                  Plan: <strong className="text-white">{planObj.label} • {planObj.days}d</strong> ({hasDiscountDisplay && <span className="line-through text-rose-300 mr-1">₹{planObj.originalPrice}</span>}<strong className="text-emerald-300">₹{activeFinalPrice}</strong>) • {s.payment_status} ({s.payment_method || 'CASH'})
                  {s.subscription_expires_at && <> • Exp: {new Date(s.subscription_expires_at).toLocaleDateString('en-IN')}</>}
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-white/15 text-xs">
                  <button onClick={() => approveAndExtendPayment(s)} className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold">Approve +{planObj.days}d</button>
                  <button onClick={() => openReassignModal(s)} className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1 ${THEME.badgePill}`}><Edit3 className="w-3.5 h-3.5" /> Reassign / Custom Plan</button>
                  <button onClick={() => deleteStand(s)} className={`px-3 py-1.5 rounded-xl inline-flex items-center gap-1 ml-auto ${THEME.dangerBtn}`}><Trash2 className="w-3.5 h-3.5" /> Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="font-bold text-lg text-white drop-shadow">Deleted Stands Audit Log ({deletedStandsLog.length})</h2>
        <div className={`divide-y divide-white/15 ${THEME.card}`}>
          {deletedStandsLog.length === 0 && <p className={`p-5 text-xs ${THEME.muted}`}>No deleted stands recorded yet.</p>}
          {deletedStandsLog.map((item) => (
            <div key={item.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <div className="text-white font-bold">{item.business_name || 'Unnamed'} ({item.stand_slug}) • <span className="text-rose-300">DELETED</span></div>
                <div className={THEME.muted}>Owner: {item.owner_email || 'Unassigned'} • Bundle: {item.bundle_name || '—'} • Feedback Purged: {item.deleted_feedback_count} • Deleted on <strong>{new Date(item.deleted_at).toLocaleString('en-IN')}</strong> by {item.deleted_by_email}</div>
              </div>
              <span className="font-mono text-[10px] text-stone-400">SHA256: {item.integrity_sha256?.slice(0, 12)}...</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="font-bold text-lg text-white drop-shadow">15-Day Account Deletion Ledger ({deletedHistory.length})</h2>
        <div className={`divide-y divide-white/15 ${THEME.card}`}>
          {deletedHistory.length === 0 && <p className={`p-5 text-xs ${THEME.muted}`}>No account deletion requests recorded yet.</p>}
          {deletedHistory.map((item) => (
            <div key={item.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <div className="text-white font-bold">{item.owner_email} {item.owner_name ? `(${item.owner_name})` : ''} • <span className={item.status === 'PENDING_15D_GRACE' ? 'text-amber-300' : item.status === 'RESTORED_AFTER_PAYMENT' ? 'text-emerald-300' : 'text-rose-300'}>{item.status}</span></div>
                <div className={THEME.muted}>Stands: {item.stands_deleted_count} • Feedback: {item.feedback_deleted_count} • Permanent Purge Date: <strong>{new Date(item.permanent_delete_at).toLocaleDateString('en-IN')}</strong></div>
              </div>
              {item.status === 'PENDING_15D_GRACE' && (
                <button type="button" onClick={() => restoreOwnerAccount(item.id, item.owner_email)} className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5">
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
                <label className="block font-bold mb-1 text-white">Reassign Owner Email (Current: <span className="text-amber-300">{editForm.current_masked_email}</span> — leave blank to keep current)</label>
                <input type="email" value={editForm.owner_email} onChange={(e) => setEditForm({ ...editForm, owner_email: e.target.value })} placeholder="Enter new owner email only if changing ownership" className={THEME.input} />
              </div>
              <div><label className="block font-bold mb-1 text-white">Business Name</label><input type="text" required value={editForm.business_name} onChange={(e) => setEditForm({ ...editForm, business_name: e.target.value })} className={THEME.input} /></div>
              <div><label className="block font-bold mb-1 text-white">Stand Serial</label><input type="text" required value={editForm.stand_slug} onChange={(e) => setEditForm({ ...editForm, stand_slug: e.target.value })} className={`${THEME.input} font-mono uppercase`} /></div>
              <div><label className="block font-bold mb-1 text-white">Placement / Floor</label><input type="text" value={editForm.location_label} onChange={(e) => setEditForm({ ...editForm, location_label: e.target.value })} className={THEME.input} /></div>
              <div><label className="block font-bold mb-1 text-white">Bundle / Bulk Label</label><input type="text" value={editForm.bundle_name} onChange={(e) => setEditForm({ ...editForm, bundle_name: e.target.value })} className={THEME.input} /></div>
              <div className="sm:col-span-2"><label className="block font-bold mb-1 text-white">Google Place ID or HTTPS Review Link</label><input type="text" required value={editForm.google_review_url} onChange={(e) => setEditForm({ ...editForm, google_review_url: e.target.value })} className={THEME.input} /></div>
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1 text-white">Instagram Username</label>
                <div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden focus-within:border-amber-400">
                  <span className="px-3 py-2.5 text-xs font-mono text-pink-300 bg-white/5 border-r border-white/10 shrink-0 select-none">https://www.instagram.com/</span>
                  <input type="text" value={editForm.instagram_handle} onChange={(e) => setEditForm({ ...editForm, instagram_handle: e.target.value })} placeholder="yourhandle" className="w-full px-3 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1 text-white">WhatsApp (10-Digit)</label>
                <div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden focus-within:border-amber-400">
                  <span className="px-2.5 py-2.5 text-xs font-mono text-emerald-300 bg-white/5 border-r border-white/10 shrink-0 select-none">https://wa.me/+91</span>
                  <input type="tel" inputMode="numeric" maxLength={10} value={editForm.whatsapp_number} onChange={(e) => setEditForm({ ...editForm, whatsapp_number: e.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="8827379677" className="w-full px-2.5 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs font-mono focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1 text-white">YouTube Channel</label>
                <div className="flex items-center rounded-xl border border-white/25 bg-stone-900 overflow-hidden focus-within:border-amber-400">
                  <span className="px-2.5 py-2.5 text-xs font-mono text-red-300 bg-white/5 border-r border-white/10 shrink-0 select-none">youtube.com/@</span>
                  <input type="text" value={editForm.youtube_handle} onChange={(e) => setEditForm({ ...editForm, youtube_handle: e.target.value })} placeholder="channelname" className="w-full px-2.5 py-2.5 bg-transparent text-white placeholder-stone-400 text-xs focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1 text-white">Plan</label>
                <select value={editForm.plan_type} onChange={(e) => setEditForm({ ...editForm, plan_type: e.target.value })} className={`w-full ${THEME.select}`}>
                  {plansCatalog.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.totalDays}d) — ₹{p.finalPrice}</option>)}
                  <option value="CUSTOM">✨ Custom Plan (Custom Days &amp; Price)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1 text-white">Direct Expiry Date Override</label>
                <input type="date" value={editForm.expiry_date_input} onChange={(e) => setEditForm({ ...editForm, expiry_date_input: e.target.value })} className={THEME.input} />
              </div>
              {editForm.plan_type === 'CUSTOM' && (
                <div className={`sm:col-span-2 p-3 grid grid-cols-3 gap-2.5 ${THEME.subCard}`}>
                  <div><label className="block font-bold mb-1 text-amber-300">Custom Name</label><input type="text" required value={editForm.custom_plan_label} onChange={(e) => setEditForm({ ...editForm, custom_plan_label: e.target.value })} className={THEME.input} /></div>
                  <div><label className="block font-bold mb-1 text-amber-300">Days</label><input type="number" min={1} max={3650} required value={editForm.custom_plan_days} onChange={(e) => setEditForm({ ...editForm, custom_plan_days: e.target.value })} className={THEME.input} /></div>
                  <div><label className="block font-bold mb-1 text-amber-300">Price (₹)</label><input type="number" min={0} required value={editForm.custom_plan_price} onChange={(e) => setEditForm({ ...editForm, custom_plan_price: e.target.value })} className={THEME.input} /></div>
                </div>
              )}
              <div className="sm:col-span-2 flex items-center pt-1">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-white"><input type="checkbox" checked={editForm.is_active} onChange={(e) => setEditForm({ ...editForm, is_active: e.target.checked })} className="rounded text-amber-400" /> Stand Active</label>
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

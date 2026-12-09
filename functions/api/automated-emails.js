export async function onRequestPost(context) {
  const { request, env } = context;

  const supabaseUrl = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
  const resendKey = env.RESEND_API_KEY;
  const cronSecret = env.CRON_SECRET;

  if (!supabaseUrl || !serviceKey || !resendKey) {
    return new Response(JSON.stringify({ error: 'Missing server secrets' }), { status: 500 });
  }

  let body = {};
  try {
    body = await request.json();
  } catch {}

  const mode = body.mode || 'CRON_ALL'; // 'CRON_ALL' | 'ACTIVATION_RECEIPT'
  const authHeader = request.headers.get('Authorization') || '';

  const sbHeaders = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
  };

  const esc = (s) =>
    String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const maskEmail = (raw) => {
    const clean = String(raw || '').trim().toLowerCase();
    const [user, domain] = clean.split('@');
    return domain ? `${user.slice(0, 2)}***@${domain}` : clean;
  };

  // MODE A: Stand Activation & Payment Receipt (Triggered by authenticated Super Admin)
  if (mode === 'ACTIVATION_RECEIPT') {
    const userJwt = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!userJwt) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });

    // Verify caller is a real Super Admin via Supabase Auth + owner_profiles
    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${userJwt}` },
    });
    if (!userRes.ok) return new Response(JSON.stringify({ error: 'Invalid session' }), { status: 401 });
    const userData = await userRes.json();

    const adminCheckRes = await fetch(
      `${supabaseUrl}/rest/v1/owner_profiles?id=eq.${encodeURIComponent(userData.id)}&select=is_super_admin`,
      { headers: sbHeaders }
    );
    const adminRows = await adminCheckRes.json();
    if (!adminRows?.[0]?.is_super_admin) {
      return new Response(JSON.stringify({ error: 'Super Admin required' }), { status: 403 });
    }

    const ownerEmail = String(body.ownerEmail || '').trim().toLowerCase();
    const standSlug = String(body.standSlug || '').trim().toUpperCase();
    const businessName = String(body.businessName || '').trim();
    const planLabel = String(body.planLabel || '3 Months').trim();
    const planAmount = Number(body.planAmount || 399);
    const payMethod = String(body.paymentMethod || 'CASH').trim();
    const expiresAt = body.expiresAt
      ? new Date(body.expiresAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      : 'Active';

    const receiptHtml = `
      <div style="background:#0c0a09;color:#fafaf9;font-family:Arial,sans-serif;padding:24px;max-width:560px;margin:0 auto;border-radius:18px;border:1px solid #292524;">
        <h2 style="margin:0 0 6px;color:#34d399;">Stand Activated &amp; Payment Confirmed</h2>
        <p style="font-size:13px;color:#d6d3d1;margin:0 0 16px;">
          Thank you for choosing <strong>FeedbackPulse101</strong>. Your QR &amp; NFC stand is now active.
        </p>
        <div style="background:#1c1917;padding:16px;border-radius:14px;font-size:13px;line-height:1.7;">
          <div><strong>Business:</strong> ${esc(businessName)}</div>
          <div><strong>Stand Serial:</strong> <span style="color:#fbbf24;font-family:monospace;">${esc(standSlug)}</span></div>
          <div><strong>Plan &amp; Amount:</strong> ${esc(planLabel)} — ₹${planAmount} (${esc(payMethod)})</div>
          <div><strong>Valid Until:</strong> ${esc(expiresAt)}</div>
          <div><strong>Customer Scan Link:</strong> <a href="https://feedbackpulse101.in/r/${encodeURIComponent(standSlug)}" style="color:#fbbf24;">https://feedbackpulse101.in/r/${encodeURIComponent(standSlug)}</a></div>
        </div>
        <div style="margin:18px 0;">
          <a href="https://feedbackpulse101.in/dashboard"
             style="display:inline-block;background:#fbbf24;color:#0c0a09;font-weight:800;font-size:13px;padding:11px 20px;border-radius:12px;text-decoration:none;">
            Open Shop Owner Dashboard →
          </a>
        </div>
        <p style="font-size:11px;color:#a8a29e;margin:0;">
          Sales &amp; Billing: sales@feedbackpulse101.in • Support: support@feedbackpulse101.in • +91 8827379677
        </p>
      </div>`;

    const mailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'FeedbackPulse101 Billing <billing@feedbackpulse101.in>',
        to: [ownerEmail],
        subject: `Stand Activated: ${businessName} (${standSlug}) — ₹${planAmount} Paid`,
        html: receiptHtml,
      }),
    });

    const mailJson = await mailRes.json().catch(() => ({}));
      await fetch(`${supabaseUrl}/rest/v1/report_dispatch_logs`, {
        method: 'POST',
        headers: sbHeaders,
        body: JSON.stringify({
        dispatch_type: 'ACTIVATION_PAYMENT',
        owner_email: maskEmail(ownerEmail),
        stands_included: [standSlug],
        resend_message_id: mailJson.id || null,
      }),
    });
    return new Response(JSON.stringify({ ok: mailRes.ok }), { status: 200 });
  }

  // MODE B: Cron Scheduled Tasks (7-Day Expiry Reminders + 15-Day Non-Private Survey Report)
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return new Response(JSON.stringify({ error: 'Unauthorized cron trigger' }), { status: 401 });
  }

  const run15dDigest = body.run15dDigest !== false;
  const run7dExpiry = body.run7dExpiry !== false;

  // Fetch active stands with decrypted owner emails via service_role-only RPC
  const standsRes = await fetch(
    `${supabaseUrl}/rest/v1/rpc/get_stands_with_decrypted_emails`,
    {
      method: 'POST',
      headers: sbHeaders,
      body: JSON.stringify({}),
    }
  );
  const rawStands = standsRes.ok ? await standsRes.json() : [];
  const stands = Array.isArray(rawStands) ? rawStands.filter((s) => s.is_active === true) : [];

  let expiryEmailsSent = 0;
  let digestEmailsSent = 0;

  // 1. Send 7-Day Expiry Reminders (Zero PII, deduplicated per cycle)
  if (run7dExpiry && Array.isArray(stands)) {
    const nowMs = Date.now();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

    for (const s of stands) {
      if (!s.owner_email || !s.subscription_expires_at) continue;
      const expMs = new Date(s.subscription_expires_at).getTime();
      const timeLeftMs = expMs - nowMs;
      if (timeLeftMs <= 0 || timeLeftMs > sevenDaysMs) continue;

      // Skip if reminder was already sent in the last 10 days
      if (s.expiry_reminder_sent_at && nowMs - new Date(s.expiry_reminder_sent_at).getTime() < 10 * 24 * 60 * 60 * 1000) {
        continue;
      }

      const daysLeft = Math.max(1, Math.ceil(timeLeftMs / (24 * 60 * 60 * 1000)));
      const ownerEmail = s.owner_email.trim().toLowerCase();

      const expiryHtml = `
        <div style="background:#0c0a09;color:#fafaf9;font-family:Arial,sans-serif;padding:24px;max-width:560px;margin:0 auto;border-radius:18px;border:1px solid #292524;">
          <h2 style="margin:0 0 8px;color:#fbbf24;">Renewal Reminder: ${daysLeft} Day(s) Left on ${esc(s.stand_slug)}</h2>
          <p style="font-size:13px;color:#d6d3d1;line-height:1.6;">
            Your QR &amp; NFC stand subscription for <strong>${esc(s.business_name)}</strong>
            (<span style="color:#fbbf24;font-family:monospace;">${esc(s.stand_slug)}</span>) expires on
            <strong>${new Date(s.subscription_expires_at).toLocaleDateString('en-IN')}</strong>.
          </p>
          <p style="font-size:12px;color:#a8a29e;">
            Renew in 1 click inside your dashboard (3 Months ₹399 • 6 Months ₹699 • 12 Months ₹1,199 • Stand Only + 3M ₹799).
          </p>
          <div style="margin:18px 0;">
            <a href="https://feedbackpulse101.in/dashboard"
               style="display:inline-block;background:#fbbf24;color:#0c0a09;font-weight:800;font-size:13px;padding:11px 20px;border-radius:12px;text-decoration:none;">
              Renew Subscription Now →
            </a>
          </div>
          <p style="font-size:11px;color:#78716c;margin:0;">
            Sales &amp; Renewals: sales@feedbackpulse101.in • +91 8827379677
          </p>
        </div>`;

      const mailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'FeedbackPulse101 Billing <billing@feedbackpulse101.in>',
          to: [ownerEmail],
          subject: `Action Needed: ${s.business_name} (${s.stand_slug}) Expires in ${daysLeft} Day(s)`,
          html: expiryHtml,
        }),
      });

      if (mailRes.ok) {
        expiryEmailsSent++;
        await fetch(`${supabaseUrl}/rest/v1/qr_stands?id=eq.${s.id}`, {
          method: 'PATCH',
          headers: sbHeaders,
          body: JSON.stringify({ expiry_reminder_sent_at: new Date().toISOString() }),
        });
        await fetch(`${supabaseUrl}/rest/v1/report_dispatch_logs`, {
          method: 'POST',
          headers: sbHeaders,
          body: JSON.stringify({
            dispatch_type: 'EXPIRY_7D',
            owner_email: maskEmail(ownerEmail),
            stands_included: [s.stand_slug],
          }),
        });
      }
    }
  }

  // 2. Send 15-Day Survey Report (Aggregated Stars & Charts ONLY — Zero Customer PII)
  if (run15dDigest && Array.isArray(stands)) {
    const fifteenDaysAgo = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString();

    // Fetch ONLY stand_id, rating_score, and created_at (never fetch feedback_text or customer_contact)
    const logsRes = await fetch(
      `${supabaseUrl}/rest/v1/feedback_logs?created_at=gte.${encodeURIComponent(fifteenDaysAgo)}&select=stand_id,rating_score,created_at`,
      { headers: sbHeaders }
    );
    const logs = await logsRes.json();

    // Fetch decrypted owner emails & names via service_role-only RPC so they match stands.owner_email
    const ownersRes = await fetch(
      `${supabaseUrl}/rest/v1/rpc/get_owners_for_15d_reports`,
      {
        method: 'POST',
        headers: sbHeaders,
        body: JSON.stringify({}),
      }
    );
    const ownersRaw = ownersRes.ok ? await ownersRes.json() : [];
    const owners = Array.isArray(ownersRaw) ? ownersRaw : [];

    const dateLabels = Array.from({ length: 15 }, (_, idx) => {
      const d = new Date(Date.now() - (14 - idx) * 24 * 60 * 60 * 1000 + 5.5 * 3600 * 1000);
      return d.toISOString().slice(0, 10);
    });

    for (const owner of owners) {
      if (!owner.email || owner.account_status === 'PENDING_DELETION_15D') continue;
      const cleanEmail = owner.email.trim().toLowerCase();
      const ownerStands = stands.filter((s) => (s.owner_email || '').trim().toLowerCase() === cleanEmail);
      if (ownerStands.length === 0) continue;

      const standIds = new Set(ownerStands.map((s) => s.id));
      const ownerLogs = (Array.isArray(logs) ? logs : []).filter((l) => standIds.has(l.stand_id));

      const total = ownerLogs.length;
      const sumScore = ownerLogs.reduce((acc, l) => acc + Number(l.rating_score || 0), 0);
      const avgOutOf5 = total > 0 ? (sumScore / (total * 3)).toFixed(1) : '0.0';

      // Star tiers (out of 15 total across 3 questions)
      const highTier = ownerLogs.filter((l) => l.rating_score >= 12).length; // 4.0★ - 5.0★
      const midTier = ownerLogs.filter((l) => l.rating_score >= 8 && l.rating_score < 12).length; // 2.7★ - 3.9★
      const lowTier = ownerLogs.filter((l) => l.rating_score < 8).length; // Below 8/15

      const highPct = total > 0 ? Math.round((highTier / total) * 100) : 0;
      const midPct = total > 0 ? Math.round((midTier / total) * 100) : 0;
      const lowPct = total > 0 ? Math.max(0, 100 - highPct - midPct) : 0;

      const standRowsHtml = ownerStands
        .map((s) => {
          const sLogs = ownerLogs.filter((l) => l.stand_id === s.id);
          const sAvg = sLogs.length
            ? (sLogs.reduce((a, b) => a + Number(b.rating_score || 0), 0) / (sLogs.length * 3)).toFixed(1)
            : '—';
          return `
            <tr>
              <td style="padding:10px;border-bottom:1px solid #292524;color:#fafaf9;font-weight:700;">
                ${esc(s.business_name)} <span style="color:#fbbf24;font-family:monospace;">(${esc(s.stand_slug)})</span>
              </td>
              <td style="padding:10px;border-bottom:1px solid #292524;text-align:center;color:#e7e5e4;">${sLogs.length}</td>
              <td style="padding:10px;border-bottom:1px solid #292524;text-align:center;color:#fbbf24;font-weight:700;">${sAvg} ★</td>
            </tr>`;
        })
        .join('');

      const dailyCounts = dateLabels.map((dt) => {
        const count = ownerLogs.filter((l) => {
          const istIso = new Date(new Date(l.created_at).getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
          return istIso === dt;
        }).length;
        return { date: dt.slice(5), count };
      });
      const maxDaily = Math.max(1, ...dailyCounts.map((d) => d.count));

      const dateBarsHtml = dailyCounts
        .map((d) => {
          const barWidth = Math.round((d.count / maxDaily) * 100);
          return `
            <tr>
              <td style="width:48px;padding:3px 6px;font-size:11px;color:#a8a29e;font-family:monospace;">${d.date}</td>
              <td style="padding:3px 6px;">
                <div style="background:#292524;border-radius:6px;height:12px;width:100%;">
                  <div style="background:#fbbf24;border-radius:6px;height:12px;width:${barWidth}%;"></div>
                </div>
              </td>
              <td style="width:28px;padding:3px 6px;font-size:11px;color:#fafaf9;font-weight:700;text-align:right;">${d.count}</td>
            </tr>`;
        })
        .join('');

      const digestHtml = `
        <div style="background:#0c0a09;color:#fafaf9;font-family:Arial,sans-serif;padding:24px;max-width:600px;margin:0 auto;border-radius:20px;border:1px solid #292524;">
          <h2 style="margin:0 0 6px;color:#fbbf24;">15-Day Survey &amp; Star Rating Report</h2>
          <p style="margin:0 0 16px;font-size:13px;color:#d6d3d1;">
            Aggregated 15-day summary for <strong>${esc(owner.full_name || cleanEmail)}</strong> • Avg Rating: <strong style="color:#fbbf24;">${avgOutOf5} / 5.0 ★</strong>
          </p>

          <!-- Pictorial Star Distribution Chart (Pie Equivalent) -->
          <div style="background:#1c1917;padding:16px;border-radius:14px;margin-bottom:16px;">
            <div style="font-size:12px;font-weight:700;color:#fbbf24;margin-bottom:8px;">
              Star Distribution Chart (Total: ${total} Surveys)
            </div>
            <table width="100%" cellpadding="0" cellspacing="0" style="border-radius:8px;overflow:hidden;">
              <tr>
                <td style="width:${total ? highPct : 34}%;background:#10b981;height:16px;"></td>
                <td style="width:${total ? midPct : 33}%;background:#fbbf24;height:16px;"></td>
                <td style="width:${total ? lowPct : 33}%;background:#f43f5e;height:16px;"></td>
              </tr>
            </table>
            <div style="font-size:11px;margin-top:8px;color:#e7e5e4;line-height:1.6;">
              <span style="color:#34d399;font-weight:700;">● 4–5★ (12–15 pts): ${highTier} (${highPct}%)</span> &nbsp;|&nbsp;
              <span style="color:#fbbf24;font-weight:700;">● 3–4★ (8–11 pts): ${midTier} (${midPct}%)</span> &nbsp;|&nbsp;
              <span style="color:#fb7185;font-weight:700;">● &lt;3★ (&lt;8 pts): ${lowTier} (${lowPct}%)</span>
            </div>
          </div>

          <!-- Stand-Wise Summary -->
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#1c1917;border-radius:14px;font-size:12px;margin-bottom:16px;">
            <thead>
              <tr style="color:#fbbf24;text-align:left;">
                <th style="padding:10px;border-bottom:1px solid #292524;">Stand Name</th>
                <th style="padding:10px;border-bottom:1px solid #292524;text-align:center;">Surveys</th>
                <th style="padding:10px;border-bottom:1px solid #292524;text-align:center;">Avg Stars</th>
              </tr>
            </thead>
            <tbody>${standRowsHtml}</tbody>
          </table>

          <!-- Date-Wise Bar Graph -->
          <div style="background:#1c1917;padding:16px;border-radius:14px;margin-bottom:18px;">
            <div style="font-size:12px;font-weight:700;color:#fbbf24;margin-bottom:8px;">Date-Wise Survey Bar Graph (Last 15 Days)</div>
            <table width="100%" cellpadding="0" cellspacing="0">${dateBarsHtml}</table>
          </div>

          <div style="text-align:center;margin-bottom:16px;">
            <a href="https://feedbackpulse101.in/dashboard"
               style="display:inline-block;background:#fbbf24;color:#0c0a09;font-weight:800;font-size:13px;padding:12px 22px;border-radius:12px;text-decoration:none;">
              Switch Pie Chart &amp; Bar Graph in Dashboard →
            </a>
          </div>

          <p style="font-size:11px;color:#a8a29e;text-align:center;line-height:1.5;margin:0;">
            DPDP Act 2023 Compliant: Zero customer personal data or private notes are transmitted via email.<br/>
            Support: support@feedbackpulse101.in • Grievance: grievance@feedbackpulse101.in • +91 8827379677
          </p>
        </div>`;

      const mailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'FeedbackPulse101 Reports <reports@feedbackpulse101.in>',
          to: [cleanEmail],
          subject: `15-Day Survey Report: ${total} Surveys (${avgOutOf5} ★ Average)`,
          html: digestHtml,
        }),
      });

      if (mailRes.ok) {
        const mailJson = await mailRes.json().catch(() => ({}));
        digestEmailsSent++;
        await fetch(`${supabaseUrl}/rest/v1/report_dispatch_logs`, {
          method: 'POST',
          headers: sbHeaders,
          body: JSON.stringify({
            dispatch_type: 'DIGEST_15D',
            owner_email: maskEmail(cleanEmail),
            stands_included: ownerStands.map((s) => s.stand_slug),
            total_reviews_15d: total,
            avg_star_rating: Number(avgOutOf5),
            resend_message_id: mailJson.id || null,
          }),
        });          
      }
    }
  }

  return new Response(
    JSON.stringify({ ok: true, expiryEmailsSent, digestEmailsSent }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}

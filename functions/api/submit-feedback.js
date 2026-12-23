const SECURITY_HEADERS = {
  'Content-Type': 'application/json',
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'no-store',
};

const ALLOWED_TURNSTILE_HOSTS = new Set([
  'feedbackpulse101.in',
  'www.feedbackpulse101.in',
  'localhost',
  '127.0.0.1',
]);

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: SECURITY_HEADERS,
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const contentType = request.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return jsonResponse({ error: 'Invalid content type.' }, 415);
    }

    const payload = await request.json();
    const standSlug = String(payload?.stand_slug || '').trim().toUpperCase();
    const followUpId = payload?.follow_up_id ? String(payload.follow_up_id).trim() : '';
    const ratingScore = Number(payload?.rating_score);
    const feedbackText = String(payload?.feedback_text || '').trim().slice(0, 1000);
    const customerContact = String(payload?.customer_contact || '').trim().slice(0, 120);
    const captchaToken = String(payload?.captchaToken || '').trim();

    if (!standSlug || !/^[A-Z0-9_-]{2,40}$/.test(standSlug)) {
      return jsonResponse({ error: 'Invalid stand serial.' }, 400);
    }
    if (!followUpId && (!Number.isInteger(ratingScore) || ratingScore < 1 || ratingScore > 15)) {
      return jsonResponse({ error: 'Rating score must be between 1 and 15.' }, 400);
    }
    if (followUpId && !/^[A-Za-z0-9_-]{1,80}$/.test(followUpId)) {
      return jsonResponse({ error: 'Invalid follow-up reference.' }, 400);
    }

    // Derive routing server-side instead of trusting client input
    const routedToGoogle = ratingScore >= 8;

    const turnstileSecret = env.TURNSTILE_SECRET_KEY;
    const supabaseUrl = env.VITE_SUPABASE_URL || env.SUPABASE_URL;
    const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      console.error('submit-feedback: missing Supabase environment variables');
      return jsonResponse({ error: 'Server database configuration missing.' }, 500);
    }

    // Fail closed if TURNSTILE_SECRET_KEY is missing
    if (!turnstileSecret) {
      console.error('submit-feedback: missing TURNSTILE_SECRET_KEY');
      return jsonResponse({ error: 'Server verification configuration missing.' }, 500);
    }

    if (!captchaToken) {
      return jsonResponse({ error: 'Security verification required.' }, 400);
    }

    const clientIp = request.headers.get('CF-Connecting-IP') || '';
    const verifyForm = new URLSearchParams();
    verifyForm.append('secret', turnstileSecret);
    verifyForm.append('response', captchaToken);
    if (clientIp) verifyForm.append('remoteip', clientIp);

    const tsRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: verifyForm,
    });
    const tsData = await tsRes.json();

    if (!tsData?.success) {
      return jsonResponse({ error: 'Human verification failed. Please complete the check again.' }, 403);
    }

    // Verify Turnstile token was solved on an allowed hostname
    if (tsData?.hostname && !ALLOWED_TURNSTILE_HOSTS.has(String(tsData.hostname).toLowerCase())) {
      console.error('submit-feedback: unexpected Turnstile hostname:', tsData.hostname);
      return jsonResponse({ error: 'Human verification origin mismatch.' }, 403);
    }

    const standLookupUrl = `${supabaseUrl}/rest/v1/qr_stands?stand_slug=eq.${encodeURIComponent(standSlug)}&select=id,is_active&limit=1`;
    const standRes = await fetch(standLookupUrl, {
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
      },
    });
    const stands = standRes.ok ? await standRes.json() : [];
    const stand = Array.isArray(stands) ? stands[0] : null;

    if (!stand || stand.is_active === false) {
      return jsonResponse({ error: 'Stand is inactive or unavailable.' }, 404);
    }

    // If follow_up_id is present, UPDATE only a low-score row that does not already have contact details
    if (followUpId) {
      if (!customerContact) {
        return jsonResponse({ error: 'Contact details are required for follow-up.' }, 400);
      }

      const updateUrl = `${supabaseUrl}/rest/v1/feedback_logs?id=eq.${encodeURIComponent(followUpId)}&stand_id=eq.${encodeURIComponent(stand.id)}&customer_contact=is.null&routed_to_google=eq.false`;
      const updateRes = await fetch(updateUrl, {
        method: 'PATCH',
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          customer_contact: customerContact,
        }),
      });

      if (!updateRes.ok) {
        const errText = await updateRes.text();
        console.error('submit-feedback update failed:', errText);
        return jsonResponse({ error: 'Could not update follow-up contact.' }, 400);
      }

      const updatedRows = await updateRes.json().catch(() => []);
      if (!Array.isArray(updatedRows) || updatedRows.length === 0) {
        return jsonResponse({ error: 'Original feedback record not found or already updated.' }, 404);
      }

      return jsonResponse({ ok: true, id: updatedRows[0].id }, 200);
    }

    // Otherwise, INSERT a new feedback row and return its generated id
    const insertRes = await fetch(`${supabaseUrl}/rest/v1/feedback_logs`, {
      method: 'POST',
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        stand_id: stand.id,
        rating_score: ratingScore,
        feedback_text: feedbackText || null,
        customer_contact: customerContact || null,
        routed_to_google: routedToGoogle,
      }),
    });

    if (!insertRes.ok) {
      const errText = await insertRes.text();
      console.error('submit-feedback insert failed:', errText);
      return jsonResponse({ error: 'Could not record feedback.' }, 400);
    }

    const insertedRows = await insertRes.json().catch(() => []);
    const insertedId = Array.isArray(insertedRows) ? insertedRows[0]?.id || null : null;

    return jsonResponse({ ok: true, id: insertedId }, 200);
  } catch (err) {
    console.error('submit-feedback unexpected error:', err);
    return jsonResponse({ error: 'Unexpected server error.' }, 500);
  }
}

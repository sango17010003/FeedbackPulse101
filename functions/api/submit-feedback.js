const SECURITY_HEADERS = {
  'Content-Type': 'application/json',
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'no-store',
};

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
    const ratingScore = Number(payload?.rating_score);
    const feedbackText = String(payload?.feedback_text || '').trim().slice(0, 1000);
    const customerContact = String(payload?.customer_contact || '').trim().slice(0, 120);
    const routedToGoogle = Boolean(payload?.routed_to_google);
    const captchaToken = String(payload?.captchaToken || '').trim();

    if (!standSlug || !/^[A-Z0-9_-]{2,40}$/.test(standSlug)) {
      return jsonResponse({ error: 'Invalid stand serial.' }, 400);
    }
    if (!Number.isInteger(ratingScore) || ratingScore < 1 || ratingScore > 15) {
      return jsonResponse({ error: 'Rating score must be between 1 and 15.' }, 400);
    }

    const turnstileSecret = env.TURNSTILE_SECRET_KEY;
    const supabaseUrl = env.VITE_SUPABASE_URL || env.SUPABASE_URL;
    const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: 'Server database configuration missing.' }, 500);
    }

    // Strict Turnstile enforcement on ALL submissions (no bypass flags)
    if (turnstileSecret) {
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

    const insertRes = await fetch(`${supabaseUrl}/rest/v1/feedback_logs`, {
      method: 'POST',
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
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
      return jsonResponse({ error: errText || 'Could not record feedback.' }, 400);
    }

    return jsonResponse({ ok: true }, 200);
  } catch (err) {
    return jsonResponse({ error: err?.message || 'Unexpected server error.' }, 500);
  }
}

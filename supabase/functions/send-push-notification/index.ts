import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Get Google OAuth2 access token from service account
async function getAccessToken(serviceAccount: any): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT" };
  const claims = {
    iss: serviceAccount.client_email,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  };

  const encoder = new TextEncoder();
  const headerB64 = btoa(String.fromCharCode(...encoder.encode(JSON.stringify(header))))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const claimsB64 = btoa(String.fromCharCode(...encoder.encode(JSON.stringify(claims))))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  const signInput = `${headerB64}.${claimsB64}`;

  // Import the private key
  const pemContent = serviceAccount.private_key
    .replace(/-----BEGIN PRIVATE KEY-----/, '')
    .replace(/-----END PRIVATE KEY-----/, '')
    .replace(/\n/g, '');
  
  const binaryKey = Uint8Array.from(atob(pemContent), c => c.charCodeAt(0));
  
  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    binaryKey,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    encoder.encode(signInput)
  );

  const signatureB64 = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  const jwt = `${signInput}.${signatureB64}`;

  // Exchange JWT for access token
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });

  const tokenData = await tokenResponse.json();
  if (!tokenResponse.ok) {
    throw new Error(`Failed to get access token: ${JSON.stringify(tokenData)}`);
  }
  
  return tokenData.access_token;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const cronSecret = Deno.env.get('CRON_SECRET');
    let senderId: string | null = null;
    let callerRoles: string[] = [];

    // Allow internal cron callers via shared secret header
    const incomingCronSecret = req.headers.get('x-cron-secret');
    const isCronCaller = !!cronSecret && incomingCronSecret === cronSecret;

    if (!isCronCaller) {
      // Otherwise require a valid user JWT with a privileged role
      const authHeader = req.headers.get('Authorization');
      if (!authHeader?.startsWith('Bearer ')) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      const userClient = createClient(supabaseUrl, supabaseAnonKey, {
        global: { headers: { Authorization: authHeader } },
      });
      const token = authHeader.replace('Bearer ', '');
      const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(token);
      if (claimsError || !claimsData?.claims?.sub) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      const userId = claimsData.claims.sub;
      // Check role via service client
      const adminClient = createClient(supabaseUrl, supabaseServiceKey);
      const { data: roleRows } = await adminClient
        .from('user_roles')
        .select('role')
        .eq('user_id', userId);
      const roles = (roleRows || []).map((r: any) => r.role);
      callerRoles = roles;
      const allowed = roles.some((r: string) =>
        ['super_admin', 'admin', 'sales', 'warehouse', 'finance', 'purchasing'].includes(r)
      );
      if (!allowed) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), {
          status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      senderId = userId;
    }

    const serviceAccountJson = Deno.env.get('FIREBASE_SERVICE_ACCOUNT_JSON');

    if (!serviceAccountJson) {
      return new Response(JSON.stringify({ error: 'Push configuration error: FIREBASE_SERVICE_ACCOUNT_JSON not configured' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Tolerate common paste variants: surrounding whitespace/quotes, base64-encoded JSON,
    // or a JSON string containing the JSON document.
    const parseServiceAccount = (raw: string): any => {
      const attempts: string[] = [];
      const trimmed = raw.trim();
      attempts.push(trimmed);
      if (/^['"][\s\S]*['"]$/.test(trimmed)) attempts.push(trimmed.slice(1, -1));
      if (/^[A-Za-z0-9+/=\s]+$/.test(trimmed) && trimmed.length > 100) {
        try { attempts.push(atob(trimmed.replace(/\s+/g, ''))); } catch (_) { /* not base64 */ }
      }
      const firstBrace = trimmed.indexOf('{');
      const lastBrace = trimmed.lastIndexOf('}');
      if (firstBrace > -1 && lastBrace > firstBrace) attempts.push(trimmed.slice(firstBrace, lastBrace + 1));
      // Value pasted without the outer curly braces.
      if (!trimmed.startsWith('{')) attempts.push(`{${trimmed.replace(/,\s*$/, '')}}`);


      let lastError = 'unrecognized format';
      for (const candidate of attempts) {
        try {
          let parsed = JSON.parse(candidate);
          if (typeof parsed === 'string') parsed = JSON.parse(parsed);
          if (parsed?.project_id && parsed?.client_email && parsed?.private_key) {
            if (typeof parsed.private_key === 'string') {
              parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
            }
            return parsed;
          }
          lastError = 'missing required fields (project_id, client_email, private_key)';
        } catch (e) {
          lastError = e.message;
        }
      }
      throw new Error(lastError);
    };

    let serviceAccount: any;
    try {
      serviceAccount = parseServiceAccount(serviceAccountJson);
    } catch (e) {
      // Safe diagnostics only: never log or return any part of the secret value.
      console.error('FIREBASE_SERVICE_ACCOUNT_JSON unusable:', e.message, {
        length: serviceAccountJson.length,
        startsWithBrace: serviceAccountJson.trim().startsWith('{'),
        endsWithBrace: serviceAccountJson.trim().endsWith('}'),
        containsPrivateKeyHeader: serviceAccountJson.includes('BEGIN PRIVATE KEY'),
      });
      return new Response(JSON.stringify({
        error: `Push configuration error: FIREBASE_SERVICE_ACCOUNT_JSON invalid (${e.message})`,
        hint: 'Paste the complete Firebase service account JSON file contents, from "{" to "}".',
        value_length: serviceAccountJson.length,
        starts_with_brace: serviceAccountJson.trim().startsWith('{'),
        ends_with_brace: serviceAccountJson.trim().endsWith('}'),
        contains_private_key_header: serviceAccountJson.includes('BEGIN PRIVATE KEY'),
      }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const payload = await req.json();
    const { data, user_ids, exclude_user_id } = payload;
    const title = typeof payload.title === 'string' ? payload.title.replace(/[\r\n]+/g, ' ').trim().slice(0, 120) : '';
    let body = typeof payload.body === 'string' ? payload.body.replace(/[\r\n]+/g, ' ').trim().slice(0, 500) : '';
    const isPrivilegedSender = isCronCaller || callerRoles.some((r) => ['super_admin', 'admin'].includes(r));

    if (!title || !body) {
      return new Response(JSON.stringify({ error: 'title and body are required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Only allow relative in-app paths as the click-through link
    const sanitizeLink = (raw: unknown): string => {
      const value = typeof raw === 'string' ? raw.trim() : '';
      if (!value) return '/';
      if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return '/';
      if (/[\r\n\t]/.test(value)) return '/';
      return value.slice(0, 500);
    };
    const safeLink = sanitizeLink((data as any)?.link);
    // Only simple, short key/value pairs are forwarded; identity keys are set by the server.
    const cleanData: Record<string, string> = {};
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data as Record<string, unknown>).slice(0, 20)) {
        if (!/^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(k)) continue;
        if (k === 'link' || k === 'sender_id' || k === 'sender_name') continue;
        if (v === null || v === undefined || typeof v === 'object') continue;
        cleanData[k] = String(v).replace(/[\r\n]+/g, ' ').slice(0, 200);
      }
    }

    // Non-admin senders: the notification is always attributed to the signed-in sender,
    // so nobody can impersonate the system or another colleague.
    let senderName: string | null = null;
    if (senderId) {
      const { data: senderProfile } = await supabase
        .from('profiles')
        .select('full_name, email, is_active')
        .eq('id', senderId)
        .maybeSingle();
      if (senderProfile?.is_active === false) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), {
          status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      senderName = (senderProfile?.full_name || senderProfile?.email || '').trim().slice(0, 80) || null;
    }
    if (!isPrivilegedSender && senderName) {
      const lowered = `${title} ${body}`.toLowerCase();
      if (!lowered.includes(senderName.toLowerCase())) {
        body = `${body} · dari ${senderName}`.slice(0, 600);
      }
    }

    const safeData: Record<string, string> = {
      ...cleanData,
      link: safeLink,
      ...(senderId ? { sender_id: senderId } : {}),
      ...(senderName ? { sender_name: senderName } : {}),
    };

    // Recipient selection is bounded: explicit, validated recipient lists only,
    // and broadcasts (no recipient list) are limited to admins or internal cron calls.
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const MAX_RECIPIENTS = 200;
    const requestedIds = Array.isArray(user_ids) ? user_ids : [];
    const targetIds = Array.from(
      new Set(requestedIds.filter((id: unknown) => typeof id === 'string' && UUID_RE.test(id))),
    );

    if (requestedIds.length > 0 && targetIds.length === 0) {
      return new Response(JSON.stringify({ error: 'user_ids must be valid user identifiers' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
    if (targetIds.length > MAX_RECIPIENTS) {
      return new Response(JSON.stringify({ error: `Too many recipients (max ${MAX_RECIPIENTS})` }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
    const canBroadcast = isCronCaller || callerRoles.some((r) => ['super_admin', 'admin'].includes(r));
    if (targetIds.length === 0 && !canBroadcast) {
      return new Response(JSON.stringify({ error: 'user_ids is required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Recipients must be active internal staff (an assigned role and an active profile).
    let recipientIds = targetIds;
    if (targetIds.length > 0) {
      const [{ data: staffRows }, { data: inactiveRows }] = await Promise.all([
        supabase.from('user_roles').select('user_id').in('user_id', targetIds),
        supabase.from('profiles').select('id').in('id', targetIds).eq('is_active', false),
      ]);
      const staff = new Set((staffRows || []).map((r: any) => r.user_id));
      const inactive = new Set((inactiveRows || []).map((r: any) => r.id));
      recipientIds = targetIds.filter((id) => staff.has(id) && !inactive.has(id));
      if (recipientIds.length === 0) {
        return new Response(JSON.stringify({ success: true, sent: 0, message: 'No eligible recipients' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
    }

    // Get FCM tokens for target users
    let query = supabase.from('push_tokens').select('token, user_id');

    if (recipientIds.length > 0) {
      query = query.in('user_id', recipientIds);
    }

    if (exclude_user_id) {
      query = query.neq('user_id', exclude_user_id);
    }

    const { data: tokens, error: tokensError } = await query;

    if (tokensError) {
      throw new Error(`Failed to fetch tokens: ${tokensError.message}`);
    }

    if (!tokens || tokens.length === 0) {
      return new Response(JSON.stringify({ success: true, sent: 0, message: 'No tokens found' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Get FCM access token
    const accessToken = await getAccessToken(serviceAccount);
    const projectId = serviceAccount.project_id;

    let sent = 0;
    let failed = 0;
    const invalidTokens: string[] = [];

    // Send to each token
    for (const { token } of tokens) {
      try {
        const fcmResponse = await fetch(
          `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              message: {
                token,
                notification: { title, body },
                webpush: {
                  notification: {
                    title,
                    body,
                    icon: '/logo-kemika.png',
                    badge: '/favicon.png',
                    tag: safeData.tag || 'default',
                    requireInteraction: safeData.requireInteraction === 'true',
                  },
                  fcm_options: {
                    link: safeLink,
                  },
                },
                data: safeData,
              },
            }),
          }
        );

        if (fcmResponse.ok) {
          sent++;
        } else {
          const errorData = await fcmResponse.json();
          console.error('FCM send error:', errorData);
          
          // If token is invalid, mark for cleanup
          if (errorData?.error?.code === 404 || 
              errorData?.error?.details?.some((d: any) => d.errorCode === 'UNREGISTERED')) {
            invalidTokens.push(token);
          }
          failed++;
        }
      } catch (e) {
        console.error('Error sending to token:', e);
        failed++;
      }
    }

    // Cleanup invalid tokens
    if (invalidTokens.length > 0) {
      await supabase
        .from('push_tokens')
        .delete()
        .in('token', invalidTokens);
      console.log(`Cleaned up ${invalidTokens.length} invalid tokens`);
    }

    return new Response(JSON.stringify({ success: true, sent, failed }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Push notification error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});

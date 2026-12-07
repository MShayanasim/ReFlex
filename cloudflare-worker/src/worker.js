async function sha256Prefix(str) {
  const bytes = new TextEncoder().encode(String(str));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest).slice(0, 8))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

export default {
  async fetch(request, env, ctx) {
    const requestOrigin = request.headers.get("Origin");
    // Match our extension ID across all Chromium browser origin schemes
    // Chrome: chrome-extension://  Edge: extension://  Brave: chrome-extension://
    const extensionId = "hljpjnkdjelocgcgocknamkjafgbfkfg";
    const expectedClientId = "650320840540-bjo54gekj5o1m0s5cmekiq6c86op2f5e.apps.googleusercontent.com";
    const expectedRedirectUri = `https://${extensionId}.chromiumapp.org/`;
    const isAllowedExtension = requestOrigin && requestOrigin.endsWith("://" + extensionId) &&
        /^(chrome-extension|extension)$/.test(requestOrigin.split("://")[0]);
    const corsOrigin = isAllowedExtension ? requestOrigin : "chrome-extension://" + extensionId;

    const corsHeaders = {
      "Access-Control-Allow-Origin": corsOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    // Handle CORS preflight request
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // We only accept POST requests
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405, headers: corsHeaders });
    }

    // Reject requests not originating from our extension
    if (!isAllowedExtension) {
      return new Response(JSON.stringify({ error: "Forbidden origin" }), {
        status: 403,
        headers: { "Content-Type": "application/json", ...corsHeaders }
      });
    }

    const url = new URL(request.url);

    try {
      const data = await request.json();

      const ip = request.headers.get("cf-connecting-ip") || "unknown-ip";
      const now = Date.now();
      const hourBucket = Math.floor(now / 3600000);
      const minBucket = Math.floor(now / 60000);

      // OAuth Token Exchange Endpoint (Initial Login)
      if (url.pathname === '/api/auth') {
        const { code, redirect_uri, client_id } = data;
        if (!code || !redirect_uri || !client_id) {
          return new Response(JSON.stringify({ error: "Missing auth parameters" }), { status: 400, headers: corsHeaders });
        }
        if (client_id !== expectedClientId || redirect_uri !== expectedRedirectUri) {
          return new Response(JSON.stringify({ error: "Invalid OAuth client or redirect URI" }), { status: 403, headers: corsHeaders });
        }

        // Fixed-window hourly IP limit (campus NAT friendly)
        const authRateKey = `auth_${ip}_${hourBucket}`;
        const authCountStr = await env.RATE_LIMIT_STORE.get(authRateKey);
        const authCount = parseInt(authCountStr || "0", 10);
        if (authCount >= 40) {
          return new Response(JSON.stringify({ error: "Too many auth requests from this network" }), { status: 429, headers: corsHeaders });
        }
        ctx.waitUntil(env.RATE_LIMIT_STORE.put(authRateKey, (authCount + 1).toString(), { expirationTtl: 3900 }));

        if (!env.GOOGLE_CLIENT_SECRET) {
           return new Response(JSON.stringify({ error: "Server configuration error" }), { status: 500, headers: corsHeaders });
        }

        const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            client_id: client_id,
            client_secret: env.GOOGLE_CLIENT_SECRET,
            code: code,
            grant_type: "authorization_code",
            redirect_uri: redirect_uri
          })
        });

        const tokenData = await tokenResponse.json();
        return new Response(JSON.stringify(tokenData), {
          status: tokenResponse.ok ? 200 : tokenResponse.status,
          headers: corsHeaders
        });
      }

      // OAuth Token Refresh Endpoint (Silent Refresh)
      if (url.pathname === '/api/refresh') {
        const { refresh_token, client_id } = data;
        if (!refresh_token || !client_id) {
          return new Response(JSON.stringify({ error: "Missing refresh parameters" }), { status: 400, headers: corsHeaders });
        }
        if (client_id !== expectedClientId) {
          return new Response(JSON.stringify({ error: "Invalid OAuth client" }), { status: 403, headers: corsHeaders });
        }

        // Fixed-window limits: 10/hr per refresh token + 300/hr per IP (supports shared FAST Wi-Fi NAT)
        const tokHash = await sha256Prefix(refresh_token);
        const refreshTokKey = `refresh_tok_${tokHash}_${hourBucket}`;
        const refreshIpKey = `refresh_ip_${ip}_${hourBucket}`;
        const [tokCountStr, ipCountStr] = await Promise.all([
          env.RATE_LIMIT_STORE.get(refreshTokKey),
          env.RATE_LIMIT_STORE.get(refreshIpKey)
        ]);
        const tokCount = parseInt(tokCountStr || "0", 10);
        const ipCount = parseInt(ipCountStr || "0", 10);
        if (tokCount >= 10 || ipCount >= 300) {
          return new Response(JSON.stringify({ error: "Too many refresh requests" }), { status: 429, headers: corsHeaders });
        }
        ctx.waitUntil(Promise.all([
          env.RATE_LIMIT_STORE.put(refreshTokKey, (tokCount + 1).toString(), { expirationTtl: 3900 }),
          env.RATE_LIMIT_STORE.put(refreshIpKey, (ipCount + 1).toString(), { expirationTtl: 3900 })
        ]));

        if (!env.GOOGLE_CLIENT_SECRET) {
           return new Response(JSON.stringify({ error: "Server configuration error" }), { status: 500, headers: corsHeaders });
        }

        const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            client_id: client_id,
            client_secret: env.GOOGLE_CLIENT_SECRET,
            refresh_token: refresh_token,
            grant_type: "refresh_token"
          })
        });

        const tokenData = await tokenResponse.json();
        return new Response(JSON.stringify(tokenData), {
          status: tokenResponse.ok ? 200 : tokenResponse.status,
          headers: corsHeaders
        });
      }

      // Email Sending Endpoint
      if (url.pathname === '/api/email') {
      // Verify Google OAuth Token to prevent abuse
      const authHeader = request.headers.get("Authorization");
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return new Response(JSON.stringify({ error: "Missing or invalid Authorization header" }), { status: 401, headers: corsHeaders });
      }
      
      const token = authHeader.split(" ")[1];

      // The extension will send the user's email and the update text
      const userEmail = data.email; 
      const updateMessageRaw = data.message;
      
      if (!userEmail || !updateMessageRaw) {
        return new Response(JSON.stringify({ error: "Missing email or message data" }), { status: 400, headers: corsHeaders });
      }

      const rawMsg = String(updateMessageRaw);
      if (rawMsg.length > 4000 || rawMsg.split('<br>').length > 50) {
        return new Response(JSON.stringify({ error: "Message exceeds maximum allowed length" }), { status: 400, headers: corsHeaders });
      }

      // Sanitize the message but preserve the intended <br> breaks
      const updateMessage = rawMsg.split('<br>').map(str => {
        return str.replace(/[&<>"']/g, match => ({
          '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[match]));
      }).join('<br>');

      // Verify the token with Google
      const tokenInfoRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(token)}`);
      if (!tokenInfoRes.ok) {
        return new Response(JSON.stringify({ error: "Invalid Google token" }), { status: 401, headers: corsHeaders });
      }
      
      const tokenInfo = await tokenInfoRes.json();
      const normEmail = String(userEmail).trim().toLowerCase();
      if (String(tokenInfo.email || '').trim().toLowerCase() !== normEmail) {
        return new Response(JSON.stringify({ error: "Token email does not match requested email" }), { status: 403, headers: corsHeaders });
      }
      if (tokenInfo.email_verified !== true && tokenInfo.email_verified !== 'true') {
        return new Response(JSON.stringify({ error: "Google account email is not verified" }), { status: 403, headers: corsHeaders });
      }
      
      // Ensure the token was generated for OUR Extension Client ID
      if (tokenInfo.aud !== expectedClientId) {
        return new Response(JSON.stringify({ error: "Unauthorized Client ID" }), { status: 403, headers: corsHeaders });
      }

      // Fixed-window Rate Limiting via Cloudflare KV
      const dateStr = new Date(now).toISOString().split('T')[0];
      const dailyKey = `daily_${dateStr}`;
      const emailMinKey = `email_min_${normEmail}_${minBucket}`;
      const emailDayKey = `email_day_${normEmail}_${dateStr}`;
      const ipMinKey = `ip_${ip}_${minBucket}`;
      
      const [emailMinLimit, emailDayStr, ipMinStr, dailyCountStr] = await Promise.all([
        env.RATE_LIMIT_STORE.get(emailMinKey),
        env.RATE_LIMIT_STORE.get(emailDayKey),
        env.RATE_LIMIT_STORE.get(ipMinKey),
        env.RATE_LIMIT_STORE.get(dailyKey)
      ]);

      const dailyCount = parseInt(dailyCountStr || "0", 10);
      if (dailyCount >= 600) {
        return new Response(JSON.stringify({ error: "Global daily email limit reached. Try again tomorrow." }), { status: 429, headers: corsHeaders });
      }

      if (emailMinLimit) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded for this email. Please wait 60 seconds." }), { status: 429, headers: corsHeaders });
      }

      const emailDayCount = parseInt(emailDayStr || "0", 10);
      if (emailDayCount >= 30) {
        return new Response(JSON.stringify({ error: "Daily email limit reached for this account." }), { status: 429, headers: corsHeaders });
      }
      
      const ipCount = parseInt(ipMinStr || "0", 10);
      if (ipCount >= 60) {
        return new Response(JSON.stringify({ error: "Network rate limit exceeded. Please try again shortly." }), { status: 429, headers: corsHeaders });
      }

      await Promise.all([
         env.RATE_LIMIT_STORE.put(dailyKey, (dailyCount + 1).toString(), { expirationTtl: 86400 }),
         env.RATE_LIMIT_STORE.put(emailMinKey, "1", { expirationTtl: 120 }),
         env.RATE_LIMIT_STORE.put(emailDayKey, (emailDayCount + 1).toString(), { expirationTtl: 86400 }),
         env.RATE_LIMIT_STORE.put(ipMinKey, (ipCount + 1).toString(), { expirationTtl: 120 })
      ]);

      // Retrieve all available keys configured in Cloudflare secrets
      // Map each key to its specific verified sender email to prevent account linking
      const apiAccounts = [
        { name: "BREVO_API_KEY_1", key: env.BREVO_API_KEY,   email: "shayanasim.dev@gmail.com" },
        { name: "BREVO_API_KEY_2", key: env.BREVO_API_KEY_2, email: "shaneasim979@gmail.com" },
        { name: "BREVO_API_KEY_3", key: env.BREVO_API_KEY_3, email: "shaneasim171@gmail.com" }
      ].filter(account => Boolean(account.key));

      if (apiAccounts.length === 0) {
        return new Response(JSON.stringify({ error: "Email service unavailable" }), { status: 500, headers: corsHeaders });
      }

      // Check which Brevo keys are currently in exhaustion cooldown
      const exhaustedFlags = await Promise.all(
        apiAccounts.map((_, idx) => env.RATE_LIMIT_STORE.get(`brevo_exhausted_${idx}_${dateStr}`))
      );
      const anyFresh = exhaustedFlags.some(flag => !flag);

      let emailResult;
      let res;

      for (let i = 0; i < apiAccounts.length; i++) {
        if (anyFresh && exhaustedFlags[i]) continue;

        res = await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: {
            "api-key": apiAccounts[i].key,
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify({
            sender: {
              name: "ReFlex Notifications",
              email: apiAccounts[i].email
            },
            to: [{ email: userEmail }],
            subject: "ReFlex: Grade/Portal Update Detected!",
            htmlContent: `
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 500px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
                <div style="background-color: #4f46e5; padding: 24px; text-align: center;">
                  <h2 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 600; letter-spacing: 0.5px;">ReFlex Alert</h2>
                </div>
                <div style="padding: 32px 24px;">
                  <p style="color: #374151; font-size: 16px; margin-top: 0;">Hi there,</p>
                  <p style="color: #4b5563; font-size: 15px; line-height: 1.5;">ReFlex has detected a new update on your FAST-NUCES portal:</p>
                  
                  <div style="background-color: #f3f4f6; border-left: 4px solid #4f46e5; padding: 16px; margin: 24px 0; border-radius: 0 8px 8px 0;">
                    <p style="color: #111827; font-size: 15px; font-weight: 600; margin: 0; line-height: 1.4;">${updateMessage}</p>
                  </div>
                  
                  <div style="text-align: center; margin-top: 32px;">
                    <a href="https://flexstudent.nu.edu.pk/" style="display: inline-block; background-color: #4f46e5; color: #ffffff; font-weight: 600; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-size: 15px;">
                      Open Flex Portal
                    </a>
                  </div>
                </div>
                <div style="background-color: #f9fafb; padding: 16px; text-align: center; border-top: 1px solid #e5e7eb;">
                  <p style="color: #9ca3af; font-size: 12px; margin: 0;">Sent securely via the ReFlex Extension.</p>
                </div>
              </div>
            `
          })
        });

        const textResponse = await res.text();
        try {
          emailResult = JSON.parse(textResponse);
        } catch (e) {
          emailResult = textResponse;
        }

        if (res.ok) {
          break;
        }

        if (res.status === 400) {
          break;
        }

        if (res.status === 402 || res.status === 429) {
          ctx.waitUntil(env.RATE_LIMIT_STORE.put(`brevo_exhausted_${i}_${dateStr}`, "1", { expirationTtl: 3600 }));
        }
      }
      
      if (!res || !res.ok) {
        console.error("ReFlex Worker: Email delivery failed", res ? res.status : "no-res", emailResult);
        return new Response(JSON.stringify({ error: "Email delivery failed. Please try again later." }), {
          status: res ? res.status : 503,
          headers: { "Content-Type": "application/json", ...corsHeaders }
        });
      }

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders }
      });

      }
      
      return new Response(JSON.stringify({ error: "Endpoint not found" }), { status: 404, headers: corsHeaders });

    } catch (error) {
      console.error("ReFlex Worker Error:", error);
      return new Response(JSON.stringify({ error: "Internal server error" }), { 
        status: 500, 
        headers: { "Content-Type": "application/json", ...corsHeaders } 
      });
    }
  }
};

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { encryptToken } from "../_shared/crypto.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Token exchange endpoints
const TOKEN_ENDPOINTS: Record<string, string> = {
  quickbooks: "https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer",
  gusto: "https://api.gusto.com/oauth/token",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const realmId = url.searchParams.get("realmId"); // QuickBooks specific

    if (!code || !state) {
      throw new Error("Missing authorization code or state");
    }

    // Decode state to get user info
    const stateData = JSON.parse(atob(state));
    const { user_id, provider } = stateData;

    // Verify state isn't too old (15 min max)
    if (Date.now() - stateData.timestamp > 15 * 60 * 1000) {
      throw new Error("Authorization expired. Please try again.");
    }

    // Get provider credentials
    const clientId = Deno.env.get(`${provider.toUpperCase()}_CLIENT_ID`);
    const clientSecret = Deno.env.get(`${provider.toUpperCase()}_CLIENT_SECRET`);
    const redirectUri = Deno.env.get(`${provider.toUpperCase()}_REDIRECT_URI`) ||
      `${Deno.env.get("SUPABASE_URL")}/functions/v1/payroll-oauth-callback`;

    if (!clientId || !clientSecret) {
      throw new Error("Provider not configured");
    }

    // Exchange code for tokens
    const tokenEndpoint = TOKEN_ENDPOINTS[provider];
    const tokenResponse = await fetch(tokenEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Authorization": `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error("Token exchange failed:", errorText);
      throw new Error("Failed to exchange authorization code");
    }

    const tokens = await tokenResponse.json();

    // Calculate token expiry
    const expiresAt = new Date(Date.now() + (tokens.expires_in || 3600) * 1000);

    // Encrypt tokens before storage
    const encryptionKey = Deno.env.get("PAYROLL_ENCRYPTION_KEY");
    if (!encryptionKey) {
      throw new Error("Encryption key not configured");
    }

    const encryptedAccessToken = await encryptToken(tokens.access_token, encryptionKey);
    const encryptedRefreshToken = tokens.refresh_token
      ? await encryptToken(tokens.refresh_token, encryptionKey)
      : null;

    // Store connection in database with encrypted tokens
    const { error: upsertError } = await supabaseAdmin
      .from("payroll_connections")
      .upsert({
        user_id,
        provider,
        access_token: encryptedAccessToken,
        refresh_token: encryptedRefreshToken,
        token_expires_at: expiresAt.toISOString(),
        company_id: realmId || tokens.company_id || null,
        connected_at: new Date().toISOString(),
      }, {
        onConflict: "user_id,provider",
      });

    if (upsertError) {
      console.error("Failed to store connection:", upsertError);
      throw new Error("Failed to save connection");
    }

    // Redirect back to app with success
    const appUrl = Deno.env.get("APP_URL") || "https://dodd-compliance-compass.lovable.app";
    return Response.redirect(`${appUrl}/payroll-integrations?connected=${provider}`, 302);

  } catch (error: unknown) {
    console.error("OAuth callback error:", error);
    const appUrl = Deno.env.get("APP_URL") || "https://dodd-compliance-compass.lovable.app";
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return Response.redirect(`${appUrl}/payroll-integrations?error=${encodeURIComponent(errorMessage)}`, 302);
  }
});

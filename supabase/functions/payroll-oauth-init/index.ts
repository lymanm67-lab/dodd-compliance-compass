import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// OAuth configuration for each provider
const OAUTH_CONFIG: Record<string, { authUrl: string; scopes: string[] }> = {
  quickbooks: {
    authUrl: "https://appcenter.intuit.com/connect/oauth2",
    scopes: ["com.intuit.quickbooks.accounting"], // Payroll scope requires Intuit partner approval
  },
  gusto: {
    authUrl: "https://api.gusto.com/oauth/authorize",
    scopes: ["payrolls:read", "employees:read", "companies:read"],
  },
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    // Authenticate user
    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error("Authentication required");
    }

    const { provider } = await req.json();
    
    if (!provider || !OAUTH_CONFIG[provider]) {
      throw new Error("Invalid provider. Supported: quickbooks, gusto");
    }

    // Get provider-specific credentials from secrets
    const clientId = Deno.env.get(`${provider.toUpperCase()}_CLIENT_ID`);
    const redirectUri = Deno.env.get(`${provider.toUpperCase()}_REDIRECT_URI`) || 
      `${Deno.env.get("SUPABASE_URL")}/functions/v1/payroll-oauth-callback`;

    if (!clientId) {
      return new Response(
        JSON.stringify({ 
          error: "not_configured",
          message: `${provider} integration not yet configured. Developer credentials required.`,
          setup_required: true
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    const config = OAUTH_CONFIG[provider];
    
    // Create state token with user info for callback
    const state = btoa(JSON.stringify({ 
      user_id: user.id, 
      provider,
      timestamp: Date.now() 
    }));

    // Build OAuth URL
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: config.scopes.join(" "),
      state,
    });

    const authorizationUrl = `${config.authUrl}?${params.toString()}`;

    return new Response(
      JSON.stringify({ authorization_url: authorizationUrl }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error: unknown) {
    console.error("OAuth init error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-SUBSCRIPTION] ${step}${detailsStr}`);
};

// Product IDs mapped to tiers (updated 2026-02-01 with QUARTERLY billing)
const PRODUCT_TO_TIER: Record<string, string> = {
  // Current pricing (2026-05-08) - 3-tier structure
  "prod_UTqfMldk9yY9aX": "starter",      // $447/quarter, $1,430/year ($149/mo equivalent)
  "prod_UTqmvCPmU0Dc72": "professional", // $1,437/quarter, $4,598/year ($479/mo equivalent)
  "prod_UTqnlLS31JBiTc": "agency",       // $2,247/quarter, $7,190/year ($749/mo equivalent)
  // Legacy quarterly products (grandfathered)
  "prod_Ttv6bThmrySQyY": "starter",      // legacy $327/quarter
  "prod_Ttv6Png8nsxHtE": "growth",       // legacy $627/quarter
  "prod_Ttv6CVaI73XDWG": "professional", // legacy $1,047/quarter
  "prod_Ttv6ZnW9Ff9BUz": "agency",       // legacy $1,467/quarter
  "prod_Ttv63LX8HAU0mM": "enterprise",   // legacy $2,517/quarter
  // Annual billing products (20% discount) - Updated 2026-02-07
  "prod_TvzWVJ7zrIOV10": "starter",      // $1,046/year
  "prod_TvzW9ohlaiMxs3": "growth",       // $2,006/year
  "prod_TvzWPCrkUYrhXG": "professional", // $3,350/year
  "prod_TvzWlSVZDAwkaQ": "agency",       // $4,694/year
  "prod_TvzWzfGCkJUEZ7": "enterprise",   // $8,054/year
  // Legacy annual products (grandfathered - 15% discount)
  "prod_Ttv6YSj8dusK7g": "starter",      // $806/year (legacy)
  "prod_Ttv6iaQwOUVD9L": "growth",       // $1,520/year (legacy)
  "prod_Ttv6afInaICZuX": "professional", // $2,540/year (legacy)
  "prod_Ttv6MsnXQfj4Hi": "agency",       // $3,560/year (legacy)
  "prod_Ttv6irm7P91iGH": "enterprise",   // $6,110/year (legacy)
  // Premium monthly products (legacy - grandfathered)
  "prod_TtuzgkiAs7dbsT": "starter",      // $79/mo
  "prod_Ttuzg0lDI7GT1U": "growth",       // $149/mo
  "prod_Ttuz97s8A71kvr": "professional", // $249/mo
  "prod_TtuzvbfFz1Iz31": "agency",       // $349/mo
  "prod_Ttuz2zxsEgti30": "enterprise",   // $599/mo
  // Previous pricing (for existing subscribers - grandfathered)
  "prod_TtufZWIIbkIvNP": "professional", // $129/mo
  "prod_TtufnUAJ1BIizj": "enterprise",   // $449/mo
  "prod_TtSNcQNtCgFXdn": "starter",
  "prod_TtSNDlYCpD6CZd": "growth",
  "prod_TtSNThJ6X42EC5": "professional", // Legacy $99
  "prod_TtSNd5VLC0nWqc": "agency",
  "prod_TtSNPQe6PAfaJQ": "enterprise",   // Legacy $349
  // Legacy products (for existing subscribers)
  "prod_TVvoaBMY56VTfg": "starter",
  "prod_TVvpZWgNXau2rh": "growth",
  "prod_TVvp6tylA42gqP": "professional",
  "prod_TVvp9zARrVjj4V": "agency",
  "prod_TVvpVlNdJ97pDd": "enterprise",
  // Special partner rates
  "prod_UD5d6iF88KjlbQ": "agency",       // Partner rate: $166.17/mo ($1,994/year)
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      logStep("No authorization header - returning free tier");
      return new Response(JSON.stringify({
        subscribed: false,
        tier: "free",
        subscription_end: null,
        is_consulting_client: false,
        is_trial: false,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError || !userData.user?.email) {
      logStep("Invalid or expired token - returning free tier", { error: userError?.message });
      return new Response(JSON.stringify({
        subscribed: false,
        tier: "free",
        subscription_end: null,
        is_consulting_client: false,
        is_trial: false,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }
    const user = userData.user;
    logStep("User authenticated", { userId: user.id, email: user.email });

    // Check for active prepaid 12-month access (Agency/Enterprise prepay)
    const { data: prepaid } = await supabaseClient
      .from("prepaid_access")
      .select("tier, expires_at, status")
      .eq("user_id", user.id)
      .eq("status", "active")
      .gt("expires_at", new Date().toISOString())
      .order("expires_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (prepaid) {
      logStep("Active prepaid access found", { tier: prepaid.tier, expiresAt: prepaid.expires_at });
      return new Response(JSON.stringify({
        subscribed: true,
        tier: prepaid.tier,
        subscription_end: prepaid.expires_at,
        is_consulting_client: false,
        is_trial: false,
        is_prepaid: true,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Check for active enterprise trial (workspace-level)
    const { data: trialRow } = await supabaseClient
      .rpc("get_user_trial", { _user_id: user.id })
      .maybeSingle();

    if (trialRow && trialRow.status === "trialing") {
      const trialEndMs = new Date(trialRow.trial_end).getTime();
      if (trialEndMs > Date.now()) {
        const daysRemaining = Math.ceil((trialEndMs - Date.now()) / 86_400_000);
        const trialTier = (trialRow as any).tier || "enterprise";
        logStep("Active trial", { trial_id: trialRow.trial_id, tier: trialTier, daysRemaining });
        return new Response(JSON.stringify({
          subscribed: true,
          tier: trialTier,
          subscription_end: trialRow.trial_end,
          is_consulting_client: false,
          is_trial: true,
          trial_end: trialRow.trial_end,
          is_enterprise_trial: true,
          trial_tier: trialTier,
          trial_id: trialRow.trial_id,
          trial_role: trialRow.role,
          trial_days_remaining: daysRemaining,
          trial_member_count: Number(trialRow.member_count ?? 1),
          trial_agency_name: trialRow.agency_name,
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }
    }
    if (trialRow && trialRow.status === "expired") {
      const trialTier = (trialRow as any).tier || "enterprise";
      logStep("Expired trial — lockout", { tier: trialTier });
      return new Response(JSON.stringify({
        subscribed: false,
        tier: "free",
        subscription_end: null,
        is_consulting_client: false,
        is_trial: false,
        is_enterprise_trial: true,
        trial_expired: true,
        trial_tier: trialTier,
        trial_id: trialRow.trial_id,
        trial_role: trialRow.role,
        trial_agency_name: trialRow.agency_name,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }


    // First check if user is a consulting client with active access
    const { data: consultingClient } = await supabaseClient
      .from("consulting_clients")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .single();

    if (consultingClient) {
      const now = new Date();
      const expiresAt = consultingClient.expires_at ? new Date(consultingClient.expires_at) : null;
      
      if (!expiresAt || expiresAt > now) {
        logStep("User is active consulting client - granting Enterprise access");
        return new Response(JSON.stringify({
          subscribed: true,
          tier: "enterprise",
          subscription_end: expiresAt?.toISOString() || null,
          is_consulting_client: true,
          is_trial: false,
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }
    }

    // Check Stripe subscription
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });

    if (customers.data.length === 0) {
      logStep("No Stripe customer found");
      return new Response(JSON.stringify({
        subscribed: false,
        tier: "free",
        subscription_end: null,
        is_consulting_client: false,
        is_trial: false,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const customerId = customers.data[0].id;
    logStep("Found Stripe customer", { customerId });

    // Check for active or trialing subscriptions
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "all",
      limit: 10,
    });

    const activeSubscription = subscriptions.data.find(
      (sub: { status: string }) => sub.status === "active" || sub.status === "trialing"
    );

    if (!activeSubscription) {
      logStep("No active subscription found");
      return new Response(JSON.stringify({
        subscribed: false,
        tier: "free",
        subscription_end: null,
        is_consulting_client: false,
        is_trial: false,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const productId = activeSubscription.items.data[0].price.product as string;
    const tier = PRODUCT_TO_TIER[productId] || "free";
    const subscriptionEnd = new Date(activeSubscription.current_period_end * 1000).toISOString();
    const isTrial = activeSubscription.status === "trialing";
    const trialEnd = activeSubscription.trial_end 
      ? new Date(activeSubscription.trial_end * 1000).toISOString()
      : null;

    // Check if user is a founding member
    const isFoundingMember = activeSubscription.metadata?.founding_member === "true" ||
      activeSubscription.discount?.coupon?.id === "3HrEK99w";

    // If founding member, ensure they're tracked in the database
    if (isFoundingMember) {
      logStep("User is a Founding Member");
      const { error: upsertError } = await supabaseClient
        .from("founding_members")
        .upsert({
          user_id: user.id,
          tier,
          promo_code: "FOUNDING2026",
        }, { onConflict: "user_id" });
      
      if (upsertError) {
        logStep("Warning: Could not upsert founding member record", { error: upsertError.message });
      }
    }

    logStep("Active subscription found", { 
      tier, 
      status: activeSubscription.status,
      isTrial,
      trialEnd,
      isFoundingMember,
    });

    // Backfill: ensure any paid Stripe user (any tier) has an active
    // consulting_clients row so Enterprise-level access stays in sync even
    // when the Stripe webhook didn't fire (e.g. legacy users, manual orgs).
    // No admin role is granted.
    try {
      const { error: ccErr } = await supabaseClient
        .from("consulting_clients")
        .upsert(
          {
            user_id: user.id,
            is_active: true,
            granted_at: new Date().toISOString(),
            expires_at: subscriptionEnd,
            notes: `Auto-granted Enterprise access from check-subscription (tier: ${tier})`,
          },
          { onConflict: "user_id" },
        );
      if (ccErr) {
        logStep("Warning: failed to upsert consulting_clients backfill", { error: ccErr.message });
      } else {
        logStep("Backfilled consulting_clients row for paid user", { userId: user.id, tier });
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      logStep("Warning: consulting_clients backfill threw", { message: msg });
    }

    return new Response(JSON.stringify({
      subscribed: true,
      tier,
      subscription_end: subscriptionEnd,
      is_consulting_client: false,
      is_trial: isTrial,
      trial_end: trialEnd,
      is_founding_member: isFoundingMember,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

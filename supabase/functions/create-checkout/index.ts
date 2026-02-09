import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { checkRateLimit, rateLimitedResponse, getClientIdentifier, RateLimitPresets } from "../_shared/rate-limiter.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-CHECKOUT] ${step}${detailsStr}`);
};

// Price IDs for each tier - Updated 2026-02-01 with QUARTERLY billing (prevents churn)
// Quarterly prices
const QUARTERLY_PRICE_IDS = {
  starter: "price_1Sw7GLLMtnFcNpvTxCEP5TKi",       // $237/quarter ($79/mo equivalent)
  growth: "price_1Sw7GMLMtnFcNpvTeB5ieIeX",        // $447/quarter ($149/mo equivalent)
  professional: "price_1Sw7GNLMtnFcNpvT4yziiEzu",  // $747/quarter ($249/mo equivalent)
  agency: "price_1Sw7GOLMtnFcNpvTghvwQ6AA",        // $1,047/quarter ($349/mo equivalent)
  enterprise: "price_1Sw7GPLMtnFcNpvTmLAZ3nYf",    // $1,797/quarter ($599/mo equivalent)
};

// Annual prices (20% discount)
const ANNUAL_PRICE_IDS = {
  starter: "price_1Sy7XgLMtnFcNpvTN187Oe8h",       // $1,046/year ($87/mo equivalent)
  growth: "price_1Sy7XhLMtnFcNpvTQdId5e8O",        // $2,006/year ($167/mo equivalent)
  professional: "price_1Sy7XiLMtnFcNpvT1THgZKaW",  // $3,350/year ($279/mo equivalent)
  agency: "price_1Sy7XjLMtnFcNpvTCipWyZWY",        // $4,694/year ($391/mo equivalent)
  enterprise: "price_1Sy7XjLMtnFcNpvTqfwTVAGe",    // $8,054/year ($671/mo equivalent)
};

// All tiers are eligible for 15-day free trial (card required upfront, charged after trial)
const TRIAL_ELIGIBLE_TIERS = ["starter", "growth", "professional", "agency", "enterprise"];

// Get tier from price ID (check both quarterly and annual)
const getTierFromPriceId = (priceId: string): string | null => {
  for (const [tier, id] of Object.entries(QUARTERLY_PRICE_IDS)) {
    if (id === priceId) return tier;
  }
  for (const [tier, id] of Object.entries(ANNUAL_PRICE_IDS)) {
    if (id === priceId) return tier;
  }
  return null;
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Rate limiting for checkout (standard API limits)
  const clientId = getClientIdentifier(req);
  const rateLimit = checkRateLimit(clientId, { 
    ...RateLimitPresets.standard, 
    keyPrefix: "create-checkout" 
  });

  if (rateLimit.limited) {
    logStep("Rate limit exceeded", { clientId });
    return rateLimitedResponse(rateLimit.headers, corsHeaders);
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    logStep("Function started");

    const { priceId, isAnnual, couponId, referralCode } = await req.json();
    logStep("Request body", { priceId, isAnnual, couponId, referralCode });

    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data } = await supabaseClient.auth.getUser(token);
    const user = data.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { email: user.email });

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Check if customer exists
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Existing customer found", { customerId });
    }

    // For annual billing, we'll pass metadata
    const origin = req.headers.get("origin") || "https://lovable.dev";
    
    // Determine if this tier is eligible for free trial (Growth and above)
    const tier = getTierFromPriceId(priceId);
    const isTrialEligible = tier && TRIAL_ELIGIBLE_TIERS.includes(tier);
    logStep("Trial eligibility check", { tier, isTrialEligible });
    
    const sessionConfig: any = {
      customer: customerId,
      customer_email: customerId ? undefined : user.email,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: `${origin}/subscription-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pricing`,
      subscription_data: {
        // 15-day trial for Growth and above only
        ...(isTrialEligible ? { trial_period_days: 15 } : {}),
        metadata: {
          user_id: user.id,
          is_annual: isAnnual ? "true" : "false",
          tier: tier || "unknown",
          ...(referralCode ? { referral_code: referralCode } : {}),
        },
      },
      // If a founding member coupon is provided, apply it directly
      // Otherwise allow manual promo code entry
      ...(couponId ? { discounts: [{ coupon: couponId }] } : { allow_promotion_codes: true }),
    };

    // If founding member coupon was used, record it after successful checkout
    if (couponId) {
      logStep("Founding member coupon applied", { couponId });
      // Store in subscription metadata for tracking
      sessionConfig.subscription_data.metadata.founding_member = "true";
      sessionConfig.subscription_data.metadata.promo_code = "FOUNDING2026";
    }

    const session = await stripe.checkout.sessions.create(sessionConfig);
    logStep("Checkout session created", { sessionId: session.id });

    return new Response(JSON.stringify({ url: session.url }), {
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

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
  starter: "price_1TUu8tKM3bFtsNWNOpl1AJck",       // $499/quarter
  growth: "price_1Sw7GMLMtnFcNpvTeB5ieIeX",        // legacy $627/quarter
  professional: "price_1TUuHeKM3bFtsNWNrv43I00b",  // $2,697/quarter (coaching bundled)
  agency: "price_1TUt61KM3bFtsNWNr0QD3j0H",        // $4,197/quarter (coaching bundled)
  enterprise: "price_1TUuLtKM3bFtsNWNtOmcor86",    // $5,097/quarter
};

// Annual prices (20% discount)
const ANNUAL_PRICE_IDS = {
  starter: "price_1TUtA0KM3bFtsNWNNGwq00lt",       // $1,597/year
  growth: "price_1Sy7XhLMtnFcNpvTQdId5e8O",        // legacy $2,006/year
  professional: "price_1TUuB9KM3bFtsNWNLTk5FL14",  // $8,630/year (coaching bundled)
  agency: "price_1TUtBWKM3bFtsNWNzlYbpsad",        // $13,430/year (coaching bundled)
  enterprise: "price_1TUuMwKM3bFtsNWNqcBCPkaP",    // $16,310/year
};

// Trials disabled — checkout charges immediately
const TRIAL_ELIGIBLE_TIERS: string[] = [];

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

    const { priceId, isAnnual, couponId, referralCode, mode: requestedMode } = await req.json();
    logStep("Request body", { priceId, isAnnual, couponId, referralCode, requestedMode });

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

    const origin = req.headers.get("origin") || "https://lovable.dev";

    // Determine mode: explicit requestedMode wins; otherwise infer from price
    let mode: "subscription" | "payment" = "subscription";
    if (requestedMode === "payment" || requestedMode === "subscription") {
      mode = requestedMode;
    } else {
      try {
        const price = await stripe.prices.retrieve(priceId);
        mode = price.type === "one_time" ? "payment" : "subscription";
      } catch (_) {
        mode = "subscription";
      }
    }
    logStep("Resolved checkout mode", { mode });

    const tier = getTierFromPriceId(priceId);
    const isTrialEligible = mode === "subscription" && tier && TRIAL_ELIGIBLE_TIERS.includes(tier);

    const accessUntil = new Date();
    accessUntil.setFullYear(accessUntil.getFullYear() + 1);

    const sessionConfig: any = {
      customer: customerId,
      customer_email: customerId ? undefined : user.email,
      line_items: [{ price: priceId, quantity: 1 }],
      mode,
      success_url: `${origin}/subscription-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pricing`,
      ...(couponId
        ? { discounts: [{ coupon: couponId }] }
        : { allow_promotion_codes: true }),
    };

    if (mode === "subscription") {
      sessionConfig.subscription_data = {
        ...(isTrialEligible ? { trial_period_days: 15 } : {}),
        metadata: {
          user_id: user.id,
          is_annual: isAnnual ? "true" : "false",
          tier: tier || "unknown",
          ...(referralCode ? { referral_code: referralCode } : {}),
          ...(couponId ? { founding_member: "true", promo_code: "FOUNDING2026" } : {}),
        },
      };
    } else {
      // One-time annual payment: enable BNPL & include card
      sessionConfig.payment_method_types = ["card", "affirm", "klarna", "afterpay_clearpay"];
      sessionConfig.payment_intent_data = {
        metadata: {
          user_id: user.id,
          tier: tier || "unknown",
          cadence: "annual_onetime",
          access_until: accessUntil.toISOString(),
          ...(referralCode ? { referral_code: referralCode } : {}),
        },
      };
      sessionConfig.metadata = {
        user_id: user.id,
        tier: tier || "unknown",
        cadence: "annual_onetime",
        access_until: accessUntil.toISOString(),
      };
    }

    const session = await stripe.checkout.sessions.create(sessionConfig);
    logStep("Checkout session created", { sessionId: session.id, mode });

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

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[COACHING-CHECKOUT] ${step}${detailsStr}`);
};

// Group Coaching Pricing
const COACHING_PRICES = {
  full: "price_1SwuOyLMtnFcNpvTwjzg7UyG",        // $999 one-time
  payment_plan: "price_1SwuOzLMtnFcNpvTGyXmwtDk", // $349/month x 3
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
    logStep("Function started");

    const { paymentType, email, name, providerType, currentPhase } = await req.json();
    logStep("Request body", { paymentType, email });

    // Try to get authenticated user, but allow guest checkout
    let userEmail = email;
    let userId = null;
    
    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      const token = authHeader.replace("Bearer ", "");
      const { data } = await supabaseClient.auth.getUser(token);
      if (data.user?.email) {
        userEmail = data.user.email;
        userId = data.user.id;
        logStep("User authenticated", { email: userEmail });
      }
    }

    if (!userEmail) {
      throw new Error("Email is required for checkout");
    }

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Check if customer exists
    const customers = await stripe.customers.list({ email: userEmail, limit: 1 });
    let customerId;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Existing customer found", { customerId });
    }

    const origin = req.headers.get("origin") || "https://lovable.dev";
    const priceId = paymentType === "payment_plan" ? COACHING_PRICES.payment_plan : COACHING_PRICES.full;
    const isSubscription = paymentType === "payment_plan";
    
    logStep("Creating checkout session", { paymentType, priceId, isSubscription });

    const sessionConfig: any = {
      customer: customerId,
      customer_email: customerId ? undefined : userEmail,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: isSubscription ? "subscription" : "payment",
      success_url: `${origin}/coaching-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/paperwork-playbook`,
      metadata: {
        user_id: userId || "guest",
        product: "group_coaching",
        payment_type: paymentType,
        provider_type: providerType || "unknown",
        current_phase: currentPhase || "unknown",
      },
      allow_promotion_codes: true,
    };

    // For subscription (payment plan), limit to 3 payments
    if (isSubscription) {
      sessionConfig.subscription_data = {
        metadata: {
          user_id: userId || "guest",
          product: "group_coaching",
          max_payments: 3,
        },
      };
    }

    // Add customer name if provided
    if (name && !customerId) {
      sessionConfig.customer_creation = "always";
    }

    const session = await stripe.checkout.sessions.create(sessionConfig);
    logStep("Checkout session created", { sessionId: session.id });

    // Also save to waitlist for tracking
    try {
      await supabaseClient.from('group_coaching_signups').insert({
        email: userEmail,
        name: name || null,
        provider_type: providerType || null,
        current_phase: currentPhase || null,
        source_page: 'coaching-checkout'
      });
    } catch (e) {
      // Ignore duplicate email errors
      logStep("Waitlist insert", { error: e });
    }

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

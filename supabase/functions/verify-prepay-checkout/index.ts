import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const log = (step: string, details?: any) => {
  console.log(`[VERIFY-PREPAY-CHECKOUT] ${step}${details ? ` - ${JSON.stringify(details)}` : ""}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    const { session_id } = await req.json();
    if (!session_id) throw new Error("session_id required");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No auth header");
    const token = authHeader.replace("Bearer ", "");
    const { data: userData } = await supabaseAdmin.auth.getUser(token);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated");
    log("User", { id: user.id });

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    const session = await stripe.checkout.sessions.retrieve(session_id);
    if (session.payment_status !== "paid") {
      return new Response(JSON.stringify({ verified: false, status: session.payment_status }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const tier = session.metadata?.tier;
    const autoConvertPriceId = session.metadata?.auto_convert_price_id;
    if (!tier || (tier !== "agency" && tier !== "enterprise")) {
      throw new Error("Invalid or missing tier in session metadata");
    }

    // Idempotent insert — unique constraint on stripe_session_id
    const startsAt = new Date();
    const expiresAt = new Date(startsAt);
    expiresAt.setFullYear(expiresAt.getFullYear() + 1);

    const { error: insertError } = await supabaseAdmin
      .from("prepaid_access")
      .upsert(
        {
          user_id: user.id,
          email: user.email,
          tier,
          stripe_session_id: session.id,
          stripe_customer_id: typeof session.customer === "string" ? session.customer : null,
          amount_paid: session.amount_total ?? 0,
          currency: session.currency ?? "usd",
          starts_at: startsAt.toISOString(),
          expires_at: expiresAt.toISOString(),
          auto_convert_price_id: autoConvertPriceId ?? null,
          status: "active",
        },
        { onConflict: "stripe_session_id" }
      );

    if (insertError) {
      log("Insert error", { error: insertError.message });
      throw insertError;
    }

    log("Prepaid access recorded", { tier, expiresAt: expiresAt.toISOString() });

    return new Response(
      JSON.stringify({ verified: true, tier, expires_at: expiresAt.toISOString() }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    log("ERROR", { msg });
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

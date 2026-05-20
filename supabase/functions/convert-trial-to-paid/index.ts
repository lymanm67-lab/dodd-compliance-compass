import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ENTERPRISE_PRICE_ID = "price_1TYVLlKM3bFtsNWNL6wrIs5h"; // Enterprise quarterly

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const auth = req.headers.get("Authorization");
    if (!auth) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: corsHeaders });

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } }
    );
    const { data: u } = await admin.auth.getUser(auth.replace("Bearer ", ""));
    if (!u.user?.email) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: corsHeaders });

    const { data: ownerRow } = await admin
      .from("enterprise_trial_members")
      .select("trial_id")
      .eq("user_id", u.user.id)
      .eq("role", "owner")
      .maybeSingle();
    if (!ownerRow) return new Response(JSON.stringify({ error: "not a trial owner" }), { status: 403, headers: corsHeaders });

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: u.user.email, limit: 1 });
    const customerId = customers.data[0]?.id;

    const origin = req.headers.get("origin") || "https://focusosapp.com";
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : u.user.email,
      line_items: [{ price: ENTERPRISE_PRICE_ID, quantity: 1 }],
      mode: "subscription",
      metadata: { trial_id: ownerRow.trial_id, source: "trial_conversion" },
      success_url: `${origin}/trial/team?converted=1`,
      cancel_url: `${origin}/trial/team`,
    });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const log = (s: string, d?: unknown) =>
  console.log(`[customer-billing-summary] ${s}${d ? " " + JSON.stringify(d) : ""}`);

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    // Require authenticated admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing Authorization header");
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userErr } = await supabase.auth.getUser(token);
    if (userErr || !userData.user) throw new Error("Not authenticated");

    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userData.user.id,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Admin access required");

    const body = await req.json().catch(() => ({}));
    const rawEmail = (body.email || "").trim();
    const customerId = (body.customerId || "").trim();
    if (!rawEmail && !customerId) throw new Error("email or customerId is required");

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    let customer: Stripe.Customer | undefined;

    // 1. Direct customer ID lookup (most reliable)
    if (customerId) {
      try {
        const c = await stripe.customers.retrieve(customerId);
        if (c && !(c as any).deleted) customer = c as Stripe.Customer;
      } catch (e) {
        log("customer ID retrieve failed", { customerId, err: (e as Error).message });
      }
    }

    // 2. Email lookup (case variants + search API fallback)
    if (!customer && rawEmail) {
      const lowerEmail = rawEmail.toLowerCase();
      const tried = new Set<string>();
      for (const candidate of [rawEmail, lowerEmail]) {
        if (tried.has(candidate)) continue;
        tried.add(candidate);
        const res = await stripe.customers.list({ email: candidate, limit: 1 });
        if (res.data.length > 0) {
          customer = res.data[0];
          break;
        }
      }
      if (!customer) {
        try {
          const search = await stripe.customers.search({
            query: `email~"${lowerEmail}"`,
            limit: 1,
          });
          if (search.data.length > 0) customer = search.data[0];
        } catch (_e) {
          // search API may be unavailable; ignore
        }
      }
    }

    if (!customer) {
      return new Response(
        JSON.stringify({ found: false, email: rawEmail, customerId }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }
    log("customer found", { id: customer.id });

    const subs = await stripe.subscriptions.list({
      customer: customer.id,
      status: "all",
      limit: 10,
    });

    // Fetch products separately to avoid Stripe's 4-level expand limit
    const productCache = new Map<string, Stripe.Product>();
    const subscriptions = await Promise.all(
      subs.data.map(async (s) => {
        const item = s.items.data[0];
        const price = item?.price as Stripe.Price | undefined;
        // Stripe moved current_period_end to subscription items in newer API versions
        const periodEnd =
          (s as any).current_period_end ?? (item as any)?.current_period_end ?? null;
        let productName: string | undefined;
        const productId = typeof price?.product === "string" ? price.product : price?.product?.id;
        if (productId) {
          let product = productCache.get(productId);
          if (!product) {
            try {
              product = await stripe.products.retrieve(productId);
              productCache.set(productId, product);
            } catch (_e) {
              product = undefined;
            }
          }
          productName = product?.name;
        }
        return {
          id: s.id,
          status: s.status,
          cancel_at_period_end: s.cancel_at_period_end,
          current_period_end: s.current_period_end
            ? new Date(s.current_period_end * 1000).toISOString()
            : null,
          plan_name: productName || price?.nickname || "Unknown plan",
          amount: price?.unit_amount ?? 0,
          currency: (price?.currency ?? "usd").toUpperCase(),
          interval: price?.recurring?.interval ?? "one_time",
          interval_count: price?.recurring?.interval_count ?? 1,
        };
      })
    );

    return new Response(
      JSON.stringify({
        found: true,
        customer: {
          id: customer.id,
          email: customer.email,
          name: customer.name,
        },
        subscriptions,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    log("ERROR", { msg });
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});

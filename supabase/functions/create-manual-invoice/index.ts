import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

type LineItem = { description: string; amount: number; quantity?: number };

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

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
    const email: string = (body.email || "").trim();
    const name: string | undefined = body.name?.trim() || undefined;
    const daysUntilDue: number = Number(body.daysUntilDue) > 0 ? Number(body.daysUntilDue) : 30;
    const memo: string | undefined = body.memo?.trim() || undefined;
    const lineItems: LineItem[] = Array.isArray(body.lineItems) ? body.lineItems : [];

    if (!email) throw new Error("Customer email is required");
    if (lineItems.length === 0) throw new Error("At least one line item is required");
    for (const li of lineItems) {
      if (!li.description || typeof li.amount !== "number" || li.amount <= 0) {
        throw new Error("Each line item needs a description and amount > 0");
      }
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Find or create customer
    let customer: Stripe.Customer | undefined;
    const existing = await stripe.customers.list({ email, limit: 1 });
    if (existing.data.length > 0) customer = existing.data[0];
    if (!customer) {
      customer = await stripe.customers.create({ email, name });
    }

    // Create draft invoice
    const invoice = await stripe.invoices.create({
      customer: customer.id,
      collection_method: "send_invoice",
      days_until_due: daysUntilDue,
      description: memo,
      auto_advance: false,
    });

    // Add line items
    for (const li of lineItems) {
      await stripe.invoiceItems.create({
        customer: customer.id,
        invoice: invoice.id,
        description: li.description,
        unit_amount: Math.round(li.amount * 100),
        quantity: li.quantity && li.quantity > 0 ? li.quantity : 1,
        currency: "usd",
      });
    }

    // Finalize and send
    const finalized = await stripe.invoices.finalizeInvoice(invoice.id);
    await stripe.invoices.sendInvoice(invoice.id);

    return new Response(
      JSON.stringify({
        success: true,
        invoice: {
          id: finalized.id,
          number: finalized.number,
          hosted_invoice_url: finalized.hosted_invoice_url,
          invoice_pdf: finalized.invoice_pdf,
          amount_due: finalized.amount_due,
          status: finalized.status,
          due_date: finalized.due_date
            ? new Date(finalized.due_date * 1000).toISOString()
            : null,
        },
        customer: { id: customer.id, email: customer.email },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("[create-manual-invoice]", msg);
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2025-08-27.basil",
});

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  { auth: { persistSession: false } }
);

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-WEBHOOK] ${step}${detailsStr}`);
};

/**
 * Grant Enterprise-level access to a paid user by upserting an active row
 * in `consulting_clients`. This is the canonical "paid user" gate used by
 * `check-subscription` (returns tier: "enterprise" when active).
 *
 * - No admin role is granted.
 * - Triggered for ANY paid Stripe subscription tier.
 * - Idempotent: safe to call repeatedly; updates expires_at to match the
 *   current Stripe period end.
 */
async function grantEnterpriseAccessByEmail(
  email: string,
  expiresAtISO: string | null,
  source: string,
) {
  if (!email) return;
  // Find the auth user by email
  const { data: usersList, error: listErr } = await supabase.auth.admin.listUsers();
  if (listErr) {
    logStep("grantEnterpriseAccess: listUsers failed", { error: listErr.message });
    return;
  }
  const authUser = usersList.users.find(
    (u) => u.email?.toLowerCase() === email.toLowerCase(),
  );
  if (!authUser) {
    logStep("grantEnterpriseAccess: no auth user yet for email (will rely on check-subscription)", { email });
    return;
  }

  const { error: upsertErr } = await supabase
    .from("consulting_clients")
    .upsert(
      {
        user_id: authUser.id,
        is_active: true,
        granted_at: new Date().toISOString(),
        expires_at: expiresAtISO,
        notes: `Auto-granted Enterprise access from ${source}`,
      },
      { onConflict: "user_id" },
    );

  if (upsertErr) {
    logStep("grantEnterpriseAccess: upsert failed", { error: upsertErr.message, email });
  } else {
    logStep("grantEnterpriseAccess: upserted consulting_clients row", {
      email,
      userId: authUser.id,
      expiresAtISO,
      source,
    });
  }
}

serve(async (req) => {
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

  if (!signature) {
    logStep("ERROR: No signature provided");
    return new Response("No signature", { status: 400 });
  }

  let event: Stripe.Event;

  try {
    const body = await req.text();
    
    if (webhookSecret) {
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
    } else {
      // For testing without webhook secret
      event = JSON.parse(body) as Stripe.Event;
      logStep("WARNING: No webhook secret configured, skipping signature verification");
    }
    
    logStep("Event received", { type: event.type, id: event.id });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    logStep("ERROR: Webhook signature verification failed", { message: errorMessage });
    return new Response(`Webhook Error: ${errorMessage}`, { status: 400 });
  }

  try {
    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        logStep("Subscription event", {
          subscriptionId: subscription.id,
          status: subscription.status,
          customerId: subscription.customer,
        });

        // Grant Enterprise access on any paid/active subscription (any tier)
        if (subscription.status === "active" || subscription.status === "trialing") {
          try {
            const customer = await stripe.customers.retrieve(
              subscription.customer as string,
            ) as Stripe.Customer;
            if (customer && !customer.deleted && customer.email) {
              const expiresAtISO = new Date(
                subscription.current_period_end * 1000,
              ).toISOString();
              await grantEnterpriseAccessByEmail(
                customer.email,
                expiresAtISO,
                `stripe-webhook:${event.type}`,
              );
            }
          } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            logStep("ERROR granting enterprise access from subscription event", { message: msg });
          }
        }
        break;
      }

      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        logStep("Checkout completed", {
          sessionId: session.id,
          customerId: session.customer,
          subscriptionId: session.subscription,
        });

        // For subscription checkouts, grant Enterprise access immediately
        if (session.mode === "subscription" && session.subscription) {
          try {
            const subscription = await stripe.subscriptions.retrieve(
              session.subscription as string,
            );
            const email =
              session.customer_details?.email ||
              session.customer_email ||
              (typeof session.customer === "string"
                ? ((await stripe.customers.retrieve(session.customer)) as Stripe.Customer).email
                : null);
            if (email) {
              const expiresAtISO = new Date(
                subscription.current_period_end * 1000,
              ).toISOString();
              await grantEnterpriseAccessByEmail(
                email,
                expiresAtISO,
                "stripe-webhook:checkout.session.completed",
              );
            }
          } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            logStep("ERROR granting enterprise access from checkout.session.completed", { message: msg });
          }
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        logStep("Subscription cancelled", {
          subscriptionId: subscription.id,
          customerId: subscription.customer,
        });

        // Revoke Enterprise access when subscription is fully cancelled
        try {
          const customer = await stripe.customers.retrieve(
            subscription.customer as string,
          ) as Stripe.Customer;
          if (customer && !customer.deleted && customer.email) {
            const { data: usersList } = await supabase.auth.admin.listUsers();
            const authUser = usersList?.users.find(
              (u) => u.email?.toLowerCase() === customer.email!.toLowerCase(),
            );
            if (authUser) {
              const { error } = await supabase
                .from("consulting_clients")
                .update({ is_active: false, notes: "Auto-revoked: subscription cancelled" })
                .eq("user_id", authUser.id);
              if (error) {
                logStep("Failed to deactivate consulting_clients row", { error: error.message });
              } else {
                logStep("Deactivated Enterprise access for cancelled subscription", { email: customer.email });
              }
            }
          }
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          logStep("ERROR revoking enterprise access on subscription.deleted", { message: msg });
        }
        break;
      }
        logStep("Subscription cancelled", { 
          subscriptionId: subscription.id,
          customerId: subscription.customer 
        });
        
        // Optionally send a cancellation email or update local state
        break;
      }

      case "customer.subscription.trial_will_end": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;
        
        logStep("Trial ending soon", { customerId, trialEnd: subscription.trial_end });
        
        // Get customer email and send reminder
        const customer = await stripe.customers.retrieve(customerId) as Stripe.Customer;
        if (customer.email) {
          // Send trial ending reminder email
          try {
            await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/send-email-reminder`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${Deno.env.get("SUPABASE_ANON_KEY")}`,
              },
              body: JSON.stringify({
                to: customer.email,
                subject: "Your FDC SCALE trial ends soon",
                template: "trial_ending",
                data: {
                  trialEndDate: subscription.trial_end 
                    ? new Date(subscription.trial_end * 1000).toLocaleDateString()
                    : "soon",
                },
              }),
            });
            logStep("Trial reminder email sent", { email: customer.email });
          } catch (emailError) {
            logStep("Failed to send trial reminder email", { error: emailError });
          }
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;
        
        logStep("Payment failed", { customerId, invoiceId: invoice.id });
        
        // Get customer email and send payment failed notification
        const customer = await stripe.customers.retrieve(customerId) as Stripe.Customer;
        if (customer.email) {
          try {
            await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/send-email-reminder`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${Deno.env.get("SUPABASE_ANON_KEY")}`,
              },
              body: JSON.stringify({
                to: customer.email,
                subject: "Payment failed - Action required",
                template: "payment_failed",
                data: {
                  amountDue: invoice.amount_due ? `$${(invoice.amount_due / 100).toFixed(2)}` : "your subscription",
                },
              }),
            });
            logStep("Payment failed email sent", { email: customer.email });
          } catch (emailError) {
            logStep("Failed to send payment failed email", { error: emailError });
          }
        }
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        logStep("Payment succeeded", { 
          invoiceId: invoice.id,
          amount: invoice.amount_paid 
        });
        break;
      }

      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        logStep("Checkout completed", { 
          sessionId: session.id,
          customerId: session.customer,
          subscriptionId: session.subscription 
        });
        break;
      }

      default:
        logStep("Unhandled event type", { type: event.type });
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR processing webhook", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { "Content-Type": "application/json" },
      status: 500,
    });
  }
});

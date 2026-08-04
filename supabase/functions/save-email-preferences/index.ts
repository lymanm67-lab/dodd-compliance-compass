import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

interface Prefs {
  marketing_emails?: boolean;
  product_updates?: boolean;
  compliance_alerts?: boolean;
  weekly_digest?: boolean;
  unsubscribed_all?: boolean;
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body?.email ?? "").trim().toLowerCase();
    const token = body?.token ? String(body.token) : null;
    const prefs: Prefs = body?.preferences ?? {};

    if (!email || email.length > 255 || !EMAIL_RE.test(email)) {
      return json({ error: "A valid email address is required" }, 400);
    }

    const url = Deno.env.get("SUPABASE_URL")!;
    const service = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    // Determine whether the caller is signed in as the owner of this email.
    let isOwner = false;
    const authHeader = req.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const anon = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
        global: { headers: { Authorization: authHeader } },
      });
      const { data } = await anon.auth.getUser();
      if (data?.user?.email?.toLowerCase() === email) isOwner = true;
    }

    const { data: existing } = await service
      .from("email_preferences")
      .select("*")
      .eq("email", email)
      .maybeSingle();

    // Unsubscribe-token holders are treated as the verified owner.
    const tokenValid = !!token && !!existing && existing.unsubscribe_token === token;
    const verified = isOwner || tokenValid;

    const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);
    const next = {
      marketing_emails: bool(prefs.marketing_emails, existing?.marketing_emails ?? true),
      product_updates: bool(prefs.product_updates, existing?.product_updates ?? true),
      compliance_alerts: bool(prefs.compliance_alerts, existing?.compliance_alerts ?? true),
      weekly_digest: bool(prefs.weekly_digest, existing?.weekly_digest ?? true),
      unsubscribed_all: bool(prefs.unsubscribed_all, existing?.unsubscribed_all ?? false),
    };

    // Unverified visitors (email-only links) may only reduce what they receive,
    // never re-enable emails for an address they have not proven they own.
    if (!verified && existing) {
      for (const k of ["marketing_emails", "product_updates", "compliance_alerts", "weekly_digest"] as const) {
        if (next[k] && !existing[k]) next[k] = existing[k];
      }
      if (!next.unsubscribed_all && existing.unsubscribed_all) next.unsubscribed_all = true;
    }
    if (!verified && !existing) {
      for (const k of ["marketing_emails", "product_updates", "compliance_alerts", "weekly_digest"] as const) {
        next[k] = false;
      }
      next.unsubscribed_all = true;
    }

    const { error } = await service.from("email_preferences").upsert(
      { email, ...next, updated_at: new Date().toISOString() },
      { onConflict: "email" },
    );
    if (error) throw error;

    return json({ success: true, preferences: next, verified });
  } catch (err) {
    console.error("save-email-preferences error:", err);
    return json({ error: "Could not save preferences" }, 500);
  }
});

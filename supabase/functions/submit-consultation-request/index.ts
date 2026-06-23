import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { z } from "https://esm.sh/zod@3.23.8";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);
const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const ENDPOINT = "submit-consultation-request";

const INTERNAL_TO = ["lymanm67@gmail.com"];
const INTERNAL_CC = ["info@focuseddriven.com", "lymanm67@gmail.com", "nhenry@precisefinancialsolutionsinc.com"];
const FROM = "Focused Driven Compliance <onboarding@resend.dev>";

const BodySchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(50).optional().or(z.literal("")),
  agencyName: z.string().trim().max(200).optional().or(z.literal("")),
  agencyStage: z.enum(["independent_provider", "aspiring", "newly_licensed", "established", "in_pause"]).optional(),
  topics: z.array(z.string().max(100)).max(30).optional(),
  appInterest: z.enum(["yes", "exploring", "no"]).optional(),
  appFeatures: z.array(z.string().max(100)).max(20).optional(),
  appHasSoftware: z.enum(["yes", "no"]).optional(),
  financingInterest: z.enum(["yes", "no", "not_sure"]).optional(),
  financingAmount: z.string().max(50).optional().or(z.literal("")),
  financingTimeline: z.string().max(50).optional().or(z.literal("")),
  financingPurpose: z.string().max(300).optional().or(z.literal("")),
  creditScoreBand: z.enum(["above_680", "below_680", "not_sure"]).optional(),
  creditRebuildInterest: z.enum(["yes", "no", "tell_me_more"]).optional(),
  setupNeeds: z.array(z.string().max(100)).max(20).optional(),
  consultationUrgency: z.enum(["asap", "30_days", "60_90_days", "exploring"]).optional(),
  message: z.string().max(5000).optional().or(z.literal("")),
  source: z.string().max(100).optional(),
  honeypot: z.string().optional(),
});

function esc(s: unknown): string {
  if (s == null) return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function isRateLimited(ip: string): Promise<boolean> {
  const windowStart = new Date(
    Math.floor(Date.now() / RATE_LIMIT_WINDOW_MS) * RATE_LIMIT_WINDOW_MS,
  ).toISOString();
  const { data } = await supabase
    .from("rate_limits")
    .select("request_count")
    .eq("identifier", ip)
    .eq("endpoint", ENDPOINT)
    .gte("window_start", windowStart)
    .limit(1);
  const current = data?.[0]?.request_count ?? 0;
  if (current >= MAX_REQUESTS_PER_WINDOW) return true;
  await supabase.from("rate_limits").upsert(
    { identifier: ip, endpoint: ENDPOINT, request_count: current + 1, window_start: windowStart },
    { onConflict: "identifier,endpoint,window_start" },
  );
  return false;
}

const labels: Record<string, Record<string, string>> = {
  agencyStage: {
    independent_provider: "Independent Provider (solo)",
    aspiring: "Aspiring",
    newly_licensed: "Newly licensed agency",
    established: "Established agency",
    in_pause: "In pause or sanctions",
  },
  financingInterest: { yes: "Yes", no: "No", not_sure: "Not sure" },
  creditScoreBand: {
    above_680: "Above 680",
    below_680: "Below 680",
    not_sure: "Not sure",
  },
  creditRebuildInterest: {
    yes: "Yes — interested in rebuilding credit",
    no: "No",
    tell_me_more: "Tell me more",
  },
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const fwd = req.headers.get("x-forwarded-for") ?? "";
    const ip = fwd.split(",")[0].trim() || "unknown";
    const ua = req.headers.get("user-agent")?.slice(0, 500) ?? null;

    if (await isRateLimited(ip)) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const raw = await req.json();
    const parsed = BodySchema.safeParse(raw);
    if (!parsed.success) {
      return new Response(
        JSON.stringify({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    const d = parsed.data;
    if (d.honeypot && d.honeypot.trim().length > 0) {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const urgencyLabel: Record<string, string> = {
      asap: "ASAP",
      "30_days": "Within 30 days",
      "60_90_days": "60–90 days",
      exploring: "Just exploring",
    };
    const appInterestLabel: Record<string, string> = {
      yes: "Yes", exploring: "Just exploring", no: "No",
    };

    // Fold structured responses into the stored message so we don't need a migration.
    const messageParts: string[] = [];
    if (d.appInterest) messageParts.push(`App interest: ${appInterestLabel[d.appInterest]}`);
    if (d.appFeatures?.length) messageParts.push(`App features: ${d.appFeatures.join(", ")}`);
    if (d.appHasSoftware) messageParts.push(`Currently using other software: ${d.appHasSoftware}`);
    if (d.financingPurpose) messageParts.push(`Funding purpose: ${d.financingPurpose}`);
    if (d.setupNeeds?.length) messageParts.push(`Setup / compliance needs: ${d.setupNeeds.join(", ")}`);
    if (d.consultationUrgency) messageParts.push(`Urgency: ${urgencyLabel[d.consultationUrgency]}`);
    const composedMessage = [messageParts.join("\n"), d.message].filter(Boolean).join("\n\n");

    const { data: inserted, error: insertErr } = await supabase
      .from("consultation_requests")
      .insert({
        name: d.name,
        email: d.email.toLowerCase(),
        phone: d.phone || null,
        agency_name: d.agencyName || null,
        agency_stage: d.agencyStage || null,
        topics: [...(d.topics ?? []), ...(d.setupNeeds ?? []), ...(d.appFeatures ?? [])],
        financing_interest: d.financingInterest || null,
        financing_amount: d.financingAmount || null,
        financing_timeline: d.financingTimeline || null,
        credit_score_band: d.creditScoreBand || null,
        credit_rebuild_interest: d.creditRebuildInterest || null,
        message: composedMessage || null,
        source: d.source || "post-webinar",
        ip_address: ip,
        user_agent: ua,
      })
      .select("id")
      .single();

    if (insertErr) {
      console.error("Insert error:", insertErr);
      return new Response(JSON.stringify({ error: "Failed to save" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const creditFlag = d.creditScoreBand === "below_680"
      ? '<span style="background:#fef3c7;color:#92400e;padding:2px 8px;border-radius:4px;font-weight:600">Below 680</span>'
      : d.creditScoreBand === "above_680"
        ? '<span style="background:#d1fae5;color:#065f46;padding:2px 8px;border-radius:4px;font-weight:600">680+</span>'
        : d.creditScoreBand
          ? '<span style="background:#e0e7ff;color:#3730a3;padding:2px 8px;border-radius:4px;font-weight:600">Not sure</span>'
          : "—";

    const row = (k: string, v: string) =>
      `<tr><td style="padding:6px 12px;color:#64748b;font-size:13px;vertical-align:top">${esc(k)}</td><td style="padding:6px 12px;color:#0f172a;font-size:14px">${v}</td></tr>`;

    const internalHtml = `
      <div style="font-family:system-ui,-apple-system,sans-serif;max-width:640px;margin:0 auto;padding:24px;background:#f8fafc">
        <div style="background:white;border-radius:12px;padding:24px;border:1px solid #e2e8f0">
          <h2 style="margin:0 0 4px;color:#0f172a">New post-webinar consultation request</h2>
          <p style="margin:0 0 16px;color:#64748b;font-size:14px">Source: ${esc(d.source || "post-webinar")}</p>
          <table style="width:100%;border-collapse:collapse">
            ${row("Name", esc(d.name))}
            ${row("Email", `<a href="mailto:${esc(d.email)}">${esc(d.email)}</a>`)}
            ${row("Phone", esc(d.phone || "—"))}
            ${row("Agency", esc(d.agencyName || "—"))}
            ${row("Stage", esc(labels.agencyStage[d.agencyStage ?? ""] || "—"))}
            ${row("<strong>1. App</strong>", "")}
            ${row("App interest", esc(d.appInterest ? ({yes:"Yes",exploring:"Just exploring",no:"No"} as Record<string,string>)[d.appInterest] : "—"))}
            ${row("App features", esc((d.appFeatures ?? []).join(", ") || "—"))}
            ${row("Uses other software", esc(d.appHasSoftware || "—"))}
            ${row("<strong>2. Funding</strong>", "")}
            ${row("Financing", esc(labels.financingInterest[d.financingInterest ?? ""] || "—"))}
            ${row("Amount", esc(d.financingAmount || "—"))}
            ${row("Timeline", esc(d.financingTimeline || "—"))}
            ${row("Purpose", esc(d.financingPurpose || "—"))}
            ${row("Credit", creditFlag)}
            ${row("Rebuild interest", esc(labels.creditRebuildInterest[d.creditRebuildInterest ?? ""] || "—"))}
            ${row("<strong>3. Consultation / setup</strong>", "")}
            ${row("Setup needs", esc((d.setupNeeds ?? []).join(", ") || "—"))}
            ${row("Urgency", esc(d.consultationUrgency ? ({asap:"ASAP","30_days":"Within 30 days","60_90_days":"60–90 days",exploring:"Just exploring"} as Record<string,string>)[d.consultationUrgency] : "—"))}
            ${row("Message", `<div style="white-space:pre-wrap">${esc(d.message || "—")}</div>`)}
          </table>
        </div>
      </div>`;

    const rebuildNote =
      d.creditScoreBand === "below_680" && d.creditRebuildInterest === "yes"
        ? `<p style="margin:16px 0 0;color:#0f172a;font-size:14px;background:#fef3c7;padding:12px;border-radius:8px">We'll include credit rebuilding options in your consultation so you can position yourself for funding.</p>`
        : "";

    const confirmHtml = `
      <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f8fafc">
        <div style="background:white;border-radius:12px;padding:32px;border:1px solid #e2e8f0">
          <h2 style="margin:0 0 12px;color:#0f172a">Thanks, ${esc(d.name.split(" ")[0])} — we got your request</h2>
          <p style="margin:0 0 12px;color:#334155;font-size:15px;line-height:1.6">
            Thanks for joining today's webinar and reaching out about a consultation with Focused Driven Compliance.
            Our team will review your responses and get back to you within one business day to schedule your call.
          </p>
          ${rebuildNote}
          <p style="margin:24px 0 0;color:#64748b;font-size:13px">
            If you need to reach us sooner, reply to this email or contact info@focuseddriven.com.
          </p>
        </div>
      </div>`;

    try {
      await Promise.all([
        resend.emails.send({
          from: FROM,
          to: INTERNAL_TO,
          cc: INTERNAL_CC,
          reply_to: d.email,
          subject: `New consultation request — ${d.name}${d.agencyName ? " (" + d.agencyName + ")" : ""}`,
          html: internalHtml,
        }),
        resend.emails.send({
          from: FROM,
          to: [d.email],
          subject: "We received your consultation request",
          html: confirmHtml,
        }),
      ]);
    } catch (mailErr) {
      console.error("Email send error:", mailErr);
    }

    return new Response(JSON.stringify({ ok: true, id: inserted.id }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Unexpected error:", err);
    return new Response(JSON.stringify({ error: "Server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

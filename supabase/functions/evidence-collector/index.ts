// Evidence Collector: pulls files from a connected source and AI-classifies them to controls.
// Phase 1 supports: google_drive (via connector gateway), and "manual" (no-op stub).
// Triggered by user click "Sync Now" or by cron.

import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
const GOOGLE_DRIVE_API_KEY = Deno.env.get("GOOGLE_DRIVE_API_KEY"); // optional

const AI_GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";

// FocusOS control library (compact subset — extend as needed)
const CONTROLS = [
  { id: "OAC-5123-2-09", name: "DSP Training & Certification" },
  { id: "OAC-5123-9-04", name: "MUI Reporting" },
  { id: "OAC-5123-2-08", name: "Background Checks" },
  { id: "OAC-5160-44", name: "Provider Credentialing" },
  { id: "HIPAA-164.308", name: "Administrative Safeguards" },
  { id: "HIPAA-164.312", name: "Technical Safeguards" },
  { id: "HIPAA-BAA", name: "Business Associate Agreements" },
  { id: "SOC2-CC6.1", name: "Logical Access Controls" },
  { id: "SOC2-CC7.2", name: "System Monitoring" },
  { id: "EVV", name: "Electronic Visit Verification Records" },
  { id: "POLICY", name: "Agency Policies & Procedures" },
  { id: "INSURANCE", name: "Liability Insurance / COI" },
  { id: "PAYROLL", name: "Payroll & Wage Records" },
];

async function classifyWithAI(fileName: string, mimeType?: string) {
  const sys =
    "You map provider compliance evidence files to control IDs. Reply ONLY valid JSON: " +
    `{"controls":[{"id":"<one of: ${CONTROLS.map((c) => c.id).join(", ")}>", "confidence":0.0-1.0, "reason":"short"}], "summary":"one sentence"}. ` +
    "Pick 1-3 best controls. If unclear, return [] for controls.";
  const user = `File: ${fileName}${mimeType ? ` (type: ${mimeType})` : ""}`;

  const res = await fetch(AI_GATEWAY, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash-lite",
      messages: [
        { role: "system", content: sys },
        { role: "user", content: user },
      ],
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) return { controls: [], summary: null, confidence: null };
  const data = await res.json();
  try {
    const parsed = JSON.parse(data.choices[0].message.content);
    const top = parsed.controls?.[0];
    return {
      controls: parsed.controls ?? [],
      summary: parsed.summary ?? null,
      confidence: top?.confidence ?? null,
    };
  } catch {
    return { controls: [], summary: null, confidence: null };
  }
}

async function listGoogleDriveFiles(sinceIso?: string) {
  if (!GOOGLE_DRIVE_API_KEY) return [];
  const q = sinceIso ? `modifiedTime > '${sinceIso}' and trashed = false` : "trashed = false";
  const url =
    `https://connector-gateway.lovable.dev/google_drive/drive/v3/files` +
    `?pageSize=50&orderBy=modifiedTime desc` +
    `&fields=files(id,name,mimeType,size,modifiedTime,webViewLink)` +
    `&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": GOOGLE_DRIVE_API_KEY,
    },
  });
  if (!res.ok) throw new Error(`Google Drive list failed: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.files ?? [];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userRes } = await userClient.auth.getUser();
    const user = userRes?.user;
    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
    const { source_id } = await req.json();
    if (!source_id) {
      return new Response(JSON.stringify({ error: "source_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: source, error: srcErr } = await admin
      .from("evidence_sources")
      .select("*")
      .eq("id", source_id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (srcErr || !source) {
      return new Response(JSON.stringify({ error: "Source not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // create run row
    const { data: run } = await admin
      .from("evidence_runs")
      .insert({ user_id: user.id, source_id: source.id, status: "running" })
      .select()
      .single();

    let files: Array<{
      id: string;
      name: string;
      mimeType?: string;
      size?: string;
      modifiedTime?: string;
      webViewLink?: string;
    }> = [];

    try {
      if (source.connector_type === "google_drive") {
        files = await listGoogleDriveFiles(source.last_synced_at ?? undefined);
      } else if (source.connector_type === "manual") {
        files = [];
      } else {
        throw new Error(`Connector ${source.connector_type} not yet implemented`);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      await admin
        .from("evidence_runs")
        .update({ status: "failed", error: msg, finished_at: new Date().toISOString() })
        .eq("id", run!.id);
      await admin
        .from("evidence_sources")
        .update({ status: "error", last_error: msg })
        .eq("id", source.id);
      return new Response(JSON.stringify({ error: msg }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let added = 0;
    for (const f of files.slice(0, 20)) {
      // dedupe by external_id
      const { data: existing } = await admin
        .from("evidence_items")
        .select("id")
        .eq("source_id", source.id)
        .eq("external_id", f.id)
        .maybeSingle();
      if (existing) continue;

      const ai = await classifyWithAI(f.name, f.mimeType);
      await admin.from("evidence_items").insert({
        user_id: user.id,
        source_id: source.id,
        external_id: f.id,
        file_name: f.name,
        mime_type: f.mimeType ?? null,
        size_bytes: f.size ? Number(f.size) : null,
        captured_at: f.modifiedTime ?? null,
        external_url: f.webViewLink ?? null,
        ai_suggested_controls: ai.controls,
        ai_summary: ai.summary,
        ai_confidence: ai.confidence,
        control_ids: ai.controls?.[0]?.id ? [ai.controls[0].id] : [],
      });
      added++;
    }

    await admin
      .from("evidence_runs")
      .update({
        status: "succeeded",
        items_added: added,
        finished_at: new Date().toISOString(),
      })
      .eq("id", run!.id);

    await admin
      .from("evidence_sources")
      .update({
        last_synced_at: new Date().toISOString(),
        status: "active",
        last_error: null,
      })
      .eq("id", source.id);

    return new Response(JSON.stringify({ success: true, items_added: added, total_scanned: files.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

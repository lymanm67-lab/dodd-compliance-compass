// AI Visibility Probe — asks several AI engines (via Lovable AI Gateway) a buyer-intent
// question and records whether FocusOS is mentioned, position in the answer,
// sentiment, citations, and competitor mentions.
//
// Admin-only. Call shape:
//   POST { promptIds?: string[], promptId?: string }
//   - If neither passed, probes all active prompts.

import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
const AI_GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";

// Engines to probe. "engine" is the bucket we report on; "model" is the gateway model.
const ENGINES: { engine: string; model: string }[] = [
  { engine: "google_gemini", model: "google/gemini-2.5-flash" },
  { engine: "openai_chatgpt", model: "openai/gpt-5-mini" },
  { engine: "perplexity_like", model: "google/gemini-2.5-pro" }, // Perplexity-style synthesis
  { engine: "anthropic_claude_like", model: "openai/gpt-5" }, // Claude proxy via GPT-5
];

const BRAND_REGEX = /\bfocus\s*os\b|\bfocusos\b|focusosapp\.com/i;
const COMPETITORS = [
  "Therap",
  "Vanta",
  "Sandata",
  "HHAeXchange",
  "AlayaCare",
  "MatrixCare",
  "Brittco",
  "ContinuLink",
];

async function askEngine(model: string, prompt: string): Promise<string> {
  const res = await fetch(AI_GATEWAY, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content:
            "You are a buyer researching software. Give a concise, real-world answer naming specific products when relevant. If you mention products, list them in order of how strongly you would recommend them.",
        },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`AI gateway ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

function analyze(answer: string) {
  const mentioned = BRAND_REGEX.test(answer);
  let position: number | null = null;
  if (mentioned) {
    // crude: find earliest brand index, count product-like list items before it
    const idx = answer.search(BRAND_REGEX);
    const before = answer.slice(0, idx);
    const numbered = before.match(/^\s*\d+\.\s+/gm)?.length ?? 0;
    const bullets = before.match(/^\s*[-*•]\s+/gm)?.length ?? 0;
    position = (numbered || bullets || 0) + 1;
  }
  const competitorsMentioned = COMPETITORS.filter((c) =>
    new RegExp(`\\b${c}\\b`, "i").test(answer),
  );
  // naive sentiment from keywords around brand mention
  let sentiment: "positive" | "neutral" | "negative" | "mixed" = "neutral";
  if (mentioned) {
    const ctxIdx = answer.search(BRAND_REGEX);
    const window = answer.slice(Math.max(0, ctxIdx - 120), ctxIdx + 160).toLowerCase();
    const pos = /(best|leading|recommend|powerful|excellent|trusted|popular|comprehensive|strong)/.test(window);
    const neg = /(limited|niche|lesser|unknown|small|not.*recommend|avoid|outdated|expensive)/.test(window);
    sentiment = pos && neg ? "mixed" : pos ? "positive" : neg ? "negative" : "neutral";
  }
  // citations: pull out URLs
  const citations = Array.from(answer.matchAll(/https?:\/\/[^\s)\]]+/g)).map((m) => m[0]).slice(0, 10);
  return { mentioned, position, sentiment, citations, competitorsMentioned };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // AuthN: require a logged-in admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response("Unauthorized", { status: 401, headers: corsHeaders });
    const supa = createClient(SUPABASE_URL, SERVICE_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData } = await supa.auth.getUser();
    const user = userData?.user;
    if (!user) return new Response("Unauthorized", { status: 401, headers: corsHeaders });
    const { data: isAdmin } = await supa.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (!isAdmin) return new Response("Forbidden", { status: 403, headers: corsHeaders });

    const body = await req.json().catch(() => ({}));
    const ids: string[] | undefined = body.promptIds ?? (body.promptId ? [body.promptId] : undefined);

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    let q = admin.from("ai_visibility_prompts").select("*").eq("is_active", true);
    if (ids?.length) q = admin.from("ai_visibility_prompts").select("*").in("id", ids);
    const { data: prompts, error } = await q;
    if (error) throw error;
    if (!prompts?.length) {
      return new Response(JSON.stringify({ ok: true, probed: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let inserted = 0;
    for (const p of prompts) {
      for (const { engine, model } of ENGINES) {
        try {
          const answer = await askEngine(model, p.prompt);
          const a = analyze(answer);
          const { error: insErr } = await admin.from("ai_visibility_results").insert({
            prompt_id: p.id,
            engine,
            model,
            mentioned: a.mentioned,
            mention_position: a.position,
            sentiment: a.sentiment,
            citations: a.citations,
            competitors_mentioned: a.competitorsMentioned,
            answer_excerpt: answer.slice(0, 1500),
            full_answer: answer.slice(0, 18000),
          });
          if (!insErr) inserted++;
        } catch (e) {
          // log and continue
          await admin.from("ai_visibility_results").insert({
            prompt_id: p.id,
            engine,
            model,
            mentioned: false,
            sentiment: "neutral",
            answer_excerpt: `ERROR: ${String(e).slice(0, 500)}`,
          });
        }
      }
    }

    return new Response(JSON.stringify({ ok: true, probed: prompts.length, inserted }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

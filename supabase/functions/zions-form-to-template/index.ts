// Convert a photographed paper form into a fillable JSON field schema.
// Returns: { name, fields: [{ key, label, type, placeholder?, options? }] }
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const PROMPT = `You are a form-digitization assistant. Look at this scanned paper form and
produce a JSON schema describing every fillable field a user would need to complete it.

Return STRICT JSON (no markdown, no prose) shaped exactly like:
{
  "name": string,                 // best guess at the form's title
  "description": string|null,     // optional one-line description
  "fields": [
    {
      "key": string,              // snake_case identifier, unique
      "label": string,            // human label as it appears on the form
      "type": "text"|"textarea"|"number"|"date"|"time"|"checkbox"|"select"|"signature",
      "placeholder": string|null,
      "options": string[]|null,   // only when type === "select"
      "required": boolean
    }
  ]
}

Rules:
- Include every visible blank, line, checkbox, or signature space as a field.
- Use "textarea" for multi-line note areas, "select" only when explicit choices are printed.
- Use "checkbox" for single yes/no boxes. For a checkbox group with multiple options, emit one "select" field with options.
- Keys must be unique snake_case derived from the label.
- Do NOT include pre-printed instructional text as fields.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
    }
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
    }

    const { imageBase64 } = await req.json();
    if (!imageBase64) {
      return new Response(JSON.stringify({ error: "Missing imageBase64" }), { status: 400, headers: corsHeaders });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "AI gateway not configured" }), { status: 500, headers: corsHeaders });
    }

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${LOVABLE_API_KEY}` },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "You convert paper forms to JSON field schemas. Return ONLY valid JSON." },
          {
            role: "user",
            content: [
              { type: "text", text: PROMPT },
              { type: "image_url", image_url: { url: imageBase64.startsWith("data:") ? imageBase64 : `data:image/jpeg;base64,${imageBase64}` } },
            ],
          },
        ],
      }),
    });

    if (aiRes.status === 429) {
      return new Response(JSON.stringify({ error: "Rate limit — please try again in a moment." }), { status: 429, headers: corsHeaders });
    }
    if (aiRes.status === 402) {
      return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: corsHeaders });
    }
    if (!aiRes.ok) {
      const txt = await aiRes.text();
      return new Response(JSON.stringify({ error: "AI gateway error", detail: txt.slice(0, 500) }), { status: 502, headers: corsHeaders });
    }

    const aiJson = await aiRes.json();
    const raw = aiJson?.choices?.[0]?.message?.content ?? "";
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
    let template: any = null;
    try { template = JSON.parse(cleaned); } catch { /* fall through */ }

    if (!template?.fields?.length) {
      return new Response(JSON.stringify({ ok: false, error: "Could not detect fields on that form." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ ok: true, template }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: corsHeaders });
  }
});

// Zion's Caregivers — paper form OCR via Lovable AI Gemini vision
// Accepts {imageBase64, formType} and returns parsed JSON for review.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const PROMPTS: Record<string, string> = {
  hpc: `Extract every field from this Ohio DODD Homemaker Personal Care (HPC) Service Delivery Documentation form image.
Return STRICT JSON (no markdown, no prose):
{
  "individual_name": string|null,
  "individual_medicaid_number": string|null,
  "provider_name": string|null,
  "provider_number": string|null,
  "place_of_service": string|null,   // full street address as written on the form
  "isp_span": string|null,            // e.g. "01/01/2026 – 12/31/2026"
  "service_month": number|null,       // 1-12
  "year": number|null,                // 4-digit
  "supports_notes": string|null,      // "Supports in Plan — Duration/Frequency" row text
  "staff_initials": string|null,
  "days": [
    {
      "day": number,                  // day of month 1-31, only include days that have at least one time entry
      "shifts": [
        { "shift_number": number, "time_in": "HH:MM", "time_out": "HH:MM", "ratio": string|null }
      ],
      "units": number|null
    }
  ]
}
Use 24-hour HH:MM. If a cell is blank, omit that shift. Skip days with no times.`,

  transport: `Extract trip rows from this Transportation service delivery log image.
Return STRICT JSON:
{"trips":[
  {"date":"YYYY-MM-DD"|null,"plate":string|null,"origin":string,"destination":string,
   "odometer_start":number|null,"odometer_end":number|null,"miles":number|null,
   "passenger_keys":[number],"driver_initials":string|null}
],"passenger_key":[{"key":number,"name":string,"medicaid_number":string|null}]}`,
  mar: `Extract a Medication/Treatment Administration Record (MAR/TAR) from this image.
Return STRICT JSON (no markdown, no prose):
{
  "individual_name": string|null,
  "dob": string|null,                // YYYY-MM-DD
  "gender": string|null,
  "diagnosis": string|null,
  "allergies": string|null,
  "physician_name": string|null,
  "physician_phone": string|null,
  "diet": string|null,
  "dietary_instructions": string|null, // "Special dietary instructions (texture, bite size, positioning, etc.)"
  "month": number|null,              // 1-12
  "year": number|null,               // 4-digit
  "medications": [
    {
      "medication": string,
      "time_of_day": string|null,
      "purpose": string|null,
      "side_effects": string|null,
      "daily_initials": { "1": string, "2": string, ... }  // only days that have initials written; key is day-of-month as string
    }
  ],
  "vitals": {
    "temperature":    { "1": string, ... }|null,
    "pulse":          { "1": string, ... }|null,
    "respiration":    { "1": string, ... }|null,
    "blood_pressure": { "1": string, ... }|null,
    "weight":         { "1": string, ... }|null
  },
  "prn_entries": [
    { "date": "YYYY-MM-DD"|null, "hour": string|null, "initials": string|null,
      "medication": string|null, "reason": string|null, "result": string|null }
  ]
}
Only include daily_initials/vitals keys for days that actually have a value written. Omit empty rows. If a cell shows a circled initial (not given), still record it but append "(circle)".`,

};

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

    const { imageBase64, formType } = await req.json();
    if (!imageBase64 || !PROMPTS[formType]) {
      return new Response(JSON.stringify({ error: "Missing imageBase64 or invalid formType" }), { status: 400, headers: corsHeaders });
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
          { role: "system", content: "You are an OCR engine. Return ONLY valid JSON. No prose, no markdown fences." },
          {
            role: "user",
            content: [
              { type: "text", text: PROMPTS[formType] },
              { type: "image_url", image_url: { url: imageBase64.startsWith("data:") ? imageBase64 : `data:image/jpeg;base64,${imageBase64}` } },
            ],
          },
        ],
      }),
    });

    if (!aiRes.ok) {
      const txt = await aiRes.text();
      return new Response(JSON.stringify({ error: "AI gateway error", detail: txt.slice(0, 500) }), { status: 502, headers: corsHeaders });
    }
    const aiJson = await aiRes.json();
    const raw = aiJson?.choices?.[0]?.message?.content ?? "";
    // Strip code fences if present
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
    let parsed: unknown = null;
    try { parsed = JSON.parse(cleaned); } catch { /* fall through */ }

    return new Response(JSON.stringify({ ok: true, parsed, raw: parsed ? undefined : raw }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: corsHeaders });
  }
});

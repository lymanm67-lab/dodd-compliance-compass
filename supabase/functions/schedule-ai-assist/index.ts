// Schedule AI Assist — suggests shifts (assignments / coverage / fills) based on
// the agency's actual staff, templates, and current week's shifts. Proposals are
// returned to the client for human review; nothing is written here.
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface Proposal {
  staff_id: string | null;
  staff_name: string;
  shift_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM
  end_time: string;   // HH:MM
  role: string;
  location: string | null;
  rationale: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const prompt: string = String(body.prompt || "").slice(0, 2000);
    const weekStart: string = String(body.week_start || "").slice(0, 10);
    if (!prompt || !weekStart) {
      return new Response(JSON.stringify({ error: "prompt and week_start required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Pull agency-scoped data (RLS enforces user_id = auth.uid())
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    const weekEndStr = weekEnd.toISOString().slice(0, 10);

    const [staffRes, shiftsRes, templatesRes] = await Promise.all([
      supabase.from("schedule_staff")
        .select("id, name, role, max_hours_per_week, availability, rating, certifications")
        .eq("active", true),
      supabase.from("schedule_shifts")
        .select("staff_id, staff_name, shift_date, start_time, end_time, role, location, status")
        .gte("shift_date", weekStart).lte("shift_date", weekEndStr),
      supabase.from("schedule_shift_templates")
        .select("name, role, start_time, end_time, location, days_of_week"),
    ]);

    const staff = staffRes.data || [];
    const shifts = shiftsRes.data || [];
    const templates = templatesRes.data || [];

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "LOVABLE_API_KEY not configured" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const systemPrompt = `You are a scheduling assistant for a Home and Community-Based Services (HCBS) agency.

RULES (hard constraints — never violate):
- Only assign staff_id values that appear in the provided staff list.
- Never double-book the same staff member at overlapping times on the same day.
- Respect each staff member's max_hours_per_week. Flag (in rationale) if overtime is needed.
- Trainees / staff with role "Trainee" or marked pre-background-check are REMOTE ONLY — never assign them a client location. Use "Remote / LMS only — no client contact".
- Times use 24h HH:MM format. Dates use YYYY-MM-DD inside the requested week (${weekStart} to ${weekEndStr}).
- Use existing templates where they fit. You may also propose ad-hoc shifts.
- If the user asks to cover a callout, only propose staff whose availability includes that weekday and who are not already scheduled at that time.

Return ONLY a JSON object with this shape, no prose:
{
  "summary": "1-2 sentence plain-English summary of what you're proposing and why",
  "proposals": [
    { "staff_id": "uuid-or-null-for-open-shift", "staff_name": "Name or 'Open Shift'", "shift_date": "YYYY-MM-DD", "start_time": "HH:MM", "end_time": "HH:MM", "role": "DSP", "location": "Site name or null", "rationale": "Why this assignment" }
  ],
  "warnings": ["Any overtime, gaps, or risks the user should know about"]
}`;

    const userPrompt = `User request: ${prompt}

Week being scheduled: ${weekStart} (Sunday) through ${weekEndStr} (Saturday).

Available staff (${staff.length}):
${JSON.stringify(staff, null, 2)}

Existing shifts already scheduled this week (${shifts.length}):
${JSON.stringify(shifts, null, 2)}

Shift templates available (${templates.length}):
${JSON.stringify(templates, null, 2)}`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!aiRes.ok) {
      const errText = await aiRes.text();
      if (aiRes.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited — please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiRes.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Add credits in Workspace settings." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ error: `AI error: ${errText.slice(0, 300)}` }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await aiRes.json();
    const content = aiData.choices?.[0]?.message?.content || "{}";
    let parsed: { summary?: string; proposals?: Proposal[]; warnings?: string[] } = {};
    try { parsed = JSON.parse(content); } catch { parsed = {}; }

    // Defensive sanitation: only keep proposals whose staff_id (if set) belongs to this user.
    const validStaffIds = new Set(staff.map((s: { id: string }) => s.id));
    const sanitized = (parsed.proposals || []).filter(p =>
      !p.staff_id || validStaffIds.has(p.staff_id)
    ).slice(0, 50); // cap

    return new Response(JSON.stringify({
      summary: parsed.summary || "",
      proposals: sanitized,
      warnings: parsed.warnings || [],
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

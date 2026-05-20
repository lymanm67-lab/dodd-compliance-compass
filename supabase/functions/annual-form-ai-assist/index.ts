// Annual Form AI Assist — pre-fills narrative fields for annual compliance forms
// using the agency's actual data (MUI incidents, etc.) + Lovable AI.
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface Incident {
  category: string;
  occurred_at: string;
  individual_name: string | null;
  description?: string | null;
  action_taken?: string | null;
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
    const formKey: string = body.form_key || "mui_annual";
    const year: number = Number(body.year) || new Date().getFullYear();
    const agencyName: string = String(body.agency_name || "the agency").slice(0, 200);
    const countyName: string = String(body.county_name || "the county DD board").slice(0, 200);

    // Pull agency data scoped to this user
    const { data: incidents } = await supabase
      .from("mui_incidents")
      .select("category, occurred_at, individual_name, description, action_taken")
      .eq("user_id", user.id);

    const allIncidents = (incidents || []) as Incident[];
    const yearIncidents = allIncidents.filter(i => new Date(i.occurred_at).getFullYear() === year);
    const priorIncidents = allIncidents.filter(i => new Date(i.occurred_at).getFullYear() === year - 1);

    // Build aggregates for the prompt
    const catCounts = (arr: Incident[]) => {
      const m: Record<string, number> = {};
      arr.forEach(i => { m[i.category] = (m[i.category] || 0) + 1; });
      return Object.entries(m).sort((a, b) => b[1] - a[1]);
    };
    const indCounts = (arr: Incident[]) => {
      const m: Record<string, number> = {};
      arr.forEach(i => { if (i.individual_name) m[i.individual_name] = (m[i.individual_name] || 0) + 1; });
      return Object.entries(m).filter(([, c]) => c >= 3).sort((a, b) => b[1] - a[1]);
    };

    const summary = {
      year,
      total_year: yearIncidents.length,
      total_prior: priorIncidents.length,
      yoy_change: priorIncidents.length === 0 ? "n/a" : `${Math.round(((yearIncidents.length - priorIncidents.length) / priorIncidents.length) * 100)}%`,
      top_categories_year: catCounts(yearIncidents).slice(0, 5),
      top_categories_prior: catCounts(priorIncidents).slice(0, 5),
      high_frequency_individuals: indCounts(yearIncidents),
    };

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "AI not configured" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const systemPrompt = `You are a compliance writer for Ohio DODD-certified HCBS provider agencies. You draft the narrative sections of the annual MUI report submitted to county DD boards. Write in clear, professional, defensible language. Cite the actual numbers from the data. Never invent incidents that aren't in the data. If the data shows zero incidents, say so plainly and describe preventative measures already in place. Each section should be 2-4 sentences — concise enough for a county reviewer to read quickly.`;

    const userPrompt = `Agency: ${agencyName}
County Board: ${countyName}
Reporting Year: ${year}
Form: ${formKey}

ACTUAL DATA (from the agency's incident log):
- Total MUIs in ${year}: ${summary.total_year}
- Total MUIs in ${year - 1}: ${summary.total_prior}
- Year-over-year change: ${summary.yoy_change}
- Top categories ${year}: ${summary.top_categories_year.map(([c, n]) => `${c} (${n})`).join(", ") || "none"}
- Top categories ${year - 1}: ${summary.top_categories_prior.map(([c, n]) => `${c} (${n})`).join(", ") || "none"}
- Individuals with 3+ incidents this year: ${summary.high_frequency_individuals.map(([n, c]) => `${n} (${c})`).join(", ") || "none"}

Return a JSON object with exactly these five string fields, no other text:
{
  "trendsExplanation": "Explain any significant year-over-year increases/decreases or high-incident categories.",
  "agencyTrends": "Identify ${year} agency-wide trends or patterns (residence, region, program, shift).",
  "agencyActionPlans": "Describe ${year} action plans and preventative measures implemented.",
  "priorYearTrends": "Briefly summarize ${year - 1} agency-wide trends/patterns.",
  "priorYearEffectiveness": "Assess whether the ${year - 1} action plans were effective and why."
}`;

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
    let parsed: Record<string, string> = {};
    try { parsed = JSON.parse(content); } catch { parsed = {}; }

    return new Response(JSON.stringify({ fields: parsed, summary }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

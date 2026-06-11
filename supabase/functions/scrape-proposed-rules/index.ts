// Scrapes DODD proposed/upcoming administrative rule changes and inserts them
// into the dodd_changes table with status='upcoming'.
//
// Sources scraped:
//  - DODD "Rules in Development" page
//  - Register of Ohio search filtered to agency 5123 (DODD)
//
// Uses Firecrawl for HTML rendering + the Lovable AI Gateway (Gemini 2.5 Flash)
// for structured extraction via function calling.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ProposedChange {
  title: string;
  description: string;
  change_type: "new_rule" | "amendment" | "retiring" | "guidance" | "deadline";
  impact_level: "low" | "medium" | "high" | "critical";
  effective_date: string | null;
  comment_period_end: string | null;
  affected_areas: string[];
  oac_reference: string | null;
}

const SOURCES = [
  {
    url: "https://dodd.ohio.gov/forms-and-rules/rules-in-development",
    label: "DODD Rules in Development",
  },
  {
    url: "https://dodd.ohio.gov/about-us/news-and-events/all-news",
    label: "DODD News & Announcements",
  },
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const firecrawlKey =
      Deno.env.get("FIRECRAWL_API_KEY") || Deno.env.get("FIRECRAWL_API_KEY_1");
    const lovableKey = Deno.env.get("LOVABLE_API_KEY");
    if (!firecrawlKey) throw new Error("FIRECRAWL_API_KEY not configured");
    if (!lovableKey) throw new Error("LOVABLE_API_KEY not configured");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const allChanges: Array<ProposedChange & { source_url: string }> = [];
    const sourceResults: Array<{ url: string; chars: number; extracted: number }> = [];

    for (const src of SOURCES) {
      // 1. Scrape
      const scrapeResp = await fetch("https://api.firecrawl.dev/v1/scrape", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${firecrawlKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: src.url,
          formats: ["markdown"],
          onlyMainContent: true,
        }),
      });

      if (!scrapeResp.ok) {
        console.error(`Firecrawl error for ${src.url}:`, scrapeResp.status);
        sourceResults.push({ url: src.url, chars: 0, extracted: 0 });
        continue;
      }

      const scrapeData = await scrapeResp.json();
      const markdown: string =
        scrapeData?.data?.markdown || scrapeData?.markdown || "";

      if (!markdown || markdown.length < 200) {
        sourceResults.push({ url: src.url, chars: markdown.length, extracted: 0 });
        continue;
      }

      // Store raw content
      await supabase.from("dodd_content").upsert(
        {
          url: src.url,
          title: src.label,
          content: markdown,
          category: "proposed_rules",
          last_scraped: new Date().toISOString(),
        },
        { onConflict: "url" },
      );

      // 2. Extract structured proposed changes via AI
      const aiResp = await fetch(
        "https://ai.gateway.lovable.dev/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${lovableKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              {
                role: "system",
                content:
                  "You extract PROPOSED / UPCOMING Ohio DODD administrative rule changes (OAC 5123). Only return rules that are proposed, in development, filed for comment, or scheduled to take effect in the future. Ignore rules already in effect with no pending amendment.",
              },
              {
                role: "user",
                content: `Source: ${src.label} (${src.url})\n\nContent:\n${markdown.slice(0, 12000)}`,
              },
            ],
            tools: [
              {
                type: "function",
                function: {
                  name: "extract_proposed_changes",
                  description: "Extract proposed/upcoming DODD rule changes",
                  parameters: {
                    type: "object",
                    properties: {
                      changes: {
                        type: "array",
                        items: {
                          type: "object",
                          properties: {
                            title: { type: "string" },
                            description: { type: "string" },
                            change_type: {
                              type: "string",
                              enum: [
                                "new_rule",
                                "amendment",
                                "retiring",
                                "guidance",
                                "deadline",
                              ],
                            },
                            impact_level: {
                              type: "string",
                              enum: ["low", "medium", "high", "critical"],
                            },
                            effective_date: {
                              type: "string",
                              description: "YYYY-MM-DD or null",
                            },
                            comment_period_end: {
                              type: "string",
                              description: "YYYY-MM-DD or null",
                            },
                            affected_areas: {
                              type: "array",
                              items: { type: "string" },
                            },
                            oac_reference: { type: "string" },
                          },
                          required: [
                            "title",
                            "description",
                            "change_type",
                            "impact_level",
                            "affected_areas",
                          ],
                        },
                      },
                    },
                    required: ["changes"],
                  },
                },
              },
            ],
            tool_choice: {
              type: "function",
              function: { name: "extract_proposed_changes" },
            },
          }),
        },
      );

      if (!aiResp.ok) {
        console.error(`AI error for ${src.url}:`, aiResp.status, await aiResp.text());
        sourceResults.push({ url: src.url, chars: markdown.length, extracted: 0 });
        continue;
      }

      const aiData = await aiResp.json();
      const toolCall = aiData?.choices?.[0]?.message?.tool_calls?.[0];
      let extractedCount = 0;
      if (toolCall?.function?.arguments) {
        try {
          const parsed = JSON.parse(toolCall.function.arguments);
          if (Array.isArray(parsed.changes)) {
            for (const c of parsed.changes) {
              allChanges.push({ ...c, source_url: src.url });
              extractedCount++;
            }
          }
        } catch (e) {
          console.error("Parse error:", e);
        }
      }
      sourceResults.push({
        url: src.url,
        chars: markdown.length,
        extracted: extractedCount,
      });

      // gentle pacing
      await new Promise((r) => setTimeout(r, 400));
    }

    // 3. Insert non-duplicate changes as status='upcoming'
    let inserted = 0;
    for (const change of allChanges) {
      const { data: existing } = await supabase
        .from("dodd_changes")
        .select("id")
        .eq("title", change.title)
        .maybeSingle();

      if (existing) continue;

      const { error: insErr } = await supabase.from("dodd_changes").insert({
        title: change.title,
        description: change.description,
        change_type: change.change_type,
        impact_level: change.impact_level,
        effective_date: change.effective_date || null,
        affected_areas: change.affected_areas,
        oac_reference: change.oac_reference || null,
        source_url: change.source_url,
        status: "upcoming",
        is_featured:
          change.impact_level === "critical" || change.impact_level === "high",
        announcement_date: new Date().toISOString().split("T")[0],
      });

      if (insErr) {
        console.error("Insert error:", insErr);
      } else {
        inserted++;
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        sources: sourceResults,
        extracted: allChanges.length,
        inserted,
        lastScraped: new Date().toISOString(),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("scrape-proposed-rules error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});

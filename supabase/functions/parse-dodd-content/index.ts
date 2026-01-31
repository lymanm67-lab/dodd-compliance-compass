import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ExtractedChange {
  title: string;
  description: string;
  change_type: string;
  impact_level: string;
  effective_date: string | null;
  affected_areas: string[];
  oac_reference: string | null;
  source_url: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");

    if (!lovableApiKey) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch recent scraped content
    const { data: scrapedContent, error: fetchError } = await supabase
      .from("dodd_content")
      .select("*")
      .order("last_scraped", { ascending: false })
      .limit(10);

    if (fetchError) throw fetchError;

    if (!scrapedContent || scrapedContent.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No content to parse", parsed: 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const allExtractedChanges: ExtractedChange[] = [];

    // Process each scraped content
    for (const content of scrapedContent) {
      // Skip if content is too short or likely an error page
      if (!content.content || content.content.length < 200) continue;
      if (content.content.includes("404") && content.content.includes("Page not found")) continue;

      // Truncate content to avoid token limits
      const truncatedContent = content.content.slice(0, 8000);

      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${lovableApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            {
              role: "system",
              content: `You are an expert at analyzing Ohio Department of Developmental Disabilities (DODD) regulatory content and extracting actionable compliance information.

Analyze the provided content and extract any regulatory changes, rule updates, policy changes, or compliance requirements. Focus on:
- New rules or amendments
- Effective dates
- Provider requirements
- Training requirements
- Waiver changes
- Certification requirements

Only extract genuine regulatory information. If the content doesn't contain regulatory changes, return an empty array.`
            },
            {
              role: "user",
              content: `Analyze this DODD content from "${content.title}" (${content.category}) and extract any regulatory changes:\n\n${truncatedContent}`
            }
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "extract_regulatory_changes",
                description: "Extract regulatory changes from DODD content",
                parameters: {
                  type: "object",
                  properties: {
                    changes: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          title: { 
                            type: "string",
                            description: "Clear, concise title for the change"
                          },
                          description: { 
                            type: "string",
                            description: "Brief description of the change and its impact (1-2 sentences)"
                          },
                          change_type: { 
                            type: "string", 
                            enum: ["new_rule", "amendment", "retiring", "guidance", "deadline"],
                            description: "Type of regulatory change"
                          },
                          impact_level: { 
                            type: "string", 
                            enum: ["low", "medium", "high", "critical"],
                            description: "Impact level based on scope and urgency"
                          },
                          effective_date: { 
                            type: "string",
                            description: "Effective date in YYYY-MM-DD format, or null if unknown"
                          },
                          affected_areas: {
                            type: "array",
                            items: { type: "string" },
                            description: "Areas affected: providers, documentation, training, waivers, certification, etc."
                          },
                          oac_reference: {
                            type: "string",
                            description: "OAC rule reference if mentioned (e.g., OAC 5123-2-02)"
                          }
                        },
                        required: ["title", "description", "change_type", "impact_level", "affected_areas"]
                      }
                    }
                  },
                  required: ["changes"]
                }
              }
            }
          ],
          tool_choice: { type: "function", function: { name: "extract_regulatory_changes" } }
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          console.error("Rate limited, stopping");
          break;
        }
        console.error(`AI error for ${content.title}:`, response.status);
        continue;
      }

      const aiData = await response.json();
      const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
      
      if (toolCall?.function?.arguments) {
        try {
          const parsed = JSON.parse(toolCall.function.arguments);
          if (parsed.changes && Array.isArray(parsed.changes)) {
            for (const change of parsed.changes) {
              allExtractedChanges.push({
                ...change,
                source_url: content.url
              });
            }
          }
        } catch (parseError) {
          console.error("Failed to parse AI response:", parseError);
        }
      }

      // Rate limiting between requests
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    // Insert extracted changes into dodd_changes table
    let insertedCount = 0;
    for (const change of allExtractedChanges) {
      // Check for duplicates by title
      const { data: existing } = await supabase
        .from("dodd_changes")
        .select("id")
        .eq("title", change.title)
        .maybeSingle();

      if (!existing) {
        const { error: insertError } = await supabase
          .from("dodd_changes")
          .insert({
            title: change.title,
            description: change.description,
            change_type: change.change_type,
            impact_level: change.impact_level,
            effective_date: change.effective_date || null,
            affected_areas: change.affected_areas,
            oac_reference: change.oac_reference || null,
            source_url: change.source_url,
            status: "upcoming",
            is_featured: change.impact_level === "critical" || change.impact_level === "high",
            announcement_date: new Date().toISOString().split("T")[0],
          });

        if (insertError) {
          console.error("Insert error:", insertError);
        } else {
          insertedCount++;
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        extracted: allExtractedChanges.length,
        inserted: insertedCount,
        message: `Extracted ${allExtractedChanges.length} changes, inserted ${insertedCount} new entries`,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Parse error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

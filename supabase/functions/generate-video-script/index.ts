import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const COMPASS_TEMPLATES: Record<string, string> = {
  micro_training: `You are writing a 60-90 second micro training video script for DODD (Department of Developmental Disabilities) providers in Ohio. 
The script must be educational, practical, and directly actionable. Focus on one specific topic.
CRITICAL: Do NOT include any names, dates of birth, addresses, Social Security numbers, Medicaid IDs, or any other Protected Health Information. Use generic examples only (e.g., "the individual", "the provider").
Structure: Hook (5s) → Key Points (50-70s) → CTA (10s).`,

  policy_update: `You are writing a 60 second policy update brief for DODD providers.
Explain the policy change clearly, what it means for providers, and the action steps.
CRITICAL: No PHI. No specific individual or client references.
Structure: What Changed (15s) → Why It Matters (20s) → What To Do (20s) → Deadline/CTA (5s).`,

  evidence_walkthrough: `You are writing a 2 minute evidence pack walkthrough for DODD compliance.
Walk through what evidence is needed, how to organize it, and common pitfalls.
CRITICAL: No PHI. Use only generic examples.
Structure: Overview (15s) → Required Evidence Items (60s) → Organization Tips (30s) → Common Mistakes (15s).`,
};

const SACRED_TEMPLATES: Record<string, string> = {
  objection_short: `You are writing a 30-60 second PROOF objection response video script for Sacred Greeks Life.
Address a specific objection using the PROOF method. You MUST cite the provided internal content cards and scripture references.
Structure: State the Objection (5-10s) → PROOF Response (20-40s) → Scripture Reference (5-10s).
IMPORTANT: Every claim must be grounded in the provided source material. Do not make historical or theological claims without citation.`,

  mini_teaching: `You are writing a 2-3 minute PROOF mini teaching video for Sacred Greeks Life.
Teach a concept from the PROOF framework using the provided content cards and scripture.
Structure: Introduction (15s) → Teaching Point 1 (45s) → Teaching Point 2 (45s) → Application (30s) → CTA (15s).
IMPORTANT: All claims must be sourced from provided content cards or scripture references.`,

  conversation_prep: `You are writing a 60 second conversation preparation script for Sacred Greeks Life.
Prepare the viewer to have a specific conversation about faith using PROOF principles.
Structure: Scenario Setup (10s) → Key Talking Points (35s) → How to Listen (10s) → Encouragement (5s).`,

  devotional: `You are writing a 60 second weekly devotional video script for Sacred Greeks Life.
Provide a brief, encouraging devotional based on the provided scripture references.
Structure: Scripture Reading (10s) → Reflection (30s) → Application (15s) → Prayer/Closing (5s).`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { app, template, topic, audience, tone, notes, content_card_ids, scripture_refs } =
      await req.json();

    if (!app || !template || !topic) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: app, template, topic" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get template system prompt
    const templates = app === "compass" ? COMPASS_TEMPLATES : SACRED_TEMPLATES;
    const systemPrompt = templates[template];
    if (!systemPrompt) {
      return new Response(
        JSON.stringify({ error: `Unknown template: ${template}` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // For Sacred Greeks, fetch content cards for context
    let sourceContext = "";
    if (app === "sacred") {
      if (content_card_ids && content_card_ids.length > 0) {
        const { data: cards } = await supabase
          .from("sg_content_cards")
          .select("title, card_type, content, scripture_ref")
          .in("id", content_card_ids)
          .eq("approval_status", "approved");

        if (cards && cards.length > 0) {
          sourceContext +=
            "\n\nAPPROVED SOURCE MATERIAL:\n" +
            cards
              .map(
                (c: any) =>
                  `[${c.card_type}] ${c.title}: ${c.content}${c.scripture_ref ? ` (${c.scripture_ref})` : ""}`
              )
              .join("\n");
        }
      }

      if (scripture_refs && scripture_refs.length > 0) {
        sourceContext += "\n\nSCRIPTURE REFERENCES: " + scripture_refs.join(", ");
      }
    }

    // Build user prompt
    let userPrompt = `Topic: ${topic}`;
    if (audience) userPrompt += `\nTarget Audience: ${audience}`;
    if (tone) userPrompt += `\nTone: ${tone}`;
    if (notes) userPrompt += `\nAdditional Notes: ${notes}`;
    if (sourceContext) userPrompt += sourceContext;

    // Call Lovable AI
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const aiResponse = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "generate_video_script",
                description: "Generate a structured video script with scene plan",
                parameters: {
                  type: "object",
                  properties: {
                    title: { type: "string", description: "Video title" },
                    script: { type: "string", description: "Full narration script" },
                    scene_plan: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          scene_number: { type: "number" },
                          duration_seconds: { type: "number" },
                          narration: { type: "string" },
                          visual_description: { type: "string" },
                        },
                        required: ["scene_number", "duration_seconds", "narration", "visual_description"],
                        additionalProperties: false,
                      },
                    },
                    cta: { type: "string", description: "Call to action text" },
                    citations: {
                      type: "array",
                      items: { type: "string" },
                      description: "List of sources cited",
                    },
                  },
                  required: ["title", "script", "scene_plan", "cta"],
                  additionalProperties: false,
                },
              },
            },
          ],
          tool_choice: { type: "function", function: { name: "generate_video_script" } },
        }),
      }
    );

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: "AI rate limit exceeded, please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      console.error("AI gateway error:", aiResponse.status);
      return new Response(
        JSON.stringify({ error: "Script generation failed. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const aiData = await aiResponse.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall) {
      return new Response(
        JSON.stringify({ error: "AI did not generate a structured script. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const scriptData = JSON.parse(toolCall.function.arguments);

    // Audit log
    await supabase.from("video_audit_log").insert({
      user_id: user.id,
      action: "script_generated",
      details: { app, template, topic, has_citations: !!scriptData.citations?.length },
    });

    return new Response(JSON.stringify({ success: true, ...scriptData }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("generate-video-script error:", error);
    return new Response(
      JSON.stringify({ error: "Script generation failed. Please try again." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

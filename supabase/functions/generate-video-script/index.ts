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

const FOCUSOS_TEMPLATES: Record<string, string> = {
  sop_walkthrough: `You are writing a 60-90 second SOP walkthrough video script for FocusOS™, a DODD compliance platform.
Walk through a specific Standard Operating Procedure step by step. Reference the provided content cards for accuracy.
Structure: SOP Overview (10s) → Step-by-Step Walkthrough (40-60s) → Common Mistakes (10s) → CTA (5-10s).
IMPORTANT: All procedures must be grounded in provided content cards and OAC references. No PHI.`,

  checklist_review: `You are writing a 60 second checklist review video script for FocusOS™.
Review a compliance checklist item by item, explaining why each matters.
Structure: Checklist Introduction (10s) → Item Review (35s) → Tips (10s) → CTA (5s).
IMPORTANT: Reference provided content cards. No PHI.`,

  audit_prep: `You are writing a 2-3 minute audit preparation briefing video script for FocusOS™.
Prepare staff for an upcoming audit by covering what to expect, what evidence to have ready, and common pitfalls.
Structure: Audit Overview (20s) → Evidence Checklist (60s) → Common Findings (40s) → Action Items (20s) → CTA (10s).
IMPORTANT: All guidance must be sourced from provided content cards and OAC/ORC references. No PHI.`,

  staff_onboarding: `You are writing a 60 second staff onboarding clip for FocusOS™.
Introduce a key compliance concept to new DSPs or staff members in an approachable way.
Structure: Welcome (5s) → Key Concept (35s) → Why It Matters (15s) → Next Steps (5s).
IMPORTANT: Reference provided content cards. No PHI.`,

  policy_explainer: `You are writing a 2-3 minute policy explainer video script for FocusOS™.
Break down a specific DODD policy into plain language that frontline staff can understand and act on.
Structure: Policy Name & Purpose (15s) → Key Requirements (60s) → Real-World Application (40s) → Common Questions (20s) → CTA (10s).
IMPORTANT: Reference OAC/ORC codes. No PHI.`,

  incident_response: `You are writing a 90 second incident response training video script for FocusOS™.
Walk staff through proper incident reporting and response procedures.
Structure: Scenario Setup (10s) → Immediate Steps (30s) → Documentation Requirements (25s) → Reporting Chain (15s) → CTA (10s).
IMPORTANT: Use generic scenarios only. No PHI.`,

  client_rights: `You are writing a 60-90 second client rights overview video script for FocusOS™.
Educate staff on the fundamental rights of individuals receiving services.
Structure: Introduction (10s) → Key Rights (40-50s) → Staff Responsibilities (15s) → CTA (10s).
IMPORTANT: Reference OAC 5123. No PHI.`,

  med_admin: `You are writing a 2 minute medication administration training video script for FocusOS™.
Cover proper medication administration procedures for DSPs.
Structure: Safety First (10s) → The 6 Rights (40s) → Documentation (30s) → Error Reporting (15s) → CTA (10s).
IMPORTANT: Use generic medication examples only. No PHI.`,

  safety_drill: `You are writing a 90 second safety drill walkthrough video script for FocusOS™.
Guide staff through proper safety drill procedures (fire, tornado, evacuation).
Structure: Drill Type (10s) → Step-by-Step Procedure (40s) → Individual Considerations (20s) → Documentation (10s) → CTA (10s).
IMPORTANT: No PHI. Reference facility safety plans generically.`,

  supervisor_tip: `You are writing a 30-60 second supervisor quick tip video script for FocusOS™.
Deliver one actionable leadership or compliance tip for supervisors.
Structure: The Tip (10s) → Why It Works (15-25s) → How To Implement (10-15s) → CTA (5s).
IMPORTANT: Keep it concise and actionable. No PHI.`,

  documentation_guide: `You are writing a 2 minute documentation best practices video script for FocusOS™.
Teach staff how to write compliant, audit-ready documentation.
Structure: Why Documentation Matters (15s) → Do's and Don'ts (40s) → Examples (30s) → Common Audit Findings (20s) → CTA (10s).
IMPORTANT: Use generic examples only. No PHI.`,

  evv_training: `You are writing a 60-90 second EVV system training video script for FocusOS™.
Train staff on proper Electronic Visit Verification procedures.
Structure: What is EVV (10s) → Clock In/Out Process (30s) → Common Errors (20s) → Compliance Requirements (15s) → CTA (10s).
IMPORTANT: Reference Ohio EVV requirements. No PHI.`,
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
    const templates = app === "compass" ? COMPASS_TEMPLATES : FOCUSOS_TEMPLATES;
    const systemPrompt = templates[template];
    if (!systemPrompt) {
      return new Response(
        JSON.stringify({ error: `Unknown template: ${template}` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // For FocusOS, fetch content cards for context
    let sourceContext = "";
    if (app === "focusos") {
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
            { role: "system", content: systemPrompt + "\n\nIMPORTANT: All output text (title, script, narration, CTA, visual descriptions) MUST be written in English. Do not use any other language." },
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
    console.log("AI response structure:", JSON.stringify({
      hasChoices: !!aiData.choices,
      finishReason: aiData.choices?.[0]?.finish_reason,
      hasToolCalls: !!aiData.choices?.[0]?.message?.tool_calls,
      hasContent: !!aiData.choices?.[0]?.message?.content,
    }));

    let scriptData: any;
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];

    if (toolCall) {
      scriptData = JSON.parse(toolCall.function.arguments);
    } else {
      // Fallback: try to extract JSON from content
      const content = aiData.choices?.[0]?.message?.content || "";
      console.log("No tool_calls, attempting content extraction. Content length:", content.length);
      
      // Try to find JSON in the content
      let jsonStr = content;
      // Strip markdown code blocks
      const codeBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (codeBlockMatch) {
        jsonStr = codeBlockMatch[1].trim();
      }
      
      try {
        const parsed = JSON.parse(jsonStr);
        if (parsed.title && parsed.script && parsed.scene_plan) {
          scriptData = parsed;
        }
      } catch {
        // Try to find JSON object in text
        const objMatch = content.match(/\{[\s\S]*"title"[\s\S]*"script"[\s\S]*"scene_plan"[\s\S]*\}/);
        if (objMatch) {
          try {
            scriptData = JSON.parse(objMatch[0]);
          } catch {
            console.error("Failed to parse extracted JSON");
          }
        }
      }

      if (!scriptData) {
        return new Response(
          JSON.stringify({ error: "AI did not generate a structured script. Please try again." }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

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

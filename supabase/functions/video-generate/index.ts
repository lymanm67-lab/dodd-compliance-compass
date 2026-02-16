import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// PHI patterns to block for Compliance Compass
const PHI_PATTERNS = [
  /\b\d{3}-\d{2}-\d{4}\b/, // SSN
  /\b\d{9,12}\b/, // Medicaid/Medicare IDs
  /\b(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/\d{4}\b/, // DOB MM/DD/YYYY
  /\b(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])-\d{4}\b/, // DOB MM-DD-YYYY
  /\b\d{5}(-\d{4})?\b/, // ZIP codes (5 or 9 digit)
  /\b[A-Z]{2}\d{6,10}\b/i, // State ID patterns
];

const PHI_KEYWORDS = [
  "medicaid id",
  "medicare id",
  "social security",
  "ssn",
  "date of birth",
  "dob",
  "patient name",
  "client name",
  "individual name",
];

function containsPHI(text: string): { hasPHI: boolean; matches: string[] } {
  const matches: string[] = [];
  const lower = text.toLowerCase();

  for (const pattern of PHI_PATTERNS) {
    const match = text.match(pattern);
    if (match) matches.push(`Pattern: ${match[0]}`);
  }

  for (const keyword of PHI_KEYWORDS) {
    if (lower.includes(keyword)) matches.push(`Keyword: "${keyword}"`);
  }

  return { hasPHI: matches.length > 0, matches };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Auth check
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

    const body = await req.json();
    const {
      app,
      template,
      title,
      script,
      scene_plan,
      duration_seconds,
      aspect_ratio,
      tone,
      audience,
      cta,
      notes,
      content_card_ids,
      scripture_refs,
    } = body;

    // Validate required fields
    if (!app || !template || !title || !script) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: app, template, title, script" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // PHI guardrail for Compliance Compass
    if (app === "compass") {
      const allText = [title, script, scene_plan, notes, cta].filter(Boolean).join(" ");
      const phiCheck = containsPHI(allText);
      if (phiCheck.hasPHI) {
        // Log the sanitization warning
        await supabase.from("video_audit_log").insert({
          user_id: user.id,
          action: "phi_blocked",
          details: {
            app,
            template,
            title,
            phi_matches: phiCheck.matches,
          },
        });

        return new Response(
          JSON.stringify({
            error: "PHI detected in content",
            message:
              "Your content contains potential Protected Health Information. Please remove all names, dates of birth, Medicaid/Medicare IDs, SSNs, and addresses before generating a video.",
            phi_matches: phiCheck.matches,
          }),
          { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Source grounding check for Sacred Greeks
    if (app === "sacred") {
      if ((!content_card_ids || content_card_ids.length === 0) && (!scripture_refs || scripture_refs.length === 0)) {
        return new Response(
          JSON.stringify({
            error: "Source grounding required",
            message:
              "Sacred Greeks videos must cite at least one internal content card (Objection Card, PROOF lesson) or scripture reference.",
          }),
          { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Verify content cards are approved
      if (content_card_ids && content_card_ids.length > 0) {
        const { data: cards, error: cardsError } = await supabase
          .from("sg_content_cards")
          .select("id, approval_status, title")
          .in("id", content_card_ids);

        if (cardsError) throw cardsError;

        const unapproved = (cards || []).filter((c: any) => c.approval_status !== "approved");
        if (unapproved.length > 0) {
          await supabase.from("video_audit_log").insert({
            user_id: user.id,
            action: "source_blocked",
            details: {
              app,
              template,
              title,
              unapproved_cards: unapproved.map((c: any) => ({ id: c.id, title: c.title, status: c.approval_status })),
            },
          });

          return new Response(
            JSON.stringify({
              error: "Unapproved content cards",
              message: "Some referenced content cards are not yet approved. Please get admin approval first.",
              unapproved_cards: unapproved,
            }),
            { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }
    }

    // Create video request record
    const { data: videoRequest, error: reqError } = await supabase
      .from("video_requests")
      .insert({
        user_id: user.id,
        app,
        template,
        title,
        script,
        scene_plan: scene_plan || null,
        duration_seconds: duration_seconds || 60,
        aspect_ratio: aspect_ratio || "16:9",
        tone: tone || null,
        audience: audience || null,
        cta: cta || null,
        notes: notes || null,
        content_card_ids: content_card_ids || null,
        scripture_refs: scripture_refs || null,
      })
      .select()
      .single();

    if (reqError) throw reqError;

    // Call Runway API
    const RUNWAY_API_KEY = Deno.env.get("RUNWAY_API_KEY");
    if (!RUNWAY_API_KEY) {
      throw new Error("RUNWAY_API_KEY is not configured");
    }

    // Build prompt from script (first 500 chars for Runway text_to_video)
    const videoPrompt = script.substring(0, 500);

    const runwayResponse = await fetch("https://api.dev.runwayml.com/v1/text_to_video", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RUNWAY_API_KEY}`,
        "Content-Type": "application/json",
        "X-Runway-Version": "2024-11-06",
      },
      body: JSON.stringify({
        model: "gen4_turbo",
        ratio: aspect_ratio === "9:16" ? "720:1280" : "1280:720",
        duration: Math.min(duration_seconds || 10, 10),
        text_prompt: videoPrompt,
      }),
    });

    if (!runwayResponse.ok) {
      const errorText = await runwayResponse.text();
      console.error("Runway API error:", runwayResponse.status, errorText);

      // Update request status
      await supabase
        .from("video_requests")
        .update({ status: "failed" })
        .eq("id", videoRequest.id);

      await supabase.from("video_audit_log").insert({
        user_id: user.id,
        action: "generation_failed",
        video_request_id: videoRequest.id,
        details: { provider: "runway", status: runwayResponse.status },
      });

      return new Response(
        JSON.stringify({ error: "Video generation failed to start. Please try again." }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const runwayData = await runwayResponse.json();
    const taskId = runwayData.id;

    // Create job record
    const { data: job, error: jobError } = await supabase
      .from("video_jobs")
      .insert({
        video_request_id: videoRequest.id,
        user_id: user.id,
        provider: "runway",
        provider_task_id: taskId,
        status: "queued",
        provider_config: {
          model: "gen4_turbo",
          ratio: aspect_ratio === "9:16" ? "720:1280" : "1280:720",
          duration: Math.min(duration_seconds || 10, 10),
        },
      })
      .select()
      .single();

    if (jobError) throw jobError;

    // Update request status
    await supabase
      .from("video_requests")
      .update({ status: "processing" })
      .eq("id", videoRequest.id);

    // Audit log
    await supabase.from("video_audit_log").insert({
      user_id: user.id,
      action: "generation_started",
      video_request_id: videoRequest.id,
      video_job_id: job.id,
      details: { provider: "runway", task_id: taskId, app, template },
    });

    return new Response(
      JSON.stringify({
        success: true,
        video_request_id: videoRequest.id,
        job_id: job.id,
        provider_task_id: taskId,
        status: "queued",
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("video-generate error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: "Video generation failed. Please try again." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

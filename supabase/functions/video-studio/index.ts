import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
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

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { action } = body;

    if (action !== "generate_video") {
      return new Response(JSON.stringify({ error: "Unknown action" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const {
      title, script, scene_plan, aspect_ratio, duration_seconds,
      model_id, app, template, tone, audience, cta, notes,
      output_width, output_height,
    } = body;

    if (!script || !title) {
      return new Response(JSON.stringify({ error: "Missing required fields: title, script" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
    if (!REPLICATE_API_TOKEN) {
      return new Response(JSON.stringify({ error: "REPLICATE_API_TOKEN is not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Use service role for DB writes
    const supabaseAdmin = createClient(
      supabaseUrl,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Create video request record
    const { data: videoRequest, error: reqError } = await supabaseAdmin
      .from("video_requests")
      .insert({
        user_id: user.id,
        app: app || "focusos",
        template: template || "custom",
        title,
        script,
        scene_plan: scene_plan || null,
        duration_seconds: duration_seconds || 60,
        aspect_ratio: aspect_ratio || "16:9",
        tone: tone || null,
        audience: audience || null,
        cta: cta || null,
        notes: notes || null,
        status: "processing",
        version: 1,
      })
      .select()
      .single();

    if (reqError) throw reqError;

    // Build webhook URL for Replicate to call when done
    const webhookUrl = `${supabaseUrl}/functions/v1/video-webhook`;

    // Call Replicate with Wan 2.1 (or specified model)
    const replicateModel = model_id || "wavespeedai/wan-2.1-t2v-480p";
    const input: Record<string, unknown> = {
      prompt: script.substring(0, 1000),
    };

    // Model-specific params for wavespeedai/wan-2.1-t2v-480p
    if (replicateModel.includes("wan")) {
      input.aspect_ratio = aspect_ratio || "16:9";
      input.num_frames = 81;
      input.frames_per_second = 16;
    }

    const apiUrl = `https://api.replicate.com/v1/models/${replicateModel}/predictions`;
    console.log("Replicate request:", { apiUrl, input, replicateModel });

    // Retry with backoff for rate limits
    let predictionData: any = null;
    const maxRetries = 3;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const requestBody = JSON.stringify({
          input,
          webhook: webhookUrl,
          webhook_events_filter: ["completed"],
        });
      console.log("Replicate request URL:", apiUrl);
      console.log("Replicate request body:", requestBody);
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${REPLICATE_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: requestBody,
      });

      if (response.status === 429 && attempt < maxRetries) {
        const waitTime = Math.pow(2, attempt + 1) * 1000;
        console.log(`Replicate 429, retrying in ${waitTime / 1000}s...`);
        await new Promise(r => setTimeout(r, waitTime));
        continue;
      }

      if (!response.ok) {
        const errText = await response.text();
        console.error("Replicate error:", response.status, errText);
        await supabaseAdmin.from("video_requests")
          .update({ status: "failed" })
          .eq("id", videoRequest.id);
        return new Response(JSON.stringify({ error: `Replicate API error: ${response.status}`, details: errText }), {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      predictionData = await response.json();
      break;
    }

    if (!predictionData) {
      await supabaseAdmin.from("video_requests")
        .update({ status: "failed" })
        .eq("id", videoRequest.id);
      return new Response(JSON.stringify({ error: "Replicate rate limited, try again later" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Store provider_job_id on the request
    await supabaseAdmin.from("video_requests")
      .update({ provider_job_id: predictionData.id })
      .eq("id", videoRequest.id);

    // Create job record
    await supabaseAdmin.from("video_jobs").insert({
      request_id: videoRequest.id,
      user_id: user.id,
      provider: "replicate",
      provider_task_id: predictionData.id,
      status: "queued",
      metadata: { model: replicateModel, prediction_id: predictionData.id },
    });

    return new Response(JSON.stringify({
      success: true,
      video_request_id: videoRequest.id,
      provider_job_id: predictionData.id,
      status: "processing",
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("video-studio error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// ── InVideo AI API ─────────────────────────────────────────────────────
async function createInVideoVideo(params: {
  script: string;
  title: string;
  aspect_ratio?: string;
  duration_seconds?: number;
}): Promise<{ job_id: string; status: string }> {
  const INVIDEO_API_KEY = Deno.env.get("INVIDEO_API_KEY");
  if (!INVIDEO_API_KEY) throw new Error("INVIDEO_API_KEY is not configured");

  const response = await fetch("https://api.invideo.io/v1/videos", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${INVIDEO_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt: params.script,
      title: params.title,
      aspect_ratio: params.aspect_ratio || "16:9",
      duration: params.duration_seconds || 60,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("InVideo API error:", response.status, errText);
    throw new Error(`InVideo API error: ${response.status} - ${errText}`);
  }

  const data = await response.json();
  console.log("InVideo response:", JSON.stringify(data));
  return { job_id: data.id || data.job_id, status: "processing" };
}

// ── Replicate API ──────────────────────────────────────────────────────
async function createReplicatePrediction(params: {
  script: string;
  aspect_ratio?: string;
  webhookUrl: string;
  model_id?: string;
}): Promise<{ prediction_id: string; model: string }> {
  const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
  if (!REPLICATE_API_TOKEN) throw new Error("REPLICATE_API_TOKEN is not configured");

  const input: Record<string, unknown> = {
    prompt: params.script.substring(0, 1000),
    num_frames: 81,
    frames_per_second: 16,
    sample_steps: 30,
  };

  // Map aspect ratio to size for 480p model
  const arToSize: Record<string, string> = {
    "16:9": "832*480",
    "9:16": "480*832",
    "1:1": "640*640",
  };
  input.size = arToSize[params.aspect_ratio || "16:9"] || "832*480";

  // Use the predictions endpoint (not models endpoint)
  const apiUrl = "https://api.replicate.com/v1/predictions";
  const replicateModel = params.model_id || "wavespeedai/wan-2.1-t2v-480p";

  console.log("Replicate request:", { apiUrl, input, replicateModel });

  // Retry with backoff for rate limits
  const maxRetries = 3;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const requestBody = JSON.stringify({
      model: replicateModel,
      input,
      webhook: params.webhookUrl,
      webhook_events_filter: ["completed"],
    });

    console.log("Replicate attempt:", attempt, "body:", requestBody);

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
      await new Promise((r) => setTimeout(r, waitTime));
      continue;
    }

    if (!response.ok) {
      const errText = await response.text();
      console.error("Replicate error:", response.status, errText);
      throw new Error(`Replicate API error: ${response.status}`);
    }

    const data = await response.json();
    return { prediction_id: data.id, model: replicateModel };
  }

  throw new Error("Replicate rate limited after retries");
}

// ── Main handler ───────────────────────────────────────────────────────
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

    const body = await req.json();
    const { action, provider } = body;

    if (action !== "generate_video") {
      return new Response(JSON.stringify({ error: "Unknown action" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const {
      title, script, scene_plan, aspect_ratio, duration_seconds,
      model_id, app, template, tone, audience, cta, notes,
    } = body;

    if (!script || !title) {
      return new Response(JSON.stringify({ error: "Missing required fields: title, script" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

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

    const selectedProvider = provider || "replicate";

    // ── InVideo AI path ──
    if (selectedProvider === "invideo") {
      try {
        const result = await createInVideoVideo({
          script, title, aspect_ratio, duration_seconds,
        });

        await supabaseAdmin.from("video_requests")
          .update({ provider_job_id: result.job_id })
          .eq("id", videoRequest.id);

        await supabaseAdmin.from("video_jobs").insert({
          request_id: videoRequest.id,
          user_id: user.id,
          provider: "invideo",
          provider_task_id: result.job_id,
          status: "queued",
          metadata: { provider: "invideo" },
        });

        return new Response(JSON.stringify({
          success: true,
          video_request_id: videoRequest.id,
          provider_job_id: result.job_id,
          provider: "invideo",
          status: "processing",
        }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "InVideo error";
        console.error("InVideo error:", msg);
        await supabaseAdmin.from("video_requests")
          .update({ status: "failed" })
          .eq("id", videoRequest.id);
        return new Response(JSON.stringify({ error: msg }), {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // ── Replicate / Wan 2.1 path ──
    try {
      const webhookUrl = `${supabaseUrl}/functions/v1/video-webhook`;
      const result = await createReplicatePrediction({
        script, aspect_ratio, webhookUrl, model_id,
      });

      await supabaseAdmin.from("video_requests")
        .update({ provider_job_id: result.prediction_id })
        .eq("id", videoRequest.id);

      await supabaseAdmin.from("video_jobs").insert({
        request_id: videoRequest.id,
        user_id: user.id,
        provider: "replicate",
        provider_task_id: result.prediction_id,
        status: "queued",
        metadata: { model: result.model, prediction_id: result.prediction_id },
      });

      return new Response(JSON.stringify({
        success: true,
        video_request_id: videoRequest.id,
        provider_job_id: result.prediction_id,
        provider: "replicate",
        status: "processing",
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Replicate error";
      await supabaseAdmin.from("video_requests")
        .update({ status: "failed" })
        .eq("id", videoRequest.id);
      return new Response(JSON.stringify({ error: msg }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  } catch (error: unknown) {
    console.error("video-studio error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

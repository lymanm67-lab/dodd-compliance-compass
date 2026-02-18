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

  const VERSION = "b3df1feb8db886879d3aa1b1bad481c3ca52034990b8faaee716d76e39d5287f";

  const input: Record<string, unknown> = {
    prompt: params.script.substring(0, 1000),
    num_frames: 81,
    frames_per_second: 16,
    sample_steps: 30,
    aspect_ratio: params.aspect_ratio || "16:9",
  };

  const apiUrl = "https://api.replicate.com/v1/predictions";
  const replicateModel = "wavespeedai/wan-2.1-t2v-480p";

  console.log("Replicate request:", { apiUrl, input, version: VERSION });

  const maxRetries = 3;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const requestBody = JSON.stringify({
      version: VERSION,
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

// ── LTX-2 API ──────────────────────────────────────────────────────────
async function createLtxVideo(params: {
  script: string;
  aspect_ratio?: string;
  duration_seconds?: number;
  resolution?: string;
}): Promise<{ video_url: string }> {
  const LTX_API_KEY = Deno.env.get("LTX_API_KEY");
  if (!LTX_API_KEY) throw new Error("LTX_API_KEY is not configured");

  // LTX direct API uses pixel dimensions: "1920x1080", "2560x1440"
  // Duration must be 6, 8, or 10 seconds for ltx-2-pro
  const resolution = "1920x1080";

  // Snap duration to nearest valid value: 6, 8, or 10
  const rawDur = params.duration_seconds || 6;
  const validDurations = [6, 8, 10];
  const duration = validDurations.reduce((prev, curr) =>
    Math.abs(curr - rawDur) < Math.abs(prev - rawDur) ? curr : prev
  );

  const body = {
    prompt: params.script.substring(0, 5000),
    model: "ltx-2-pro",
    duration,
    resolution,
  };

  console.log("LTX request:", JSON.stringify(body));

  // Retry with exponential backoff for 429 (concurrency limit)
  const MAX_RETRIES = 4;
  let response: Response | null = null;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    response = await fetch("https://api.ltx.video/v1/text-to-video", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LTX_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (response.status === 429 && attempt < MAX_RETRIES) {
      const delay = Math.pow(2, attempt) * 2000 + Math.random() * 1000; // 2s, 4s, 8s, 16s + jitter
      console.log(`LTX 429 rate limit, retry ${attempt + 1}/${MAX_RETRIES} after ${Math.round(delay)}ms`);
      await new Promise(r => setTimeout(r, delay));
      continue;
    }

    if (!response.ok) {
      const errText = await response.text();
      console.error("LTX API error:", response.status, errText);
      throw new Error(`LTX API error: ${response.status} - ${errText}`);
    }
    break;
  }

  if (!response || !response.ok) {
    throw new Error("LTX API failed after retries");
  }

  // LTX returns video directly as binary — check content type
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    // Async response with job ID
    const data = await response.json();
    console.log("LTX JSON response:", JSON.stringify(data));
    return { video_url: data.url || data.video_url || data.output };
  }

  // Synchronous binary response — upload to storage
  const videoBuffer = await response.arrayBuffer();
  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );
  const fileName = `ltx-${Date.now()}.mp4`;
  const storagePath = `ltx-outputs/${fileName}`;

  const { error: uploadErr } = await supabaseAdmin.storage
    .from("video-assets")
    .upload(storagePath, new Uint8Array(videoBuffer), {
      contentType: "video/mp4",
      upsert: true,
    });

  if (uploadErr) {
    console.error("Storage upload error:", uploadErr);
    throw new Error("Failed to upload LTX video to storage");
  }

  const { data: signedData } = await supabaseAdmin.storage
    .from("video-assets")
    .createSignedUrl(storagePath, 7 * 24 * 3600); // 7 days

  return { video_url: signedData?.signedUrl || storagePath };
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

    // ── LTX-2 path ──
    if (selectedProvider === "ltx") {
      try {
        const result = await createLtxVideo({
          script, aspect_ratio, duration_seconds,
        });

        await supabaseAdmin.from("video_requests")
          .update({
            status: "completed",
            output_url: result.video_url,
            provider_job_id: `ltx-${Date.now()}`,
          })
          .eq("id", videoRequest.id);

        await supabaseAdmin.from("video_jobs").insert({
          request_id: videoRequest.id,
          user_id: user.id,
          provider: "ltx",
          provider_task_id: `ltx-${Date.now()}`,
          status: "completed",
          output_url: result.video_url,
          metadata: { provider: "ltx", model: "ltx-2-pro" },
        });

        return new Response(JSON.stringify({
          success: true,
          video_request_id: videoRequest.id,
          provider: "ltx",
          status: "completed",
          output_url: result.video_url,
        }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "LTX error";
        console.error("LTX error:", msg);
        await supabaseAdmin.from("video_requests")
          .update({ status: "failed" })
          .eq("id", videoRequest.id);
        return new Response(JSON.stringify({ error: msg }), {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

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

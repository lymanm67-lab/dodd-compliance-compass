import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// PHI patterns to block for Compliance Compass
const PHI_PATTERNS = [
  /\b\d{3}-\d{2}-\d{4}\b/,
  /\b\d{9,12}\b/,
  /\b(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/\d{4}\b/,
  /\b(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])-\d{4}\b/,
  /\b\d{5}(-\d{4})?\b/,
  /\b[A-Z]{2}\d{6,10}\b/i,
];

const PHI_KEYWORDS = [
  "medicaid id", "medicare id", "social security", "ssn",
  "date of birth", "dob", "patient name", "client name", "individual name",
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

// ── Provider adapters ──────────────────────────────────────────────────

interface ProviderResult {
  taskId: string;
  providerConfig: Record<string, unknown>;
}

// ── ShotStack provider ────────────────────────────────────────────────

async function callShotstack(params: {
  prompt: string;
  aspect_ratio: string;
  duration_seconds: number;
  scene_plan?: any;
  title?: string;
  image_url?: string;
  output_width?: number;
  output_height?: number;
}): Promise<ProviderResult> {
  const SHOTSTACK_API_KEY = Deno.env.get("SHOTSTACK_API_KEY");
  if (!SHOTSTACK_API_KEY) throw new Error("SHOTSTACK_API_KEY is not configured");

  const scenes = params.scene_plan || [];
  const clips: any[] = [];
  let currentStart = 0;

  if (Array.isArray(scenes) && scenes.length > 0) {
    for (const scene of scenes) {
      const durationSec = parseInt(scene.duration_seconds || scene.duration) || 5;
      const clip: any = {
        asset: {
          type: "html",
          html: `<div style="padding:40px;color:white;font-family:sans-serif;font-size:36px;text-align:center;background:linear-gradient(135deg,#1a1a2e,#16213e);width:100%;height:100%;display:flex;align-items:center;justify-content:center;"><div>${scene.visual_description || scene.narration || ""}</div></div>`,
          width: params.aspect_ratio === "9:16" ? 720 : 1280,
          height: params.aspect_ratio === "9:16" ? 1280 : 720,
        },
        start: currentStart,
        length: durationSec,
        effect: "zoomIn",
      };
      clips.push(clip);
      currentStart += durationSec;
    }
  } else {
    // Fallback: single title card from script
    clips.push({
      asset: {
        type: "html",
        html: `<div style="padding:40px;color:white;font-family:sans-serif;font-size:32px;text-align:center;background:linear-gradient(135deg,#1a1a2e,#16213e);width:100%;height:100%;display:flex;align-items:center;justify-content:center;"><div>${(params.title || params.prompt).slice(0, 200)}</div></div>`,
        width: params.aspect_ratio === "9:16" ? 720 : 1280,
        height: params.aspect_ratio === "9:16" ? 1280 : 720,
      },
      start: 0,
      length: params.duration_seconds || 10,
      effect: "zoomIn",
    });
  }

  // If an input image is provided, use it as background for single-clip
  if (params.image_url && clips.length <= 1) {
    clips[0] = {
      asset: { type: "image", src: params.image_url },
      start: 0,
      length: params.duration_seconds || 10,
      fit: "cover",
      effect: "slowZoomIn",
    };
  }

  const editPayload = {
    timeline: {
      background: "#000000",
      tracks: [{ clips }],
    },
    output: {
      format: "mp4",
      resolution: (params.output_width || 1920) >= 1920 ? "hd" : "sd",
      size: {
        width: params.output_width || (params.aspect_ratio === "9:16" ? 720 : 1920),
        height: params.output_height || (params.aspect_ratio === "9:16" ? 1280 : 1080),
      },
    },
  };

  const shotStackEnv = Deno.env.get("SHOTSTACK_ENV") || "stage"; // "stage" = free sandbox, "v1" = production
  const response = await fetch(`https://api.shotstack.io/${shotStackEnv}/render`, {
    method: "POST",
    headers: {
      "x-api-key": SHOTSTACK_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(editPayload),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("ShotStack API error:", response.status, errText);
    throw new Error(`ShotStack API error: ${response.status}`);
  }

  const data = await response.json();
  const renderId = data.response?.id;
  if (!renderId) throw new Error("ShotStack did not return a render ID");

  return {
    taskId: renderId,
    providerConfig: {
      provider: "shotstack",
      mode: params.image_url ? "image_to_video" : "template",
      scene_count: clips.length,
    },
  };
}

async function callRunway(params: {
  prompt: string;
  aspect_ratio: string;
  duration_seconds: number;
  image_url?: string;
}): Promise<ProviderResult> {
  const RUNWAY_API_KEY = Deno.env.get("RUNWAY_API_KEY");
  if (!RUNWAY_API_KEY) throw new Error("RUNWAY_API_KEY is not configured");

  const isImageToVideo = !!params.image_url;
  const endpoint = isImageToVideo
    ? "https://api.dev.runwayml.com/v1/image_to_video"
    : "https://api.dev.runwayml.com/v1/text_to_video";

  const body: Record<string, unknown> = {
    model: "gen4.5",
    ratio: params.aspect_ratio === "9:16" ? "720:1280" : "1280:720",
    duration: Math.min(params.duration_seconds || 10, 10),
  };

  if (isImageToVideo) {
    body.image = params.image_url;
    body.text_prompt = params.prompt.substring(0, 500);
  } else {
    body.text_prompt = params.prompt.substring(0, 500);
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RUNWAY_API_KEY}`,
      "Content-Type": "application/json",
      "X-Runway-Version": "2024-11-06",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Runway API error:", response.status, errorText);
    throw new Error(`Runway API error: ${response.status}`);
  }

  const data = await response.json();
  return {
    taskId: data.id,
    providerConfig: {
      model: "gen4.5",
      mode: isImageToVideo ? "image_to_video" : "text_to_video",
      ratio: params.aspect_ratio === "9:16" ? "720:1280" : "1280:720",
      duration: Math.min(params.duration_seconds || 10, 10),
    },
  };
}

async function callReplicate(params: {
  prompt: string;
  aspect_ratio: string;
  duration_seconds: number;
  model_id?: string;
  image_url?: string;
}): Promise<ProviderResult> {
  const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
  if (!REPLICATE_API_TOKEN) throw new Error("REPLICATE_API_TOKEN is not configured");

  const isImageToVideo = !!params.image_url;
  // Use stable-video-diffusion for image-to-video, otherwise default model
  const modelId = isImageToVideo
    ? "stability-ai/stable-video-diffusion"
    : (params.model_id || "luma/ray");

  const input: Record<string, unknown> = {
    prompt: params.prompt.substring(0, 1000),
  };

  if (isImageToVideo) {
    input.input_image = params.image_url;
  }

  if (modelId === "minimax/video-01" && !isImageToVideo) {
    input.prompt_optimizer = true;
  }
  if (modelId === "luma/ray" && !isImageToVideo) {
    input.loop = false;
  }

  // Retry with backoff for rate limits (429)
  // Official models use /v1/models/{owner}/{name}/predictions
  const apiUrl = `https://api.replicate.com/v1/models/${modelId}/predictions`;
  const maxRetries = 4;
  let lastError = "";
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${REPLICATE_API_TOKEN}`,
        "Content-Type": "application/json",
        "Prefer": "respond-async",
      },
      body: JSON.stringify({ input }),
    });

    if (response.status === 429) {
      const errorText = await response.text();
      const retryAfter = parseInt(errorText.match(/"retry_after":\s*(\d+)/)?.[1] || "5");
      const waitTime = Math.max(retryAfter, 3) * 1000;
      console.log(`Replicate 429 — attempt ${attempt + 1}/${maxRetries + 1}, waiting ${waitTime / 1000}s`);
      lastError = errorText;
      if (attempt < maxRetries) {
        await new Promise(r => setTimeout(r, waitTime));
        continue;
      }
      throw new Error(`Replicate rate limited after ${maxRetries + 1} attempts. Please wait and try again.`);
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Replicate API error:", response.status, errorText);
      throw new Error(`Replicate API error: ${response.status}`);
    }

    const data = await response.json();
    return {
      taskId: data.id,
      providerConfig: {
        model: modelId,
        mode: isImageToVideo ? "image_to_video" : "text_to_video",
        replicate_prediction_id: data.id,
      },
    };
  }
  throw new Error(`Replicate: max retries exceeded`);
}

// ── Main handler ──────────────────────────────────────────────────────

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
    const {
      app, template, title, script, scene_plan, duration_seconds,
      aspect_ratio, tone, audience, cta, notes, content_card_ids,
      scripture_refs, provider: requestedProvider, model_id,
      parent_request_id, image_url, image_storage_path,
      output_width, output_height,
    } = body;

    // Default provider is shotstack (most reliable)
    const provider = requestedProvider || "shotstack";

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
        await supabase.from("video_audit_log").insert({
          user_id: user.id, action: "phi_blocked",
          details: { app, template, title, phi_matches: phiCheck.matches },
        });
        return new Response(
          JSON.stringify({
            error: "PHI detected in content",
            message: "Your content contains potential Protected Health Information. Please remove all names, dates of birth, Medicaid/Medicare IDs, SSNs, and addresses before generating a video.",
            phi_matches: phiCheck.matches,
          }),
          { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Source grounding check for FocusOS — skip if a pre-generated script is provided
    // (the script was already grounded during the generate-video-script step)
    if (app === "focusos" && !script) {
      if ((!content_card_ids || content_card_ids.length === 0) && (!scripture_refs || scripture_refs.length === 0)) {
        return new Response(
          JSON.stringify({
            error: "Source grounding required",
            message: "FocusOS™ videos must cite at least one content card or rule reference.",
          }),
          { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (content_card_ids && content_card_ids.length > 0) {
        const { data: cards, error: cardsError } = await supabase
          .from("sg_content_cards")
          .select("id, approval_status, title")
          .in("id", content_card_ids);
        if (cardsError) throw cardsError;
        const unapproved = (cards || []).filter((c: any) => c.approval_status !== "approved");
        if (unapproved.length > 0) {
          await supabase.from("video_audit_log").insert({
            user_id: user.id, action: "source_blocked",
            details: { app, template, title, unapproved_cards: unapproved.map((c: any) => ({ id: c.id, title: c.title, status: c.approval_status })) },
          });
          return new Response(
            JSON.stringify({
              error: "Unapproved content cards",
              message: "Some referenced content cards are not yet approved.",
              unapproved_cards: unapproved,
            }),
            { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }
    }

    // Determine version for versioning support
    let version = 1;
    if (parent_request_id) {
      const { data: parent } = await supabase
        .from("video_requests")
        .select("version")
        .eq("id", parent_request_id)
        .single();
      if (parent) version = (parent as any).version + 1;
    }

    // Create video request record
    const { data: videoRequest, error: reqError } = await supabase
      .from("video_requests")
      .insert({
        user_id: user.id, app, template, title, script,
        scene_plan: scene_plan || null,
        duration_seconds: duration_seconds || 60,
        aspect_ratio: aspect_ratio || "16:9",
        tone: tone || null, audience: audience || null,
        cta: cta || null, notes: notes || null,
        content_card_ids: content_card_ids || null,
        scripture_refs: scripture_refs || null,
        parent_request_id: parent_request_id || null,
        version,
      })
      .select()
      .single();

    if (reqError) throw reqError;

    // Call the selected provider
    let providerResult: ProviderResult;
    try {
      if (provider === "shotstack") {
        providerResult = await callShotstack({
          prompt: script,
          aspect_ratio: aspect_ratio || "16:9",
          duration_seconds: duration_seconds || 10,
          scene_plan: scene_plan || null,
          title,
          image_url: image_url || undefined,
          output_width: output_width || undefined,
          output_height: output_height || undefined,
        });
      } else if (provider === "runway") {
        providerResult = await callRunway({
          prompt: script,
          aspect_ratio: aspect_ratio || "16:9",
          duration_seconds: duration_seconds || 10,
          image_url: image_url || undefined,
        });
      } else {
        providerResult = await callReplicate({
          prompt: script,
          aspect_ratio: aspect_ratio || "16:9",
          duration_seconds: duration_seconds || 10,
          model_id,
          image_url: image_url || undefined,
        });
      }
    } catch (providerError) {
      console.error(`${provider} error:`, providerError);
      await supabase.from("video_requests").update({ status: "failed" }).eq("id", videoRequest.id);
      await supabase.from("video_audit_log").insert({
        user_id: user.id, action: "generation_failed",
        request_id: videoRequest.id,
        details: { provider, error: providerError instanceof Error ? providerError.message : "Unknown" },
      });
      return new Response(
        JSON.stringify({ error: "Video generation failed to start. Please try again." }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create job record
    const { data: job, error: jobError } = await supabase
      .from("video_jobs")
      .insert({
        request_id: videoRequest.id,
        user_id: user.id,
        provider,
        provider_task_id: providerResult.taskId,
        status: "queued",
        metadata: providerResult.providerConfig,
      })
      .select()
      .single();

    if (jobError) throw jobError;

    await supabase.from("video_requests").update({ status: "processing" }).eq("id", videoRequest.id);

    await supabase.from("video_audit_log").insert({
      user_id: user.id, action: "generation_started",
      request_id: videoRequest.id, job_id: job.id,
      details: { provider, task_id: providerResult.taskId, app, template, model_id },
    });

    return new Response(
      JSON.stringify({
        success: true,
        video_request_id: videoRequest.id,
        job_id: job.id,
        provider_task_id: providerResult.taskId,
        provider,
        status: "queued",
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("video-generate error:", error);
    return new Response(
      JSON.stringify({ error: "Video generation failed. Please try again." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

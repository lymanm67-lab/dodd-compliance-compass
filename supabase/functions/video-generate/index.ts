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

// ── TTS narration helper ──────────────────────────────────────────────

async function generateNarrationAudio(narration: string): Promise<string | null> {
  const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
  if (!ELEVENLABS_API_KEY || !narration || narration.trim() === "") return null;

  try {
    const voiceId = "CwhRBWXzGAHq8TQ4Fs17"; // Roger
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": ELEVENLABS_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: narration,
          model_id: "eleven_turbo_v2_5",
          voice_settings: { stability: 0.6, similarity_boost: 0.75, style: 0.3, use_speaker_boost: true },
        }),
      }
    );
    if (!response.ok) {
      console.error("TTS error:", response.status, await response.text());
      return null;
    }

    const audioBuffer = await response.arrayBuffer();
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const fileName = `narration/inline-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.mp3`;
    const { error: uploadError } = await supabaseAdmin.storage
      .from("video-assets")
      .upload(fileName, audioBuffer, { contentType: "audio/mpeg", upsert: true });

    if (uploadError) {
      console.error("Narration upload error:", uploadError);
      return null;
    }

    const { data: signedData } = await supabaseAdmin.storage
      .from("video-assets")
      .createSignedUrl(fileName, 3600);

    return signedData?.signedUrl || null;
  } catch (err) {
    console.error("TTS generation error:", err);
    return null;
  }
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
  const isWide = params.aspect_ratio !== "9:16";
  const width = isWide ? 1920 : 1080;
  const height = isWide ? 1080 : 1920;

  // ── Track arrays ──
  const visualClips: any[] = [];
  const textOverlayClips: any[] = [];
  const narrationClips: any[] = [];
  let currentStart = 0;

  if (Array.isArray(scenes) && scenes.length > 0) {
    // Generate narration for all scenes in parallel
    console.log(`Generating narration for ${scenes.length} scenes...`);
    const narrationPromises = scenes.map((scene: any) =>
      generateNarrationAudio(scene.narration || "")
    );
    const narrationUrls = await Promise.all(narrationPromises);

    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      const durationSec = parseInt(scene.duration_seconds || scene.duration) || 5;
      const narrationUrl = narrationUrls[i];
      const visualDesc = scene.visual_description || "";
      const narrationText = scene.narration || "";

      // ── Visual track: styled presentation slide ──
      const sceneColors = [
        { bg: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)", accent: "#7c3aed" },
        { bg: "linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)", accent: "#3b82f6" },
        { bg: "linear-gradient(135deg, #0d1b2a, #1b2838, #2d3748)", accent: "#10b981" },
        { bg: "linear-gradient(135deg, #1a0a2e, #2d1b4e, #1e1145)", accent: "#a855f7" },
        { bg: "linear-gradient(135deg, #0c1821, #1b3a4b, #065666)", accent: "#06b6d4" },
        { bg: "linear-gradient(135deg, #1a1a1a, #2d2d2d, #404040)", accent: "#f59e0b" },
      ];
      const colors = sceneColors[i % sceneColors.length];

      const visualHtml = `
        <div style="width:100%;height:100%;background:${colors.bg};display:flex;flex-direction:column;align-items:center;justify-content:center;padding:80px;box-sizing:border-box;font-family:'Segoe UI',system-ui,sans-serif;">
          <div style="position:absolute;top:40px;left:40px;color:${colors.accent};font-size:18px;font-weight:600;letter-spacing:2px;text-transform:uppercase;opacity:0.7;">Scene ${i + 1}</div>
          <div style="max-width:85%;text-align:center;">
            <p style="color:white;font-size:${isWide ? 42 : 36}px;font-weight:700;line-height:1.3;margin:0 0 30px 0;text-shadow:0 2px 20px rgba(0,0,0,0.5);">${visualDesc.length > 200 ? visualDesc.slice(0, 200) + "…" : visualDesc}</p>
          </div>
          <div style="position:absolute;bottom:0;left:0;right:0;height:4px;background:${colors.accent};"></div>
        </div>`;

      visualClips.push({
        asset: { type: "html", html: visualHtml, width, height },
        start: currentStart,
        length: durationSec,
        transition: i > 0 ? { in: "fade", out: "fade" } : undefined,
        effect: "zoomIn",
      });

      // ── Text overlay track: narration text at bottom ──
      if (narrationText) {
        const overlayHtml = `
          <div style="width:100%;height:100%;display:flex;align-items:flex-end;justify-content:center;padding:60px 80px;box-sizing:border-box;">
            <div style="background:rgba(0,0,0,0.75);border-radius:12px;padding:20px 32px;max-width:90%;">
              <p style="font-family:'Segoe UI',system-ui,sans-serif;font-size:${isWide ? 24 : 20}px;color:white;margin:0;line-height:1.5;text-align:center;">${narrationText.length > 300 ? narrationText.slice(0, 300) + "…" : narrationText}</p>
            </div>
          </div>`;

        textOverlayClips.push({
          asset: { type: "html", html: overlayHtml, width, height },
          start: currentStart,
          length: durationSec,
        });
      }

      // ── Narration audio track ──
      if (narrationUrl) {
        narrationClips.push({
          asset: { type: "audio", src: narrationUrl, volume: 1 },
          start: currentStart,
          length: durationSec,
        });
      }

      currentStart += durationSec;
    }
  } else {
    // Fallback: single title card
    const fallbackHtml = `
      <div style="width:100%;height:100%;background:linear-gradient(135deg,#0f0c29,#302b63,#24243e);display:flex;align-items:center;justify-content:center;padding:80px;box-sizing:border-box;font-family:'Segoe UI',system-ui,sans-serif;">
        <p style="color:white;font-size:42px;font-weight:700;text-align:center;line-height:1.3;text-shadow:0 2px 20px rgba(0,0,0,0.5);">${(params.title || params.prompt).slice(0, 200)}</p>
      </div>`;

    visualClips.push({
      asset: { type: "html", html: fallbackHtml, width, height },
      start: 0,
      length: params.duration_seconds || 10,
      effect: "zoomIn",
    });

    // Generate narration for the script
    const narrationUrl = await generateNarrationAudio(params.prompt);
    if (narrationUrl) {
      narrationClips.push({
        asset: { type: "audio", src: narrationUrl, volume: 1 },
        start: 0,
        length: params.duration_seconds || 10,
      });
    }
    currentStart = params.duration_seconds || 10;
  }

  // If an input image is provided, replace the first visual clip
  if (params.image_url && visualClips.length >= 1) {
    visualClips[0] = {
      asset: { type: "image", src: params.image_url },
      start: 0,
      length: visualClips[0].length,
      fit: "cover",
      effect: "slowZoomIn",
    };
  }

  // ── Build multi-track timeline ──
  const tracks: any[] = [];
  if (textOverlayClips.length > 0) tracks.push({ clips: textOverlayClips });
  tracks.push({ clips: visualClips });
  if (narrationClips.length > 0) tracks.push({ clips: narrationClips });

  const editPayload = {
    timeline: {
      background: "#000000",
      tracks,
    },
    output: {
      format: "mp4",
      resolution: width >= 1920 ? "hd" : "sd",
      size: {
        width: params.output_width || width,
        height: params.output_height || height,
      },
    },
  };

  const shotStackEnv = Deno.env.get("SHOTSTACK_ENV") || "stage";
  console.log("Shotstack payload:", JSON.stringify(editPayload, null, 2));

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
      scene_count: visualClips.length,
      has_narration: narrationClips.length > 0,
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

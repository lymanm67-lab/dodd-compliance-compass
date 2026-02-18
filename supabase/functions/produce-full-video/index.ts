import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const IS_STAGE = Deno.env.get("SHOTSTACK_ENV") !== "production";
const SHOTSTACK_API_URL = IS_STAGE
  ? "https://api.shotstack.io/stage"
  : "https://api.shotstack.io/v1";
const SHOTSTACK_API_KEY_ENV = IS_STAGE ? "SHOTSTACK_STAGE_API_KEY" : "SHOTSTACK_API_KEY";

// ── Step 1: Generate narration audio for all scenes ────────────────────
async function generateNarrations(
  scenes: Array<{ scene_number: number; narration: string; duration_seconds: number }>,
  supabaseAdmin: any,
): Promise<Record<number, { audio_url: string; duration: number }>> {
  const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
  if (!ELEVENLABS_API_KEY) {
    console.warn("ELEVENLABS_API_KEY not configured, skipping narration");
    return {};
  }

  const voiceId = "CwhRBWXzGAHq8TQ4Fs17"; // Roger voice
  const results: Record<number, { audio_url: string; duration: number }> = {};

  for (const scene of scenes) {
    if (!scene.narration || scene.narration.trim() === "") continue;

    try {
      const response = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
        {
          method: "POST",
          headers: {
            "xi-api-key": ELEVENLABS_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: scene.narration,
            model_id: "eleven_turbo_v2_5",
            voice_settings: {
              stability: 0.6,
              similarity_boost: 0.75,
              style: 0.3,
              use_speaker_boost: true,
            },
          }),
        },
      );

      if (!response.ok) {
        console.error(`TTS error scene ${scene.scene_number}:`, response.status);
        continue;
      }

      const audioBuffer = await response.arrayBuffer();
      const fileName = `narration/full-${scene.scene_number}-${Date.now()}.mp3`;

      const { error: uploadErr } = await supabaseAdmin.storage
        .from("video-assets")
        .upload(fileName, new Uint8Array(audioBuffer), {
          contentType: "audio/mpeg",
          upsert: true,
        });

      if (uploadErr) {
        console.error(`Upload error scene ${scene.scene_number}:`, uploadErr);
        continue;
      }

      const { data: signedData } = await supabaseAdmin.storage
        .from("video-assets")
        .createSignedUrl(fileName, 7200);

      // Estimate audio duration from narration word count (~150 words/min)
      const wordCount = scene.narration.split(/\s+/).length;
      const estimatedDuration = Math.max(scene.duration_seconds, Math.ceil((wordCount / 150) * 60));

      results[scene.scene_number] = {
        audio_url: signedData?.signedUrl || "",
        duration: estimatedDuration,
      };

      // Small delay between TTS requests
      await new Promise((r) => setTimeout(r, 400));
    } catch (err) {
      console.error(`Narration error scene ${scene.scene_number}:`, err);
    }
  }

  return results;
}

// ── Step 2: Build Shotstack timeline with styled slides + narration ────
function buildShotstackTimeline(
  scenes: Array<{
    scene_number: number;
    narration: string;
    visual_description: string;
    duration_seconds: number;
  }>,
  narrations: Record<number, { audio_url: string; duration: number }>,
  aspectRatio: string,
) {
  let offset = 0;
  const videoClips: Record<string, unknown>[] = [];
  const narrationClips: Record<string, unknown>[] = [];
  const textOverlayClips: Record<string, unknown>[] = [];

  // Color palette for scene backgrounds
  const bgColors = [
    "#1a1a2e", "#16213e", "#0f3460", "#1b262c",
    "#2d3436", "#2c3e50", "#1e272e", "#192a56",
  ];

  for (const scene of scenes) {
    const narrationData = narrations[scene.scene_number];
    // Use narration duration if available, otherwise scene plan duration
    const duration = narrationData?.duration || scene.duration_seconds || 10;
    const bgColor = bgColors[(scene.scene_number - 1) % bgColors.length];

    // Styled HTML slide as visual
    const slideHtml = `
      <div style="width:100%;height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;
        background:linear-gradient(135deg, ${bgColor} 0%, ${bgColor}dd 50%, ${bgColor}aa 100%);
        font-family:Arial,sans-serif;padding:60px;text-align:center;">
        <div style="font-size:22px;color:#94a3b8;margin-bottom:20px;text-transform:uppercase;letter-spacing:3px;">
          Scene ${scene.scene_number}
        </div>
        <div style="font-size:36px;color:#ffffff;font-weight:bold;line-height:1.4;max-width:80%;">
          ${scene.visual_description.substring(0, 200)}
        </div>
      </div>
    `.replace(/\n/g, " ").trim();

    videoClips.push({
      asset: {
        type: "html",
        html: slideHtml,
        width: aspectRatio === "9:16" ? 1080 : 1920,
        height: aspectRatio === "9:16" ? 1920 : 1080,
      },
      start: offset,
      length: duration,
      transition: scene.scene_number > 1
        ? { in: "fade", out: "fade" }
        : undefined,
    });

    // Narration subtitle overlay (bottom third)
    if (scene.narration) {
      // Split narration into chunks for subtitle-style display
      const words = scene.narration.split(/\s+/);
      const chunkSize = 12; // words per subtitle
      const chunks = [];
      for (let i = 0; i < words.length; i += chunkSize) {
        chunks.push(words.slice(i, i + chunkSize).join(" "));
      }
      const chunkDuration = duration / chunks.length;

      chunks.forEach((chunk, ci) => {
        textOverlayClips.push({
          asset: {
            type: "html",
            html: `<p style="font-family:Arial,sans-serif;font-size:32px;color:white;
              text-shadow:2px 2px 6px rgba(0,0,0,0.9);text-align:center;padding:20px 40px;
              background:rgba(0,0,0,0.5);border-radius:8px;max-width:80%;margin:0 auto;">
              ${chunk}</p>`,
          },
          start: offset + ci * chunkDuration,
          length: chunkDuration,
          position: "bottom",
          offset: { y: -0.08 },
        });
      });
    }

    // Narration audio
    if (narrationData?.audio_url) {
      narrationClips.push({
        asset: { type: "audio", src: narrationData.audio_url, volume: 1 },
        start: offset,
        length: duration,
      });
    }

    offset += duration;
  }

  // Build tracks (top to bottom layer order)
  const tracks: { clips: Record<string, unknown>[] }[] = [];

  if (textOverlayClips.length > 0) {
    tracks.push({ clips: textOverlayClips });
  }
  tracks.push({ clips: videoClips });
  if (narrationClips.length > 0) {
    tracks.push({ clips: narrationClips });
  }

  return { timeline: { tracks }, totalDuration: offset };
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

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { action } = body;

    // ── Poll stitch status ──
    if (action === "poll" && body.render_id) {
      const SHOTSTACK_API_KEY = Deno.env.get(SHOTSTACK_API_KEY_ENV);
      if (!SHOTSTACK_API_KEY) throw new Error(`${SHOTSTACK_API_KEY_ENV} not configured`);

      const res = await fetch(`${SHOTSTACK_API_URL}/render/${body.render_id}`, {
        headers: { "x-api-key": SHOTSTACK_API_KEY },
      });
      if (!res.ok) throw new Error(`Shotstack poll error: ${res.status}`);
      const data = await res.json();
      const resp = data.response;

      // If completed, update the video_request record
      if (resp.status === "done" && resp.url && body.video_request_id) {
        const supabaseAdmin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
        await supabaseAdmin.from("video_requests").update({
          status: "completed",
          output_url: resp.url,
          video_url: resp.url,
        }).eq("id", body.video_request_id);
      } else if (resp.status === "failed" && body.video_request_id) {
        const supabaseAdmin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
        await supabaseAdmin.from("video_requests").update({
          status: "failed",
        }).eq("id", body.video_request_id);
      }

      return new Response(JSON.stringify({
        status: resp.status === "done" ? "completed" : resp.status === "failed" ? "failed" : "rendering",
        output_url: resp.url || null,
        error: resp.error || null,
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── Produce full video ──
    const {
      title, script, scene_plan, aspect_ratio, duration_seconds,
      app, template, tone, audience, cta, notes,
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
        duration_seconds: duration_seconds || 180,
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

    console.log(`Producing full video: ${videoRequest.id}, ${(scene_plan || []).length} scenes`);

    // Build scenes from scene_plan or generate simple scenes from script
    let scenes: Array<{
      scene_number: number;
      narration: string;
      visual_description: string;
      duration_seconds: number;
    }>;

    if (scene_plan && Array.isArray(scene_plan) && scene_plan.length > 0) {
      scenes = scene_plan.map((s: any) => ({
        scene_number: s.scene_number,
        narration: s.narration || "",
        visual_description: s.visual_description || s.narration || "",
        duration_seconds: s.duration_seconds || 30,
      }));
    } else {
      // Split script into ~30-second chunks
      const sentences = script.split(/(?<=[.!?])\s+/);
      const chunkSize = Math.max(3, Math.ceil(sentences.length / 6));
      scenes = [];
      for (let i = 0; i < sentences.length; i += chunkSize) {
        const chunk = sentences.slice(i, i + chunkSize).join(" ");
        scenes.push({
          scene_number: scenes.length + 1,
          narration: chunk,
          visual_description: chunk.substring(0, 200),
          duration_seconds: 30,
        });
      }
    }

    // Step 1: Generate narration audio for all scenes
    console.log(`Generating narration for ${scenes.length} scenes...`);
    const narrations = await generateNarrations(scenes, supabaseAdmin);
    console.log(`Narration complete: ${Object.keys(narrations).length} audio files`);

    // Step 2: Build Shotstack timeline
    const { timeline, totalDuration } = buildShotstackTimeline(
      scenes,
      narrations,
      aspect_ratio || "16:9",
    );

    console.log(`Total video duration: ${totalDuration}s (${Math.round(totalDuration / 60)}min)`);

    // Step 3: Submit to Shotstack
    const SHOTSTACK_API_KEY = Deno.env.get(SHOTSTACK_API_KEY_ENV);
    if (!SHOTSTACK_API_KEY) throw new Error(`${SHOTSTACK_API_KEY_ENV} not configured`);

    const outputConfig: Record<string, unknown> = {
      format: "mp4",
      resolution: "hd",
      aspectRatio: aspect_ratio || "16:9",
    };

    const editBody = { timeline, output: outputConfig };
    console.log("Shotstack render payload scenes:", scenes.length);

    const res = await fetch(`${SHOTSTACK_API_URL}/render`, {
      method: "POST",
      headers: {
        "x-api-key": SHOTSTACK_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(editBody),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Shotstack render error:", res.status, errText);
      await supabaseAdmin.from("video_requests").update({ status: "failed" }).eq("id", videoRequest.id);
      throw new Error(`Shotstack API error: ${res.status}`);
    }

    const renderData = await res.json();
    const renderId = renderData.response?.id;

    // Update request with render info
    await supabaseAdmin.from("video_requests").update({
      provider_job_id: renderId,
      duration_seconds: Math.round(totalDuration),
    }).eq("id", videoRequest.id);

    // Create job record
    await supabaseAdmin.from("video_jobs").insert({
      request_id: videoRequest.id,
      user_id: user.id,
      provider: "shotstack",
      provider_task_id: renderId,
      status: "queued",
      metadata: {
        provider: "shotstack-full-production",
        scene_count: scenes.length,
        total_duration: totalDuration,
        has_narration: Object.keys(narrations).length > 0,
      },
    });

    return new Response(JSON.stringify({
      success: true,
      video_request_id: videoRequest.id,
      render_id: renderId,
      provider: "shotstack",
      status: "rendering",
      scene_count: scenes.length,
      estimated_duration: Math.round(totalDuration),
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("produce-full-video error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

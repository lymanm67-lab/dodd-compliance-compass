import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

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

interface SceneClip {
  url: string;
  duration: number;
  transition?: string;
  type?: "video" | "image";
  narration_url?: string | null;
  text_overlay?: string | null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const SHOTSTACK_API_KEY = Deno.env.get(SHOTSTACK_API_KEY_ENV);
    if (!SHOTSTACK_API_KEY) {
      return new Response(JSON.stringify({ error: `${SHOTSTACK_API_KEY_ENV} is not configured. Please add it in project settings.` }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { action, render_id, clips, transitions, music_url, output_width, output_height } = await req.json();

    // Poll an existing render
    if (action === "poll" && render_id) {
      const res = await fetch(`${SHOTSTACK_API_URL}/render/${render_id}`, {
        headers: { "x-api-key": SHOTSTACK_API_KEY },
      });
      if (!res.ok) throw new Error(`Shotstack poll error: ${res.status}`);
      const data = await res.json();
      const resp = data.response;
      return new Response(JSON.stringify({
        status: resp.status === "done" ? "completed" : resp.status === "failed" ? "failed" : "rendering",
        output_url: resp.url || null,
        error: resp.error || null,
      }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Start a new render
    if (!clips || !Array.isArray(clips) || clips.length === 0) {
      return new Response(JSON.stringify({ error: "clips array is required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── Build multi-track Shotstack timeline ──────────────────────────
    // Track 1 (top): Text overlays
    // Track 2: Video clips / images (main visual)
    // Track 3: Narration audio per scene
    // Track 4 (bottom): Background music

    let offset = 0;
    const videoClips: Record<string, unknown>[] = [];
    const narrationClips: Record<string, unknown>[] = [];
    const textOverlayClips: Record<string, unknown>[] = [];

    (clips as SceneClip[]).forEach((clip, i) => {
      const duration = clip.duration || 5;
      const isImage = clip.type === "image";

      // Video or image asset
      const visualEntry: Record<string, unknown> = {
        asset: isImage
          ? { type: "image", src: clip.url, fit: "cover" }
          : { type: "video", src: clip.url },
        start: offset,
        length: duration,
      };

      // Add Ken Burns effect for images
      if (isImage) {
        visualEntry.effect = "zoomIn";
      }

      // Add transition if specified
      const trans = transitions?.[i] || clip.transition;
      if (trans && trans !== "cut") {
        visualEntry.transition = {
          in: trans === "fade" ? "fade" : trans === "dissolve" ? "fade" : "slideLeft",
          out: trans === "fade" ? "fade" : trans === "dissolve" ? "fade" : "slideRight",
        };
      }

      videoClips.push(visualEntry);

      // Narration audio asset
      if (clip.narration_url) {
        narrationClips.push({
          asset: { type: "audio", src: clip.narration_url, volume: 1 },
          start: offset,
          length: duration,
        });
      }

      // Text overlay
      if (clip.text_overlay) {
        textOverlayClips.push({
          asset: {
            type: "html",
            html: `<p style="font-family: Arial, sans-serif; font-size: 28px; color: white; text-shadow: 2px 2px 4px rgba(0,0,0,0.8); text-align: center; padding: 20px;">${clip.text_overlay}</p>`,
            position: "bottom",
          },
          start: offset,
          length: duration,
          position: "bottom",
          offset: { y: -0.1 },
        });
      }

      offset += duration;
    });

    // Build tracks array (top to bottom layer order)
    const tracks: Record<string, unknown>[][] = [];

    // Text overlays on top
    if (textOverlayClips.length > 0) {
      tracks.push(textOverlayClips);
    }

    // Main visual track (video/images)
    tracks.push(videoClips);

    // Narration audio track
    if (narrationClips.length > 0) {
      tracks.push(narrationClips);
    }

    // Background music track (spans entire video, lower volume)
    if (music_url) {
      tracks.push([{
        asset: { type: "audio", src: music_url, volume: 0.3 },
        start: 0,
        length: offset, // total duration
      }]);
    }

    const timeline = {
      tracks: tracks.map((clips) => ({ clips })),
    };

    // Determine output settings
    const outputConfig: Record<string, unknown> = {
      format: "mp4",
      resolution: "hd",
      aspectRatio: "16:9",
    };

    if (output_width && output_height) {
      outputConfig.size = { width: output_width, height: output_height };
      outputConfig.resolution = output_width >= 1080 ? "hd" : "sd";
      // Derive aspect ratio from dimensions
      const ratio = output_width / output_height;
      if (Math.abs(ratio - 16 / 9) < 0.1) outputConfig.aspectRatio = "16:9";
      else if (Math.abs(ratio - 9 / 16) < 0.1) outputConfig.aspectRatio = "9:16";
      else if (Math.abs(ratio - 1) < 0.1) outputConfig.aspectRatio = "1:1";
      else if (Math.abs(ratio - 4 / 3) < 0.1) outputConfig.aspectRatio = "4:3";
    }

    const editBody = { timeline, output: outputConfig };

    console.log("Shotstack stitch payload:", JSON.stringify(editBody, null, 2));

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
      throw new Error(`Shotstack API error: ${res.status}`);
    }

    const data = await res.json();
    return new Response(JSON.stringify({
      success: true,
      render_id: data.response.id,
      status: "rendering",
    }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("stitch-video error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

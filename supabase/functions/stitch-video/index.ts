import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SHOTSTACK_API_URL = "https://api.shotstack.io/edit/v1";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const SHOTSTACK_API_KEY = Deno.env.get("SHOTSTACK_API_KEY");
    if (!SHOTSTACK_API_KEY) {
      return new Response(JSON.stringify({ error: "SHOTSTACK_API_KEY is not configured. Please add it in project settings." }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { action, render_id, clips, transitions } = await req.json();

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

    // Build Shotstack timeline from clips
    let offset = 0;
    const videoClips = clips.map((clip: { url: string; duration: number; transition?: string }, i: number) => {
      const entry: Record<string, unknown> = {
        asset: { type: "video", src: clip.url },
        start: offset,
        length: clip.duration || 5,
      };

      // Add transition if specified
      const trans = transitions?.[i] || clip.transition;
      if (trans && trans !== "cut") {
        entry.transition = {
          in: trans === "fade" ? "fade" : trans === "dissolve" ? "fade" : "slideLeft",
          out: trans === "fade" ? "fade" : trans === "dissolve" ? "fade" : "slideRight",
        };
      }

      offset += clip.duration || 5;
      return entry;
    });

    const timeline = {
      tracks: [{ clips: videoClips }],
    };

    const editBody = {
      timeline,
      output: {
        format: "mp4",
        resolution: "hd",
        aspectRatio: "16:9",
      },
    };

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

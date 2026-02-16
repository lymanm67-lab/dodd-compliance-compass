import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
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
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { video_request_id } = await req.json();
    if (!video_request_id) {
      return new Response(JSON.stringify({ error: "video_request_id is required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify ownership and get the request
    const { data: videoReq, error: reqError } = await supabase
      .from("video_requests")
      .select("*")
      .eq("id", video_request_id)
      .eq("user_id", user.id)
      .single();

    if (reqError || !videoReq) {
      return new Response(JSON.stringify({ error: "Video request not found" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const vr = videoReq as any;

    // Generate captions/transcript from the script using Lovable AI
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: `You are a caption/transcript generator. Given a video script and optional scene plan, generate a timestamped SRT-format transcript suitable for video captions. Each caption line should be 1-2 sentences max, timed to roughly match the scene plan durations. Use clean, readable formatting.`,
          },
          {
            role: "user",
            content: `Script: ${vr.script}\n\nScene Plan: ${JSON.stringify(vr.scene_plan || [])}\n\nDuration: ${vr.duration_seconds || 60} seconds\n\nGenerate an SRT transcript.`,
          },
        ],
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded, try again shortly." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResponse.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error("AI gateway error");
    }

    const aiData = await aiResponse.json();
    const transcript = aiData.choices?.[0]?.message?.content || "";

    // Store transcript in the video request
    await supabase.from("video_requests").update({
      transcript,
    }).eq("id", video_request_id);

    // Also upload as .srt file to storage
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAdmin = createClient(supabaseUrl, serviceKey);
    const srtPath = `${user.id}/${video_request_id}/captions.srt`;

    await supabaseAdmin.storage.from("video-assets").upload(
      srtPath,
      new TextEncoder().encode(transcript),
      { contentType: "text/plain", upsert: true }
    );

    await supabase.from("video_requests").update({
      captions_url: srtPath,
    }).eq("id", video_request_id);

    await supabase.from("video_audit_log").insert({
      user_id: user.id,
      action: "transcript_generated",
      video_request_id,
      details: { srt_path: srtPath },
    });

    return new Response(
      JSON.stringify({ success: true, transcript, captions_url: srtPath }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("generate-transcript error:", error);
    return new Response(
      JSON.stringify({ error: "Transcript generation failed. Please try again." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

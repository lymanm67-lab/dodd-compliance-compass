import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  // Require authenticated user to prevent abuse of paid ElevenLabs credits
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const authClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } }
  );
  const { data: { user }, error: authErr } = await authClient.auth.getUser();
  if (authErr || !user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }



  try {
    const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
    if (!ELEVENLABS_API_KEY) {
      return new Response(JSON.stringify({ error: "ELEVENLABS_API_KEY is not configured" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { scenes, voice_id } = await req.json();

    if (!scenes || !Array.isArray(scenes) || scenes.length === 0) {
      return new Response(JSON.stringify({ error: "scenes array is required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Use Roger voice as default
    const selectedVoice = voice_id || "CwhRBWXzGAHq8TQ4Fs17";

    const results = [];

    for (const scene of scenes) {
      if (!scene.narration || scene.narration.trim() === "") {
        results.push({ scene_number: scene.scene_number, audio_url: null, error: null });
        continue;
      }

      try {
        const response = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${selectedVoice}?output_format=mp3_44100_128`,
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
          }
        );

        if (!response.ok) {
          const errText = await response.text();
          console.error(`TTS error for scene ${scene.scene_number}:`, response.status, errText);
          results.push({ scene_number: scene.scene_number, audio_url: null, error: `TTS failed: ${response.status}` });
          continue;
        }

        // Upload to Supabase storage
        const audioBuffer = await response.arrayBuffer();
        const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
        const supabaseAdmin = createClient(
          Deno.env.get("SUPABASE_URL")!,
          Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        const fileName = `narration/scene-${scene.scene_number}-${Date.now()}.mp3`;
        const { error: uploadError } = await supabaseAdmin.storage
          .from("video-assets")
          .upload(fileName, audioBuffer, {
            contentType: "audio/mpeg",
            upsert: true,
          });

        if (uploadError) {
          console.error(`Upload error for scene ${scene.scene_number}:`, uploadError);
          results.push({ scene_number: scene.scene_number, audio_url: null, error: `Upload failed: ${uploadError.message}` });
          continue;
        }

        const { data: urlData } = supabaseAdmin.storage.from("video-assets").getPublicUrl(fileName);

        // Since bucket is private, create a signed URL
        const { data: signedData, error: signedError } = await supabaseAdmin.storage
          .from("video-assets")
          .createSignedUrl(fileName, 3600); // 1 hour expiry

        const audioUrl = signedData?.signedUrl || urlData?.publicUrl;

        results.push({ scene_number: scene.scene_number, audio_url: audioUrl, error: null });
      } catch (err) {
        console.error(`TTS generation error for scene ${scene.scene_number}:`, err);
        results.push({
          scene_number: scene.scene_number,
          audio_url: null,
          error: err instanceof Error ? err.message : "Unknown error",
        });
      }

      // Small delay between requests to avoid rate limits
      await new Promise((r) => setTimeout(r, 500));
    }

    return new Response(JSON.stringify({ success: true, narrations: results }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("generate-narration error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

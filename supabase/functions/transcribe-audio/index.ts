import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function requireUser(req: Request) {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
  const { data, error } = await supabase.auth.getUser(authHeader.replace("Bearer ", ""));
  if (error || !data?.user) return null;
  return data.user;
}


function inferInputAudioFormat(mimeType?: string): string {
  const mt = (mimeType || "").toLowerCase();

  // Keep this mapping conservative: only return formats we have a strong
  // signal for. If unknown, prefer wav (the most commonly accepted) but the
  // caller should ideally upload wav or webm.
  if (mt.includes("webm")) return "webm";
  if (mt.includes("wav")) return "wav";
  if (mt.includes("mpeg") || mt.includes("mp3")) return "mp3";
  if (mt.includes("ogg")) return "ogg";
  if (mt.includes("mp4") || mt.includes("m4a") || mt.includes("aac")) return "mp4";

  return "wav";
}

// Process base64 in chunks to prevent memory issues
function processBase64Chunks(base64String: string, chunkSize = 32768): Uint8Array {
  const chunks: Uint8Array[] = [];
  let position = 0;
  
  while (position < base64String.length) {
    const chunk = base64String.slice(position, position + chunkSize);
    const binaryChunk = atob(chunk);
    const bytes = new Uint8Array(binaryChunk.length);
    
    for (let i = 0; i < binaryChunk.length; i++) {
      bytes[i] = binaryChunk.charCodeAt(i);
    }
    
    chunks.push(bytes);
    position += chunkSize;
  }

  const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;

  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }

  return result;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const user = await requireUser(req);
  if (!user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }


  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const { audio, mimeType } = await req.json();
    
    if (!audio) {
      throw new Error("No audio data provided");
    }

    console.log("Processing audio transcription, mimeType:", mimeType);

    // Process audio in chunks
    const binaryAudio = processBase64Chunks(audio);
    
    // Convert audio to base64 for Gemini without spread operator (prevents stack overflow)
    let base64Audio = '';
    const chunkSize = 8192;
    for (let i = 0; i < binaryAudio.length; i += chunkSize) {
      const chunk = binaryAudio.subarray(i, i + chunkSize);
      base64Audio += String.fromCharCode.apply(null, Array.from(chunk));
    }
    base64Audio = btoa(base64Audio);

    // Use Gemini for transcription with strict instructions
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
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
            content: "You are a precise speech-to-text transcriber. Your ONLY job is to transcribe exactly what is spoken in the audio. You must NEVER generate, invent, or hallucinate content. If you cannot hear clear speech, respond with exactly: [NO_SPEECH_DETECTED]. Do not add explanations, context, or content that was not spoken."
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Listen to this audio and transcribe ONLY the exact words that are spoken. Rules:\n1. Output ONLY what you actually hear being said\n2. If there is silence or no clear speech, respond with: [NO_SPEECH_DETECTED]\n3. Do NOT generate any content based on context or assumptions\n4. Do NOT add any explanations or commentary\n5. If audio quality is poor but you can make out some words, transcribe those words only"
              },
              {
                type: "input_audio",
                input_audio: {
                  data: base64Audio,
                  format: inferInputAudioFormat(mimeType)
                }
              }
            ]
          }
        ],
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Transcription error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error(`Transcription failed: ${response.status}`);
    }

    const data = await response.json();
    let text = data.choices?.[0]?.message?.content || "";

    // Check for no speech detected
    if (text.includes("[NO_SPEECH_DETECTED]") || text.trim() === "") {
      console.log("No speech detected in audio");
      return new Response(
        JSON.stringify({ text: "", noSpeech: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Transcription successful, length:", text.length);

    return new Response(
      JSON.stringify({ text }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
} catch (error: unknown) {
    console.error("Error in transcribe-audio function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function requireUser(req: Request) {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
  const { data, error } = await supabase.auth.getUser(authHeader.replace("Bearer ", ""));
  if (error || !data?.user) return null;
  return data.user;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const user = await requireUser(req);
  if (!user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }



  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const { prompt, mode, image_url, size, quality } = await req.json();

    if (!prompt) throw new Error("prompt is required");

    // Choose model based on quality preference
    const model = quality === "pro" 
      ? "google/gemini-3-pro-image-preview" 
      : "google/gemini-2.5-flash-image";

    // Build message content
    const userContent: any[] = [];

    if (mode === "edit" && image_url) {
      // Image editing: send image + instruction
      userContent.push(
        { type: "text", text: prompt },
        { type: "image_url", image_url: { url: image_url } }
      );
    } else {
      // Text-to-image generation
      let enhancedPrompt = prompt;
      
      // Add size context if provided
      if (size) {
        const aspectMap: Record<string, string> = {
          "1024x1024": "square 1:1 aspect ratio",
          "1920x1080": "widescreen 16:9 aspect ratio",
          "1080x1920": "vertical 9:16 portrait aspect ratio",
          "1200x630": "social media OG image 1200x630",
          "1280x720": "YouTube thumbnail 1280x720 16:9",
          "800x800": "square 1:1 profile image",
        };
        const aspectHint = aspectMap[size] || "";
        if (aspectHint) {
          enhancedPrompt = `${prompt}. ${aspectHint}. Ultra high resolution, photorealistic.`;
        }
      } else {
        enhancedPrompt = `${prompt}. Ultra high resolution, photorealistic.`;
      }

      userContent.push({ type: "text", text: enhancedPrompt });
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: userContent.length === 1 ? userContent[0].text : userContent }],
        modalities: ["image", "text"],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Usage credits exhausted. Please add credits." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const message = data.choices?.[0]?.message;
    const imageData = message?.images?.[0]?.image_url?.url;
    const textContent = message?.content || "";

    if (!imageData) {
      throw new Error("No image was generated. Try rephrasing your prompt.");
    }

    return new Response(JSON.stringify({ 
      image_url: imageData, 
      description: textContent,
      model,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-image error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

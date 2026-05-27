import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  // Require authenticated user to prevent abuse of paid AI credits
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  {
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
  }

  try {
    const { message, storyboard } = await req.json();
    if (!message || !storyboard) {
      return new Response(JSON.stringify({ error: "Message and storyboard are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const systemPrompt = `You are an AI video editor assistant. The user has a storyboard and wants to modify it using natural language.

Current storyboard:
Title: ${storyboard.title}
Scenes:
${storyboard.scenes.map((s: any) => `  Scene ${s.scene_number} "${s.title}": Narration: "${s.narration}" | Visual: "${s.visual_description}" | Duration: ${s.duration_seconds}s | Transition: ${s.transition}`).join("\n")}

Respond with valid JSON:
{
  "message": "Human-friendly explanation of what you changed",
  "scene_updates": [
    {
      "scene_number": 1,
      "title": "Updated title or omit if unchanged",
      "narration": "Updated narration or omit",
      "visual_description": "Updated visual or omit",
      "duration_seconds": 5,
      "transition": "fade",
      "text_overlay": "text or null"
    }
  ]
}

Only include scenes that changed in scene_updates. If the user asks something that doesn't require scene changes, return an empty scene_updates array.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
        temperature: 0.5,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("AI error:", errText);
      throw new Error("AI chat failed");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    const parsed = JSON.parse(content);

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Storyboard chat error:", err);
    return new Response(JSON.stringify({ error: "Failed to process chat message" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

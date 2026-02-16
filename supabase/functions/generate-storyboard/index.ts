import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { prompt, scene_count = 6 } = await req.json();
    if (!prompt) return new Response(JSON.stringify({ error: "Prompt is required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const systemPrompt = `You are a professional video storyboard creator for training and compliance content. Given a video description, generate a detailed multi-scene storyboard.

Return valid JSON with this structure:
{
  "title": "Video title",
  "description": "Brief description",
  "scenes": [
    {
      "title": "Scene title",
      "narration": "What the narrator says (2-3 sentences)",
      "visual_description": "What the viewer sees (detailed)",
      "duration_seconds": 5-10,
      "transition": "cut|fade|dissolve|slide",
      "text_overlay": "Optional on-screen text or null"
    }
  ]
}

Guidelines:
- Create exactly ${scene_count} scenes
- Each scene should be 5-10 seconds
- Narration should be natural and professional
- Visual descriptions should be specific and filmable
- Include an intro and outro scene
- Total duration should be ${scene_count * 7} seconds approximately
- Use varied transitions
- Add text overlays for key points`;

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
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("AI error:", errText);
      throw new Error("AI generation failed");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    const parsed = JSON.parse(content);

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Storyboard generation error:", err);
    return new Response(JSON.stringify({ error: "Failed to generate storyboard" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

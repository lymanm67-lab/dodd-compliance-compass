import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function callReplicate(prompt: string, modelId: string, imageUrl?: string) {
  const token = Deno.env.get("REPLICATE_API_TOKEN");
  if (!token) throw new Error("REPLICATE_API_TOKEN is not configured");

  const isI2V = !!imageUrl;
  const model = isI2V ? "stability-ai/stable-video-diffusion" : (modelId || "luma/ray");
  const input: Record<string, unknown> = { prompt: prompt.substring(0, 1000) };
  if (isI2V) input.input_image = imageUrl;
  if (model === "minimax/video-01" && !isI2V) input.prompt_optimizer = true;

  // Official models use /v1/models/{owner}/{name}/predictions
  const apiUrl = `https://api.replicate.com/v1/models/${model}/predictions`;
  const maxRetries = 3;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "Prefer": "respond-async" },
      body: JSON.stringify({ input }),
    });

    if (res.status === 429) {
      const body = await res.text();
      const retryAfter = parseInt(body.match(/"retry_after":\s*(\d+)/)?.[1] || "10");
      if (attempt < maxRetries) {
        console.log(`Replicate 429 — retrying in ${retryAfter}s (attempt ${attempt + 1}/${maxRetries})`);
        await new Promise(r => setTimeout(r, retryAfter * 1000));
        continue;
      }
      throw { status: 429, message: `Rate limited by Replicate. Please wait ${retryAfter}s and try again.` };
    }

    if (!res.ok) throw new Error(`Replicate error: ${res.status} ${await res.text()}`);
    const data = await res.json();
    return { taskId: data.id, provider: "replicate" };
  }
  throw new Error("Replicate: max retries exceeded");
}

async function callRunway(prompt: string, imageUrl?: string) {
  const key = Deno.env.get("RUNWAY_API_KEY");
  if (!key) throw new Error("RUNWAY_API_KEY is not configured");

  const isI2V = !!imageUrl;
  const endpoint = isI2V
    ? "https://api.dev.runwayml.com/v1/image_to_video"
    : "https://api.dev.runwayml.com/v1/text_to_video";

  const body: Record<string, unknown> = {
    model: "gen4.5",
    ratio: "1280:720",
    duration: 10,
    text_prompt: prompt.substring(0, 500),
  };
  if (isI2V) body.image = imageUrl;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "X-Runway-Version": "2024-11-06",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Runway error: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return { taskId: data.id, provider: "runway" };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { scene_number, visual_description, narration, provider, model_id, image_url } = await req.json();
    if (!visual_description) {
      return new Response(JSON.stringify({ error: "visual_description is required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Build a cinematic prompt from scene data
    const prompt = `${visual_description}. ${narration ? `Context: ${narration}` : ""}`.trim();

    let result;
    if (provider === "runway") {
      result = await callRunway(prompt, image_url);
    } else {
      result = await callReplicate(prompt, model_id || "luma/ray", image_url);
    }

    return new Response(JSON.stringify({
      success: true,
      task_id: result.taskId,
      provider: result.provider,
      scene_number,
    }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("generate-scene-clip error:", error);
    const is429 = typeof error === "object" && error !== null && "status" in error && (error as any).status === 429;
    const msg = is429 ? (error as any).message : (error instanceof Error ? error.message : "Unknown error");
    return new Response(JSON.stringify({ error: msg, retryable: is429 }), {
      status: is429 ? 429 : 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

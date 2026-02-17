import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function pollReplicate(taskId: string) {
  const token = Deno.env.get("REPLICATE_API_TOKEN");
  if (!token) throw new Error("REPLICATE_API_TOKEN not configured");

  const res = await fetch(`https://api.replicate.com/v1/predictions/${taskId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Replicate poll error: ${res.status}`);
  const data = await res.json();

  let outputUrl: string | null = null;
  if (data.output) {
    outputUrl = Array.isArray(data.output) ? data.output[0] : data.output;
  }

  return {
    status: data.status === "succeeded" ? "completed" : data.status === "failed" ? "failed" : "generating",
    output_url: outputUrl,
    error: data.error || null,
  };
}

async function pollRunway(taskId: string) {
  const key = Deno.env.get("RUNWAY_API_KEY");
  if (!key) throw new Error("RUNWAY_API_KEY not configured");

  const res = await fetch(`https://api.dev.runwayml.com/v1/tasks/${taskId}`, {
    headers: {
      Authorization: `Bearer ${key}`,
      "X-Runway-Version": "2024-11-06",
    },
  });
  if (!res.ok) throw new Error(`Runway poll error: ${res.status}`);
  const data = await res.json();

  return {
    status: data.status === "SUCCEEDED" ? "completed" : data.status === "FAILED" ? "failed" : "generating",
    output_url: data.output?.[0] || null,
    error: data.failure || null,
  };
}

async function pollShotstack(taskId: string) {
  const key = Deno.env.get("SHOTSTACK_API_KEY");
  if (!key) throw new Error("SHOTSTACK_API_KEY not configured");

  const shotStackEnv = Deno.env.get("SHOTSTACK_ENV") || "stage";
  const res = await fetch(`https://api.shotstack.io/${shotStackEnv}/render/${taskId}`, {
    headers: { "x-api-key": key },
  });
  if (!res.ok) throw new Error(`ShotStack poll error: ${res.status}`);
  const data = await res.json();
  const renderStatus = data.response?.status;

  return {
    status: renderStatus === "done" ? "completed" : renderStatus === "failed" ? "failed" : "generating",
    output_url: data.response?.url || null,
    error: renderStatus === "failed" ? (data.response?.error || "Render failed") : null,
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { task_id, provider } = await req.json();
    if (!task_id || !provider) {
      return new Response(JSON.stringify({ error: "task_id and provider required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let result;
    if (provider === "shotstack") {
      result = await pollShotstack(task_id);
    } else if (provider === "runway") {
      result = await pollRunway(task_id);
    } else {
      result = await pollReplicate(task_id);
    }

    return new Response(JSON.stringify(result), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("poll-scene-clip error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

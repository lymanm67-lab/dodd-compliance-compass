import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Only the configured video provider may report job results.
  const expectedSecret = Deno.env.get("VIDEO_WEBHOOK_SECRET");
  if (!expectedSecret) {
    console.error("VIDEO_WEBHOOK_SECRET is not configured; rejecting webhook");
    return new Response(JSON.stringify({ error: "Webhook not configured" }), {
      status: 503,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const providedSecret =
    req.headers.get("x-webhook-secret") ??
    new URL(req.url).searchParams.get("secret") ??
    "";

  if (!timingSafeEqual(providedSecret, expectedSecret)) {
    console.warn("Rejected video webhook with invalid secret");
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();
    console.log("Webhook received for prediction id:", body?.id);


    const { id, status, output, error: predictionError } = body;

    if (!id) {
      return new Response(JSON.stringify({ error: "Missing prediction id" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Find the video request by provider_job_id
    const { data: videoRequest, error: findError } = await supabaseAdmin
      .from("video_requests")
      .select("id, user_id")
      .eq("provider_job_id", id)
      .single();

    if (findError || !videoRequest) {
      // Try finding via video_jobs table
      const { data: job } = await supabaseAdmin
        .from("video_jobs")
        .select("request_id")
        .eq("provider_task_id", id)
        .single();

      if (!job) {
        console.error("No matching video request found for prediction:", id);
        return new Response(JSON.stringify({ error: "No matching request" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Update via job's request_id
      const requestId = job.request_id;

      if (status === "succeeded" || status === "completed") {
        const videoUrl = Array.isArray(output) ? output[0] : output;
        await supabaseAdmin.from("video_requests")
          .update({ status: "completed", video_url: videoUrl, output_url: videoUrl })
          .eq("id", requestId);
        await supabaseAdmin.from("video_jobs")
          .update({ status: "completed", output_url: videoUrl, completed_at: new Date().toISOString() })
          .eq("provider_task_id", id);
      } else if (status === "failed") {
        await supabaseAdmin.from("video_requests")
          .update({ status: "failed" })
          .eq("id", requestId);
        await supabaseAdmin.from("video_jobs")
          .update({ status: "failed", error_message: predictionError || "Unknown error", completed_at: new Date().toISOString() })
          .eq("provider_task_id", id);
      }

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Direct match via video_requests.provider_job_id
    if (status === "succeeded" || status === "completed") {
      const videoUrl = Array.isArray(output) ? output[0] : output;
      await supabaseAdmin.from("video_requests")
        .update({ status: "completed", video_url: videoUrl, output_url: videoUrl })
        .eq("id", videoRequest.id);
      await supabaseAdmin.from("video_jobs")
        .update({ status: "completed", output_url: videoUrl, completed_at: new Date().toISOString() })
        .eq("provider_task_id", id);
    } else if (status === "failed") {
      await supabaseAdmin.from("video_requests")
        .update({ status: "failed" })
        .eq("id", videoRequest.id);
      await supabaseAdmin.from("video_jobs")
        .update({ status: "failed", error_message: predictionError || "Unknown error", completed_at: new Date().toISOString() })
        .eq("provider_task_id", id);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("video-webhook error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

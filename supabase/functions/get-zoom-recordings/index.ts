import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

async function getZoomAccessToken(): Promise<string> {
  const accountId = Deno.env.get("ZOOM_ACCOUNT_ID")!;
  const clientId = Deno.env.get("ZOOM_CLIENT_ID")!;
  const clientSecret = Deno.env.get("ZOOM_CLIENT_SECRET")!;

  const credentials = btoa(`${clientId}:${clientSecret}`);
  const res = await fetch(
    `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${accountId}`,
    {
      method: "POST",
      headers: { Authorization: `Basic ${credentials}` },
    }
  );
  if (!res.ok) throw new Error(`Zoom auth failed: ${res.status}`);
  const data = await res.json();
  return data.access_token;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Auth check
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { meeting_id } = await req.json();
    if (!meeting_id) {
      return new Response(JSON.stringify({ error: "meeting_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const accessToken = await getZoomAccessToken();

    // Fetch recordings for the meeting
    const recordingsRes = await fetch(
      `https://api.zoom.us/v2/meetings/${meeting_id}/recordings`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    if (recordingsRes.status === 404) {
      return new Response(
        JSON.stringify({ recordings: [], message: "No recordings found" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!recordingsRes.ok) {
      const errText = await recordingsRes.text();
      throw new Error(`Zoom recordings API error [${recordingsRes.status}]: ${errText}`);
    }

    const recordingsData = await recordingsRes.json();

    const recordings = (recordingsData.recording_files || []).map((f: any) => ({
      id: f.id,
      file_type: f.file_type,
      file_size: f.file_size,
      play_url: f.play_url,
      download_url: f.download_url,
      recording_type: f.recording_type,
      status: f.status,
      recording_start: f.recording_start,
      recording_end: f.recording_end,
    }));

    return new Response(
      JSON.stringify({
        topic: recordingsData.topic,
        start_time: recordingsData.start_time,
        duration: recordingsData.duration,
        share_url: recordingsData.share_url,
        password: recordingsData.password,
        recordings,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error fetching Zoom recordings:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

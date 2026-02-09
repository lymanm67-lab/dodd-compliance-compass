import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface ZoomMeetingRequest {
  topic: string;
  start_time: string; // ISO 8601 format
  duration: number; // minutes
  agenda?: string;
  type?: number; // 1=instant, 2=scheduled (default)
}

async function getZoomAccessToken(): Promise<string> {
  const accountId = Deno.env.get("ZOOM_ACCOUNT_ID");
  const clientId = Deno.env.get("ZOOM_CLIENT_ID");
  const clientSecret = Deno.env.get("ZOOM_CLIENT_SECRET");

  if (!accountId) throw new Error("ZOOM_ACCOUNT_ID is not configured");
  if (!clientId) throw new Error("ZOOM_CLIENT_ID is not configured");
  if (!clientSecret) throw new Error("ZOOM_CLIENT_SECRET is not configured");

  const credentials = btoa(`${clientId}:${clientSecret}`);

  const response = await fetch("https://zoom.us/oauth/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: `grant_type=account_credentials&account_id=${accountId}`,
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Zoom OAuth error:", response.status, errorText);
    throw new Error(`Failed to get Zoom access token [${response.status}]: ${errorText}`);
  }

  const data = await response.json();
  return data.access_token;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { topic, start_time, duration, agenda, type = 2 }: ZoomMeetingRequest = await req.json();

    if (!topic || !start_time || !duration) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: topic, start_time, duration" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get access token via Server-to-Server OAuth
    const accessToken = await getZoomAccessToken();

    // Create meeting using Zoom API
    const meetingResponse = await fetch("https://api.zoom.us/v2/users/me/meetings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        topic,
        type,
        start_time,
        duration,
        agenda: agenda || "",
        settings: {
          join_before_host: true,
          waiting_room: false,
          auto_recording: "none",
          mute_upon_entry: true,
        },
      }),
    });

    if (!meetingResponse.ok) {
      const errorText = await meetingResponse.text();
      console.error("Zoom API error:", meetingResponse.status, errorText);
      throw new Error(`Zoom API error [${meetingResponse.status}]: ${errorText}`);
    }

    const meeting = await meetingResponse.json();

    return new Response(
      JSON.stringify({
        success: true,
        meeting_id: meeting.id,
        join_url: meeting.join_url,
        start_url: meeting.start_url,
        topic: meeting.topic,
        start_time: meeting.start_time,
        duration: meeting.duration,
        password: meeting.password,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error creating Zoom meeting:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { encryptToken, decryptToken } from "../_shared/crypto.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const GOOGLE_CLIENT_ID = Deno.env.get("GOOGLE_YOUTUBE_CLIENT_ID")!;
const GOOGLE_CLIENT_SECRET = Deno.env.get("GOOGLE_YOUTUBE_CLIENT_SECRET")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

async function refreshAccessToken(refreshToken: string): Promise<string | null> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  const data = await res.json();
  return data.access_token || null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { video_url, title, description, privacy_status, tags, video_request_id, playlist_name } = await req.json();

    // Auth
    const authHeader = req.headers.get("Authorization");
    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const supabaseUser = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader || "" } },
    });
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get tokens
    const { data: tokenRow } = await supabaseAdmin
      .from("youtube_tokens")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!tokenRow) {
      return new Response(JSON.stringify({ error: "YouTube not connected. Please connect your account first." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Decrypt and refresh token if expired
    const encryptionKey = Deno.env.get("PAYROLL_ENCRYPTION_KEY");
    if (!encryptionKey) {
      return new Response(JSON.stringify({ error: "Encryption key not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let accessToken: string;
    try {
      accessToken = await decryptToken(tokenRow.access_token, encryptionKey);
    } catch {
      return new Response(JSON.stringify({ error: "Failed to decrypt token. Please reconnect YouTube." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (new Date(tokenRow.token_expires_at) < new Date()) {
      let decryptedRefresh: string;
      try {
        decryptedRefresh = await decryptToken(tokenRow.refresh_token, encryptionKey);
      } catch {
        return new Response(JSON.stringify({ error: "Failed to decrypt refresh token. Please reconnect YouTube." }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const newToken = await refreshAccessToken(decryptedRefresh);
      if (!newToken) {
        return new Response(JSON.stringify({ error: "Failed to refresh YouTube token. Please reconnect." }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      accessToken = newToken;
      const encryptedNew = await encryptToken(newToken, encryptionKey);
      await supabaseAdmin.from("youtube_tokens").update({
        access_token: encryptedNew,
        token_expires_at: new Date(Date.now() + 3600 * 1000).toISOString(),
      }).eq("user_id", user.id);
    }

    // Create upload record
    const { data: uploadRecord, error: insertError } = await supabaseAdmin
      .from("youtube_uploads")
      .insert({
        user_id: user.id,
        video_request_id: video_request_id || null,
        title,
        description: description || "",
        privacy_status: privacy_status || "private",
        tags: tags || [],
        status: "uploading",
      })
      .select()
      .single();

    if (insertError) {
      console.error("Insert error:", insertError);
      return new Response(JSON.stringify({ error: "Failed to create upload record" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Download video
    console.log("Downloading video from:", video_url);
    const videoRes = await fetch(video_url);
    if (!videoRes.ok) {
      await supabaseAdmin.from("youtube_uploads").update({
        status: "failed",
        error_message: "Failed to download video file",
      }).eq("id", uploadRecord.id);
      return new Response(JSON.stringify({ error: "Failed to download video" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const videoBlob = await videoRes.blob();

    // YouTube resumable upload - init
    const metadata = {
      snippet: {
        title,
        description: description || "",
        tags: tags || [],
        categoryId: "27", // Education
      },
      status: {
        privacyStatus: privacy_status || "private",
        selfDeclaredMadeForKids: false,
      },
    };

    const initRes = await fetch(
      "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json; charset=UTF-8",
          "X-Upload-Content-Length": String(videoBlob.size),
          "X-Upload-Content-Type": videoBlob.type || "video/mp4",
        },
        body: JSON.stringify(metadata),
      }
    );

    if (!initRes.ok) {
      const errText = await initRes.text();
      console.error("YouTube init upload failed:", errText);
      await supabaseAdmin.from("youtube_uploads").update({
        status: "failed",
        error_message: `YouTube API error: ${initRes.status}`,
      }).eq("id", uploadRecord.id);
      return new Response(JSON.stringify({ error: "YouTube upload init failed", details: errText }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const uploadUrl = initRes.headers.get("Location");
    if (!uploadUrl) {
      await supabaseAdmin.from("youtube_uploads").update({
        status: "failed",
        error_message: "No upload URL returned",
      }).eq("id", uploadRecord.id);
      return new Response(JSON.stringify({ error: "No upload URL from YouTube" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Upload the actual video
    const uploadRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": videoBlob.type || "video/mp4",
        "Content-Length": String(videoBlob.size),
      },
      body: videoBlob,
    });

    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      console.error("YouTube upload failed:", errText);
      await supabaseAdmin.from("youtube_uploads").update({
        status: "failed",
        error_message: `Upload failed: ${uploadRes.status}`,
      }).eq("id", uploadRecord.id);
      return new Response(JSON.stringify({ error: "Video upload failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const uploadData = await uploadRes.json();
    const youtubeVideoId = uploadData.id;
    const youtubeUrl = `https://www.youtube.com/watch?v=${youtubeVideoId}`;

    // Add to playlist if specified
    let playlistId: string | null = null;
    if (playlist_name && youtubeVideoId) {
      try {
        // Search for existing playlist
        const playlistsRes = await fetch(
          `https://www.googleapis.com/youtube/v3/playlists?part=snippet&mine=true&maxResults=50`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        const playlistsData = await playlistsRes.json();
        const existing = playlistsData.items?.find(
          (p: any) => p.snippet.title.toLowerCase() === playlist_name.toLowerCase()
        );

        if (existing) {
          playlistId = existing.id;
        } else {
          // Create new playlist
          const createRes = await fetch(
            "https://www.googleapis.com/youtube/v3/playlists?part=snippet,status",
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                snippet: {
                  title: playlist_name,
                  description: `${playlist_name} - Videos from FocusOS™ Studio Agent`,
                },
                status: { privacyStatus: privacy_status || "private" },
              }),
            }
          );
          const createData = await createRes.json();
          playlistId = createData.id || null;
        }

        // Add video to playlist
        if (playlistId) {
          await fetch(
            "https://www.googleapis.com/youtube/v3/playlistItems?part=snippet",
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                snippet: {
                  playlistId,
                  resourceId: {
                    kind: "youtube#video",
                    videoId: youtubeVideoId,
                  },
                },
              }),
            }
          );
          console.log(`Added video ${youtubeVideoId} to playlist ${playlistId}`);
        }
      } catch (playlistErr) {
        console.error("Playlist error (non-fatal):", playlistErr);
      }
    }

    // Update record with success
    await supabaseAdmin.from("youtube_uploads").update({
      status: "completed",
      youtube_video_id: youtubeVideoId,
      youtube_url: youtubeUrl,
    }).eq("id", uploadRecord.id);

    return new Response(JSON.stringify({
      success: true,
      youtube_video_id: youtubeVideoId,
      youtube_url: youtubeUrl,
      upload_id: uploadRecord.id,
      playlist_id: playlistId,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("YouTube upload error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

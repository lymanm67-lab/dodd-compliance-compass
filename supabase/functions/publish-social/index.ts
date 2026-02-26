import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { encode as base64Encode } from "https://deno.land/std@0.168.0/encoding/base64.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// ─── Twitter/X OAuth 1.0a helpers ───

function percentEncode(str: string): string {
  return encodeURIComponent(str)
    .replace(/!/g, "%21")
    .replace(/\*/g, "%2A")
    .replace(/'/g, "%27")
    .replace(/\(/g, "%28")
    .replace(/\)/g, "%29");
}

function generateNonce(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function hmacSha1(key: string, data: string): Promise<string> {
  const encoder = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(data));
  return base64Encode(new Uint8Array(signature));
}

async function buildOAuthHeader(
  method: string,
  url: string,
  consumerKey: string,
  consumerSecret: string,
  accessToken: string,
  accessTokenSecret: string,
): string {
  const oauthParams: Record<string, string> = {
    oauth_consumer_key: consumerKey,
    oauth_nonce: generateNonce(),
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: accessToken,
    oauth_version: "1.0",
  };

  // IMPORTANT: Do NOT include POST body params for JSON requests
  const paramString = Object.keys(oauthParams)
    .sort()
    .map((k) => `${percentEncode(k)}=${percentEncode(oauthParams[k])}`)
    .join("&");

  const signatureBase = `${method}&${percentEncode(url)}&${percentEncode(paramString)}`;
  const signingKey = `${percentEncode(consumerSecret)}&${percentEncode(accessTokenSecret)}`;
  oauthParams.oauth_signature = await hmacSha1(signingKey, signatureBase);

  const headerString = Object.keys(oauthParams)
    .sort()
    .map((k) => `${percentEncode(k)}="${percentEncode(oauthParams[k])}"`)
    .join(", ");

  return `OAuth ${headerString}`;
}

// ─── Platform publishers ───

async function publishToTwitter(text: string): Promise<{ success: boolean; id?: string; error?: string }> {
  const consumerKey = Deno.env.get("TWITTER_CONSUMER_KEY");
  const consumerSecret = Deno.env.get("TWITTER_CONSUMER_SECRET");
  const accessToken = Deno.env.get("TWITTER_ACCESS_TOKEN");
  const accessTokenSecret = Deno.env.get("TWITTER_ACCESS_TOKEN_SECRET");

  if (!consumerKey || !consumerSecret || !accessToken || !accessTokenSecret) {
    return { success: false, error: "Twitter API credentials not configured" };
  }

  const url = "https://api.x.com/2/tweets";
  const authHeader = buildOAuthHeader("POST", url, consumerKey, consumerSecret, accessToken, accessTokenSecret);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error("Twitter error:", res.status, JSON.stringify(data));
      return { success: false, error: `Twitter API ${res.status}: ${data?.detail || data?.title || JSON.stringify(data)}` };
    }

    return { success: true, id: data?.data?.id };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Unknown Twitter error" };
  }
}

async function publishToLinkedIn(text: string): Promise<{ success: boolean; id?: string; error?: string }> {
  const accessToken = Deno.env.get("LINKEDIN_ACCESS_TOKEN");
  const authorUrn = Deno.env.get("LINKEDIN_AUTHOR_URN"); // e.g. "urn:li:person:abc123" or "urn:li:organization:123"

  if (!accessToken || !authorUrn) {
    return { success: false, error: "LinkedIn credentials not configured (LINKEDIN_ACCESS_TOKEN, LINKEDIN_AUTHOR_URN)" };
  }

  try {
    const res = await fetch("https://api.linkedin.com/v2/ugcPosts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Restli-Protocol-Version": "2.0.0",
      },
      body: JSON.stringify({
        author: authorUrn,
        lifecycleState: "PUBLISHED",
        specificContent: {
          "com.linkedin.ugc.ShareContent": {
            shareCommentary: { text },
            shareMediaCategory: "NONE",
          },
        },
        visibility: {
          "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
        },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error("LinkedIn error:", res.status, JSON.stringify(data));
      return { success: false, error: `LinkedIn API ${res.status}: ${JSON.stringify(data)}` };
    }

    return { success: true, id: data?.id };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Unknown LinkedIn error" };
  }
}

async function publishToFacebook(text: string): Promise<{ success: boolean; id?: string; error?: string }> {
  const pageAccessToken = Deno.env.get("FACEBOOK_PAGE_ACCESS_TOKEN");
  const pageId = Deno.env.get("FACEBOOK_PAGE_ID");

  if (!pageAccessToken || !pageId) {
    return { success: false, error: "Facebook credentials not configured (FACEBOOK_PAGE_ACCESS_TOKEN, FACEBOOK_PAGE_ID)" };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v19.0/${pageId}/feed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        access_token: pageAccessToken,
      }),
    });

    const data = await res.json();
    if (!res.ok || data.error) {
      console.error("Facebook error:", JSON.stringify(data));
      return { success: false, error: `Facebook API: ${data?.error?.message || JSON.stringify(data)}` };
    }

    return { success: true, id: data?.id };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Unknown Facebook error" };
  }
}

// ─── Main handler ───

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { content_draft_id, platforms, social_media_pack } = await req.json();

    if (!social_media_pack) {
      throw new Error("social_media_pack is required");
    }

    const targetPlatforms: string[] = platforms || ["twitter", "linkedin", "facebook"];
    const results: Record<string, { success: boolean; id?: string; error?: string }> = {};

    const promises = targetPlatforms.map(async (platform: string) => {
      switch (platform) {
        case "twitter": {
          const text = social_media_pack.twitter;
          if (text) results.twitter = await publishToTwitter(text);
          else results.twitter = { success: false, error: "No twitter content in pack" };
          break;
        }
        case "linkedin": {
          const text = social_media_pack.linkedin;
          if (text) results.linkedin = await publishToLinkedIn(text);
          else results.linkedin = { success: false, error: "No linkedin content in pack" };
          break;
        }
        case "facebook": {
          const text = social_media_pack.facebook;
          if (text) results.facebook = await publishToFacebook(text);
          else results.facebook = { success: false, error: "No facebook content in pack" };
          break;
        }
      }
    });

    await Promise.all(promises);

    // Update the content_draft with publish results if an ID was provided
    if (content_draft_id) {
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      );

      await supabase
        .from("content_drafts")
        .update({
          social_media_pack: {
            ...social_media_pack,
            publish_results: results,
            published_at: new Date().toISOString(),
          },
        })
        .eq("id", content_draft_id);
    }

    console.log("Social media publish results:", JSON.stringify(results));

    return new Response(
      JSON.stringify({ success: true, results }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("publish-social error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});

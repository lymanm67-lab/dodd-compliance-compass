import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

// 1x1 transparent GIF pixel
const TRACKING_PIXEL = new Uint8Array([
  0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00, 0x01, 0x00,
  0x80, 0x00, 0x00, 0xff, 0xff, 0xff, 0x00, 0x00, 0x00, 0x21,
  0xf9, 0x04, 0x01, 0x00, 0x00, 0x00, 0x00, 0x2c, 0x00, 0x00,
  0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0x02, 0x02, 0x44,
  0x01, 0x00, 0x3b
]);

serve(async (req) => {
  try {
    const url = new URL(req.url);
    
    // Extract tracking parameters
    const email = url.searchParams.get("e");
    const campaign = url.searchParams.get("c");
    const template = url.searchParams.get("t");
    const subjectVariant = url.searchParams.get("sv");

    if (email && campaign) {
      // Get request metadata
      const userAgent = req.headers.get("user-agent") || "";
      const forwardedFor = req.headers.get("x-forwarded-for");
      const ipAddress = forwardedFor?.split(",")[0].trim() || "unknown";

      // Log the open
      const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);
      
      // Log the open to email_opens
      await supabase
        .from("email_opens")
        .insert({
          email: decodeURIComponent(email),
          campaign,
          template,
          subject_variant: subjectVariant,
          ip_address: ipAddress,
          user_agent: userAgent,
        });

      // Also log to activity timeline
      await supabase
        .from("lead_activity_log")
        .insert({
          email: decodeURIComponent(email),
          activity_type: "email_open",
          activity_details: { campaign, template, subject_variant: subjectVariant },
          campaign,
          ip_address: ipAddress,
          user_agent: userAgent,
        });
    }

    // Return the tracking pixel
    return new Response(TRACKING_PIXEL, {
      status: 200,
      headers: {
        "Content-Type": "image/gif",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Pragma": "no-cache",
        "Expires": "0",
      },
    });
  } catch (error) {
    console.error("Error in track-email-open:", error);
    
    // Still return the pixel even on error
    return new Response(TRACKING_PIXEL, {
      status: 200,
      headers: {
        "Content-Type": "image/gif",
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  }
});

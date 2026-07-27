import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Authentication required" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Invalid authentication" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
    const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
    const twilioPhone = Deno.env.get("TWILIO_PHONE_NUMBER");

    if (!accountSid || !authToken || !twilioPhone) {
      throw new Error("Twilio credentials not configured");
    }

    const { action, to, body: messageBody, twiml } = await req.json();

    if (!action || !to) {
      throw new Error("action and to are required");
    }
    if (typeof to !== "string" || !/^\+?[0-9]{7,15}$/.test(to.replace(/[\s()-]/g, ""))) {
      return new Response(JSON.stringify({ error: "Invalid destination number" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // The destination must be a lead/contact owned by the caller.
    const normalized = to.replace(/[^0-9]/g, "").slice(-10);
    const supabaseAdmin = createClient(
      supabaseUrl,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: ownedLeads } = await supabaseAdmin
      .from("outreach_leads")
      .select("id, phone")
      .eq("user_id", user.id)
      .not("phone", "is", null)
      .limit(2000);

    const owns = (ownedLeads || []).some(
      (l: { phone: string | null }) =>
        (l.phone || "").replace(/[^0-9]/g, "").slice(-10) === normalized,
    );
    if (!owns) {
      return new Response(
        JSON.stringify({ error: "Destination number is not one of your saved leads" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Per-user hourly send cap
    const { count: recentSends } = await supabaseAdmin
      .from("outreach_activities")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .in("activity_type", ["sms", "call"])
      .gte("created_at", new Date(Date.now() - 3600_000).toISOString());

    if ((recentSends ?? 0) >= 100) {
      return new Response(
        JSON.stringify({ error: "Hourly sending limit reached. Try again later." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const twilioBase = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}`;
    const basicAuth = btoa(`${accountSid}:${authToken}`);


    let result;

    if (action === "sms") {
      const response = await fetch(`${twilioBase}/Messages.json`, {
        method: "POST",
        headers: {
          "Authorization": `Basic ${basicAuth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          To: to,
          From: twilioPhone,
          Body: messageBody || "Hello from FocusOS™",
        }),
      });
      result = await response.json();
      if (!response.ok) {
        throw new Error(`Twilio SMS error [${response.status}]: ${JSON.stringify(result)}`);
      }
    } else if (action === "call") {
      const defaultTwiml = `<Response><Say voice="alice">Hello, this is a follow-up call from Focused Driven Compliance Advisors. We wanted to discuss your compliance consultation request. Please call us back at your convenience. Thank you.</Say></Response>`;
      const response = await fetch(`${twilioBase}/Calls.json`, {
        method: "POST",
        headers: {
          "Authorization": `Basic ${basicAuth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          To: to,
          From: twilioPhone,
          Twiml: twiml || defaultTwiml,
        }),
      });
      result = await response.json();
      if (!response.ok) {
        throw new Error(`Twilio Call error [${response.status}]: ${JSON.stringify(result)}`);
      }
    } else {
      throw new Error(`Unknown action: ${action}`);
    }

    return new Response(JSON.stringify({ success: true, data: result }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("twilio-outreach error:", message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

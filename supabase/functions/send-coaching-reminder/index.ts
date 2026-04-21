import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const {
      client_email,
      client_name,
      zoom_url,
      session_time_est,
      session_time_cst,
      session_title,
      session_number,
    } = await req.json();

    if (!client_email || !client_name) {
      return new Response(
        JSON.stringify({ error: "client_email and client_name required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const isReminder = !zoom_url;
    const sessionLabel = session_title || "Platform Orientation & Agency Setup";
    const sessionNum = session_number || 1;

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const idempotencyKey = `coaching-zoom-${client_email}-${sessionNum}-${
      new Date().toISOString().slice(0, 10)
    }-${isReminder ? "reminder" : "link"}`;

    const recipients = [
      client_email,
      "info@focuseddriven.com",
      "lymanm67@gmail.com",
    ];

    const results: Array<{ to: string; ok: boolean; error?: unknown }> = [];

    for (const to of recipients) {
      const { data, error } = await supabase.functions.invoke(
        "send-transactional-email",
        {
          body: {
            templateName: "coaching-zoom-link",
            recipientEmail: to,
            idempotencyKey: `${idempotencyKey}-${to}`,
            templateData: {
              name: to === client_email ? client_name : `${client_name} (cc)`,
              zoomUrl: zoom_url,
              sessionTitle: sessionLabel,
              sessionNumber: sessionNum,
              sessionTimeCst: session_time_cst,
              sessionTimeEst: session_time_est,
              isReminder,
            },
          },
        }
      );

      if (error) {
        console.error(`Send failed for ${to}:`, error);
        results.push({ to, ok: false, error: error.message || String(error) });
      } else {
        console.log(`Send queued for ${to}:`, data);
        results.push({ to, ok: true });
      }
    }

    const allOk = results.every((r) => r.ok);
    return new Response(JSON.stringify({ success: allOk, results }), {
      status: allOk ? 200 : 502,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error sending reminder:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

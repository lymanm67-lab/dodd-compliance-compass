import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { Resend } from "npm:resend@2.0.0";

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
    // Authenticate the requesting user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Authentication required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) throw new Error("RESEND_API_KEY not configured");

    const resend = new Resend(resendKey);

    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const body = await req.json();
    const { campaignId, cc, bcc, testEmail, subject: testSubject, body_html: testHtml, fromName: testFromName } = body as {
      campaignId?: string;
      cc?: string[];
      bcc?: string[];
      testEmail?: string;
      subject?: string;
      body_html?: string;
      fromName?: string;
    };

    const ccList = Array.isArray(cc) ? cc.filter(Boolean) : undefined;
    const bccList = Array.isArray(bcc) ? bcc.filter(Boolean) : undefined;
    const defaultFrom = "FocusOS™ <notifications@compliancecompassapp.com>";
    const buildFrom = (name?: string) => name ? `${name} <notifications@compliancecompassapp.com>` : defaultFrom;

    // === TEST SEND PATH ===
    if (testEmail) {
      if (!testSubject || !testHtml) {
        throw new Error("testEmail requires subject and body_html");
      }
      // Prevent abuse: only allow test sends to the authenticated user's own email
      if (!user.email || testEmail.trim().toLowerCase() !== user.email.toLowerCase()) {
        return new Response(
          JSON.stringify({ error: "Test emails can only be sent to your own account email address." }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      // Render with sample merge data so {{name}} etc. resolve
      const sample: Record<string, string> = {
        name: "Test User",
        first_name: "Test",
        last_name: "User",
        company: "Test Company",
        company_name: "FocusOS™",
        webinar_name: "Sample Webinar",
      };
      let html = testHtml;
      let subject = testSubject;
      for (const [k, v] of Object.entries(sample)) {
        const re = new RegExp(`\\{\\{${k}\\}\\}`, "g");
        html = html.replace(re, v);
        subject = subject.replace(re, v);
      }
      html = html.replace(/\{\{\w+\}\}/g, "");
      subject = subject.replace(/\{\{\w+\}\}/g, "");

      const result: any = await resend.emails.send({
        from: buildFrom(testFromName),
        to: [testEmail],
        cc: ccList && ccList.length > 0 ? ccList : undefined,
        bcc: bccList && bccList.length > 0 ? bccList : undefined,
        subject,
        html,
      });

      console.log("[send-campaign] test send result:", JSON.stringify(result));

      if (result?.error) {
        const errMsg = result.error?.message || JSON.stringify(result.error);
        return new Response(
          JSON.stringify({ error: `Resend rejected: ${errMsg}`, details: result.error }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ success: true, test: true, to: testEmail, id: result?.data?.id }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!campaignId) throw new Error("campaignId is required");

    // Get campaign and verify ownership
    const { data: campaign, error: campErr } = await supabase
      .from("email_campaigns")
      .select("*")
      .eq("id", campaignId)
      .single();

    if (campErr || !campaign) throw new Error("Campaign not found");

    if (campaign.user_id !== user.id) {
      return new Response(
        JSON.stringify({ error: "Unauthorized: You don't own this campaign" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Update status to sending
    await supabase
      .from("email_campaigns")
      .update({ status: "sending" })
      .eq("id", campaignId);

    // Get recipients
    const { data: recipients, error: recErr } = await supabase
      .from("email_campaign_recipients")
      .select("*")
      .eq("campaign_id", campaignId)
      .eq("status", "pending");

    if (recErr || !recipients || recipients.length === 0) {
      await supabase
        .from("email_campaigns")
        .update({ status: "sent", sent_at: new Date().toISOString(), total_sent: 0 })
        .eq("id", campaignId);
      return new Response(JSON.stringify({ message: "No recipients to send to" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let sentCount = 0;
    let bouncedCount = 0;

    // Send in batches of 10 with delay
    const batchSize = 10;
    for (let i = 0; i < recipients.length; i += batchSize) {
      const batch = recipients.slice(i, i + batchSize);

      const results = await Promise.allSettled(
        batch.map(async (recipient) => {
          // Replace merge tags
          let html = campaign.body_html;
          let subject = campaign.subject;
          const mergeData = (recipient.merge_data as Record<string, string>) || {};

          for (const [key, value] of Object.entries(mergeData)) {
            const regex = new RegExp(`\\{\\{${key}\\}\\}`, "g");
            html = html.replace(regex, value || "");
            subject = subject.replace(regex, value || "");
          }

          // Replace any remaining merge tags with empty
          html = html.replace(/\{\{\w+\}\}/g, "");
          subject = subject.replace(/\{\{\w+\}\}/g, "");

          try {
            await resend.emails.send({
              from: defaultFrom,
              to: [recipient.email],
              cc: ccList && ccList.length > 0 ? ccList : undefined,
              bcc: bccList && bccList.length > 0 ? bccList : undefined,
              subject,
              html,
            });

            await supabase
              .from("email_campaign_recipients")
              .update({ status: "sent", sent_at: new Date().toISOString() })
              .eq("id", recipient.id);

            sentCount++;
          } catch (sendErr: unknown) {
            const errMsg = sendErr instanceof Error ? sendErr.message : "Unknown error";
            await supabase
              .from("email_campaign_recipients")
              .update({ status: "bounced", bounced_at: new Date().toISOString(), error_message: errMsg })
              .eq("id", recipient.id);
            bouncedCount++;
          }
        })
      );

      // Rate limit: wait 1 second between batches
      if (i + batchSize < recipients.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    // Update campaign stats
    await supabase
      .from("email_campaigns")
      .update({
        status: "sent",
        sent_at: new Date().toISOString(),
        total_sent: sentCount,
        total_bounced: bouncedCount,
      })
      .eq("id", campaignId);

    return new Response(
      JSON.stringify({ success: true, sent: sentCount, bounced: bouncedCount }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("send-campaign error:", message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

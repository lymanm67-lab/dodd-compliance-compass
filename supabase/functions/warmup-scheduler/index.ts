import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Warmup schedule: day -> volume
// Warmup: all new sends done by Day 10 (Feb 21). Days 11-12 are follow-up reminders.
const WARMUP_SCHEDULE: Record<number, number> = {
  1: 25,     // Day 1 - Feb 12 (DONE)
  2: 50,     // Day 2 - Feb 13
  3: 150,    // Day 3 - Feb 14
  4: 400,    // Day 4 - Feb 15
  5: 800,    // Day 5 - Feb 16
  6: 1500,   // Day 6 - Feb 17
  7: 2500,   // Day 7 - Feb 18
  8: 4000,   // Day 8 - Feb 19
  9: 6000,   // Day 9 - Feb 20
  10: 11000, // Day 10 - Feb 21 (remaining full list)
};

// Days 11 & 12 are follow-up reminder sends to non-openers
const FOLLOWUP_DAYS: Record<number, boolean> = {
  11: true, // Feb 22 - follow-up
  12: true, // Feb 23 - final reminder
};

const START_DATE = "2026-02-12"; // Day 1

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) throw new Error("RESEND_API_KEY not configured");
    const resend = new Resend(resendKey);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Calculate warmup day
    const startDate = new Date(START_DATE + "T00:00:00Z");
    const now = new Date();
    const daysDiff = Math.floor((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    console.log(`[WARMUP] Day ${daysDiff} of warmup schedule`);

    if (daysDiff < 2) {
      return new Response(JSON.stringify({ message: "Day 1 already sent manually", day: daysDiff }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (daysDiff > 12) {
      return new Response(JSON.stringify({ message: "Warmup complete! All days done.", day: daysDiff }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const isFollowUp = FOLLOWUP_DAYS[daysDiff] === true;
    const targetVolume = isFollowUp ? 11000 : (WARMUP_SCHEDULE[daysDiff] || 0);

    if (!isFollowUp && targetVolume === 0) {
      return new Response(JSON.stringify({ message: `No schedule for day ${daysDiff}` }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check if today's campaign already exists
    const todayStr = now.toISOString().split("T")[0];
    const { data: existingCampaign } = await supabase
      .from("email_campaigns")
      .select("id")
      .ilike("name", `%Warmup Day ${daysDiff}%`)
      .single();

    if (existingCampaign) {
      return new Response(JSON.stringify({ message: `Day ${daysDiff} campaign already exists`, campaignId: existingCampaign.id }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get all previous warmup campaign IDs
    const { data: prevCampaigns } = await supabase
      .from("email_campaigns")
      .select("id")
      .ilike("name", "%Warmup Day%");

    const prevCampaignIds = (prevCampaigns || []).map((c: { id: string }) => c.id);

    // Get webinar registrations to exclude
    const { data: webinarRegs } = await supabase
      .from("webinar_registrations")
      .select("email");
    const webinarEmails = new Set((webinarRegs || []).map((w: { email: string }) => w.email.toLowerCase()));

    let batch: { email: string; first_name: string | null; last_name: string | null; company: string | null }[] = [];

    if (isFollowUp) {
      // FOLLOW-UP MODE: Re-send to people who received but did NOT open
      console.log(`[WARMUP] Day ${daysDiff}: Follow-up mode — targeting non-openers`);

      if (prevCampaignIds.length === 0) {
        return new Response(JSON.stringify({ message: "No previous campaigns for follow-up" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Get all sent recipients who never opened
      const { data: nonOpeners } = await supabase
        .from("email_campaign_recipients")
        .select("email, name, merge_data")
        .in("campaign_id", prevCampaignIds)
        .eq("status", "sent")
        .is("opened_at", null);

      // Deduplicate and exclude webinar registrants
      const seen = new Set<string>();
      batch = (nonOpeners || [])
        .filter((r: { email: string }) => {
          const e = r.email.toLowerCase();
          if (seen.has(e) || webinarEmails.has(e)) return false;
          seen.add(e);
          return true;
        })
        .map((r: { email: string; name: string | null; merge_data: Record<string, string> | null }) => ({
          email: r.email,
          first_name: r.merge_data?.first_name || r.name?.split(" ")[0] || null,
          last_name: r.name?.split(" ").slice(1).join(" ") || null,
          company: r.merge_data?.company || null,
        }));

      console.log(`[WARMUP] Day ${daysDiff}: ${batch.length} non-openers for follow-up`);
    } else {
      // WARMUP MODE: Send to new contacts not yet reached
      let alreadySentEmails: string[] = [];
      if (prevCampaignIds.length > 0) {
        const { data: sentRecipients } = await supabase
          .from("email_campaign_recipients")
          .select("email")
          .in("campaign_id", prevCampaignIds)
          .eq("status", "sent");
        alreadySentEmails = (sentRecipients || []).map((r: { email: string }) => r.email.toLowerCase());
      }
      const alreadySentSet = new Set(alreadySentEmails);

      const { data: allContacts } = await supabase
        .from("email_contacts")
        .select("id, email, first_name, last_name, company")
        .eq("subscribed", true)
        .order("created_at", { ascending: true })
        .limit(targetVolume + alreadySentEmails.length + 500);

      if (!allContacts || allContacts.length === 0) {
        return new Response(JSON.stringify({ message: "No contacts available" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const eligible = allContacts.filter((c: { email: string }) => {
        const emailLower = c.email.toLowerCase();
        return !alreadySentSet.has(emailLower) && !webinarEmails.has(emailLower);
      });

      batch = eligible.slice(0, targetVolume);
      console.log(`[WARMUP] Day ${daysDiff}: Sending to ${batch.length} of ${targetVolume} target (${eligible.length} eligible)`);
    }

    // Get the owner user_id from Day 1 campaign
    const { data: day1Campaign } = await supabase
      .from("email_campaigns")
      .select("user_id, subject, body_html")
      .ilike("name", "%Warmup Day 1%")
      .single();

    if (!day1Campaign) throw new Error("Day 1 campaign not found for user_id reference");

    // Create today's campaign
    const { data: newCampaign, error: createErr } = await supabase
      .from("email_campaigns")
      .insert({
        user_id: day1Campaign.user_id,
        name: isFollowUp
          ? `Webinar Follow-Up Day ${daysDiff} — ${batch.length} Non-Openers`
          : `Webinar Warmup Day ${daysDiff} — ${batch.length} Contacts`,
        subject: day1Campaign.subject,
        body_html: day1Campaign.body_html,
        template_type: "warmup",
        audience_type: "warmup-auto",
        status: "sending",
        total_recipients: batch.length,
      })
      .select()
      .single();

    if (createErr || !newCampaign) throw new Error(`Failed to create campaign: ${createErr?.message}`);

    // Insert recipients
    const recipientRows = batch.map((c: { email: string; first_name: string | null; last_name: string | null; company: string | null }) => ({
      campaign_id: newCampaign.id,
      email: c.email,
      name: [c.first_name, c.last_name].filter(Boolean).join(" ") || null,
      merge_data: {
        first_name: c.first_name || "there",
        company: c.company || "your agency",
      },
      status: "pending",
    }));

    await supabase.from("email_campaign_recipients").insert(recipientRows);

    // Send emails
    let sentCount = 0;
    let bouncedCount = 0;
    const batchSize = 10;

    for (let i = 0; i < recipientRows.length; i += batchSize) {
      const sendBatch = recipientRows.slice(i, i + batchSize);

      await Promise.allSettled(
        sendBatch.map(async (recipient) => {
          let html = newCampaign.body_html;
          let subject = newCampaign.subject;
          const mergeData = recipient.merge_data as Record<string, string>;

          for (const [key, value] of Object.entries(mergeData)) {
            const regex = new RegExp(`\\{\\{${key}\\}\\}`, "g");
            html = html.replace(regex, value || "");
            subject = subject.replace(regex, value || "");
          }
          html = html.replace(/\{\{\w+\}\}/g, "");
          subject = subject.replace(/\{\{\w+\}\}/g, "");

          try {
            await resend.emails.send({
              from: "FocusOS™ <notifications@compliancecompassapp.com>",
              to: [recipient.email],
              subject,
              html,
            });

            await supabase
              .from("email_campaign_recipients")
              .update({ status: "sent", sent_at: new Date().toISOString() })
              .eq("campaign_id", newCampaign.id)
              .eq("email", recipient.email);

            sentCount++;
          } catch (sendErr: unknown) {
            const errMsg = sendErr instanceof Error ? sendErr.message : "Unknown error";
            await supabase
              .from("email_campaign_recipients")
              .update({ status: "bounced", bounced_at: new Date().toISOString(), error_message: errMsg })
              .eq("campaign_id", newCampaign.id)
              .eq("email", recipient.email);
            bouncedCount++;
          }
        })
      );

      if (i + batchSize < recipientRows.length) {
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
      .eq("id", newCampaign.id);

    console.log(`[WARMUP] Day ${daysDiff} complete: ${sentCount} sent, ${bouncedCount} bounced`);

    return new Response(
      JSON.stringify({ success: true, day: daysDiff, sent: sentCount, bounced: bouncedCount }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("[WARMUP] Error:", message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

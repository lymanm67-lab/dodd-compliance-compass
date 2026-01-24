import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Initialize Supabase client
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Email templates for follow-up sequence
const getFollowUpEmail = (data: {
  name: string;
  primaryNeed?: string;
  budgetRange?: string;
  sequenceStep: number;
}): { subject: string; html: string } => {
  const { name, primaryNeed, budgetRange, sequenceStep } = data;
  const safeName = name || "there";

  switch (sequenceStep) {
    case 1:
      // Day 3: Value-add follow-up
      return {
        subject: `Quick resource for ${primaryNeed || "your compliance needs"} - Focused Driven Compliance`,
        html: `
          <!DOCTYPE html>
          <html>
          <body style="font-family: 'Segoe UI', sans-serif; padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto;">
              <div style="background: #1a365d; color: white; padding: 20px; text-align: center;">
                <h1 style="margin: 0; font-size: 24px;">Focused Driven Compliance Advisors</h1>
              </div>
              <div style="padding: 20px;">
                <p>Hi ${safeName},</p>
                <p>I wanted to follow up on your recent consultation request ${primaryNeed ? `about <strong>${primaryNeed}</strong>` : ""}.</p>
                <div style="background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 16px; margin: 24px 0;">
                  <p style="margin: 0;"><strong>🎯 Quick Win Tip:</strong></p>
                  <p style="margin: 8px 0 0 0;">Block 30 minutes this week to review your documentation systems. Small improvements compound over time.</p>
                </div>
                <p>If you'd like to discuss your specific situation, I have some availability this week.</p>
                <p><a href="mailto:info@focuseddriven.com" style="display: inline-block; background: #1a365d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Schedule a Call</a></p>
                <p style="margin-top: 24px;">Here to help,<br><strong>The Focused Driven Compliance Team</strong></p>
              </div>
              <div style="background: #f3f4f6; padding: 16px; text-align: center; font-size: 12px; color: #666;">
                <p>© ${new Date().getFullYear()} Focused Driven Compliance Advisors</p>
              </div>
            </div>
          </body>
          </html>
        `
      };

    case 2:
      // Day 7: Educational content
      return {
        subject: "The #1 mistake agencies make before surveys (and how to avoid it)",
        html: `
          <!DOCTYPE html>
          <html>
          <body style="font-family: 'Segoe UI', sans-serif; padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto;">
              <div style="background: #1a365d; color: white; padding: 20px; text-align: center;">
                <h1 style="margin: 0; font-size: 24px;">Focused Driven Compliance Advisors</h1>
              </div>
              <div style="padding: 20px;">
                <p>Hi ${safeName},</p>
                <p>After working with 100+ Ohio DODD agencies, there's one pattern we see again and again:</p>
                <div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 16px; margin: 24px 0;">
                  <p style="margin: 0;"><strong>❌ The Mistake:</strong></p>
                  <p style="margin: 8px 0 0 0;">Agencies wait until 30 days before a survey to start preparing.</p>
                </div>
                <div style="background: #f0fdf4; border-left: 4px solid #22c55e; padding: 16px; margin: 24px 0;">
                  <p style="margin: 0;"><strong>✅ The Solution:</strong></p>
                  <p style="margin: 8px 0 0 0;">Treat every day like survey prep day. When compliance becomes culture, surveys become a non-event.</p>
                </div>
                <p>That's exactly what our SCALE Effect Blueprint helps agencies achieve.</p>
                ${budgetRange ? `<p>Based on your budget range of <strong>${budgetRange}</strong>, we can tailor a program specifically for your agency.</p>` : ''}
                <p><a href="https://focusdrivencompliance.com/scale-effect-blueprint" style="display: inline-block; background: #1a365d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Explore the SCALE Effect Blueprint</a></p>
                <p style="margin-top: 24px;">Best,<br><strong>The Focused Driven Compliance Team</strong></p>
              </div>
              <div style="background: #f3f4f6; padding: 16px; text-align: center; font-size: 12px; color: #666;">
                <p>© ${new Date().getFullYear()} Focused Driven Compliance Advisors</p>
              </div>
            </div>
          </body>
          </html>
        `
      };

    case 3:
      // Day 14: Final check-in
      return {
        subject: `${safeName}, still thinking about compliance support?`,
        html: `
          <!DOCTYPE html>
          <html>
          <body style="font-family: 'Segoe UI', sans-serif; padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto;">
              <div style="background: #1a365d; color: white; padding: 20px; text-align: center;">
                <h1 style="margin: 0; font-size: 24px;">Focused Driven Compliance Advisors</h1>
              </div>
              <div style="padding: 20px;">
                <p>Hi ${safeName},</p>
                <p>I wanted to check in one more time about your compliance consultation request.</p>
                <p>I understand that timelines shift and priorities change. If now isn't the right time, that's completely okay.</p>
                <p>But if compliance support is still on your mind, I'd love to understand what's holding you back:</p>
                <ul>
                  <li>Is timing not right? Let me know when would work better.</li>
                  <li>Need more information? I'm happy to answer any questions.</li>
                  <li>Budget concerns? We have options for every agency size.</li>
                </ul>
                <p>Either way, you're always welcome to reach out when you're ready.</p>
                <p><a href="mailto:info@focuseddriven.com?subject=Quick%20question%20about%20consultation" style="display: inline-block; background: #1a365d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Reply with Questions</a></p>
                <p style="margin-top: 24px;">Wishing you compliance success,<br><strong>The Focused Driven Compliance Team</strong></p>
                <p style="font-size: 12px; color: #666; margin-top: 24px;">P.S. - This will be my last follow-up email.</p>
              </div>
              <div style="background: #f3f4f6; padding: 16px; text-align: center; font-size: 12px; color: #666;">
                <p>© ${new Date().getFullYear()} Focused Driven Compliance Advisors</p>
              </div>
            </div>
          </body>
          </html>
        `
      };

    default:
      throw new Error("Invalid sequence step");
  }
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Processing pending follow-up emails...");

    // Get pending follow-ups that are due
    const { data: pendingFollowups, error: fetchError } = await supabase
      .from('consultation_followups')
      .select('*')
      .eq('status', 'pending')
      .lte('scheduled_for', new Date().toISOString())
      .limit(10); // Process 10 at a time to avoid timeouts

    if (fetchError) {
      throw fetchError;
    }

    if (!pendingFollowups || pendingFollowups.length === 0) {
      console.log("No pending follow-ups to process");
      return new Response(
        JSON.stringify({ success: true, processed: 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Found ${pendingFollowups.length} pending follow-ups`);

    let processed = 0;
    let failed = 0;

    for (const followup of pendingFollowups) {
      try {
        const emailContent = getFollowUpEmail({
          name: followup.name,
          primaryNeed: followup.primary_need,
          budgetRange: followup.budget_range,
          sequenceStep: followup.sequence_step,
        });

        await resend.emails.send({
          from: "Focused Driven Compliance <notifications@focuseddrivencompliance.com>",
          to: [followup.email],
          subject: emailContent.subject,
          html: emailContent.html,
        });

        // Mark as sent
        await supabase
          .from('consultation_followups')
          .update({ status: 'sent', sent_at: new Date().toISOString() })
          .eq('id', followup.id);

        processed++;
        console.log(`Sent follow-up step ${followup.sequence_step} to ${followup.email}`);
      } catch (emailError) {
        console.error(`Failed to send follow-up to ${followup.email}:`, emailError);
        
        // Mark as failed
        await supabase
          .from('consultation_followups')
          .update({ status: 'failed' })
          .eq('id', followup.id);
        
        failed++;
      }
    }

    console.log(`Processed: ${processed}, Failed: ${failed}`);

    return new Response(
      JSON.stringify({ success: true, processed, failed }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error processing follow-ups:", errorMessage);
    
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
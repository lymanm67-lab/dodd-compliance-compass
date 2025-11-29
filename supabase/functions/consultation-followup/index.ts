import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface FollowUpRequest {
  email: string;
  name: string;
  primaryNeed?: string;
  budgetRange?: string;
  timeline?: string;
  sequenceStep: number; // 1, 2, or 3
}

// Email templates for follow-up sequence
const getFollowUpEmail = (data: FollowUpRequest): { subject: string; html: string } => {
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
          <head>
            <style>
              body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; line-height: 1.6; }
            </style>
          </head>
          <body style="padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto;">
              <div style="background: #1a365d; color: white; padding: 20px; text-align: center;">
                <h1 style="margin: 0; font-size: 24px;">Focused Driven Compliance Advisors</h1>
              </div>
              
              <div style="padding: 20px;">
                <p>Hi ${safeName},</p>
                
                <p>I wanted to follow up on your recent consultation request ${primaryNeed ? `about <strong>${primaryNeed}</strong>` : ""}.</p>
                
                <p>While reviewing your inquiry, I thought this might be helpful:</p>
                
                <div style="background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 16px; margin: 24px 0;">
                  <p style="margin: 0;"><strong>🎯 Quick Win Tip:</strong></p>
                  <p style="margin: 8px 0 0 0;">
                    ${primaryNeed?.toLowerCase().includes('survey') 
                      ? "Start your survey prep by reviewing your most recent MUI reports. Surveyors often begin there."
                      : primaryNeed?.toLowerCase().includes('training')
                      ? "Create a training matrix that shows all staff certifications at a glance. It's a surveyor favorite."
                      : primaryNeed?.toLowerCase().includes('policy')
                      ? "Mark your calendar for a quarterly policy review. Outdated policies are the #1 citation we see."
                      : "Block 30 minutes this week to review your documentation systems. Small improvements compound."
                    }
                  </p>
                </div>
                
                <p>If you'd like to discuss your specific situation, I have some availability this week.</p>
                
                <p>
                  <a href="mailto:info@focuseddriven.com" 
                     style="display: inline-block; background: #1a365d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                    Schedule a Call
                  </a>
                </p>
                
                <p style="margin-top: 24px;">Here to help,<br><strong>The Focused Driven Compliance Team</strong></p>
              </div>
              
              <div style="background: #f3f4f6; padding: 16px; text-align: center; font-size: 12px; color: #666;">
                <p style="margin: 0;">© ${new Date().getFullYear()} Focused Driven Compliance Advisors</p>
                <p style="margin: 8px 0 0 0;">
                  <a href="mailto:info@focuseddriven.com" style="color: #666;">Unsubscribe</a>
                </p>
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
          <head>
            <style>
              body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; line-height: 1.6; }
            </style>
          </head>
          <body style="padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto;">
              <div style="background: #1a365d; color: white; padding: 20px; text-align: center;">
                <h1 style="margin: 0; font-size: 24px;">Focused Driven Compliance Advisors</h1>
              </div>
              
              <div style="padding: 20px;">
                <p>Hi ${safeName},</p>
                
                <p>After working with 100+ Ohio DODD agencies, there's one pattern we see again and again:</p>
                
                <div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 16px; margin: 24px 0;">
                  <p style="margin: 0;"><strong>❌ The Mistake:</strong></p>
                  <p style="margin: 8px 0 0 0;">
                    Agencies wait until 30 days before a survey to start preparing.
                  </p>
                </div>
                
                <p>The result? Stressed staff, missed documentation, and avoidable citations.</p>
                
                <div style="background: #f0fdf4; border-left: 4px solid #22c55e; padding: 16px; margin: 24px 0;">
                  <p style="margin: 0;"><strong>✅ The Solution:</strong></p>
                  <p style="margin: 8px 0 0 0;">
                    Treat every day like survey prep day. When compliance becomes culture, surveys become a non-event.
                  </p>
                </div>
                
                <p>That's exactly what our SCALE Effect Blueprint helps agencies achieve. It's the framework we've used to help agencies go from "crisis mode" to "always ready."</p>
                
                ${budgetRange ? `
                <p>Based on your budget range of <strong>${budgetRange}</strong>, here's what that could look like for your agency:</p>
                
                <ul>
                  <li>Comprehensive compliance assessment</li>
                  <li>Customized action plan prioritized by risk</li>
                  <li>Ongoing support and accountability</li>
                </ul>
                ` : ''}
                
                <p>Want to see how it works?</p>
                
                <p>
                  <a href="https://focusdrivencompliance.com/scale-effect-blueprint" 
                     style="display: inline-block; background: #1a365d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                    Explore the SCALE Effect Blueprint
                  </a>
                </p>
                
                <p style="margin-top: 24px;">Best,<br><strong>The Focused Driven Compliance Team</strong></p>
              </div>
              
              <div style="background: #f3f4f6; padding: 16px; text-align: center; font-size: 12px; color: #666;">
                <p style="margin: 0;">© ${new Date().getFullYear()} Focused Driven Compliance Advisors</p>
                <p style="margin: 8px 0 0 0;">
                  <a href="mailto:info@focuseddriven.com" style="color: #666;">Unsubscribe</a>
                </p>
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
          <head>
            <style>
              body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; line-height: 1.6; }
            </style>
          </head>
          <body style="padding: 20px;">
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
                
                <p>Either way, you're always welcome to reach out when you're ready. We're here to help Ohio DD agencies succeed—on your timeline.</p>
                
                <p>
                  <a href="mailto:info@focuseddriven.com?subject=Quick%20question%20about%20consultation" 
                     style="display: inline-block; background: #1a365d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                    Reply with Questions
                  </a>
                </p>
                
                <p style="margin-top: 24px;">Wishing you compliance success,<br><strong>The Focused Driven Compliance Team</strong></p>
                
                <p style="font-size: 12px; color: #666; margin-top: 24px;">
                  P.S. - This will be my last follow-up email. You'll continue to receive our occasional newsletter 
                  with compliance tips, but no more sales emails unless you reach out first.
                </p>
              </div>
              
              <div style="background: #f3f4f6; padding: 16px; text-align: center; font-size: 12px; color: #666;">
                <p style="margin: 0;">© ${new Date().getFullYear()} Focused Driven Compliance Advisors</p>
                <p style="margin: 8px 0 0 0;">
                  <a href="mailto:info@focuseddriven.com" style="color: #666;">Unsubscribe</a>
                </p>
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
    const data: FollowUpRequest = await req.json();

    console.log(`Sending follow-up email (step ${data.sequenceStep}) to: ${data.email}`);

    const emailContent = getFollowUpEmail(data);

    const emailResponse = await resend.emails.send({
      from: "Focused Driven Compliance <onboarding@resend.dev>",
      to: [data.email],
      subject: emailContent.subject,
      html: emailContent.html,
    });

    console.log(`Follow-up email sent successfully:`, emailResponse);

    return new Response(
      JSON.stringify({ success: true, emailResponse }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in consultation-followup function:", errorMessage);
    
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
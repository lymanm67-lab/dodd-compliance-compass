import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface NotificationRequest {
  to: string;
  firstName: string;
  type: "welcome" | "results" | "followup";
  data?: {
    greenCount?: number;
    yellowCount?: number;
    redCount?: number;
    agencyName?: string;
  };
}

const getEmailContent = (type: string, firstName: string, data?: NotificationRequest["data"]) => {
  switch (type) {
    case "welcome":
      return {
        subject: "Welcome to Focused Driven Compliance App",
        html: `
          <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #1a365d 0%, #2d4a7c 100%); padding: 30px; border-radius: 12px 12px 0 0;">
              <h1 style="color: #ffffff; margin: 0; font-size: 24px;">Focused Driven Compliance</h1>
              <p style="color: rgba(255,255,255,0.8); margin: 10px 0 0 0; font-size: 14px;">COMPLIANCE APP</p>
            </div>
            <div style="background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
              <h2 style="color: #1a365d; margin-top: 0;">Welcome, ${firstName}!</h2>
              <p style="color: #4a5568; line-height: 1.6;">
                Thank you for starting your Compliance Snapshot with Focused Driven Compliance App.
              </p>
              <p style="color: #4a5568; line-height: 1.6;">
                Our tool is designed to help Ohio DODD agency owners and Directors of Operations 
                get a clear, honest picture of their compliance readiness—without the pressure.
              </p>
              <div style="background: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #1a365d; margin-top: 0;">What's Next?</h3>
                <ul style="color: #4a5568; line-height: 1.8;">
                  <li>Complete your Compliance Snapshot</li>
                  <li>Review your personalized dashboard</li>
                  <li>Identify areas for improvement</li>
                  <li>Connect with our advisors if you need support</li>
                </ul>
              </div>
              <p style="color: #4a5568; line-height: 1.6;">
                Have questions? Visit <a href="https://focuseddrivencompliance.com" style="color: #d69e2e;">focuseddrivencompliance.com</a> 
                to learn more about our services.
              </p>
              <p style="color: #718096; margin-top: 30px; font-size: 14px;">
                Best regards,<br>
                The Focused Driven Compliance Team
              </p>
            </div>
          </div>
        `,
      };

    case "results":
      return {
        subject: "Your Compliance Snapshot Results Are Ready",
        html: `
          <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #1a365d 0%, #2d4a7c 100%); padding: 30px; border-radius: 12px 12px 0 0;">
              <h1 style="color: #ffffff; margin: 0; font-size: 24px;">Focused Driven Compliance</h1>
              <p style="color: rgba(255,255,255,0.8); margin: 10px 0 0 0; font-size: 14px;">COMPLIANCE APP</p>
            </div>
            <div style="background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
              <h2 style="color: #1a365d; margin-top: 0;">Hi ${firstName}, Your Results Are In!</h2>
              <p style="color: #4a5568; line-height: 1.6;">
                ${data?.agencyName ? `Thank you for completing the Compliance Snapshot for <strong>${data.agencyName}</strong>.` : 'Thank you for completing your Compliance Snapshot.'}
              </p>
              
              <div style="display: flex; gap: 15px; margin: 25px 0;">
                <div style="flex: 1; background: #f0fff4; padding: 15px; border-radius: 8px; text-align: center;">
                  <div style="font-size: 28px; font-weight: bold; color: #38a169;">${data?.greenCount || 0}</div>
                  <div style="font-size: 12px; color: #276749;">On Track</div>
                </div>
                <div style="flex: 1; background: #fffff0; padding: 15px; border-radius: 8px; text-align: center;">
                  <div style="font-size: 28px; font-weight: bold; color: #d69e2e;">${data?.yellowCount || 0}</div>
                  <div style="font-size: 12px; color: #975a16;">Needs Attention</div>
                </div>
                <div style="flex: 1; background: #fff5f5; padding: 15px; border-radius: 8px; text-align: center;">
                  <div style="font-size: 28px; font-weight: bold; color: #e53e3e;">${data?.redCount || 0}</div>
                  <div style="font-size: 12px; color: #c53030;">Action Required</div>
                </div>
              </div>
              
              <p style="color: #4a5568; line-height: 1.6;">
                Remember, this snapshot is a conversation starter—not a formal audit. Use it to guide discussions 
                with your team and prioritize improvements before your next survey.
              </p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://focuseddrivencompliance.com" 
                   style="background: #d69e2e; color: #1a365d; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: 600;">
                  Schedule a Strategy Call
                </a>
              </div>
              
              <p style="color: #718096; margin-top: 30px; font-size: 14px;">
                Best regards,<br>
                The Focused Driven Compliance Team
              </p>
            </div>
          </div>
        `,
      };

    case "followup":
      return {
        subject: "How's Your Compliance Journey Going?",
        html: `
          <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #1a365d 0%, #2d4a7c 100%); padding: 30px; border-radius: 12px 12px 0 0;">
              <h1 style="color: #ffffff; margin: 0; font-size: 24px;">Focused Driven Compliance</h1>
              <p style="color: rgba(255,255,255,0.8); margin: 10px 0 0 0; font-size: 14px;">COMPLIANCE APP</p>
            </div>
            <div style="background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
              <h2 style="color: #1a365d; margin-top: 0;">Hi ${firstName}, just checking in!</h2>
              <p style="color: #4a5568; line-height: 1.6;">
                We hope your Compliance Snapshot gave you valuable insights into your agency's readiness.
              </p>
              <p style="color: #4a5568; line-height: 1.6;">
                If you identified any areas that need attention, we're here to help. Our team specializes 
                in helping Ohio DODD agencies build sustainable compliance systems.
              </p>
              
              <div style="background: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #1a365d; margin-top: 0;">How We Can Help:</h3>
                <ul style="color: #4a5568; line-height: 1.8;">
                  <li>Policy and procedure review</li>
                  <li>Compliance audit preparation</li>
                  <li>Staff training and development</li>
                  <li>Leadership coaching</li>
                </ul>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://focuseddrivencompliance.com" 
                   style="background: #d69e2e; color: #1a365d; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: 600;">
                  Request a Strategy Call
                </a>
              </div>
              
              <p style="color: #718096; margin-top: 30px; font-size: 14px;">
                Best regards,<br>
                The Focused Driven Compliance Team
              </p>
            </div>
          </div>
        `,
      };

    default:
      return {
        subject: "Message from Focused Driven Compliance",
        html: `<p>Hello ${firstName}</p>`,
      };
  }
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { to, firstName, type, data }: NotificationRequest = await req.json();

    if (!to || !firstName || !type) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: to, firstName, type" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const emailContent = getEmailContent(type, firstName, data);

    const emailResponse = await resend.emails.send({
      from: "Focused Driven Compliance <onboarding@resend.dev>",
      to: [to],
      subject: emailContent.subject,
      html: emailContent.html,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-notification function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);

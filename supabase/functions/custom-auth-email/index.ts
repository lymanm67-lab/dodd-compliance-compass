import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AuthEmailRequest {
  type: "confirmation" | "recovery" | "magic_link" | "invite";
  email: string;
  confirmationUrl?: string;
  token?: string;
  firstName?: string;
}

const getEmailTemplate = (type: string, email: string, confirmationUrl: string, firstName?: string) => {
  const name = firstName || email.split("@")[0];
  
  const templates: Record<string, { subject: string; html: string }> = {
    confirmation: {
      subject: "Welcome to Focused Driven Compliance - Confirm Your Email",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; }
            .header { background: linear-gradient(135deg, #1a365d 0%, #2d4a7c 100%); padding: 40px 20px; text-align: center; }
            .header h1 { color: #d4af37; margin: 0; font-size: 28px; }
            .header p { color: #ffffff; margin: 10px 0 0 0; font-size: 14px; letter-spacing: 2px; }
            .content { padding: 40px 30px; background: #ffffff; }
            .welcome-text { font-size: 18px; color: #1a365d; margin-bottom: 20px; }
            .button { display: inline-block; background: linear-gradient(135deg, #d4af37 0%, #b8972e 100%); color: #1a365d !important; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-weight: bold; font-size: 16px; margin: 20px 0; }
            .button:hover { background: #c4a030; }
            .info-box { background: #f8f9fa; border-left: 4px solid #d4af37; padding: 15px 20px; margin: 25px 0; border-radius: 0 8px 8px 0; }
            .footer { background: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb; }
            .footer p { color: #666; font-size: 12px; margin: 5px 0; }
            .serve { color: #d4af37; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🛡️ Focused Driven</h1>
              <p>COMPLIANCE</p>
            </div>
            <div class="content">
              <p class="welcome-text">Welcome, ${name}! 👋</p>
              
              <p>Thank you for joining Focused Driven Compliance. We're excited to help you on your journey to compliance excellence.</p>
              
              <p>Please confirm your email address to activate your account and get started:</p>
              
              <div style="text-align: center;">
                <a href="${confirmationUrl}" class="button">Confirm My Email</a>
              </div>
              
              <div class="info-box">
                <strong>What's Next?</strong>
                <ul style="margin: 10px 0 0 0; padding-left: 20px;">
                  <li>Complete your profile setup</li>
                  <li>Explore the Compliance Command Dashboard</li>
                  <li>Start your Site Prep Checklist</li>
                  <li>Begin your I CAN'T to I WILL mindset journey</li>
                </ul>
              </div>
              
              <p style="color: #666; font-size: 14px;">If you didn't create this account, you can safely ignore this email.</p>
            </div>
            <div class="footer">
              <p><span class="serve">We SERVE</span> — Stewardship • Excellence • Respect • Vision • Empowerment</p>
              <p>© ${new Date().getFullYear()} Focused Driven Compliance • Part of the CoachLyman Family</p>
              <p><a href="https://focusdrivencompliance.com" style="color: #d4af37;">www.focusdrivencompliance.com</a></p>
            </div>
          </div>
        </body>
        </html>
      `,
    },
    recovery: {
      subject: "Reset Your Focused Driven Compliance Password",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; }
            .header { background: linear-gradient(135deg, #1a365d 0%, #2d4a7c 100%); padding: 40px 20px; text-align: center; }
            .header h1 { color: #d4af37; margin: 0; font-size: 28px; }
            .header p { color: #ffffff; margin: 10px 0 0 0; font-size: 14px; letter-spacing: 2px; }
            .content { padding: 40px 30px; background: #ffffff; }
            .button { display: inline-block; background: linear-gradient(135deg, #d4af37 0%, #b8972e 100%); color: #1a365d !important; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-weight: bold; font-size: 16px; margin: 20px 0; }
            .warning-box { background: #fef3cd; border-left: 4px solid #ffc107; padding: 15px 20px; margin: 25px 0; border-radius: 0 8px 8px 0; }
            .footer { background: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb; }
            .footer p { color: #666; font-size: 12px; margin: 5px 0; }
            .serve { color: #d4af37; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🛡️ Focused Driven</h1>
              <p>COMPLIANCE</p>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              
              <p>We received a request to reset your password. Click the button below to create a new password:</p>
              
              <div style="text-align: center;">
                <a href="${confirmationUrl}" class="button">Reset My Password</a>
              </div>
              
              <div class="warning-box">
                <strong>⚠️ Security Notice:</strong>
                <p style="margin: 10px 0 0 0;">This link will expire in 24 hours. If you didn't request a password reset, please ignore this email or contact support if you have concerns.</p>
              </div>
              
              <p style="color: #666; font-size: 14px;">For security reasons, never share this link with anyone.</p>
            </div>
            <div class="footer">
              <p><span class="serve">We SERVE</span> — Stewardship • Excellence • Respect • Vision • Empowerment</p>
              <p>© ${new Date().getFullYear()} Focused Driven Compliance • Part of the CoachLyman Family</p>
            </div>
          </div>
        </body>
        </html>
      `,
    },
    magic_link: {
      subject: "Your Focused Driven Compliance Login Link",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; }
            .header { background: linear-gradient(135deg, #1a365d 0%, #2d4a7c 100%); padding: 40px 20px; text-align: center; }
            .header h1 { color: #d4af37; margin: 0; font-size: 28px; }
            .content { padding: 40px 30px; background: #ffffff; }
            .button { display: inline-block; background: linear-gradient(135deg, #d4af37 0%, #b8972e 100%); color: #1a365d !important; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-weight: bold; font-size: 16px; margin: 20px 0; }
            .footer { background: #f8f9fa; padding: 30px; text-align: center; }
            .footer p { color: #666; font-size: 12px; margin: 5px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🛡️ Focused Driven Compliance</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>Click the button below to securely log in to your account:</p>
              <div style="text-align: center;">
                <a href="${confirmationUrl}" class="button">Log In Now</a>
              </div>
              <p style="color: #666; font-size: 14px;">This link expires in 1 hour. If you didn't request this, you can ignore this email.</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Focused Driven Compliance</p>
            </div>
          </div>
        </body>
        </html>
      `,
    },
    invite: {
      subject: "You're Invited to Join Focused Driven Compliance",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; }
            .header { background: linear-gradient(135deg, #1a365d 0%, #2d4a7c 100%); padding: 40px 20px; text-align: center; }
            .header h1 { color: #d4af37; margin: 0; font-size: 28px; }
            .content { padding: 40px 30px; background: #ffffff; }
            .button { display: inline-block; background: linear-gradient(135deg, #d4af37 0%, #b8972e 100%); color: #1a365d !important; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-weight: bold; font-size: 16px; margin: 20px 0; }
            .footer { background: #f8f9fa; padding: 30px; text-align: center; }
            .footer p { color: #666; font-size: 12px; margin: 5px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🛡️ You're Invited!</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>You've been invited to join Focused Driven Compliance. Click below to accept and set up your account:</p>
              <div style="text-align: center;">
                <a href="${confirmationUrl}" class="button">Accept Invitation</a>
              </div>
              <p style="color: #666; font-size: 14px;">This invitation expires in 7 days.</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Focused Driven Compliance</p>
            </div>
          </div>
        </body>
        </html>
      `,
    },
  };

  return templates[type] || templates.confirmation;
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, email, confirmationUrl, firstName }: AuthEmailRequest = await req.json();

    console.log(`Sending ${type} email to ${email}`);

    const template = getEmailTemplate(type, email, confirmationUrl || "", firstName);

    const emailResponse = await resend.emails.send({
      from: "Focused Driven Compliance <onboarding@resend.dev>",
      to: [email],
      subject: template.subject,
      html: template.html,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in custom-auth-email function:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);

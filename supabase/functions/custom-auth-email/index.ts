import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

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
            .header { background: linear-gradient(135deg, #2563EB 0%, #1E40AF 100%); padding: 40px 20px; text-align: center; }
            .header h1 { color: #ffffff; margin: 0; font-size: 28px; }
            .header p { color: #93c5fd; margin: 10px 0 0 0; font-size: 14px; letter-spacing: 2px; }
            .content { padding: 40px 30px; background: #ffffff; }
            .welcome-text { font-size: 18px; color: #1e293b; margin-bottom: 20px; }
            .button { display: inline-block; background: #2563EB; color: #ffffff !important; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-weight: bold; font-size: 16px; margin: 20px 0; }
            .info-box { background: #f8fafc; border-left: 4px solid #2563EB; padding: 15px 20px; margin: 25px 0; border-radius: 0 8px 8px 0; }
            .footer { background: #f8fafc; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb; }
            .footer p { color: #64748b; font-size: 12px; margin: 5px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Focused Driven</h1>
              <p>COMPLIANCE</p>
            </div>
            <div class="content">
              <p class="welcome-text">Welcome, ${name}!</p>
              <p>Thank you for joining Focused Driven Compliance. Please confirm your email address to get started:</p>
              <div style="text-align: center;">
                <a href="${confirmationUrl}" class="button">Confirm My Email</a>
              </div>
              <div class="info-box">
                <strong>What's Next?</strong>
                <ul style="margin: 10px 0 0 0; padding-left: 20px;">
                  <li>Complete your profile setup</li>
                  <li>Explore the Compliance Command Dashboard</li>
                  <li>Start your Site Prep Checklist</li>
                </ul>
              </div>
              <p style="color: #64748b; font-size: 14px;">If you didn't create this account, you can safely ignore this email.</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Focused Driven Compliance • Part of the CoachLyman Family</p>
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
            .header { background: linear-gradient(135deg, #2563EB 0%, #1E40AF 100%); padding: 40px 20px; text-align: center; }
            .header h1 { color: #ffffff; margin: 0; font-size: 28px; }
            .content { padding: 40px 30px; background: #ffffff; }
            .button { display: inline-block; background: #2563EB; color: #ffffff !important; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-weight: bold; font-size: 16px; margin: 20px 0; }
            .warning-box { background: #fef3cd; border-left: 4px solid #f59e0b; padding: 15px 20px; margin: 25px 0; border-radius: 0 8px 8px 0; }
            .footer { background: #f8fafc; padding: 30px; text-align: center; }
            .footer p { color: #64748b; font-size: 12px; margin: 5px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Focused Driven Compliance</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>We received a request to reset your password. Click the button below to create a new password:</p>
              <div style="text-align: center;">
                <a href="${confirmationUrl}" class="button">Reset My Password</a>
              </div>
              <div class="warning-box">
                <strong>Security Notice:</strong>
                <p style="margin: 10px 0 0 0;">This link will expire in 24 hours. If you didn't request a password reset, please ignore this email.</p>
              </div>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Focused Driven Compliance</p>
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
            .header { background: linear-gradient(135deg, #2563EB 0%, #1E40AF 100%); padding: 40px 20px; text-align: center; }
            .header h1 { color: #ffffff; margin: 0; font-size: 28px; }
            .content { padding: 40px 30px; background: #ffffff; }
            .button { display: inline-block; background: #2563EB; color: #ffffff !important; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-weight: bold; font-size: 16px; margin: 20px 0; }
            .footer { background: #f8fafc; padding: 30px; text-align: center; }
            .footer p { color: #64748b; font-size: 12px; margin: 5px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Focused Driven Compliance</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>Click the button below to securely log in to your account:</p>
              <div style="text-align: center;">
                <a href="${confirmationUrl}" class="button">Log In Now</a>
              </div>
              <p style="color: #64748b; font-size: 14px;">This link expires in 1 hour.</p>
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
            .header { background: linear-gradient(135deg, #2563EB 0%, #1E40AF 100%); padding: 40px 20px; text-align: center; }
            .header h1 { color: #ffffff; margin: 0; font-size: 28px; }
            .content { padding: 40px 30px; background: #ffffff; }
            .button { display: inline-block; background: #2563EB; color: #ffffff !important; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-weight: bold; font-size: 16px; margin: 20px 0; }
            .footer { background: #f8fafc; padding: 30px; text-align: center; }
            .footer p { color: #64748b; font-size: 12px; margin: 5px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>You're Invited!</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>You've been invited to join Focused Driven Compliance. Click below to accept and set up your account:</p>
              <div style="text-align: center;">
                <a href="${confirmationUrl}" class="button">Accept Invitation</a>
              </div>
              <p style="color: #64748b; font-size: 14px;">This invitation expires in 7 days.</p>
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
    const resendApiKey = Deno.env.get("RESEND_API_KEY");

    if (!resendApiKey) {
      throw new Error("RESEND_API_KEY not configured");
    }

    console.log(`Sending ${type} email to ${email}`);

    const template = getEmailTemplate(type, email, confirmationUrl || "", firstName);

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: "Compliance Compass <notifications@focuseddrivencompliance.com>",
        to: [email],
        subject: template.subject,
        html: template.html,
      }),
    });

    const result = await emailResponse.json();
    console.log("Email sent successfully:", result);

    return new Response(JSON.stringify({ success: true, data: result }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in custom-auth-email function:", errorMessage);
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);

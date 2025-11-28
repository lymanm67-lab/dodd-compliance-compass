import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SignupNotificationRequest {
  email: string;
  firstName: string;
  lastName: string;
  agencyName: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, firstName, lastName, agencyName }: SignupNotificationRequest = await req.json();

    console.log("Sending signup notification for:", email);

    const timestamp = new Date().toLocaleString("en-US", {
      timeZone: "America/New_York",
      dateStyle: "full",
      timeStyle: "long",
    });

    const emailResponse = await resend.emails.send({
      from: "Focused Driven Compliance <onboarding@resend.dev>",
      to: ["info@focuseddriven.com"],
      subject: `New Signup: ${firstName} ${lastName} from ${agencyName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #1a365d; color: #d4af37; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
            .info-row { margin: 15px 0; padding: 10px; background: white; border-radius: 4px; }
            .label { font-weight: bold; color: #1a365d; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0;">🎉 New User Signup!</h1>
              <p style="margin: 10px 0 0 0;">Focused Driven Compliance</p>
            </div>
            <div class="content">
              <p>A new user has signed up for the Focused Driven Compliance platform:</p>
              
              <div class="info-row">
                <span class="label">Name:</span> ${firstName} ${lastName}
              </div>
              
              <div class="info-row">
                <span class="label">Email:</span> <a href="mailto:${email}">${email}</a>
              </div>
              
              <div class="info-row">
                <span class="label">Agency:</span> ${agencyName}
              </div>
              
              <div class="info-row">
                <span class="label">Signup Time:</span> ${timestamp}
              </div>
              
              <p style="margin-top: 20px;">
                <strong>Next Steps:</strong>
                <ul>
                  <li>Reach out to welcome them to the platform</li>
                  <li>Schedule an onboarding call if appropriate</li>
                  <li>Add them to your CRM system</li>
                </ul>
              </p>
            </div>
            <div class="footer">
              <p>This notification was automatically sent by Focused Driven Compliance</p>
              <p>Part of the CoachLyman Family • We SERVE</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in signup-notification function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);

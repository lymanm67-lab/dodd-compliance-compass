import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { getWelcomeEmail, getOnboardingFollowUpEmail } from "../_shared/email-templates.ts";
import { checkRateLimit, rateLimitedResponse, getClientIdentifier, RateLimitPresets } from "../_shared/rate-limiter.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface WelcomeEmailRequest {
  email: string;
  firstName: string;
  agencyName: string;
  type?: "welcome" | "followup";
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Rate limiting for email sending
  const clientId = getClientIdentifier(req);
  const rateLimit = checkRateLimit(clientId, { 
    ...RateLimitPresets.email, 
    keyPrefix: "welcome-email" 
  });

  if (rateLimit.limited) {
    console.log(`Rate limit exceeded for client: ${clientId}`);
    return rateLimitedResponse(rateLimit.headers, corsHeaders);
  }

  try {
    const { email, firstName, agencyName, type = "welcome" }: WelcomeEmailRequest = await req.json();

    console.log(`Sending ${type} email to ${email} for ${firstName} at ${agencyName}`);

    let emailContent;
    if (type === "followup") {
      emailContent = getOnboardingFollowUpEmail(firstName);
    } else {
      emailContent = getWelcomeEmail(firstName, agencyName);
    }

    const emailResponse = await resend.emails.send({
      from: "Compliance Compass <notifications@focuseddrivencompliance.com>",
      to: [email],
      subject: emailContent.subject,
      html: emailContent.html,
    });

    console.log("Welcome email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending welcome email:", error);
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

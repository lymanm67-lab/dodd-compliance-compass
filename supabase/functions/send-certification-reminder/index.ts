import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { getCertificationReminderEmail, getTrainingReminderEmail } from "../_shared/email-templates.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CertificationReminderRequest {
  email: string;
  firstName: string;
  staffName: string;
  certificationName: string;
  expirationDate: string;
  daysUntilExpiration: number;
  type?: "certification" | "training";
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      email,
      firstName,
      staffName,
      certificationName,
      expirationDate,
      daysUntilExpiration,
      type = "certification",
    }: CertificationReminderRequest = await req.json();

    console.log(`Sending ${type} reminder to ${email} for ${staffName}'s ${certificationName}`);

    let emailContent;
    if (type === "training") {
      emailContent = getTrainingReminderEmail(
        firstName,
        staffName,
        certificationName,
        expirationDate,
        daysUntilExpiration
      );
    } else {
      emailContent = getCertificationReminderEmail(
        firstName,
        staffName,
        certificationName,
        expirationDate,
        daysUntilExpiration
      );
    }

    const emailResponse = await resend.emails.send({
      from: "Compliance Compass App <onboarding@resend.dev>",
      to: [email],
      subject: emailContent.subject,
      html: emailContent.html,
    });

    console.log("Certification reminder sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending certification reminder:", error);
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

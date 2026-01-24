import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { getComplianceAlertEmail } from "../_shared/email-templates.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ComplianceAlertRequest {
  email: string;
  firstName: string;
  eventTitle: string;
  eventDate: string;
  eventType: string;
  description?: string;
  daysUntilEvent: number;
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
      eventTitle,
      eventDate,
      eventType,
      description = "",
      daysUntilEvent,
    }: ComplianceAlertRequest = await req.json();

    console.log(`Sending compliance alert to ${email} for event: ${eventTitle}`);

    const emailContent = getComplianceAlertEmail(
      firstName,
      eventTitle,
      eventDate,
      eventType,
      description,
      daysUntilEvent
    );

    const emailResponse = await resend.emails.send({
      from: "Compliance Compass <notifications@focuseddrivencompliance.com>",
      to: [email],
      subject: emailContent.subject,
      html: emailContent.html,
    });

    console.log("Compliance alert sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending compliance alert:", error);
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

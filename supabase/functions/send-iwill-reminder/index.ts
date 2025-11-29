import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { getIWillReminderEmail } from "../_shared/email-templates.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface IWillReminderRequest {
  email: string;
  firstName: string;
  intent: string;
  why?: string | null;
  targetDate?: string | null;
  progress: number;
  daysRemaining?: number | null;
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
      intent,
      why = null,
      targetDate = null,
      progress,
      daysRemaining = null,
    }: IWillReminderRequest = await req.json();

    console.log(`Sending I WILL reminder to ${email} for commitment: ${intent.substring(0, 50)}`);

    const emailContent = getIWillReminderEmail(
      firstName,
      intent,
      why,
      targetDate,
      progress,
      daysRemaining
    );

    const emailResponse = await resend.emails.send({
      from: "Compliance Compass App <onboarding@resend.dev>",
      to: [email],
      subject: emailContent.subject,
      html: emailContent.html,
    });

    console.log("I WILL reminder sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending I WILL reminder:", error);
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

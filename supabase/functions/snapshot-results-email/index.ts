import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

async function sendEmail(to: string, subject: string, html: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Focused Driven Compliance <onboarding@resend.dev>",
      to: [to],
      subject,
      html,
    }),
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Resend error: ${error}`);
  }
  
  return response.json();
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SnapshotEmailRequest {
  email: string;
  name?: string;
  results: Record<string, "green" | "yellow" | "red">;
  snapshotDate: string;
}

const statusLabels: Record<string, string> = {
  green: "Strong",
  yellow: "Needs Attention",
  red: "Critical"
};

const statusEmojis: Record<string, string> = {
  green: "✅",
  yellow: "⚠️",
  red: "🔴"
};

const domainDetails: Record<string, { title: string; scaleKey: string }> = {
  structure: { title: "Structure", scaleKey: "S" },
  compliance: { title: "Compliance", scaleKey: "C" },
  accountability: { title: "Accountability", scaleKey: "A" },
  leadership: { title: "Leadership", scaleKey: "L" },
  excellence: { title: "Excellence", scaleKey: "E" }
};

const handler = async (req: Request): Promise<Response> => {
  console.log("Snapshot results email function called");

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, name, results, snapshotDate }: SnapshotEmailRequest = await req.json();

    console.log("Processing email for:", email);

    // Calculate summary counts
    const counts = { green: 0, yellow: 0, red: 0 };
    Object.values(results).forEach((status) => {
      counts[status]++;
    });

    // Generate results table HTML
    const resultsTableRows = Object.entries(results)
      .map(([domainId, status]) => {
        const domain = domainDetails[domainId] || { title: domainId, scaleKey: "?" };
        const emoji = statusEmojis[status];
        const label = statusLabels[status];
        const bgColor = status === "green" ? "#dcfce7" : status === "yellow" ? "#fef3c7" : "#fee2e2";
        const textColor = status === "green" ? "#166534" : status === "yellow" ? "#92400e" : "#991b1b";

        return `
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
              <strong style="color: #1f2937;">${domain.scaleKey}</strong> - ${domain.title}
            </td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">
              <span style="display: inline-block; padding: 4px 12px; border-radius: 9999px; background-color: ${bgColor}; color: ${textColor}; font-weight: 500;">
                ${emoji} ${label}
              </span>
            </td>
          </tr>
        `;
      })
      .join("");

    const formattedDate = new Date(snapshotDate).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const greeting = name ? `Hi ${name},` : "Hello,";

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Your SCALE Compliance Snapshot Results</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
          <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
            <!-- Header -->
            <tr>
              <td style="padding: 32px; background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); text-align: center;">
                <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">
                  SCALE Compliance Snapshot
                </h1>
                <p style="margin: 8px 0 0; color: #bfdbfe; font-size: 14px;">
                  Your Assessment Results - ${formattedDate}
                </p>
              </td>
            </tr>
            
            <!-- Content -->
            <tr>
              <td style="padding: 32px;">
                <p style="margin: 0 0 24px; color: #374151; font-size: 16px; line-height: 1.6;">
                  ${greeting}
                </p>
                <p style="margin: 0 0 24px; color: #374151; font-size: 16px; line-height: 1.6;">
                  Thank you for completing your SCALE Compliance Snapshot! Here's a summary of your results:
                </p>

                <!-- Summary Cards -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                  <tr>
                    <td style="padding: 8px; text-align: center;">
                      <div style="background-color: #dcfce7; border-radius: 12px; padding: 16px;">
                        <div style="font-size: 32px; font-weight: 700; color: #166534;">${counts.green}</div>
                        <div style="font-size: 12px; color: #166534; text-transform: uppercase;">Strong</div>
                      </div>
                    </td>
                    <td style="padding: 8px; text-align: center;">
                      <div style="background-color: #fef3c7; border-radius: 12px; padding: 16px;">
                        <div style="font-size: 32px; font-weight: 700; color: #92400e;">${counts.yellow}</div>
                        <div style="font-size: 12px; color: #92400e; text-transform: uppercase;">Needs Attention</div>
                      </div>
                    </td>
                    <td style="padding: 8px; text-align: center;">
                      <div style="background-color: #fee2e2; border-radius: 12px; padding: 16px;">
                        <div style="font-size: 32px; font-weight: 700; color: #991b1b;">${counts.red}</div>
                        <div style="font-size: 12px; color: #991b1b; text-transform: uppercase;">Critical</div>
                      </div>
                    </td>
                  </tr>
                </table>

                <!-- Results Table -->
                <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
                  <thead>
                    <tr style="background-color: #f9fafb;">
                      <th style="padding: 12px; text-align: left; font-size: 12px; text-transform: uppercase; color: #6b7280; letter-spacing: 0.05em;">Domain</th>
                      <th style="padding: 12px; text-align: center; font-size: 12px; text-transform: uppercase; color: #6b7280; letter-spacing: 0.05em;">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${resultsTableRows}
                  </tbody>
                </table>

                ${counts.red > 0 ? `
                  <!-- Critical Alert -->
                  <div style="margin-top: 24px; padding: 16px; background-color: #fef2f2; border-left: 4px solid #ef4444; border-radius: 4px;">
                    <p style="margin: 0; color: #991b1b; font-weight: 600;">
                      🔴 ${counts.red} Critical Area${counts.red > 1 ? 's' : ''} Detected
                    </p>
                    <p style="margin: 8px 0 0; color: #7f1d1d; font-size: 14px;">
                      We recommend scheduling a consultation to address these areas before your next review.
                    </p>
                  </div>
                ` : ""}

                <!-- CTA Button -->
                <div style="margin-top: 32px; text-align: center;">
                  <a href="https://wsnrbiavnlmjxadarsbd.lovableproject.com/scale-effect-blueprint" 
                     style="display: inline-block; padding: 14px 32px; background-color: #1e3a8a; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
                    View Your SCALE Blueprint
                  </a>
                </div>

                <p style="margin: 32px 0 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                  Need help improving your compliance posture? 
                  <a href="https://wsnrbiavnlmjxadarsbd.lovableproject.com/consultation" style="color: #1e3a8a;">Schedule a free consultation</a> 
                  with our compliance experts.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="padding: 24px; background-color: #f9fafb; text-align: center;">
                <p style="margin: 0; color: #6b7280; font-size: 12px;">
                  Focused Driven Compliance • Part of the CoachLyman Family
                </p>
                <p style="margin: 8px 0 0; color: #9ca3af; font-size: 11px;">
                  This email was sent because you completed a SCALE Compliance Snapshot assessment.
                </p>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;

    console.log("Sending email via Resend");

    const emailSubject = `Your SCALE Compliance Snapshot Results - ${counts.green} Strong, ${counts.yellow} Attention, ${counts.red} Critical`;
    const emailResponse = await sendEmail(email, emailSubject, html);

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in snapshot-results-email function:", error);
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

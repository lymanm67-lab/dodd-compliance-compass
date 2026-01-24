import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface SnapshotEmailRequest {
  email: string;
  name?: string;
  results: Record<string, string>;
  qualifyingAnswers?: {
    workedWithConsultant: string;
    budgetTier: string;
  };
}

const statusLabels: Record<string, string> = {
  green: "Strong",
  yellow: "Needs Attention",
  red: "Critical",
};

const statusEmoji: Record<string, string> = {
  green: "🟢",
  yellow: "🟡",
  red: "🔴",
};

const budgetTierLabels: Record<string, string> = {
  "tier-1": "$500 - $1,000",
  "tier-2": "$1,000 - $2,500",
  "tier-3": "$2,500 - $5,000",
  "tier-4": "$5,000+",
};

const domainNames: Record<string, { title: string; scale: string }> = {
  structure: { title: "Organizational Structure", scale: "S" },
  compliance: { title: "Compliance Systems", scale: "C" },
  accountability: { title: "Staff Accountability", scale: "A" },
  leadership: { title: "Leadership Development", scale: "L" },
  excellence: { title: "Service Excellence", scale: "E" },
};

const handler = async (req: Request): Promise<Response> => {
  console.log("Snapshot completion email function called");

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, name, results, qualifyingAnswers }: SnapshotEmailRequest = await req.json();

    console.log("Processing email for:", email);
    console.log("Results:", results);

    // Calculate summary
    const greenCount = Object.values(results).filter(r => r === "green").length;
    const yellowCount = Object.values(results).filter(r => r === "yellow").length;
    const redCount = Object.values(results).filter(r => r === "red").length;

    // Build results table
    const resultsTable = Object.entries(results)
      .map(([domainId, status]) => {
        const domain = domainNames[domainId];
        return `
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
              <strong>${domain?.title || domainId}</strong>
              <br><span style="color: #d69e2e; font-size: 12px;">${domain?.scale || ""} in SCALE</span>
            </td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">
              ${statusEmoji[status]} ${statusLabels[status]}
            </td>
          </tr>
        `;
      })
      .join("");

    const greeting = name ? `Hi ${name},` : "Hi,";
    const budgetLabel = qualifyingAnswers?.budgetTier 
      ? budgetTierLabels[qualifyingAnswers.budgetTier] || qualifyingAnswers.budgetTier
      : "Not specified";

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8fafc;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #1a365d, #2d4a7c); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
            <h1 style="margin: 0; font-size: 24px;">Compliance Snapshot Complete!</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Focused Driven Compliance Advisors</p>
          </div>

          <!-- Main Content -->
          <div style="background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <p style="font-size: 16px; color: #374151;">${greeting}</p>
            
            <p style="font-size: 16px; color: #374151;">
              Thank you for completing your SCALE Compliance Snapshot. Here's a summary of your results:
            </p>

            <!-- Summary Cards -->
            <div style="display: flex; justify-content: center; gap: 10px; margin: 25px 0; text-align: center;">
              <div style="flex: 1; padding: 15px; background: #f0fdf4; border-radius: 8px; border: 1px solid #bbf7d0;">
                <div style="font-size: 28px; font-weight: bold; color: #22c55e;">${greenCount}</div>
                <div style="font-size: 12px; color: #6b7280;">Strong</div>
              </div>
              <div style="flex: 1; padding: 15px; background: #fefce8; border-radius: 8px; border: 1px solid #fef08a;">
                <div style="font-size: 28px; font-weight: bold; color: #eab308;">${yellowCount}</div>
                <div style="font-size: 12px; color: #6b7280;">Needs Attention</div>
              </div>
              <div style="flex: 1; padding: 15px; background: #fef2f2; border-radius: 8px; border: 1px solid #fecaca;">
                <div style="font-size: 28px; font-weight: bold; color: #ef4444;">${redCount}</div>
                <div style="font-size: 12px; color: #6b7280;">Critical</div>
              </div>
            </div>

            <!-- Results Table -->
            <table style="width: 100%; border-collapse: collapse; margin: 25px 0;">
              <thead>
                <tr style="background: #f8fafc;">
                  <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e5e7eb;">Domain</th>
                  <th style="padding: 12px; text-align: center; border-bottom: 2px solid #e5e7eb;">Status</th>
                </tr>
              </thead>
              <tbody>
                ${resultsTable}
              </tbody>
            </table>

            ${redCount > 0 ? `
              <div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 25px 0; border-radius: 0 8px 8px 0;">
                <strong style="color: #dc2626;">⚠️ Critical Areas Identified</strong>
                <p style="margin: 10px 0 0 0; color: #374151; font-size: 14px;">
                  You have ${redCount} area${redCount > 1 ? 's' : ''} requiring immediate attention. 
                  We recommend scheduling a consultation to develop a remediation plan.
                </p>
              </div>
            ` : ''}

            <!-- CTA -->
            <div style="background: linear-gradient(135deg, #1a365d, #2d4a7c); color: white; padding: 25px; border-radius: 8px; text-align: center; margin-top: 25px;">
              <h3 style="margin: 0 0 10px 0;">Ready to Take Action?</h3>
              <p style="margin: 0 0 20px 0; opacity: 0.9; font-size: 14px;">
                Our compliance experts are ready to help you address these findings.
              </p>
              <a href="https://focusdrivencompliance.com/consultation" 
                 style="display: inline-block; background: #d69e2e; color: #1a365d; padding: 12px 30px; border-radius: 6px; text-decoration: none; font-weight: bold;">
                Start Your Application →
              </a>
              <p style="margin: 15px 0 0 0; font-size: 13px; opacity: 0.8;">
                Or email us directly at <a href="mailto:info@focuseddriven.com" style="color: #d69e2e;">info@focuseddriven.com</a>
              </p>
            </div>

            ${qualifyingAnswers ? `
              <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin-top: 25px; font-size: 14px;">
                <strong>Your Preferences:</strong><br>
                Budget Range: ${budgetLabel}<br>
                Previous Consultant Experience: ${qualifyingAnswers.workedWithConsultant === "yes" ? "Yes" : "No"}
              </div>
            ` : ''}

            <p style="font-size: 14px; color: #6b7280; margin-top: 25px;">
              Best regards,<br>
              <strong>The Focused Driven Compliance Team</strong>
            </p>
          </div>

          <!-- Footer -->
          <div style="text-align: center; padding: 20px; font-size: 12px; color: #9ca3af;">
            <p>Focused Driven Compliance Advisors</p>
            <p>
              <a href="mailto:info@focuseddriven.com" style="color: #6b7280;">info@focuseddriven.com</a> | 
              <a href="https://focusdrivencompliance.com" style="color: #6b7280;">focusdrivencompliance.com</a>
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    const emailResponse = await resend.emails.send({
      from: "Focused Driven Compliance <notifications@focuseddrivencompliance.com>",
      to: [email],
      subject: `Your Compliance Snapshot Results - ${greenCount} Strong, ${yellowCount} Needs Attention, ${redCount} Critical`,
      html: emailHtml,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, emailResponse }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    console.error("Error in snapshot-completion-email function:", errorMessage);
    
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
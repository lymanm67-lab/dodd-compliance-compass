import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface MetricSettings {
  revenue: boolean;
  claims: boolean;
  denials: boolean;
  evv: boolean;
  deadlines: boolean;
}

interface DigestRequest {
  email: string;
  includeMetrics: MetricSettings;
  isTest?: boolean;
  userId?: string;
}

function generateDigestEmail(metrics: MetricSettings, isTest: boolean): string {
  const sections: string[] = [];

  if (metrics.revenue) {
    sections.push(`
      <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 12px; padding: 20px; margin-bottom: 16px;">
        <h3 style="color: white; margin: 0 0 12px 0; font-size: 16px;">💰 Revenue Summary</h3>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;">
          <div style="background: rgba(255,255,255,0.2); padding: 12px; border-radius: 8px; text-align: center;">
            <p style="color: rgba(255,255,255,0.8); margin: 0; font-size: 12px;">Collected</p>
            <p style="color: white; margin: 4px 0 0 0; font-size: 20px; font-weight: bold;">$12,450</p>
          </div>
          <div style="background: rgba(255,255,255,0.2); padding: 12px; border-radius: 8px; text-align: center;">
            <p style="color: rgba(255,255,255,0.8); margin: 0; font-size: 12px;">Pending</p>
            <p style="color: white; margin: 4px 0 0 0; font-size: 20px; font-weight: bold;">$3,200</p>
          </div>
          <div style="background: rgba(255,255,255,0.2); padding: 12px; border-radius: 8px; text-align: center;">
            <p style="color: rgba(255,255,255,0.8); margin: 0; font-size: 12px;">Denied</p>
            <p style="color: white; margin: 4px 0 0 0; font-size: 20px; font-weight: bold;">$850</p>
          </div>
        </div>
      </div>
    `);
  }

  if (metrics.claims) {
    sections.push(`
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 16px;">
        <h3 style="color: #1e3a5f; margin: 0 0 12px 0; font-size: 16px;">📊 Claims Overview</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">Claims Submitted</td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: bold;">42</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">Claims Paid</td>
            <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: bold; color: #10b981;">38</td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">Success Rate</td>
            <td style="padding: 8px 0; text-align: right; font-weight: bold; color: #10b981;">90.5%</td>
          </tr>
        </table>
      </div>
    `);
  }

  if (metrics.denials) {
    sections.push(`
      <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 20px; margin-bottom: 16px;">
        <h3 style="color: #dc2626; margin: 0 0 12px 0; font-size: 16px;">⚠️ Denial Analysis</h3>
        <p style="margin: 0 0 12px 0; color: #7f1d1d;">4 claims denied this period. Top reasons:</p>
        <ul style="margin: 0; padding-left: 20px; color: #7f1d1d;">
          <li style="margin-bottom: 4px;">EVV Mismatch (2 claims)</li>
          <li style="margin-bottom: 4px;">Missing Documentation (1 claim)</li>
          <li>Service Not Authorized (1 claim)</li>
        </ul>
      </div>
    `);
  }

  if (metrics.evv) {
    sections.push(`
      <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 20px; margin-bottom: 16px;">
        <h3 style="color: #1d4ed8; margin: 0 0 12px 0; font-size: 16px;">✅ EVV Compliance</h3>
        <div style="display: flex; align-items: center; gap: 16px;">
          <div style="width: 80px; height: 80px; border-radius: 50%; background: conic-gradient(#10b981 0% 94%, #e5e7eb 94% 100%); display: flex; align-items: center; justify-content: center;">
            <div style="width: 60px; height: 60px; border-radius: 50%; background: #eff6ff; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #1d4ed8;">94%</div>
          </div>
          <div>
            <p style="margin: 0 0 4px 0; font-weight: 600; color: #1e3a5f;">Match Rate: 94%</p>
            <p style="margin: 0; color: #64748b; font-size: 14px;">3 discrepancies found this period</p>
          </div>
        </div>
      </div>
    `);
  }

  if (metrics.deadlines) {
    sections.push(`
      <div style="background: #fefce8; border: 1px solid #fef08a; border-radius: 12px; padding: 20px; margin-bottom: 16px;">
        <h3 style="color: #a16207; margin: 0 0 12px 0; font-size: 16px;">📅 Upcoming Deadlines</h3>
        <div style="space-y: 8px;">
          <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #fef08a;">
            <span style="color: #78350f;">MITS Claim Submission</span>
            <span style="color: #dc2626; font-weight: 600;">Tomorrow</span>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #fef08a;">
            <span style="color: #78350f;">Monthly Billing Review</span>
            <span style="color: #d97706; font-weight: 600;">3 days</span>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 8px 0;">
            <span style="color: #78350f;">Quarterly Audit Prep</span>
            <span style="color: #65a30d; font-weight: 600;">7 days</span>
          </div>
        </div>
      </div>
    `);
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f3f4f6; margin: 0; padding: 20px;">
      <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%); padding: 30px; text-align: center;">
          ${isTest ? '<p style="background: #f59e0b; color: #1e3a5f; padding: 4px 12px; border-radius: 4px; display: inline-block; font-size: 12px; font-weight: 600; margin: 0 0 12px 0;">TEST DIGEST</p>' : ''}
          <h1 style="color: white; margin: 0 0 8px 0; font-size: 24px;">📊 Your Billing Digest</h1>
          <p style="color: #94a3b8; margin: 0; font-size: 14px;">
            Compliance Compass App™ | ${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
        
        <!-- Content -->
        <div style="padding: 24px;">
          ${sections.join('')}
          
          <!-- CTA -->
          <div style="text-align: center; margin-top: 24px;">
            <a href="https://dodd-compliance-compass.lovable.app/billable-services" 
               style="display: inline-block; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">
              View Full Dashboard
            </a>
          </div>
        </div>
        
        <!-- Footer -->
        <div style="padding: 20px; background: #1e3a5f; text-align: center;">
          <p style="color: #94a3b8; margin: 0 0 8px 0; font-size: 12px;">
            Focused Driven Compliance Advisors, LLC | Compliance Compass App™
          </p>
          <p style="color: #64748b; margin: 0; font-size: 10px;">
            You're receiving this digest based on your notification preferences.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, includeMetrics, isTest, userId }: DigestRequest = await req.json();

    if (!email) {
      return new Response(
        JSON.stringify({ error: "Email is required" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const subject = isTest 
      ? "🧪 Test Billing Digest - Compliance Compass"
      : `📊 Your ${new Date().toLocaleDateString("en-US", { weekday: "long" })} Billing Digest`;

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Compliance Compass <noreply@focusdrivencompliance.com>",
        to: [email],
        subject,
        html: generateDigestEmail(includeMetrics, isTest || false),
      }),
    });

    if (!emailResponse.ok) {
      const errorData = await emailResponse.text();
      throw new Error(`Email send failed: ${errorData}`);
    }

    const emailResult = await emailResponse.json();
    console.log("Billing digest sent:", emailResult);

    return new Response(
      JSON.stringify({ success: true, id: emailResult.id }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );

  } catch (error: any) {
    console.error("Digest error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface TrainingExpiration {
  staffName: string;
  trainingName: string;
  expiresOn: string;
  daysUntilExpiration: number;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get all staff members with their certifications
    const { data: staffCertifications, error: certError } = await supabase
      .from("staff_certifications")
      .select(`
        *,
        staff_members (first_name, last_name, email, user_id),
        certification_types (name)
      `);

    if (certError) {
      console.error("Error fetching certifications:", certError);
      throw certError;
    }

    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    // Group expirations by user
    const userExpirations: Record<string, { email: string; name: string; expirations: TrainingExpiration[] }> = {};

    for (const cert of staffCertifications || []) {
      const expirationDate = new Date(cert.expiration_date);
      const daysUntil = Math.ceil((expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      // Include if expiring within 30 days or already expired
      if (expirationDate <= thirtyDaysFromNow) {
        const userId = cert.staff_members?.user_id;
        const staffEmail = cert.staff_members?.email;
        
        if (!userId || !staffEmail) continue;

        if (!userExpirations[userId]) {
          userExpirations[userId] = {
            email: staffEmail,
            name: `${cert.staff_members.first_name} ${cert.staff_members.last_name}`,
            expirations: []
          };
        }

        userExpirations[userId].expirations.push({
          staffName: `${cert.staff_members.first_name} ${cert.staff_members.last_name}`,
          trainingName: cert.certification_types?.name || "Unknown Training",
          expiresOn: cert.expiration_date,
          daysUntilExpiration: daysUntil
        });
      }
    }

    // Send weekly digest emails
    const emailPromises = Object.values(userExpirations).map(async (userData) => {
      const expiredItems = userData.expirations.filter(e => e.daysUntilExpiration < 0);
      const soonItems = userData.expirations.filter(e => e.daysUntilExpiration >= 0);

      const expiredHtml = expiredItems.length > 0 ? `
        <div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 16px; margin: 16px 0;">
          <h3 style="color: #dc2626; margin: 0 0 12px 0;">⚠️ Expired Training (${expiredItems.length})</h3>
          <ul style="margin: 0; padding-left: 20px;">
            ${expiredItems.map(e => `
              <li style="margin: 8px 0;">
                <strong>${e.staffName}</strong> - ${e.trainingName}
                <br><span style="color: #666; font-size: 14px;">Expired ${Math.abs(e.daysUntilExpiration)} days ago</span>
              </li>
            `).join('')}
          </ul>
        </div>
      ` : '';

      const soonHtml = soonItems.length > 0 ? `
        <div style="background: #fefce8; border-left: 4px solid #eab308; padding: 16px; margin: 16px 0;">
          <h3 style="color: #ca8a04; margin: 0 0 12px 0;">📋 Expiring Soon (${soonItems.length})</h3>
          <ul style="margin: 0; padding-left: 20px;">
            ${soonItems.map(e => `
              <li style="margin: 8px 0;">
                <strong>${e.staffName}</strong> - ${e.trainingName}
                <br><span style="color: #666; font-size: 14px;">${e.daysUntilExpiration} days remaining (${e.expiresOn})</span>
              </li>
            `).join('')}
          </ul>
        </div>
      ` : '';

      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; line-height: 1.6; }
          </style>
        </head>
        <body style="padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto;">
            <div style="background: #1a365d; color: white; padding: 20px; text-align: center;">
              <h1 style="margin: 0; font-size: 24px;">Focused Driven Compliance</h1>
              <p style="margin: 8px 0 0 0; color: #d69e2e;">Weekly Training Status Digest</p>
            </div>
            
            <div style="padding: 20px;">
              <p>Hi ${userData.name},</p>
              <p>Here's your weekly summary of training certifications that need attention:</p>
              
              ${expiredHtml}
              ${soonHtml}
              
              <div style="background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 16px; margin: 16px 0;">
                <p style="margin: 0;"><strong>Why this matters:</strong> Expired training isn't just a checkbox — it's a citation risk, a liability concern, and potential burnout for staff covering gaps.</p>
              </div>
              
              <p>Log in to your dashboard to update training records and stay compliant.</p>
              
              <p style="color: #666; font-size: 14px; margin-top: 32px;">
                — The Focused Driven Compliance Team
              </p>
            </div>
            
            <div style="background: #f3f4f6; padding: 16px; text-align: center; font-size: 12px; color: #666;">
              <p style="margin: 0;">© ${new Date().getFullYear()} Focused Driven Compliance</p>
            </div>
          </div>
        </body>
        </html>
      `;

      try {
        await resend.emails.send({
          from: "Compliance Compass <notifications@focuseddrivencompliance.com>",
          to: [userData.email],
          subject: `Weekly Training Alert: ${userData.expirations.length} item(s) need attention`,
          html: emailHtml,
        });
        console.log(`Email sent to ${userData.email}`);
      } catch (emailError) {
        console.error(`Failed to send email to ${userData.email}:`, emailError);
      }
    });

    await Promise.all(emailPromises);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Sent ${Object.keys(userExpirations).length} reminder emails` 
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
} catch (error: unknown) {
    console.error("Error in training-reminder function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Initialize Supabase client for scheduling follow-ups
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Database-backed rate limiting
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 5;
const ENDPOINT = "consultation-request";

async function isRateLimited(ip: string): Promise<boolean> {
  const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS).toISOString();
  
  // Count recent requests from this IP
  const { data, error } = await supabase
    .from("rate_limits")
    .select("request_count")
    .eq("identifier", ip)
    .eq("endpoint", ENDPOINT)
    .gte("window_start", windowStart)
    .order("window_start", { ascending: false })
    .limit(1);

  if (error) {
    console.error("Rate limit check error:", error);
    return false; // Fail open to avoid blocking legitimate requests
  }

  const currentCount = data?.[0]?.request_count || 0;
  
  if (currentCount >= MAX_REQUESTS_PER_WINDOW) {
    return true;
  }

  // Upsert the rate limit record
  const { error: upsertError } = await supabase
    .from("rate_limits")
    .upsert({
      identifier: ip,
      endpoint: ENDPOINT,
      request_count: currentCount + 1,
      window_start: new Date(Math.floor(Date.now() / RATE_LIMIT_WINDOW_MS) * RATE_LIMIT_WINDOW_MS).toISOString(),
    }, {
      onConflict: "identifier,endpoint,window_start"
    });

  if (upsertError) {
    console.error("Rate limit update error:", upsertError);
  }

  return false;
}

// HTML escape function to prevent XSS in emails
function escapeHtml(unsafe: string): string {
  if (!unsafe) return "";
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

interface ConsultationRequest {
  name: string;
  title?: string;
  email: string;
  phone?: string;
  agencyName?: string;
  city?: string;
  state?: string;
  primaryNeed?: string;
  workedWithConsultant?: string;
  timeline?: string;
  budgetRange?: string;
  message?: string;
  description?: string;
  honeypot?: string; // Honeypot field for bot detection
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get client IP - validate x-forwarded-for to prevent spoofing
    const forwardedFor = req.headers.get("x-forwarded-for");
    const realIp = req.headers.get("x-real-ip");
    let clientIP = "unknown";
    
    // Use the rightmost IP from x-forwarded-for (most reliable)
    if (forwardedFor) {
      const ips = forwardedFor.split(",").map(ip => ip.trim());
      clientIP = ips[ips.length - 1] || ips[0] || "unknown";
    } else if (realIp) {
      clientIP = realIp;
    }
    
    // Database-backed rate limiting
    if (await isRateLimited(clientIP)) {
      console.log(`Rate limited IP: ${clientIP}`);
      return new Response(
        JSON.stringify({ error: "Too many requests. Please try again later." }),
        { 
          status: 429, 
          headers: { ...corsHeaders, "Content-Type": "application/json" } 
        }
      );
    }

    const body: ConsultationRequest = await req.json();
    
    // Honeypot check - if filled, it's likely a bot
    if (body.honeypot) {
      console.log(`Honeypot triggered by IP: ${clientIP}`);
      // Return success to not tip off bots, but don't process
      return new Response(
        JSON.stringify({ success: true, message: "Request received" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { 
      name, 
      title,
      email, 
      phone, 
      agencyName, 
      city,
      state,
      primaryNeed,
      workedWithConsultant,
      timeline,
      budgetRange,
      message,
      description
    } = body;

    // Validate required fields
    if (!name || !email) {
      return new Response(
        JSON.stringify({ error: "Name and email are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate field lengths
    if (name.length > 100 || email.length > 255 || (message && message.length > 5000)) {
      return new Response(
        JSON.stringify({ error: "Field length exceeds maximum allowed" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Sanitize all user inputs for HTML
    const safeName = escapeHtml(name);
    const safeTitle = escapeHtml(title || "");
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone || "");
    const safeAgencyName = escapeHtml(agencyName || "");
    const safeCity = escapeHtml(city || "");
    const safeState = escapeHtml(state || "");
    const safePrimaryNeed = escapeHtml(primaryNeed || "");
    const safeWorkedWithConsultant = escapeHtml(workedWithConsultant || "");
    const safeTimeline = escapeHtml(timeline || "");
    const safeBudgetRange = escapeHtml(budgetRange || "");
    const safeMessage = escapeHtml(message || "");
    const safeDescription = escapeHtml(description || message || "");

    console.log(`Processing consultation request from: ${email}`);
    console.log(`Primary Need: ${primaryNeed}, Budget: ${budgetRange}, Timeline: ${timeline}`);

    // Parse name into first/last for leads table
    const nameParts = name.trim().split(" ");
    const firstName = nameParts[0] || name;
    const lastName = nameParts.slice(1).join(" ") || "";

    // Save to leads table
    const { error: leadsError } = await supabase
      .from('leads')
      .insert({
        first_name: firstName,
        last_name: lastName || firstName,
        email: email,
        phone: phone || null,
        agency_name: agencyName || "Not provided",
        job_title: title || null,
        description: description || message || null,
        concern: primaryNeed || null,
        budget: budgetRange || null,
      });

    if (leadsError) {
      console.error("Error saving lead:", leadsError);
      // Don't fail the request if lead saving fails
    } else {
      console.log(`Lead saved for: ${email}`);
    }

    // Send notification to admin
    const adminEmailHtml = `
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
            <h1 style="margin: 0; font-size: 24px;">New Consultation Request</h1>
            <p style="margin: 8px 0 0 0; color: #d69e2e;">FocusOS™</p>
          </div>
          
          <div style="padding: 20px; background: #f9fafb;">
            <h2 style="color: #1a365d; margin-top: 0;">Contact Details</h2>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; font-weight: bold; width: 150px;">Name:</td>
                <td style="padding: 8px 0;">${safeName}</td>
              </tr>
              ${safeTitle ? `
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Title/Role:</td>
                <td style="padding: 8px 0;">${safeTitle}</td>
              </tr>
              ` : ''}
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Email:</td>
                <td style="padding: 8px 0;"><a href="mailto:${safeEmail}">${safeEmail}</a></td>
              </tr>
              ${safePhone ? `
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Phone:</td>
                <td style="padding: 8px 0;">${safePhone}</td>
              </tr>
              ` : ''}
              ${safeAgencyName ? `
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Agency:</td>
                <td style="padding: 8px 0;">${safeAgencyName}</td>
              </tr>
              ` : ''}
              ${safeCity || safeState ? `
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Location:</td>
                <td style="padding: 8px 0;">${safeCity}${safeCity && safeState ? ', ' : ''}${safeState}</td>
              </tr>
              ` : ''}
            </table>
            
            <h2 style="color: #1a365d; margin-top: 24px;">Consultation Needs</h2>
            <table style="width: 100%; border-collapse: collapse; background: white; border-radius: 8px;">
              ${safePrimaryNeed ? `
              <tr>
                <td style="padding: 12px; font-weight: bold; border-bottom: 1px solid #e5e7eb; width: 150px;">Primary Need:</td>
                <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; color: #1a365d; font-weight: 600;">${safePrimaryNeed}</td>
              </tr>
              ` : ''}
              <tr>
                <td style="padding: 12px; font-weight: bold; border-bottom: 1px solid #e5e7eb;">Previous Consultant:</td>
                <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${safeWorkedWithConsultant === 'yes' ? '✅ Yes, has worked with consultants before' : '🆕 First time working with a consultant'}</td>
              </tr>
              ${safeTimeline ? `
              <tr>
                <td style="padding: 12px; font-weight: bold; border-bottom: 1px solid #e5e7eb;">Timeline:</td>
                <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${safeTimeline}</td>
              </tr>
              ` : ''}
              ${safeBudgetRange ? `
              <tr>
                <td style="padding: 12px; font-weight: bold; border-bottom: 1px solid #e5e7eb;">Budget Range:</td>
                <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; color: #22c55e; font-weight: 600;">${safeBudgetRange}</td>
              </tr>
              ` : ''}
              ${safeDescription ? `
              <tr>
                <td style="padding: 12px; font-weight: bold; border-bottom: 1px solid #e5e7eb;">What They Need:</td>
                <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; background: #fef3c7;">${safeDescription.replace(/\n/g, '<br>')}</td>
              </tr>
              ` : ''}
            </table>
            
            ${safeMessage ? `
            <h2 style="color: #1a365d; margin-top: 24px;">Additional Notes</h2>
            <div style="background: white; padding: 16px; border-radius: 8px; border: 1px solid #e5e7eb;">
              ${safeMessage.replace(/\n/g, '<br>')}
            </div>
            ` : ''}
          </div>
          
          <div style="background: #f3f4f6; padding: 16px; text-align: center; font-size: 12px; color: #666;">
            <p style="margin: 0;">Received: ${new Date().toLocaleString()}</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send confirmation to user
    const userEmailHtml = `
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
            <h1 style="margin: 0; font-size: 24px;">FocusOS™</h1>
            <p style="margin: 8px 0 0 0; color: #d69e2e;">Consultation Request Received</p>
          </div>
          
          <div style="padding: 20px;">
            <p>Hi ${safeName},</p>
            <p>Thank you for reaching out to Focused Driven Compliance Advisors. We've received your consultation request and will get back to you within 1-2 business days.</p>
            
            <div style="background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 16px; margin: 24px 0;">
              <p style="margin: 0;"><strong>What you told us:</strong></p>
              ${safePrimaryNeed ? `<p style="margin: 8px 0 0 0;"><strong>Primary Need:</strong> ${safePrimaryNeed}</p>` : ''}
              ${safeTimeline ? `<p style="margin: 8px 0 0 0;"><strong>Timeline:</strong> ${safeTimeline}</p>` : ''}
              ${safeBudgetRange ? `<p style="margin: 8px 0 0 0;"><strong>Investment Level:</strong> ${safeBudgetRange}</p>` : ''}
              ${safeMessage ? `<p style="margin: 8px 0 0 0; color: #666;"><strong>Notes:</strong> ${safeMessage}</p>` : ''}
            </div>
            
            <p>In the meantime, feel free to explore our compliance tools to help prepare for your next site visit.</p>
            
            <div style="background: #f8fafc; padding: 16px; border-radius: 8px; margin: 24px 0;">
              <p style="margin: 0; font-size: 14px;"><strong>Questions?</strong> Contact us directly:</p>
              <p style="margin: 8px 0 0 0; font-size: 14px;">📧 <a href="mailto:info@focuseddriven.com">info@focuseddriven.com</a></p>
            </div>
            
            <p style="margin-top: 24px;">Best regards,<br>The Focused Driven Compliance Advisors Team</p>
          </div>
          
          <div style="background: #f3f4f6; padding: 16px; text-align: center; font-size: 12px; color: #666;">
            <p style="margin: 0;">© ${new Date().getFullYear()} FocusOS™</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send both emails
    await Promise.all([
      resend.emails.send({
        from: "FocusOS™ <notifications@focuseddrivencompliance.com>",
        to: ["info@focuseddriven.com"],
        subject: `🆕 Consultation Request: ${safeName} - ${safePrimaryNeed || 'General Inquiry'}`,
        html: adminEmailHtml,
      }),
      resend.emails.send({
        from: "FocusOS™ <notifications@focuseddrivencompliance.com>",
        to: [email],
        subject: "We received your consultation request",
        html: userEmailHtml,
      })
    ]);

    // Schedule follow-up emails (Day 3, Day 7, Day 14)
    const now = new Date();
    const followUpSchedule = [
      { step: 1, daysFromNow: 3 },
      { step: 2, daysFromNow: 7 },
      { step: 3, daysFromNow: 14 },
    ];

    const followUpInserts = followUpSchedule.map(({ step, daysFromNow }) => ({
      email,
      name,
      primary_need: primaryNeed || null,
      budget_range: budgetRange || null,
      timeline: timeline || null,
      sequence_step: step,
      scheduled_for: new Date(now.getTime() + daysFromNow * 24 * 60 * 60 * 1000).toISOString(),
      status: 'pending',
    }));

    const { error: followUpError } = await supabase
      .from('consultation_followups')
      .insert(followUpInserts);

    if (followUpError) {
      console.error("Error scheduling follow-ups:", followUpError);
      // Don't fail the request if follow-up scheduling fails
    } else {
      console.log(`Scheduled ${followUpSchedule.length} follow-up emails for ${email}`);
    }

    console.log("Consultation request processed for:", email);

    return new Response(
      JSON.stringify({ success: true, message: "Consultation request sent successfully" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error in consultation-request function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

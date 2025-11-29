import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Simple in-memory rate limiting (resets on function cold start)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  
  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    return true;
  }
  
  record.count++;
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
  email: string;
  phone?: string;
  agencyName?: string;
  message: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Rate limiting check
    const clientIP = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || 
                     req.headers.get("x-real-ip") || 
                     "unknown";
    
    if (isRateLimited(clientIP)) {
      console.log(`Rate limited IP: ${clientIP}`);
      return new Response(
        JSON.stringify({ error: "Too many requests. Please try again later." }),
        { 
          status: 429, 
          headers: { ...corsHeaders, "Content-Type": "application/json" } 
        }
      );
    }

    const { name, email, phone, agencyName, message }: ConsultationRequest = await req.json();

    // Validate required fields
    if (!name || !email || !message) {
      return new Response(
        JSON.stringify({ error: "Name, email, and message are required" }),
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
    if (name.length > 100 || email.length > 255 || message.length > 5000) {
      return new Response(
        JSON.stringify({ error: "Field length exceeds maximum allowed" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Sanitize all user inputs for HTML
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone || "");
    const safeAgencyName = escapeHtml(agencyName || "");
    const safeMessage = escapeHtml(message);

    console.log(`Processing consultation request from: ${email}`);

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
            <p style="margin: 8px 0 0 0; color: #d69e2e;">Compliance Compass App</p>
          </div>
          
          <div style="padding: 20px; background: #f9fafb;">
            <h2 style="color: #1a365d; margin-top: 0;">Contact Details</h2>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; font-weight: bold; width: 120px;">Name:</td>
                <td style="padding: 8px 0;">${safeName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Email:</td>
                <td style="padding: 8px 0;">${safeEmail}</td>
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
            </table>
            
            <h2 style="color: #1a365d; margin-top: 24px;">Message</h2>
            <div style="background: white; padding: 16px; border-radius: 8px; border: 1px solid #e5e7eb;">
              ${safeMessage.replace(/\n/g, '<br>')}
            </div>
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
            <h1 style="margin: 0; font-size: 24px;">Compliance Compass App</h1>
            <p style="margin: 8px 0 0 0; color: #d69e2e;">Consultation Request Received</p>
          </div>
          
          <div style="padding: 20px;">
            <p>Hi ${safeName},</p>
            <p>Thank you for reaching out to Focused Driven Compliance Advisors. We've received your consultation request and will get back to you within 1-2 business days.</p>
            
            <div style="background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 16px; margin: 24px 0;">
              <p style="margin: 0;"><strong>Your message:</strong></p>
              <p style="margin: 8px 0 0 0; color: #666;">${safeMessage}</p>
            </div>
            
            <p>In the meantime, feel free to explore our compliance tools to help prepare for your next site visit.</p>
            
            <p style="margin-top: 24px;">Best regards,<br>The Focused Driven Compliance Advisors Team</p>
          </div>
          
          <div style="background: #f3f4f6; padding: 16px; text-align: center; font-size: 12px; color: #666;">
            <p style="margin: 0;">© ${new Date().getFullYear()} Compliance Compass App</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send both emails
    await Promise.all([
      resend.emails.send({
        from: "Compliance Compass App <onboarding@resend.dev>",
        to: ["onboarding@resend.dev"], // Replace with actual admin email
        subject: `New Consultation Request from ${safeName}`,
        html: adminEmailHtml,
      }),
      resend.emails.send({
        from: "Compliance Compass App <onboarding@resend.dev>",
        to: [email],
        subject: "We received your consultation request",
        html: userEmailHtml,
      })
    ]);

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

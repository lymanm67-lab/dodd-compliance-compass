import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SelfCareReminderRequest {
  email: string;
  name?: string;
  reminderType: "daily" | "weekly";
  customMessage?: string;
}

const selfCareTips = [
  "Take a 5-minute breathing break between meetings today.",
  "Stay hydrated - aim for 8 glasses of water throughout the day.",
  "Schedule a 10-minute walk, even if it's just around the office.",
  "Practice gratitude - write down 3 things you're thankful for.",
  "Set boundaries - it's okay to say no to protect your energy.",
  "Connect with a colleague for a quick check-in conversation.",
  "Take a proper lunch break away from your desk.",
  "End your day by celebrating one small win.",
  "Practice the 4-4-6 breathing technique to reduce stress.",
  "Reflect on what's working well in your leadership this week.",
];

const getRandomTip = () => selfCareTips[Math.floor(Math.random() * selfCareTips.length)];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, name, reminderType, customMessage }: SelfCareReminderRequest = await req.json();

    if (!email) {
      throw new Error("Email is required");
    }

    const userName = name || "Leader";
    const tip = getRandomTip();
    const isDaily = reminderType === "daily";

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Self-Care Reminder</title>
      </head>
      <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">💚 Self-Care Reminder</h1>
          <p style="margin: 10px 0 0; opacity: 0.9;">${isDaily ? "Your Daily" : "Your Weekly"} Wellness Check-in</p>
        </div>
        
        <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
          <p style="font-size: 18px; margin-bottom: 20px;">Hi ${userName}! 👋</p>
          
          <p>This is your friendly reminder to pause and prioritize your well-being.</p>
          
          <div style="background: white; border-left: 4px solid #10b981; padding: 20px; margin: 25px 0; border-radius: 0 8px 8px 0;">
            <p style="font-weight: 600; color: #059669; margin: 0 0 10px;">💡 Today's Self-Care Tip:</p>
            <p style="margin: 0; font-style: italic; color: #374151;">"${tip}"</p>
          </div>
          
          ${customMessage ? `
            <div style="background: #eff6ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0; color: #1e40af;">${customMessage}</p>
            </div>
          ` : ''}
          
          <div style="margin-top: 30px;">
            <p style="font-weight: 600; margin-bottom: 10px;">Quick Self-Check Questions:</p>
            <ul style="color: #4b5563; padding-left: 20px;">
              <li>How is your energy level right now? (1-10)</li>
              <li>Have you taken any breaks today?</li>
              <li>What's one thing you're grateful for?</li>
              <li>What's one small win you can celebrate?</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="https://dodd-compliance-compass.lovable.app/leader-clarity" 
               style="display: inline-block; background: #10b981; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600;">
              Open Self-Care Check-in
            </a>
          </div>
          
          <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">
            Remember: Taking care of yourself isn't selfish—it's essential. You can't pour from an empty cup.
          </p>
        </div>
        
        <div style="text-align: center; padding: 20px; color: #9ca3af; font-size: 12px;">
          <p>Focused Driven Compliance™ | Leader Clarity & Self-Care</p>
          <p style="margin-top: 10px;">
            <a href="https://dodd-compliance-compass.lovable.app/leader-clarity" style="color: #6b7280;">Manage Reminder Settings</a>
          </p>
        </div>
      </body>
      </html>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Self-Care Reminders <notifications@focuseddrivencompliance.com>",
        to: [email],
        subject: `💚 ${isDaily ? "Daily" : "Weekly"} Self-Care Reminder - ${userName}`,
        html: emailHtml,
      }),
    });

    if (!res.ok) {
      const error = await res.text();
      throw new Error(`Failed to send email: ${error}`);
    }

    const emailResponse = await res.json();
    console.log("Self-care reminder sent successfully:", emailResponse);

    return new Response(
      JSON.stringify({ success: true, message: "Reminder sent successfully" }),
      { 
        status: 200, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  } catch (error: any) {
    console.error("Error sending self-care reminder:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  }
});

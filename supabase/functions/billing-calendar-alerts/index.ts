import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface BillingEvent {
  id: string;
  title: string;
  date: string;
  type: "deadline" | "submission" | "review" | "audit" | "reminder";
  description?: string;
}

interface AlertRequest {
  email: string;
  events: BillingEvent[];
  digestType: "instant" | "daily" | "weekly";
  userId?: string;
}

const eventTypeStyles = {
  deadline: { color: "#dc2626", label: "Filing Deadline", icon: "⚠️" },
  submission: { color: "#2563eb", label: "Claim Submission", icon: "📤" },
  review: { color: "#16a34a", label: "Billing Review", icon: "✅" },
  audit: { color: "#7c3aed", label: "Audit", icon: "📋" },
  reminder: { color: "#d97706", label: "Reminder", icon: "🔔" },
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function getDaysUntil(dateStr: string): number {
  const eventDate = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  eventDate.setHours(0, 0, 0, 0);
  return Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function generateEmailContent(events: BillingEvent[], digestType: string): string {
  const sortedEvents = [...events].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const eventsHtml = sortedEvents
    .map((event) => {
      const style = eventTypeStyles[event.type];
      const daysUntil = getDaysUntil(event.date);
      const urgencyBadge =
        daysUntil <= 1
          ? '<span style="background: #fee2e2; color: #dc2626; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600;">URGENT</span>'
          : daysUntil <= 3
          ? '<span style="background: #fef3c7; color: #d97706; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600;">Soon</span>'
          : "";

      return `
        <tr>
          <td style="padding: 16px; border-bottom: 1px solid #e5e7eb;">
            <div style="display: flex; align-items: flex-start; gap: 12px;">
              <div style="font-size: 24px;">${style.icon}</div>
              <div style="flex: 1;">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                  <span style="background: ${style.color}; color: white; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600;">${style.label}</span>
                  ${urgencyBadge}
                </div>
                <h3 style="margin: 0 0 4px 0; font-size: 16px; color: #1f2937;">${event.title}</h3>
                <p style="margin: 0; font-size: 14px; color: #6b7280;">
                  📅 ${formatDate(event.date)} 
                  <span style="color: ${daysUntil <= 3 ? '#dc2626' : '#6b7280'}; font-weight: ${daysUntil <= 3 ? '600' : '400'};">
                    (${daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `${daysUntil} days away`})
                  </span>
                </p>
                ${event.description ? `<p style="margin: 8px 0 0 0; font-size: 13px; color: #9ca3af;">${event.description}</p>` : ''}
              </div>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  const digestTitle =
    digestType === "instant"
      ? "Billing Calendar Alert"
      : digestType === "daily"
      ? "Daily Billing Digest"
      : "Weekly Billing Summary";

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f3f4f6; margin: 0; padding: 20px;">
      <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%); padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0 0 8px 0; font-size: 24px;">${digestTitle}</h1>
          <p style="color: #94a3b8; margin: 0; font-size: 14px;">
            Compliance Compass App™ | ${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
        
        <!-- Summary -->
        <div style="padding: 20px; background: #f8fafc; border-bottom: 1px solid #e5e7eb;">
          <p style="margin: 0; color: #64748b; font-size: 14px;">
            You have <strong style="color: #1e3a5f;">${events.length} upcoming billing event${events.length !== 1 ? 's' : ''}</strong> that require your attention.
          </p>
        </div>
        
        <!-- Events -->
        <table style="width: 100%; border-collapse: collapse;">
          ${eventsHtml}
        </table>
        
        <!-- CTA -->
        <div style="padding: 24px; text-align: center; background: #f8fafc;">
          <a href="https://dodd-compliance-compass.lovable.app/billable-services" 
             style="display: inline-block; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">
            View Billing Calendar
          </a>
        </div>
        
        <!-- Footer -->
        <div style="padding: 20px; background: #1e3a5f; text-align: center;">
          <p style="color: #94a3b8; margin: 0 0 8px 0; font-size: 12px;">
            Focused Driven Compliance Advisors, LLC | Compliance Compass App™
          </p>
          <p style="color: #64748b; margin: 0; font-size: 10px;">
            You're receiving this email because you enabled billing calendar alerts.
            <br>To change your notification preferences, visit your account settings.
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
    const { email, events, digestType, userId }: AlertRequest = await req.json();

    if (!email || !events || events.length === 0) {
      return new Response(
        JSON.stringify({ error: "Email and events are required" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const subject =
      digestType === "instant"
        ? `🔔 Billing Alert: ${events[0].title}`
        : digestType === "daily"
        ? `📊 Daily Billing Digest - ${events.length} Upcoming Events`
        : `📅 Weekly Billing Summary - ${events.length} Events`;

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Compliance Compass <notifications@focuseddrivencompliance.com>",
        to: [email],
        subject,
        html: generateEmailContent(events, digestType),
      }),
    });

    if (!emailResponse.ok) {
      const errorData = await emailResponse.text();
      throw new Error(`Resend API error: ${errorData}`);
    }

    const emailResult = await emailResponse.json();

    console.log("Billing alert email sent:", emailResult);

    // Log the notification if we have a user ID
    if (userId) {
      const supabaseUrl = Deno.env.get("SUPABASE_URL");
      const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      
      if (supabaseUrl && supabaseKey) {
        const supabase = createClient(supabaseUrl, supabaseKey);
        await supabase.from("notifications").insert({
          user_id: userId,
          type: "billing_alert",
          title: subject,
          message: `Sent ${digestType} billing alert for ${events.length} event(s)`,
          sent_at: new Date().toISOString(),
        });
      }
    }

    return new Response(
      JSON.stringify({ success: true, id: emailResult.id }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error sending billing alert:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface ExpansionReminder {
  id: string;
  state_code: string;
  state_name: string;
  launch_date: string | null;
  reminder_days: number[];
  email_enabled: boolean;
  last_reminder_sent: string | null;
  next_reminder_at: string | null;
  notes: string | null;
}

// Parse launch date like "Q3 2026" to approximate date
function parseLaunchDate(launchDate: string | null): Date | null {
  if (!launchDate) return null;
  
  const quarterMatch = launchDate.match(/Q(\d)\s+(\d{4})/i);
  if (quarterMatch) {
    const quarter = parseInt(quarterMatch[1]);
    const year = parseInt(quarterMatch[2]);
    // Q1 = Jan, Q2 = Apr, Q3 = Jul, Q4 = Oct
    const month = (quarter - 1) * 3;
    return new Date(year, month, 1);
  }
  
  // Try direct date parse
  const date = new Date(launchDate);
  return isNaN(date.getTime()) ? null : date;
}

// Calculate days until launch
function daysUntilLaunch(launchDate: Date): number {
  const now = new Date();
  const diff = launchDate.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get all reminders with email enabled
    const { data: reminders, error: fetchError } = await supabase
      .from("expansion_reminders")
      .select("*")
      .eq("email_enabled", true);

    if (fetchError) {
      throw new Error(`Failed to fetch reminders: ${fetchError.message}`);
    }

    const results: { state: string; action: string; daysLeft?: number }[] = [];
    const now = new Date();

    for (const reminder of (reminders || []) as ExpansionReminder[]) {
      const launchDate = parseLaunchDate(reminder.launch_date);
      if (!launchDate) {
        results.push({ state: reminder.state_code, action: "skipped - no valid launch date" });
        continue;
      }

      const daysLeft = daysUntilLaunch(launchDate);
      
      // Check if we should send a reminder
      const shouldRemind = reminder.reminder_days.some(days => {
        // Send reminder if we're at or past the reminder threshold
        return daysLeft <= days && daysLeft > days - 1;
      });

      // Check if we already sent a reminder today
      const lastSent = reminder.last_reminder_sent ? new Date(reminder.last_reminder_sent) : null;
      const alreadySentToday = lastSent && 
        lastSent.toDateString() === now.toDateString();

      if (shouldRemind && !alreadySentToday && daysLeft > 0) {
        // Get admin emails
        const { data: adminRoles } = await supabase
          .from("user_roles")
          .select("user_id")
          .eq("role", "admin");

        const adminIds = (adminRoles || []).map(r => r.user_id);
        
        if (adminIds.length > 0) {
          // Get admin profiles for emails
          const { data: profiles } = await supabase
            .from("profiles")
            .select("email")
            .in("id", adminIds);

          const adminEmails = (profiles || [])
            .map(p => p.email)
            .filter(Boolean) as string[];

          if (adminEmails.length > 0) {
            // Send reminder email via Resend API
            const emailResponse = await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${RESEND_API_KEY}`,
              },
              body: JSON.stringify({
                from: "Compliance Compass <notifications@focuseddrivencompliance.com>",
                to: adminEmails,
                subject: `🗺️ State Expansion Reminder: ${reminder.state_name} - ${daysLeft} days until launch`,
                html: `
                  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h1 style="color: #0ea5e9;">State Expansion Reminder</h1>
                    
                    <div style="background: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
                      <h2 style="margin-top: 0;">${reminder.state_name} (${reminder.state_code})</h2>
                      <p><strong>Launch Target:</strong> ${reminder.launch_date}</p>
                      <p><strong>Days Remaining:</strong> ${daysLeft} days</p>
                      ${reminder.notes ? `<p><strong>Notes:</strong> ${reminder.notes}</p>` : ''}
                    </div>
                    
                    <h3>Action Items</h3>
                    <ul>
                      <li>Review regulatory compliance requirements</li>
                      <li>Finalize state-specific terminology mappings</li>
                      <li>Test provider configurations</li>
                      <li>Prepare marketing materials</li>
                      <li>Notify waitlist subscribers</li>
                    </ul>
                    
                    <p style="color: #64748b; font-size: 14px;">
                      Manage expansion settings at your <a href="https://dodd-compliance-compass.lovable.app/admin/expansion">Admin Dashboard</a>
                    </p>
                  </div>
                `,
              }),
            });

            console.log(`Sent reminder for ${reminder.state_code}:`, emailResponse);

            // Update last reminder sent
            await supabase
              .from("expansion_reminders")
              .update({ 
                last_reminder_sent: now.toISOString(),
                next_reminder_at: null 
              })
              .eq("id", reminder.id);

            results.push({ 
              state: reminder.state_code, 
              action: "reminder sent", 
              daysLeft 
            });
          } else {
            results.push({ state: reminder.state_code, action: "no admin emails found" });
          }
        } else {
          results.push({ state: reminder.state_code, action: "no admins found" });
        }
      } else if (daysLeft <= 0) {
        results.push({ state: reminder.state_code, action: "launch date passed" });
      } else {
        results.push({ 
          state: reminder.state_code, 
          action: alreadySentToday ? "already sent today" : "not due yet", 
          daysLeft 
        });
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        processed: results.length,
        results 
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in expansion-reminders function:", error);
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

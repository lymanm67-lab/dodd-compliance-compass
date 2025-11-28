import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface IWillCommitment {
  id: string;
  user_id: string;
  intent: string;
  progress: number;
  target_date: string | null;
  reminder_frequency: string;
  last_reminder_sent: string | null;
  status: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const now = new Date();

    // Fetch active commitments that need reminders
    const { data: commitments, error: fetchError } = await supabase
      .from("iwill_commitments")
      .select("*")
      .eq("status", "active")
      .neq("reminder_frequency", "none");

    if (fetchError) {
      console.error("Error fetching commitments:", fetchError);
      throw fetchError;
    }

    console.log(`Found ${commitments?.length || 0} active commitments`);

    const remindersSent: string[] = [];

    for (const commitment of (commitments as IWillCommitment[]) || []) {
      const lastReminder = commitment.last_reminder_sent
        ? new Date(commitment.last_reminder_sent)
        : null;

      let shouldSendReminder = false;

      if (!lastReminder) {
        shouldSendReminder = true;
      } else {
        const daysSinceReminder = Math.floor(
          (now.getTime() - lastReminder.getTime()) / (1000 * 60 * 60 * 24)
        );

        switch (commitment.reminder_frequency) {
          case "daily":
            shouldSendReminder = daysSinceReminder >= 1;
            break;
          case "weekly":
            shouldSendReminder = daysSinceReminder >= 7;
            break;
          case "biweekly":
            shouldSendReminder = daysSinceReminder >= 14;
            break;
        }
      }

      // Check if target date is approaching
      const isUrgent = commitment.target_date && 
        new Date(commitment.target_date) <= new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

      if (shouldSendReminder || isUrgent) {
        // Create in-app notification
        await supabase.from("notifications").insert({
          user_id: commitment.user_id,
          type: "iwill_reminder",
          title: isUrgent ? "⚠️ I WILL Commitment Due Soon" : "📋 I WILL Commitment Reminder",
          message: `Don't forget: "${commitment.intent}" - Progress: ${commitment.progress}%`,
          metadata: {
            commitment_id: commitment.id,
            intent: commitment.intent,
            progress: commitment.progress,
            target_date: commitment.target_date,
          },
        });

        // Update last_reminder_sent
        await supabase
          .from("iwill_commitments")
          .update({ last_reminder_sent: now.toISOString() })
          .eq("id", commitment.id);

        remindersSent.push(commitment.id);
        console.log(`Reminder sent for commitment: ${commitment.id}`);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        remindersSent: remindersSent.length,
        commitmentIds: remindersSent,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in iwill-reminders:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
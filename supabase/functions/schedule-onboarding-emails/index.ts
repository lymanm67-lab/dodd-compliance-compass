import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ScheduleRequest {
  userId: string;
  email: string;
  firstName: string;
  agencyName: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { userId, email, firstName, agencyName }: ScheduleRequest = await req.json();

    console.log(`Scheduling onboarding emails for ${email}`);

    const now = new Date();
    
    // Schedule Day 1 (immediate), Day 2, and Day 3 emails
    const emailSchedule = [
      {
        user_id: userId,
        type: "onboarding",
        title: "Welcome to Compliance Compass!",
        message: `Welcome ${firstName}! Your compliance journey begins.`,
        scheduled_for: now.toISOString(),
        metadata: { email_type: "welcome", email, firstName, agencyName, day: 1 },
      },
      {
        user_id: userId,
        type: "onboarding",
        title: "Discover Your Free Tools",
        message: "Explore the free compliance tools available to you.",
        scheduled_for: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(), // Day 2
        metadata: { email_type: "free_features", email, firstName, agencyName, day: 2 },
      },
      {
        user_id: userId,
        type: "onboarding",
        title: "How's It Going?",
        message: "Check-in: Have you tried the Compliance Snapshot?",
        scheduled_for: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(), // Day 3
        metadata: { email_type: "followup", email, firstName, agencyName, day: 3 },
      },
    ];

    const { error } = await supabase.from("notifications").insert(emailSchedule);

    if (error) {
      console.error("Error scheduling emails:", error);
      throw error;
    }

    console.log("Onboarding email sequence scheduled successfully");

    return new Response(
      JSON.stringify({ success: true, scheduled: emailSchedule.length }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in schedule-onboarding-emails:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);

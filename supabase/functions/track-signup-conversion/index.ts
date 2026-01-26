import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);
    
    const { email, userId, conversionType = "signup" } = await req.json();

    if (!email) {
      throw new Error("Email is required");
    }

    console.log(`Tracking conversion for ${email}, type: ${conversionType}`);

    // Update lead_behavior_segments to mark as converted
    const { data: existingSegment, error: fetchError } = await supabase
      .from("lead_behavior_segments")
      .select("*")
      .eq("email", email)
      .single();

    if (existingSegment) {
      const { error: updateError } = await supabase
        .from("lead_behavior_segments")
        .update({
          status: "converted",
          converted_at: new Date().toISOString(),
        })
        .eq("id", existingSegment.id);

      if (updateError) {
        console.error("Error updating segment:", updateError);
      } else {
        console.log(`Marked ${email} as converted from segment: ${existingSegment.segment}`);
      }
    }

    // Also track in ab_experiments if there's a matching record
    const { data: experiments } = await supabase
      .from("ab_experiments")
      .select("*")
      .eq("anonymous_id", email)
      .eq("converted", false);

    if (experiments && experiments.length > 0) {
      for (const exp of experiments) {
        await supabase
          .from("ab_experiments")
          .update({
            converted: true,
            conversion_type: conversionType,
            converted_at: new Date().toISOString(),
            user_id: userId,
          })
          .eq("id", exp.id);
      }
      console.log(`Updated ${experiments.length} experiments as converted`);
    }

    // Track in email_link_clicks if they came from email
    const { data: recentClicks } = await supabase
      .from("email_link_clicks")
      .select("*")
      .eq("email", email)
      .order("clicked_at", { ascending: false })
      .limit(1);

    const leadSource = recentClicks && recentClicks.length > 0 
      ? `email_${recentClicks[0].campaign}` 
      : "direct";

    // Insert or update tracking record
    const { error: insertError } = await supabase
      .from("lead_behavior_segments")
      .upsert({
        email,
        segment: existingSegment?.segment || "direct",
        status: "converted",
        converted_at: new Date().toISOString(),
        lead_source: leadSource,
      }, {
        onConflict: "email",
      });

    if (insertError) {
      console.error("Error upserting conversion:", insertError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Conversion tracked for ${email}`,
        segment: existingSegment?.segment || "direct",
        leadSource,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: any) {
    console.error("Error tracking conversion:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});

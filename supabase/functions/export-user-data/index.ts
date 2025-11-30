import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting user data export...");

    // Get auth header to identify user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      console.error("No authorization header");
      return new Response(
        JSON.stringify({ error: "Authorization required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    
    // Create client with user's token
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Get the authenticated user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      console.error("Auth error:", userError);
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Exporting data for user: ${user.id}`);
    const userId = user.id;

    // Collect data from all user tables
    const exportData: Record<string, any> = {
      exportedAt: new Date().toISOString(),
      userId: userId,
      userEmail: user.email,
      userMetadata: user.user_metadata,
    };

    // Define tables to export with their user_id column
    const tablesToExport = [
      { table: "accountability_partners", column: "user_id" },
      { table: "agency_startup_progress", column: "user_id" },
      { table: "compliance_events", column: "user_id" },
      { table: "documents", column: "user_id" },
      { table: "dodd_subscriptions", column: "user_id" },
      { table: "evaluated_ideas", column: "user_id" },
      { table: "iwill_commitments", column: "user_id" },
      { table: "notifications", column: "user_id" },
      { table: "onboarding_progress", column: "user_id" },
      { table: "poc_templates", column: "user_id" },
      { table: "review_settings", column: "user_id" },
      { table: "site_prep_progress", column: "user_id" },
      { table: "site_visit_results", column: "user_id" },
      { table: "site_visit_settings", column: "user_id" },
      { table: "snapshot_results", column: "user_id" },
      { table: "staff_members", column: "user_id" },
      { table: "teams", column: "owner_id" },
      { table: "team_members", column: "user_id" },
      { table: "consulting_clients", column: "user_id" },
      { table: "data_export_requests", column: "user_id" },
    ];

    // Export each table
    for (const { table, column } of tablesToExport) {
      try {
        const { data, error } = await supabase
          .from(table)
          .select("*")
          .eq(column, userId);
        
        if (error) {
          console.warn(`Warning: Could not export ${table}:`, error.message);
          exportData[table] = { error: error.message };
        } else {
          exportData[table] = data || [];
          console.log(`Exported ${data?.length || 0} records from ${table}`);
        }
      } catch (err) {
        console.warn(`Warning: Error exporting ${table}:`, err);
        exportData[table] = { error: "Export failed" };
      }
    }

    // Export staff certifications for user's staff
    try {
      const { data: staffData } = await supabase
        .from("staff_members")
        .select("id")
        .eq("user_id", userId);
      
      if (staffData && staffData.length > 0) {
        const staffIds = staffData.map(s => s.id);
        const { data: certifications, error: certError } = await supabase
          .from("staff_certifications")
          .select("*")
          .in("staff_id", staffIds);
        
        if (certError) {
          console.warn("Warning: Could not export staff_certifications:", certError.message);
          exportData.staff_certifications = { error: certError.message };
        } else {
          exportData.staff_certifications = certifications || [];
          console.log(`Exported ${certifications?.length || 0} staff certifications`);
        }
      } else {
        exportData.staff_certifications = [];
      }
    } catch (err) {
      console.warn("Warning: Error exporting staff certifications:", err);
      exportData.staff_certifications = { error: "Export failed" };
    }

    // Log the export request
    try {
      await supabase
        .from("data_export_requests")
        .insert({
          user_id: userId,
          export_type: "full",
          status: "completed",
          completed_at: new Date().toISOString(),
        });
      console.log("Export request logged");
    } catch (err) {
      console.warn("Could not log export request:", err);
    }

    console.log("Data export completed successfully");

    // Return as downloadable JSON
    return new Response(
      JSON.stringify(exportData, null, 2),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="user-data-export-${new Date().toISOString().split('T')[0]}.json"`,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in export-user-data:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

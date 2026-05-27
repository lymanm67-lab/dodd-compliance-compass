import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Provider-type-specific roles
const PROVIDER_ROLES: Record<string, string[]> = {
  icf: ["DSP", "Lead DSP", "QIDP", "RN", "LPN", "Dietary Aide", "Maintenance Staff", "Administrator"],
  "group-home": ["DSP", "Lead DSP", "House Manager", "Program Manager", "Med-Certified DSP"],
  "shared-living": ["Shared Living Provider", "Backup Provider", "Support Coordinator"],
  independent: ["Independent Provider"],
  "agency-nonmed": ["DSP", "Job Coach", "Program Manager", "Billing Coordinator", "Compliance Officer"],
  "home-health": ["RN Case Manager", "LPN", "Home Health Aide", "Billing Specialist", "Intake Coordinator", "EVV Administrator"],
  "youth-housing": ["Clinical Director", "Therapist", "Youth Specialist", "Compliance Coordinator", "Family Engagement Specialist"],
  "money-manager": ["Representative Payee", "Financial Coordinator", "Budget Counselor", "Compliance Manager"],
  "medical-transport": ["Dispatcher", "Driver", "Lead Driver", "Fleet Manager", "Billing Coordinator"],
  "adult-day": ["Program Director", "Activity Coordinator", "Nurse", "Transportation Coordinator", "Dietary Aide"],
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Require authenticated user to prevent abuse of paid AI credits
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  {
    const authClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: { user }, error: authErr } = await authClient.auth.getUser();
    if (authErr || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  }



  try {
    const { provider_type, region } = await req.json();

    if (!provider_type) {
      return new Response(
        JSON.stringify({ error: "provider_type is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const roles = PROVIDER_ROLES[provider_type];
    if (!roles) {
      return new Response(
        JSON.stringify({ error: `Unknown provider type: ${provider_type}` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(
        JSON.stringify({ error: "AI service not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const searchRegion = region || "Ohio";

    const prompt = `You are a salary research analyst specializing in Healthcare and Human Services staffing in ${searchRegion}. 

Provide current 2025-2026 salary data for these positions in the HCBS/IDD industry for provider type "${provider_type}":
${roles.map((r) => `- ${r}`).join("\n")}

For EACH role, provide:
1. Hourly wage range (low, median, high) based on BLS data, Indeed postings, Glassdoor reports, and Ohio JFS wage data
2. Annual salary range (low, median, high) 
3. Experience level breakdown (entry/mid/senior)
4. Required education level
5. Common certifications needed
6. Key skills that affect pay
7. A confidence score (0.0-1.0) based on data availability
8. Source citations (which data sources inform each estimate)

Focus on ${searchRegion} market rates. Include Medicaid reimbursement context where relevant (e.g., DSP wages are often constrained by waiver reimbursement rates).`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You are a salary data analyst. Return structured JSON only, no markdown." },
          { role: "user", content: prompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "return_salary_data",
              description: "Return structured salary data for HCBS positions",
              parameters: {
                type: "object",
                properties: {
                  roles: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        role_title: { type: "string" },
                        hourly_low: { type: "number" },
                        hourly_median: { type: "number" },
                        hourly_high: { type: "number" },
                        annual_low: { type: "number" },
                        annual_median: { type: "number" },
                        annual_high: { type: "number" },
                        experience_level: { type: "string", enum: ["entry", "mid", "senior"] },
                        education_requirement: { type: "string" },
                        certifications: { type: "array", items: { type: "string" } },
                        skills: { type: "array", items: { type: "string" } },
                        confidence_score: { type: "number" },
                        source_details: { type: "string" },
                      },
                      required: ["role_title", "hourly_low", "hourly_median", "hourly_high", "annual_low", "annual_median", "annual_high", "confidence_score", "source_details"],
                    },
                  },
                },
                required: ["roles"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "return_salary_data" } },
      }),
    });

    if (!aiResponse.ok) {
      const status = aiResponse.status;
      if (status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errText = await aiResponse.text();
      console.error("AI gateway error:", status, errText);
      return new Response(
        JSON.stringify({ error: "Failed to fetch salary data from AI" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const aiData = await aiResponse.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      console.error("No tool call in AI response:", JSON.stringify(aiData));
      return new Response(
        JSON.stringify({ error: "AI did not return structured data" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let salaryData;
    try {
      salaryData = JSON.parse(toolCall.function.arguments);
    } catch (e) {
      console.error("Failed to parse AI tool call arguments:", e);
      return new Response(
        JSON.stringify({ error: "Failed to parse salary data" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Store results in the database
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const records = salaryData.roles.map((role: any) => ({
      provider_type,
      role_title: role.role_title,
      region: searchRegion,
      hourly_low: role.hourly_low,
      hourly_median: role.hourly_median,
      hourly_high: role.hourly_high,
      annual_low: role.annual_low,
      annual_median: role.annual_median,
      annual_high: role.annual_high,
      source: "ai_scan",
      source_details: role.source_details,
      confidence_score: role.confidence_score,
      experience_level: role.experience_level || "mid",
      education_requirement: role.education_requirement,
      certifications: role.certifications || [],
      skills: role.skills || [],
      data_date: new Date().toISOString().split("T")[0],
    }));

    // Upsert: delete old ai_scan data for this provider_type, then insert fresh
    await supabase
      .from("salary_market_data")
      .delete()
      .eq("provider_type", provider_type)
      .eq("source", "ai_scan")
      .eq("region", searchRegion);

    const { error: insertError } = await supabase
      .from("salary_market_data")
      .insert(records);

    if (insertError) {
      console.error("DB insert error:", insertError);
    }

    return new Response(
      JSON.stringify({ success: true, data: salaryData.roles, count: records.length }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("scan-salary-data error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

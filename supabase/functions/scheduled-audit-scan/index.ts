import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

/**
 * Scheduled Audit Readiness Scan
 * Triggered weekly via pg_cron to run audit scans for all active users.
 * Uses service role key — no user JWT required.
 */
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!lovableApiKey) throw new Error("LOVABLE_API_KEY not configured");

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get all users who have any compliance data (active users)
    const { data: activeUsers, error: usersError } = await supabase
      .from("digital_labor_digests")
      .select("user_id")
      .order("created_at", { ascending: false })
      .limit(500);

    // Also check users with compliance events, documents, or billing
    const [eventsUsers, docsUsers, billingUsers] = await Promise.all([
      supabase.from("compliance_events").select("user_id").limit(500),
      supabase.from("documents").select("user_id").limit(500),
      supabase.from("billing_claims").select("user_id").limit(500),
    ]);

    // Deduplicate user IDs
    const allUserIds = new Set<string>();
    for (const row of (activeUsers || [])) allUserIds.add(row.user_id);
    for (const row of (eventsUsers.data || [])) allUserIds.add(row.user_id);
    for (const row of (docsUsers.data || [])) allUserIds.add(row.user_id);
    for (const row of (billingUsers.data || [])) allUserIds.add(row.user_id);

    const userIds = Array.from(allUserIds);
    console.log(`Scheduled audit scan: found ${userIds.length} active users`);

    const results: Array<{ userId: string; status: string; readyScore?: number; error?: string }> = [];

    for (const userId of userIds) {
      try {
        const scanResult = await runScanForUser(supabase, lovableApiKey, userId);
        results.push({ userId, status: "success", readyScore: scanResult.readyScore });
        console.log(`✓ User ${userId}: score ${scanResult.readyScore}`);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        results.push({ userId, status: "error", error: errorMsg });
        console.error(`✗ User ${userId}: ${errorMsg}`);
      }
    }

    const successful = results.filter(r => r.status === "success").length;
    const failed = results.filter(r => r.status === "error").length;

    console.log(`Scheduled audit scan complete: ${successful} succeeded, ${failed} failed out of ${userIds.length} users`);

    return new Response(JSON.stringify({
      scannedUsers: userIds.length,
      successful,
      failed,
      results,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Scheduled audit scan fatal error:", err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

async function runScanForUser(
  supabase: ReturnType<typeof createClient>,
  lovableApiKey: string,
  userId: string
) {
  const now = new Date();
  const thirtyDays = new Date();
  thirtyDays.setDate(thirtyDays.getDate() + 30);

  // Pull all compliance data for this user
  const [certs, training, incidents, documents, billing, ehrIndividuals, ehrAssessments, ehrCarePlans, ehrNotes] = await Promise.all([
    supabase.from("certification_types").select("*").limit(100),
    supabase.from("staff_certifications").select("*").eq("user_id", userId).limit(200),
    supabase.from("compliance_events").select("*").eq("user_id", userId).order("event_date", { ascending: false }).limit(50),
    supabase.from("documents").select("id, title, category, expiration_date, created_at").eq("user_id", userId).limit(100),
    supabase.from("billing_claims").select("id, service_code, status, denial_reason, denial_code, service_date_start, billed_amount, paid_amount, authorization_number").eq("user_id", userId).order("created_at", { ascending: false }).limit(100),
    supabase.from("ehr_individuals").select("id, first_name, last_name, status, date_of_birth, guardian_name, guardian_phone, diagnosis_codes, allergies, primary_physician").eq("user_id", userId).limit(50),
    supabase.from("ehr_assessments").select("id, individual_id, assessment_type, assessment_date, next_assessment_date, status").eq("user_id", userId).limit(100),
    supabase.from("ehr_care_plans").select("id, individual_id, plan_type, effective_date, review_date, status").eq("user_id", userId).limit(100),
    supabase.from("ehr_progress_notes").select("id, individual_id, note_date, status, author_name, note_type").eq("user_id", userId).order("note_date", { ascending: false }).limit(100),
  ]);

  const trainingData = training.data || [];
  const certsData = certs.data || [];
  const incidentsData = incidents.data || [];
  const documentsData = documents.data || [];
  const billingData = billing.data || [];
  const individualsData = ehrIndividuals.data || [];
  const assessmentsData = ehrAssessments.data || [];
  const carePlansData = ehrCarePlans.data || [];
  const notesData = ehrNotes.data || [];

  const hasTraining = trainingData.length > 0 || certsData.length > 0;
  const hasEvents = incidentsData.length > 0;
  const hasDocs = documentsData.length > 0;
  const hasBilling = billingData.length > 0;
  const hasEhr = individualsData.length > 0;

  // Skip users with zero data across all modules
  if (!hasTraining && !hasEvents && !hasDocs && !hasBilling && !hasEhr) {
    return { readyScore: 0, skipped: true };
  }

  const certSnapshot = hasTraining ? {
    total: trainingData.length,
    expired: trainingData.filter((c: any) => c.expiration_date && new Date(c.expiration_date) < now).length,
    expiringSoon: trainingData.filter((c: any) => {
      if (!c.expiration_date) return false;
      const exp = new Date(c.expiration_date);
      return exp >= now && exp <= thirtyDays;
    }).length,
    isDemo: false,
  } : { total: 0, expired: 0, expiringSoon: 0, isDemo: true };

  const eventsSnapshot = hasEvents ? {
    total: incidentsData.length,
    pending: incidentsData.filter((e: any) => e.status === "pending").length,
    overdue: incidentsData.filter((e: any) => e.status === "pending" && new Date(e.event_date) < now).length,
    isDemo: false,
  } : { total: 0, pending: 0, overdue: 0, isDemo: true };

  const docsSnapshot = hasDocs ? {
    total: documentsData.length,
    expired: documentsData.filter((d: any) => d.expiration_date && new Date(d.expiration_date) < now).length,
    expiringSoon: documentsData.filter((d: any) => {
      if (!d.expiration_date) return false;
      const exp = new Date(d.expiration_date);
      return exp >= now && exp <= thirtyDays;
    }).length,
    isDemo: false,
  } : { total: 0, expired: 0, expiringSoon: 0, isDemo: true };

  const billingSnapshot = hasBilling ? {
    total: billingData.length,
    denied: billingData.filter((b: any) => b.status === "denied").length,
    pending: billingData.filter((b: any) => b.status === "pending" || b.status === "submitted").length,
    isDemo: false,
  } : { total: 0, denied: 0, pending: 0, isDemo: true };

  const ehrSnapshot = hasEhr ? {
    totalIndividuals: individualsData.length,
    missingAssessments: individualsData.filter((ind: any) => {
      const indAssessments = assessmentsData.filter((a: any) => a.individual_id === ind.id);
      return indAssessments.length === 0;
    }).length,
    overdueCarePlans: carePlansData.filter((cp: any) => cp.review_date && new Date(cp.review_date) < now && cp.status !== "completed").length,
    recentProgressNotes: notesData.length,
    isDemo: false,
  } : { totalIndividuals: 0, missingAssessments: 0, overdueCarePlans: 0, recentProgressNotes: 0, isDemo: true };

  const complianceSnapshot = {
    certifications: certSnapshot,
    complianceEvents: eventsSnapshot,
    documents: docsSnapshot,
    billing: billingSnapshot,
    ehr: ehrSnapshot,
    dataSourceInfo: {
      liveModules: [hasTraining && "certifications", hasEvents && "events", hasDocs && "documents", hasBilling && "billing", hasEhr && "ehr"].filter(Boolean),
      demoModules: [!hasTraining && "certifications", !hasEvents && "events", !hasDocs && "documents", !hasBilling && "billing", !hasEhr && "ehr"].filter(Boolean),
    },
  };

  // Call AI for analysis
  const systemPrompt = `You are an Audit Readiness Specialist for Ohio DODD agencies. Analyze the compliance snapshot and return a JSON object with: readyScore (0-100), summary, riskAreas (array with area, source, severity, finding, ruleReference, confidence, draftFix, dueDate, escalate), missingEvidence (array with item, source, ruleReference, priority, suggestedAction), recommendations (array of strings). No markdown fences.`;

  const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${lovableApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Review this compliance snapshot for audit readiness:\n${JSON.stringify(complianceSnapshot)}\nCurrent date: ${now.toISOString().split("T")[0]}` },
      ],
      stream: false,
    }),
  });

  if (!aiResponse.ok) {
    throw new Error(`AI gateway error: ${aiResponse.status}`);
  }

  const aiData = await aiResponse.json();
  let content = aiData.choices?.[0]?.message?.content || "";
  content = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  let analysis;
  try {
    analysis = JSON.parse(content);
  } catch {
    analysis = { readyScore: 0, summary: "Parse error", riskAreas: [], missingEvidence: [], recommendations: [] };
  }

  // Save digest
  const { data: digest } = await supabase
    .from("digital_labor_digests")
    .insert({
      user_id: userId,
      ready_score: analysis.readyScore || 0,
      summary: analysis.summary || "",
      risk_areas: analysis.riskAreas || [],
      missing_evidence: analysis.missingEvidence || [],
      recommendations: analysis.recommendations || [],
      stats: {
        totalItems: (certSnapshot.total || 0) + (docsSnapshot.total || 0) + (billingSnapshot.total || 0) + (ehrSnapshot.totalIndividuals || 0),
        reviewed: (certSnapshot.total || 0) + (docsSnapshot.total || 0) + (ehrSnapshot.totalIndividuals || 0),
        gaps: (analysis.riskAreas || []).length,
        resolved: 0,
        dataSourceInfo: complianceSnapshot.dataSourceInfo,
      },
    })
    .select()
    .single();

  // Create tasks from risk areas
  const tasks = (analysis.riskAreas || []).map((risk: any) => ({
    user_id: userId,
    digest_id: digest?.id || null,
    title: (risk.finding || "Compliance gap").substring(0, 200),
    description: `${risk.finding}\n\nRule: ${risk.ruleReference || "N/A"}`,
    severity: risk.severity || "medium",
    status: risk.escalate ? "escalated" : "open",
    source: risk.source || "documents",
    rule_reference: risk.ruleReference || null,
    ai_confidence: risk.confidence || 0.5,
    draft_fix: risk.draftFix || null,
    due_date: risk.dueDate || null,
    escalation_notes: risk.escalate ? "AI flagged for human review." : null,
  }));

  if (tasks.length > 0) {
    await supabase.from("digital_labor_tasks").insert(tasks);
  }

  // Save run record
  await supabase.from("digital_labor_runs").insert({
    user_id: userId,
    trigger_type: "scheduled",
    status: "completed",
    started_at: now.toISOString(),
    completed_at: new Date().toISOString(),
    duration_ms: Date.now() - now.getTime(),
    ready_score: analysis.readyScore || 0,
    findings_count: (analysis.riskAreas || []).length,
    tasks_created: tasks.length,
    modules_scanned: complianceSnapshot.dataSourceInfo.liveModules as string[],
    live_modules: complianceSnapshot.dataSourceInfo.liveModules as string[],
    demo_modules: complianceSnapshot.dataSourceInfo.demoModules as string[],
    digest_id: digest?.id || null,
  });

  // Audit log
  await supabase.from("digital_labor_audit_log").insert({
    user_id: userId,
    action: "scheduled_scan",
    details: {
      readyScore: analysis.readyScore,
      tasksCreated: tasks.length,
      trigger: "pg_cron_weekly",
    },
    source: "certifications",
    ai_confidence: (analysis.readyScore || 0) / 100,
    source_used: "OAC 5123 scheduled scan",
  });

  return { readyScore: analysis.readyScore || 0 };
}

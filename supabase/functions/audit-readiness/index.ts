import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";
import { checkRateLimit, rateLimitedResponse, getClientIdentifier, RateLimitPresets } from "../_shared/rate-limiter.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AuditRequest {
  action: "scan" | "check_record" | "generate_digest";
  source?: string;
  recordId?: string;
}

// Demo fallback data for empty modules so scans still produce useful output
const DEMO_FALLBACKS = {
  certifications: {
    total: 4,
    expired: 1,
    expiringSoon: 1,
    types: [
      { name: "CPR / First Aid", required: true, validityMonths: 12 },
      { name: "Medication Administration", required: true, validityMonths: 24 },
      { name: "Rights & Dignity", required: true, validityMonths: 12 },
      { name: "Person-Centered Planning", required: false, validityMonths: 24 },
    ],
    isDemo: true,
  },
  complianceEvents: {
    total: 3,
    pending: 1,
    overdue: 1,
    types: ["fire_drill", "incident_report", "training"],
    isDemo: true,
  },
  documents: {
    total: 6,
    expired: 2,
    expiringSoon: 1,
    categories: ["policy", "license", "insurance", "training", "contract", "individual_plan"],
    isDemo: true,
  },
  billing: {
    total: 8,
    denied: 2,
    pending: 3,
    denialReasons: ["Missing prior authorization", "Service code mismatch"],
    isDemo: true,
  },
  ehr: {
    totalIndividuals: 3,
    missingAssessments: 1,
    overdueCarePlans: 1,
    recentProgressNotes: 5,
    individualsWithoutGuardian: 1,
    isDemo: true,
  },
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const clientId = getClientIdentifier(req);
  const rateLimit = checkRateLimit(clientId, { ...RateLimitPresets.ai, keyPrefix: "audit-readiness" });
  if (rateLimit.limited) {
    return rateLimitedResponse(rateLimit.headers, corsHeaders);
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing authorization");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!lovableApiKey) throw new Error("LOVABLE_API_KEY not configured");

    const supabaseAuth = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();
    if (authError || !user) throw new Error("Unauthorized");

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { action, source, recordId }: AuditRequest = await req.json();

    if (action === "scan" || action === "generate_digest") {
      // Pull from ALL live Compass tables
      const [certs, training, incidents, documents, billing, ehrIndividuals, ehrAssessments, ehrCarePlans, ehrNotes] = await Promise.all([
        supabase.from("certification_types").select("*").limit(100),
        supabase.from("staff_certifications").select("*").eq("user_id", user.id).limit(200),
        supabase.from("compliance_events").select("*").eq("user_id", user.id).order("event_date", { ascending: false }).limit(50),
        supabase.from("documents").select("id, title, category, expiration_date, created_at").eq("user_id", user.id).limit(100),
        supabase.from("billing_claims").select("id, service_code, status, denial_reason, denial_code, service_date_start, billed_amount, paid_amount, authorization_number").eq("user_id", user.id).order("created_at", { ascending: false }).limit(100),
        supabase.from("ehr_individuals").select("id, first_name, last_name, status, date_of_birth, guardian_name, guardian_phone, diagnosis_codes, allergies, primary_physician").eq("user_id", user.id).limit(50),
        supabase.from("ehr_assessments").select("id, individual_id, assessment_type, assessment_date, next_assessment_date, status").eq("user_id", user.id).limit(100),
        supabase.from("ehr_care_plans").select("id, individual_id, plan_type, effective_date, review_date, status").eq("user_id", user.id).limit(100),
        supabase.from("ehr_progress_notes").select("id, individual_id, note_date, status, author_name, note_type").eq("user_id", user.id).order("note_date", { ascending: false }).limit(100),
      ]);

      const now = new Date();
      const thirtyDays = new Date();
      thirtyDays.setDate(thirtyDays.getDate() + 30);

      const trainingData = training.data || [];
      const certsData = certs.data || [];
      const incidentsData = incidents.data || [];
      const documentsData = documents.data || [];
      const billingData = billing.data || [];
      const individualsData = ehrIndividuals.data || [];
      const assessmentsData = ehrAssessments.data || [];
      const carePlansData = ehrCarePlans.data || [];
      const notesData = ehrNotes.data || [];

      // Build live snapshot, falling back to demo data for empty modules
      const hasTraining = trainingData.length > 0 || certsData.length > 0;
      const hasEvents = incidentsData.length > 0;
      const hasDocs = documentsData.length > 0;
      const hasBilling = billingData.length > 0;
      const hasEhr = individualsData.length > 0;

      const certSnapshot = hasTraining ? {
        total: trainingData.length,
        expired: trainingData.filter((c: any) => c.expiration_date && new Date(c.expiration_date) < now).length,
        expiringSoon: trainingData.filter((c: any) => {
          if (!c.expiration_date) return false;
          const exp = new Date(c.expiration_date);
          return exp >= now && exp <= thirtyDays;
        }).length,
        types: certsData.map((c: any) => ({ name: c.name, required: c.is_required, validityMonths: c.validity_months })),
        isDemo: false,
      } : DEMO_FALLBACKS.certifications;

      const eventsSnapshot = hasEvents ? {
        total: incidentsData.length,
        pending: incidentsData.filter((e: any) => e.status === "pending").length,
        overdue: incidentsData.filter((e: any) => e.status === "pending" && new Date(e.event_date) < now).length,
        types: [...new Set(incidentsData.map((e: any) => e.event_type))],
        isDemo: false,
      } : DEMO_FALLBACKS.complianceEvents;

      const docsSnapshot = hasDocs ? {
        total: documentsData.length,
        expired: documentsData.filter((d: any) => d.expiration_date && new Date(d.expiration_date) < now).length,
        expiringSoon: documentsData.filter((d: any) => {
          if (!d.expiration_date) return false;
          const exp = new Date(d.expiration_date);
          return exp >= now && exp <= thirtyDays;
        }).length,
        categories: [...new Set(documentsData.map((d: any) => d.category))],
        isDemo: false,
      } : DEMO_FALLBACKS.documents;

      const billingSnapshot = hasBilling ? {
        total: billingData.length,
        denied: billingData.filter((b: any) => b.status === "denied").length,
        pending: billingData.filter((b: any) => b.status === "pending" || b.status === "submitted").length,
        denialReasons: billingData.filter((b: any) => b.denial_reason).map((b: any) => b.denial_reason).slice(0, 10),
        missingAuth: billingData.filter((b: any) => !b.authorization_number && b.status !== "paid").length,
        isDemo: false,
      } : DEMO_FALLBACKS.billing;

      const ehrSnapshot = hasEhr ? {
        totalIndividuals: individualsData.length,
        missingAssessments: individualsData.filter((ind: any) => {
          const indAssessments = assessmentsData.filter((a: any) => a.individual_id === ind.id);
          return indAssessments.length === 0;
        }).length,
        overdueCarePlans: carePlansData.filter((cp: any) => cp.review_date && new Date(cp.review_date) < now && cp.status !== "completed").length,
        recentProgressNotes: notesData.length,
        individualsWithoutGuardian: individualsData.filter((ind: any) => !ind.guardian_name).length,
        overdueAssessments: assessmentsData.filter((a: any) => a.next_assessment_date && new Date(a.next_assessment_date) < now).length,
        isDemo: false,
      } : DEMO_FALLBACKS.ehr;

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

      const systemPrompt = `You are an Audit Readiness Specialist for Ohio DODD (Department of Developmental Disabilities) agencies. Your job is to review compliance data and identify gaps, risks, and missing evidence that could cause citations during an onsite review.

You follow this process:
1. VERIFY: Check each area against OAC 5123 standards
2. CLASSIFY: Mark each finding as "pass", "needs_attention", or "escalate"
3. DRAFT: For each issue, provide a specific corrective action with ready-to-use language
4. PRIORITIZE: Order by risk of citation
5. SCORE: Provide a per-module readiness score

IMPORTANT: The data may include both live and demo modules. The "dataSourceInfo" field tells you which. For demo modules, note that the assessment is based on sample data and recommend the user populate real records. For live modules, provide precise findings.

Rules:
- Never fabricate data. Only reference what is provided.
- If data is insufficient to assess an area, flag it as "insufficient_data" and explain what's needed.
- Cite specific OAC sections when relevant.
- Use confidence levels: high (>0.85), medium (0.6-0.85), low (<0.6)
- If confidence is low, recommend human review with a brief explanation.
- For draft fixes, provide SPECIFIC corrective language, staff reminders, or template text that can be directly used.
- For missing evidence, include a suggestedAction field with the concrete next step.

Respond with a JSON object (no markdown fences) containing:
{
  "readyScore": number (0-100),
  "summary": "2-3 sentence executive summary",
  "moduleScores": {
    "certifications": { "score": 0-100, "issues": number, "detail": "brief assessment" },
    "documents": { "score": 0-100, "issues": number, "detail": "brief assessment" },
    "billing": { "score": 0-100, "issues": number, "detail": "brief assessment" },
    "events": { "score": 0-100, "issues": number, "detail": "brief assessment" },
    "ehr": { "score": 0-100, "issues": number, "detail": "brief assessment" }
  },
  "riskAreas": [
    {
      "area": "string",
      "source": "certifications|training|incidents|documents|billing|ehr",
      "severity": "critical|high|medium|low|info",
      "finding": "what was found",
      "ruleReference": "OAC section",
      "confidence": 0.0-1.0,
      "draftFix": "SPECIFIC corrective action with ready-to-use language, template text, or staff reminder wording",
      "dueDate": "suggested deadline (ISO date or null)",
      "escalate": false
    }
  ],
  "missingEvidence": [
    {
      "item": "what's missing",
      "source": "certifications|documents|billing|incidents|ehr",
      "ruleReference": "OAC section",
      "priority": "high|medium|low",
      "suggestedAction": "specific next step to obtain this evidence"
    }
  ],
  "recommendations": ["actionable recommendation strings"]
}`;

      const userMessage = `Review this agency's compliance snapshot and provide your audit readiness assessment:

${JSON.stringify(complianceSnapshot, null, 2)}

Current date: ${now.toISOString().split("T")[0]}

Provide a thorough analysis identifying gaps that could lead to citations during an OAC 5123 onsite review. Include per-module scores (including EHR) and specific corrective language in draft fixes.`;

      const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${lovableApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage },
          ],
          stream: false,
        }),
      });

      if (!aiResponse.ok) {
        const errText = await aiResponse.text();
        console.error("AI gateway error:", aiResponse.status, errText);
        if (aiResponse.status === 429) {
          return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
            status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (aiResponse.status === 402) {
          return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits." }), {
            status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        throw new Error(`AI gateway error: ${aiResponse.status}`);
      }

      const aiData = await aiResponse.json();
      let content = aiData.choices?.[0]?.message?.content || "";
      content = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

      let analysis;
      try {
        analysis = JSON.parse(content);
      } catch {
        console.error("Failed to parse AI response:", content);
        analysis = {
          readyScore: 0,
          summary: "Unable to parse analysis. Please try again.",
          moduleScores: null,
          riskAreas: [],
          missingEvidence: [],
          recommendations: ["Re-run the audit readiness scan."],
        };
      }

      // Save digest with module scores and data source info
      const { data: digest, error: digestError } = await supabase
        .from("digital_labor_digests")
        .insert({
          user_id: user.id,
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
            moduleScores: analysis.moduleScores || null,
            dataSourceInfo: complianceSnapshot.dataSourceInfo,
          },
        })
        .select()
        .single();

      if (digestError) {
        console.error("Digest save error:", digestError);
      }

      // Create tasks from risk areas
      const tasks = [];
      for (const risk of (analysis.riskAreas || [])) {
        const task = {
          user_id: user.id,
          digest_id: digest?.id || null,
          title: risk.finding?.substring(0, 200) || "Compliance gap identified",
          description: `${risk.finding}\n\nRule: ${risk.ruleReference || "N/A"}`,
          severity: risk.severity || "medium",
          status: risk.escalate ? "escalated" : "open",
          source: risk.source || "documents",
          rule_reference: risk.ruleReference || null,
          ai_confidence: risk.confidence || 0.5,
          draft_fix: risk.draftFix || null,
          due_date: risk.dueDate || null,
          escalation_notes: risk.escalate ? "AI confidence below threshold. Human review recommended." : null,
        };
        tasks.push(task);
      }

      if (tasks.length > 0) {
        await supabase.from("digital_labor_tasks").insert(tasks);
      }

      // Audit log
      await supabase.from("digital_labor_audit_log").insert({
        user_id: user.id,
        action: "scan",
        details: {
          readyScore: analysis.readyScore,
          tasksCreated: tasks.length,
          moduleScores: analysis.moduleScores,
          dataSourceInfo: complianceSnapshot.dataSourceInfo,
          snapshot: complianceSnapshot,
        },
        source: "certifications",
        ai_confidence: analysis.readyScore / 100,
        source_used: "OAC 5123 compliance framework",
      });

      return new Response(JSON.stringify({
        digest: digest || null,
        analysis: {
          ...analysis,
          moduleScores: analysis.moduleScores || null,
        },
        tasksCreated: tasks.length,
        dataSourceInfo: complianceSnapshot.dataSourceInfo,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "check_record") {
      if (!source || !recordId) {
        return new Response(JSON.stringify({ error: "source and recordId required" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const tableMap: Record<string, string> = {
        certifications: "staff_certifications",
        documents: "documents",
        billing: "billing_claims",
        incidents: "compliance_events",
        ehr: "ehr_individuals",
      };

      const tableName = tableMap[source];
      if (!tableName) {
        return new Response(JSON.stringify({ error: "Invalid source" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data, error } = await supabase
        .from(tableName)
        .select("*")
        .eq("id", recordId)
        .eq("user_id", user.id)
        .single();

      if (error || !data) {
        return new Response(JSON.stringify({ error: "Record not found or access denied" }), {
          status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // PHI minimization
      const recordData = { ...data };
      delete recordData.ssn_last_four;
      delete recordData.medicaid_id;
      delete recordData.medicare_id;

      const checkPrompt = `You are an Audit Readiness Specialist. Check this ${source} record for completeness against OAC 5123 requirements.

Record data:
${JSON.stringify(recordData, null, 2)}

Respond with JSON (no markdown fences):
{
  "complete": true/false,
  "score": 0-100,
  "issues": [{"field": "string", "issue": "string", "fix": "specific corrective language or template text to resolve this", "severity": "critical|high|medium|low"}],
  "confidence": 0.0-1.0
}`;

      const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${lovableApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: "You are an Ohio DODD compliance expert. Check records for completeness. Provide specific corrective language in fixes. Return only valid JSON." },
            { role: "user", content: checkPrompt },
          ],
          stream: false,
        }),
      });

      if (!aiResp.ok) {
        if (aiResp.status === 429) {
          return new Response(JSON.stringify({ error: "Rate limit exceeded." }), {
            status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (aiResp.status === 402) {
          return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
            status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        throw new Error(`AI error: ${aiResp.status}`);
      }

      const aiResult = await aiResp.json();
      let checkContent = aiResult.choices?.[0]?.message?.content || "{}";
      checkContent = checkContent.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

      let checkResult;
      try {
        checkResult = JSON.parse(checkContent);
      } catch {
        checkResult = { complete: false, score: 0, issues: [], confidence: 0 };
      }

      await supabase.from("digital_labor_audit_log").insert({
        user_id: user.id,
        action: "check_record",
        details: { source, recordId, result: checkResult },
        source,
        ai_confidence: checkResult.confidence || 0,
        source_used: "OAC 5123 record completeness check",
      });

      return new Response(JSON.stringify(checkResult), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: unknown) {
    console.error("Audit readiness error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

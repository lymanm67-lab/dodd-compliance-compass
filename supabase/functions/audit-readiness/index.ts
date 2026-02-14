import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";
import { checkRateLimit, rateLimitedResponse, getClientIdentifier, RateLimitPresets } from "../_shared/rate-limiter.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AuditRequest {
  action: "scan" | "check_record" | "generate_digest";
  source?: string; // certifications, training, incidents, documents, billing, ehr
  recordId?: string;
}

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

    // Auth client to get user
    const supabaseAuth = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();
    if (authError || !user) throw new Error("Unauthorized");

    // Service role client for data access
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { action, source, recordId }: AuditRequest = await req.json();

    if (action === "scan" || action === "generate_digest") {
      // Pull data from all compliance modules for this user
      const [certs, training, incidents, documents, billing] = await Promise.all([
        supabase.from("certification_types").select("*").limit(100),
        supabase.from("staff_certifications").select("*").eq("user_id", user.id).limit(200),
        supabase.from("compliance_events").select("*").eq("user_id", user.id).order("event_date", { ascending: false }).limit(50),
        supabase.from("documents").select("id, title, category, expiration_date, created_at").eq("user_id", user.id).limit(100),
        supabase.from("billing_claims").select("id, service_code, status, denial_reason, service_date_start").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50),
      ]);

      // Build a summary of current compliance state (PHI-minimized)
      const complianceSnapshot = {
        certifications: {
          total: (training.data || []).length,
          expired: (training.data || []).filter((c: any) => c.expiration_date && new Date(c.expiration_date) < new Date()).length,
          expiringSoon: (training.data || []).filter((c: any) => {
            if (!c.expiration_date) return false;
            const exp = new Date(c.expiration_date);
            const thirtyDays = new Date();
            thirtyDays.setDate(thirtyDays.getDate() + 30);
            return exp >= new Date() && exp <= thirtyDays;
          }).length,
        },
        complianceEvents: {
          total: (incidents.data || []).length,
          pending: (incidents.data || []).filter((e: any) => e.status === "pending").length,
          overdue: (incidents.data || []).filter((e: any) => e.status === "pending" && new Date(e.event_date) < new Date()).length,
        },
        documents: {
          total: (documents.data || []).length,
          expired: (documents.data || []).filter((d: any) => d.expiration_date && new Date(d.expiration_date) < new Date()).length,
          categories: [...new Set((documents.data || []).map((d: any) => d.category))],
        },
        billing: {
          total: (billing.data || []).length,
          denied: (billing.data || []).filter((b: any) => b.status === "denied").length,
          pending: (billing.data || []).filter((b: any) => b.status === "pending" || b.status === "submitted").length,
        },
      };

      // AI analysis
      const systemPrompt = `You are an Audit Readiness Specialist for Ohio DODD (Department of Developmental Disabilities) agencies. Your job is to review compliance data and identify gaps, risks, and missing evidence that could cause citations during an onsite review.

You follow this process:
1. VERIFY: Check each area against OAC 5123 standards
2. CLASSIFY: Mark each finding as "pass", "needs_attention", or "escalate"
3. DRAFT: For each issue, provide a specific corrective action
4. PRIORITIZE: Order by risk of citation

Rules:
- Never fabricate data. Only reference what is provided.
- If data is insufficient to assess an area, flag it as "insufficient_data" and explain what's needed.
- Cite specific OAC sections when relevant.
- Use confidence levels: high (>0.85), medium (0.6-0.85), low (<0.6)
- If confidence is low, recommend human review with a brief explanation.

Respond with a JSON object (no markdown fences) containing:
{
  "readyScore": number (0-100),
  "summary": "2-3 sentence executive summary",
  "riskAreas": [
    {
      "area": "string",
      "source": "certifications|training|incidents|documents|billing|ehr",
      "severity": "critical|high|medium|low|info",
      "finding": "what was found",
      "ruleReference": "OAC section",
      "confidence": 0.0-1.0,
      "draftFix": "specific corrective action",
      "dueDate": "suggested deadline (ISO date or null)",
      "escalate": false
    }
  ],
  "missingEvidence": [
    {
      "item": "what's missing",
      "source": "string",
      "ruleReference": "OAC section",
      "priority": "high|medium|low"
    }
  ],
  "recommendations": ["actionable recommendation strings"]
}`;

      const userMessage = `Review this agency's compliance snapshot and provide your audit readiness assessment:

${JSON.stringify(complianceSnapshot, null, 2)}

Current date: ${new Date().toISOString().split("T")[0]}

Provide a thorough analysis identifying gaps that could lead to citations during an OAC 5123 onsite review.`;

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
      
      // Strip markdown fences if present
      content = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

      let analysis;
      try {
        analysis = JSON.parse(content);
      } catch {
        console.error("Failed to parse AI response:", content);
        analysis = {
          readyScore: 0,
          summary: "Unable to parse analysis. Please try again.",
          riskAreas: [],
          missingEvidence: [],
          recommendations: ["Re-run the audit readiness scan."],
        };
      }

      // Save digest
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
            totalItems: complianceSnapshot.certifications.total + complianceSnapshot.documents.total + complianceSnapshot.billing.total,
            reviewed: complianceSnapshot.certifications.total + complianceSnapshot.documents.total,
            gaps: (analysis.riskAreas || []).length,
            resolved: 0,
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
        details: { readyScore: analysis.readyScore, tasksCreated: tasks.length, snapshot: complianceSnapshot },
        source: "certifications",
        ai_confidence: analysis.readyScore / 100,
        source_used: "OAC 5123 compliance framework",
      });

      return new Response(JSON.stringify({
        digest: digest || null,
        analysis,
        tasksCreated: tasks.length,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "check_record") {
      // Single record completeness check
      if (!source || !recordId) {
        return new Response(JSON.stringify({ error: "source and recordId required" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Fetch the specific record
      let recordData: any = null;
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

      // PHI minimization: redact sensitive fields
      recordData = { ...data };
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
  "issues": [{"field": "string", "issue": "string", "fix": "string", "severity": "critical|high|medium|low"}],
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
            { role: "system", content: "You are an Ohio DODD compliance expert. Check records for completeness. Return only valid JSON." },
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

      // Log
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

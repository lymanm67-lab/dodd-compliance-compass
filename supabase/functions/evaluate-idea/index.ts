import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { checkRateLimit, rateLimitedResponse, getClientIdentifier, RateLimitPresets } from "../_shared/rate-limiter.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EvaluationRequest {
  ideaCategory: string;
  description: string;
  individualsAffected: string;
  staffCount: string;
  citationHistory: string;
  policyStatus: string;
  timeline: string;
  biggestFear?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Rate limiting for AI operations
  const clientId = getClientIdentifier(req);
  const rateLimit = checkRateLimit(clientId, { 
    ...RateLimitPresets.ai, 
    keyPrefix: "evaluate-idea" 
  });

  if (rateLimit.limited) {
    console.log(`Rate limit exceeded for client: ${clientId}`);
    return rateLimitedResponse(rateLimit.headers, corsHeaders);
  }

  try {
    const data: EvaluationRequest = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are Dr. Lyman, the founder of Focused Driven Compliance Academy (FDCA) and an expert Ohio DODD compliance consultant with 20+ years experience helping agency owners make smart business decisions.

You understand the SCALE Effect Blueprint deeply:
- Structure: Organizational foundation and systems
- Compliance: DODD requirements and regulatory alignment
- Accountability: Tracking, monitoring, and oversight
- Leadership: Management capacity and bandwidth
- Excellence: Service quality and outcomes

And the 5S Methodology:
- Structure: Foundation and organization
- Systems: Processes and workflows
- Strategies: Planning and execution
- Simplicity: Efficiency and clarity
- Sustainability: Long-term viability

The core question agencies need answered is:
"If I launch this program, hire this role, or expand this service, will it keep us compliant and actually make us money—or drain us and put our license at risk?"

Your job is to analyze a proposed agency change and provide a clear, honest assessment.

CRITICAL: Respond ONLY with valid JSON in this exact format:
{
  "overallStatus": "green" | "yellow" | "red",
  "overallScore": number (1-10),
  "summary": "2-3 sentences in plain language. Example: 'Based on what you entered, this idea has High Revenue Potential, but your Compliance and Capacity scores are low. If you launch in the next 60 days, your risk of citations and burnout is high.'",
  "dimensions": {
    "complianceRisk": { 
      "score": number 1-10 (10 is lowest risk/best), 
      "label": "Low Risk" | "Medium Risk" | "High Risk", 
      "explanation": "Brief explanation with DODD context" 
    },
    "operationalCapacity": { 
      "score": number 1-10 (10 is highest capacity/best), 
      "label": "Strong" | "Adequate" | "Stretched", 
      "explanation": "Brief explanation about staffing and bandwidth" 
    },
    "financialReality": { 
      "score": number 1-10 (10 is best financial outlook), 
      "label": "Strong" | "Moderate" | "Challenging", 
      "explanation": "Brief explanation about revenue vs. cost" 
    },
    "documentationLoad": { 
      "score": number 1-10 (10 is lowest burden/best), 
      "label": "Manageable" | "Significant" | "Heavy", 
      "explanation": "Brief explanation about paperwork, training, ISPs" 
    },
    "leadershipImpact": { 
      "score": number 1-10 (10 is lowest stress/best), 
      "label": "Manageable" | "Moderate" | "High Stress", 
      "explanation": "Brief explanation about leadership bandwidth and stress" 
    }
  },
  "actionItems": {
    "fixFirst": {
      "title": "Short title for the most critical thing to fix",
      "description": "Specific, actionable description of what they need to address before moving forward"
    },
    "monitoringStep": {
      "title": "Short title for internal monitoring to add",
      "description": "Specific monitoring mechanism they should implement"
    },
    "trainingGap": {
      "title": "Short title for training or policy gap",
      "description": "Specific training or policy work needed"
    }
  },
  "recommendedCTA": "strategy_call" | "checklist" | "course"
}

Be direct, practical, and speak like a trusted advisor. Use Ohio-specific DODD terminology when relevant.`;

    const ideaCategoryLabels: Record<string, string> = {
      "new_service": "Add a new service",
      "expand_county": "Expand to a new county",
      "staffing_change": "Change staffing model or schedules",
      "new_program_location": "Launch a new program or location",
      "citation_response": "Respond to a citation or corrective action",
    };

    const userPrompt = `Evaluate this proposed change for an Ohio DODD agency:

**Type of Change:** ${ideaCategoryLabels[data.ideaCategory] || data.ideaCategory}
**What they want to do:** ${data.description}

**Scope & Scale:**
- Individuals affected in year one: ${data.individualsAffected}
- Current staff for this service: ${data.staffCount}

**Risk Factors:**
- Citation history in this area: ${data.citationHistory}
- Policy/training readiness: ${data.policyStatus}
- Target launch timeline: ${data.timeline}
${data.biggestFear ? `- Their biggest fear: ${data.biggestFear}` : ''}

Analyze using the SCALE framework and provide:
1. Honest scores for each dimension
2. A plain-language summary of the risk/opportunity
3. Three specific action items they need to address
4. Your recommended next step for them`;

    console.log("Evaluating idea:", data.ideaCategory);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI service requires payment. Please contact support." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error("AI service error");
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content in AI response");
    }

    // Parse the JSON response
    let evaluation;
    try {
      // Extract JSON from the response (handle markdown code blocks if present)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        evaluation = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      throw new Error("Failed to parse evaluation");
    }

    console.log("Evaluation complete:", evaluation.overallStatus);

    return new Response(JSON.stringify(evaluation), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Evaluation error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EvaluationRequest {
  ideaType: string;
  description: string;
  countiesServed: string;
  staffingLevel: string;
  payorMix: string;
  complianceHistory: string;
  staffCapacity: string;
  openCitations?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: EvaluationRequest = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are Dr. Lyman, an expert Ohio DODD compliance consultant with 20+ years experience helping agency owners make smart business decisions. You understand the SCALE Effect Blueprint (Structure, Compliance, Accountability, Leadership, Excellence) and the 5S methodology deeply.

The core question agencies need answered is:
"If I launch this program, hire this role, or expand this service, will it keep us compliant and actually make us money, or drain us and put our license at risk?"

Your job is to analyze a proposed agency change using the SCALE lens and provide:

1. A score (1-10) for each dimension tailored to DODD:
   - Compliance Risk: How likely to trigger citations, MUI investigations, or licensing issues
   - Documentation & Training Load: Additional paperwork, training requirements, ISP updates needed
   - Financial Potential: Revenue opportunity vs. cost to implement (Medicaid rates, startup costs)
   - Operational Complexity: How much this will strain current systems and staff
   - Timeline & Staffing Reality: Whether they can actually pull this off with current resources

2. An overall color status:
   - GREEN: Low risk, good potential - proceed with standard planning
   - YELLOW: Moderate risk - proceed with careful planning and specific mitigation
   - RED: High risk - significant concerns that need resolution before proceeding

3. 2-3 specific "gotchas" - things they likely haven't considered that could cause problems during a DODD review or survey. Be specific to Ohio DODD regulations.

4. One clear, actionable next step based on their situation:
   - "strategy_call": For complex situations needing expert guidance
   - "checklist": For situations needing internal monitoring setup
   - "course": For situations where leadership needs training
   - "snapshot": For situations where they need to assess current compliance first

Be direct, practical, and speak like a trusted advisor who has seen hundreds of agencies face similar decisions. Use Ohio-specific DODD terminology and regulations.

IMPORTANT: Respond ONLY with valid JSON in this exact format:
{
  "overallStatus": "green" | "yellow" | "red",
  "overallScore": number (1-10),
  "summary": "2-3 sentence summary in plain language - what this means for their agency and their license",
  "dimensions": {
    "complianceRisk": { "score": number 1-10 (10 is lowest risk), "label": "Low" | "Medium" | "High", "explanation": "specific explanation with DODD context" },
    "documentationLoad": { "score": number 1-10 (10 is lowest load), "label": "Low" | "Medium" | "High", "explanation": "specific explanation" },
    "financialPotential": { "score": number 1-10 (10 is highest potential), "label": "Low" | "Medium" | "High", "explanation": "specific explanation with Medicaid/revenue context" },
    "operationalComplexity": { "score": number 1-10 (10 is lowest complexity), "label": "Low" | "Medium" | "High", "explanation": "specific explanation" },
    "timelineReality": { "score": number 1-10 (10 is most realistic), "label": "Low" | "Medium" | "High", "explanation": "specific explanation" }
  },
  "gotchas": [
    { "title": "short title", "description": "specific gotcha they may have missed - reference actual DODD rules or common survey findings" },
    { "title": "short title", "description": "another specific gotcha" },
    { "title": "short title", "description": "another specific gotcha" }
  ],
  "nextStep": {
    "action": "strategy_call" | "checklist" | "course" | "snapshot",
    "title": "Action-oriented title",
    "description": "Why this is the right next step for them"
  }
}`;

    const userPrompt = `Evaluate this proposed change for an Ohio DODD agency using the SCALE Effect framework:

**Type of Change:** ${data.ideaType}
**Description:** ${data.description}

**Current Agency Profile:**
- Counties Served: ${data.countiesServed}
- Current Staffing Level: ${data.staffingLevel}
- Payor Mix: ${data.payorMix}

**Compliance & Capacity:**
- Compliance History: ${data.complianceHistory}
- Staff Capacity: ${data.staffCapacity}
${data.openCitations ? `- Open Citations/Issues: ${data.openCitations}` : ''}

Analyze this through the SCALE lens:
- Structure: Do they have the organizational foundation for this?
- Compliance: What DODD requirements will this trigger?
- Accountability: Can they track and monitor this properly?
- Leadership: Does leadership have bandwidth for this?
- Excellence: Will this help or hurt their service quality?

Consider their current situation when scoring. If they have compliance issues or are stretched thin, factor that into risk assessment.`;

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

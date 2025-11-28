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

    const systemPrompt = `You are an expert Ohio DODD compliance consultant helping agency owners evaluate new business ideas. You understand the SCALE Effect Blueprint (Structure, Compliance, Accountability, Leadership, Excellence) and the 5S methodology.

Your job is to analyze a proposed agency change and provide:
1. A score (1-10) for each dimension
2. An overall color status (green, yellow, or red)
3. 2-3 specific "gotchas" - things they likely haven't considered that could cause problems
4. One clear, actionable next step

Be direct, practical, and speak like a trusted advisor who understands DODD regulations and the real challenges agencies face.

IMPORTANT: Respond ONLY with valid JSON in this exact format:
{
  "overallStatus": "green" | "yellow" | "red",
  "overallScore": number (1-10),
  "summary": "2-3 sentence summary of the evaluation",
  "dimensions": {
    "complianceRisk": { "score": number, "label": "Low" | "Medium" | "High", "explanation": "string" },
    "documentationLoad": { "score": number, "label": "Low" | "Medium" | "High", "explanation": "string" },
    "financialPotential": { "score": number, "label": "Low" | "Medium" | "High", "explanation": "string" },
    "operationalComplexity": { "score": number, "label": "Low" | "Medium" | "High", "explanation": "string" },
    "timelineReality": { "score": number, "label": "Low" | "Medium" | "High", "explanation": "string" }
  },
  "gotchas": [
    { "title": "string", "description": "string" },
    { "title": "string", "description": "string" },
    { "title": "string", "description": "string" }
  ],
  "nextStep": {
    "action": "strategy_call" | "checklist" | "course" | "snapshot",
    "title": "string",
    "description": "string"
  }
}`;

    const userPrompt = `Evaluate this proposed change for an Ohio DODD agency:

**Type of Change:** ${data.ideaType}
**Description:** ${data.description}
**Counties Served:** ${data.countiesServed}
**Current Staffing Level:** ${data.staffingLevel}
**Payor Mix:** ${data.payorMix}
**Compliance History:** ${data.complianceHistory}
**Staff Capacity:** ${data.staffCapacity}

Analyze this idea through the lens of DODD compliance requirements, financial sustainability, and operational feasibility. Consider their current situation when scoring.`;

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

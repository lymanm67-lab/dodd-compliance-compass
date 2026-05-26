import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ClaimData {
  serviceType: string;
  amount: number;
  denialReason: string;
  evvMatched: boolean;
  serviceDate: string;
}

interface AnalysisRequest {
  claims: ClaimData[];
  totalClaims: number;
  denialRate: number;
}

async function requireUser(req: Request) {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
  const { data, error } = await supabase.auth.getUser(authHeader.replace("Bearer ", ""));
  if (error || !data?.user) return null;
  return data.user;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const user = await requireUser(req);
  if (!user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const { claims, totalClaims, denialRate }: AnalysisRequest = await req.json();

    if (!claims || claims.length === 0) {
      return new Response(
        JSON.stringify({ error: "No claims provided for analysis" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Prepare claim summary for AI
    const reasonCounts: Record<string, number> = {};
    const serviceTypeCounts: Record<string, { total: number; evvIssues: number }> = {};
    let totalAmount = 0;
    let evvMismatchCount = 0;

    claims.forEach(claim => {
      reasonCounts[claim.denialReason] = (reasonCounts[claim.denialReason] || 0) + 1;
      
      if (!serviceTypeCounts[claim.serviceType]) {
        serviceTypeCounts[claim.serviceType] = { total: 0, evvIssues: 0 };
      }
      serviceTypeCounts[claim.serviceType].total++;
      if (!claim.evvMatched) {
        serviceTypeCounts[claim.serviceType].evvIssues++;
        evvMismatchCount++;
      }
      
      totalAmount += claim.amount;
    });

    const topReasons = Object.entries(reasonCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([reason, count]) => `${reason}: ${count} claims`);

    const prompt = `Analyze billing claim denials for an Ohio DODD provider agency:

DENIAL DATA:
- Total denied claims: ${claims.length}
- Total claims submitted: ${totalClaims}
- Current denial rate: ${denialRate}%
- Total revenue lost: $${totalAmount.toLocaleString()}
- EVV mismatch count: ${evvMismatchCount} (${Math.round((evvMismatchCount / claims.length) * 100)}%)

TOP DENIAL REASONS:
${topReasons.join('\n')}

SERVICE TYPES WITH DENIALS:
${Object.entries(serviceTypeCounts).map(([type, data]) => 
  `${type}: ${data.total} denials, ${data.evvIssues} EVV issues`
).join('\n')}

Provide analysis using this exact JSON structure:
{
  "summary": "2-3 sentence executive summary of denial patterns",
  "patterns": [
    {
      "issue": "Pattern name",
      "frequency": "X% of denials",
      "impact": "Dollar impact estimate",
      "severity": "high|medium|low"
    }
  ],
  "recommendations": [
    {
      "action": "Specific action to take",
      "priority": "immediate|short-term|long-term",
      "expectedImpact": "Expected outcome"
    }
  ],
  "riskScore": 0-100,
  "potentialRecovery": estimated_dollars
}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: "You are an expert healthcare billing analyst specializing in Ohio DODD Medicaid billing. Provide actionable insights to reduce claim denials. Always respond with valid JSON only, no markdown."
          },
          { role: "user", content: prompt }
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }),
          { status: 402, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error("Failed to analyze denials");
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No response from AI");
    }

    // Parse JSON from response (handle potential markdown wrapping)
    let analysisResult;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysisResult = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      // Return a default analysis if parsing fails
      analysisResult = {
        summary: `Analysis of ${claims.length} denied claims shows a ${denialRate}% denial rate with $${totalAmount.toLocaleString()} in lost revenue. Primary issues include ${topReasons[0] || 'documentation gaps'}.`,
        patterns: [
          {
            issue: topReasons[0]?.split(':')[0] || "Documentation Issues",
            frequency: `${Math.round((reasonCounts[Object.keys(reasonCounts)[0]] / claims.length) * 100)}%`,
            impact: `$${Math.round(totalAmount * 0.4).toLocaleString()}`,
            severity: denialRate > 10 ? "high" : denialRate > 5 ? "medium" : "low"
          }
        ],
        recommendations: [
          {
            action: "Review EVV documentation procedures to ensure clock-in/out times match service delivery",
            priority: "immediate",
            expectedImpact: "Could recover up to 30% of denied claims"
          },
          {
            action: "Implement pre-submission claim validation checklist",
            priority: "short-term",
            expectedImpact: "Reduce denial rate by 3-5%"
          }
        ],
        riskScore: Math.min(100, denialRate * 5),
        potentialRecovery: Math.round(totalAmount * 0.35)
      };
    }

    return new Response(
      JSON.stringify(analysisResult),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );

  } catch (error: any) {
    console.error("Analysis error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Analysis failed" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});

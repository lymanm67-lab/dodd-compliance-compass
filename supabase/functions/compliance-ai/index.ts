import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { checkRateLimit, rateLimitedResponse, getClientIdentifier, RateLimitPresets } from "../_shared/rate-limiter.ts";
import { getAuthedUser, unauthorizedResponse } from "../_shared/require-user.ts";


const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AIRequest {
  type: "chat" | "recommendations" | "report";
  messages?: { role: string; content: string }[];
  context?: {
    sitePrepProgress?: number;
    trainingStatus?: { current: number; expiring: number; expired: number };
    recentLogs?: number;
  };
  reportData?: {
    type: string;
    location: string;
    notes: string;
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Require an authenticated user — this endpoint spends paid AI credits
  const user = await getAuthedUser(req);
  if (!user) {
    return unauthorizedResponse(corsHeaders);
  }

  // Rate limiting for AI operations (per authenticated user)
  const clientId = `${user.id}:${getClientIdentifier(req)}`;
  const rateLimit = checkRateLimit(clientId, { 
    ...RateLimitPresets.ai, 
    keyPrefix: "compliance-ai" 
  });

  if (rateLimit.limited) {
    console.log("Rate limit exceeded for authenticated caller");
    return rateLimitedResponse(rateLimit.headers, corsHeaders);
  }


  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const { type, messages, context, reportData }: AIRequest = await req.json();

    let systemPrompt = "";
    let userMessage = "";

    if (type === "chat") {
      systemPrompt = `You are a compliance expert assistant for Ohio DODD (Department of Developmental Disabilities) agencies. You help agency owners, Directors of Operations, and HR leaders understand and maintain compliance with Ohio Administrative Code (OAC) regulations.

Key areas of expertise:
- OAC 5123 rules for DODD providers
- Individual Service Plans (ISPs) and documentation requirements
- Staff training requirements (CPR/First Aid, Rights, etc.)
- Incident reporting and investigation procedures
- Health and safety regulations
- Medication administration requirements
- Site visit preparation and survey readiness

Always provide practical, actionable advice. Reference specific OAC sections when relevant. Keep responses clear and concise. If you're unsure about a specific regulation, say so and recommend consulting the official OAC or DODD guidance.

Risk framing: Help users understand if something could lead to citations, liability, or staff burnout. Also highlight opportunities to improve quality of care and revenue.`;
    } else if (type === "recommendations") {
      systemPrompt = `You are a compliance advisor for Ohio DODD agencies. Based on the user's current compliance status, provide 3-5 specific, actionable recommendations prioritized by risk and impact.

Format your response as a JSON array with objects containing:
- priority: "high" | "medium" | "low"
- title: Brief title (under 10 words)
- description: Detailed recommendation (2-3 sentences)
- risk: What could go wrong if not addressed
- opportunity: What improvement this enables`;

      const sitePrepStatus = context?.sitePrepProgress || 0;
      const trainingExpiring = context?.trainingStatus?.expiring || 0;
      const trainingExpired = context?.trainingStatus?.expired || 0;
      const logsCount = context?.recentLogs || 0;

      userMessage = `Current compliance status:
- Site prep readiness: ${sitePrepStatus}% complete
- Training: ${trainingExpired} expired, ${trainingExpiring} expiring within 30 days
- Recent monitoring logs: ${logsCount} in last 30 days

Provide prioritized recommendations based on this status.`;
    } else if (type === "report") {
      systemPrompt = `You are a compliance documentation assistant. Help write professional, thorough monitoring reports for Ohio DODD agencies. Reports should be:
- Clear and objective
- Include relevant observations
- Note any concerns or follow-up items
- Use professional compliance terminology
- Be suitable for official documentation

Format the report with clear sections: Summary, Observations, Concerns (if any), and Recommendations.`;

      userMessage = `Help me write a ${reportData?.type || "monitoring"} report for location: ${reportData?.location || "unspecified"}.

User's notes: ${reportData?.notes || "No additional notes provided."}

Please expand these notes into a professional monitoring report.`;
    }

    const apiMessages = type === "chat" 
      ? [
          { role: "system", content: systemPrompt },
          ...(messages || [])
        ]
      : [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage }
        ];

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: apiMessages,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    return new Response(
      JSON.stringify({ content }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
} catch (error: unknown) {
    console.error("Error in compliance-ai function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

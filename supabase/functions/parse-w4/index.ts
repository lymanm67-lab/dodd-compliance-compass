import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getAuthedUser, unauthorizedResponse } from "../_shared/require-user.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  // Require an authenticated user — this endpoint spends paid AI credits
  const user = await getAuthedUser(req);
  if (!user) return unauthorizedResponse(corsHeaders);

  try {
    const { imageBase64 } = await req.json();
    if (!imageBase64) {
      return new Response(JSON.stringify({ error: "No image provided" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = `You are an expert at extracting data from IRS Form W-4 (Employee's Withholding Certificate).
Extract employee information accurately. Mask SSN as last 4 digits only (format: XXX-XX-1234).
If a field is blank or illegible, omit it. Return concise, accurate values.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: [
              { type: "text", text: "Extract all fields from this W-4 form." },
              { type: "image_url", image_url: { url: imageBase64.startsWith("data:") ? imageBase64 : `data:image/jpeg;base64,${imageBase64}` } },
            ],
          },
        ],
        tools: [{
          type: "function",
          function: {
            name: "extract_w4_data",
            description: "Extract employee W-4 data",
            parameters: {
              type: "object",
              properties: {
                firstName: { type: "string" },
                middleInitial: { type: "string" },
                lastName: { type: "string" },
                ssnMasked: { type: "string", description: "Masked SSN, format XXX-XX-1234" },
                address: { type: "string", description: "Street address" },
                city: { type: "string" },
                state: { type: "string" },
                zip: { type: "string" },
                filingStatus: { type: "string", enum: ["Single", "Married filing jointly", "Head of household"] },
                multipleJobs: { type: "boolean", description: "Step 2(c) checkbox" },
                dependentsAmount: { type: "number", description: "Step 3 total dependents amount in $" },
                otherIncome: { type: "number", description: "Step 4(a) other income $" },
                deductions: { type: "number", description: "Step 4(b) deductions $" },
                extraWithholding: { type: "number", description: "Step 4(c) extra withholding $" },
                signatureDate: { type: "string", description: "Date signed YYYY-MM-DD" },
                confidence: { type: "number" },
              },
              required: ["confidence"],
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "extract_w4_data" } },
      }),
    });

    if (!response.ok) {
      const txt = await response.text();
      console.error("AI Gateway error:", response.status, txt);
      if (response.status === 429) return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (response.status === 402) return new Response(JSON.stringify({ error: "AI credits depleted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const toolCall = aiResponse.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) throw new Error("No extraction result from AI");
    const data = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify({ success: true, data }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("parse-w4 error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Failed to parse W-4", success: false }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

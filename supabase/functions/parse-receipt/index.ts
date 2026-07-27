import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getAuthedUser, unauthorizedResponse } from "../_shared/require-user.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Require an authenticated user — this endpoint spends paid AI credits
  const user = await getAuthedUser(req);
  if (!user) return unauthorizedResponse(corsHeaders);

  try {
    const { imageBase64, providerType } = await req.json();
    
    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: "No image provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Provider-specific category hints
    const categoryHints = {
      group_home: ["Food & Groceries", "Household Supplies", "Home Maintenance", "Utilities", "Medical Supplies"],
      nemt: ["Fuel Costs", "Vehicle Maintenance", "Vehicle Insurance", "Tolls & Parking"],
      home_health: ["Medical Equipment", "Travel Reimbursement", "Medical Supplies", "PPE"],
      day_program: ["Client Activities", "Program Supplies", "Food & Snacks", "Transportation"],
      general: ["Office Supplies", "Professional Services", "Software & Technology", "Marketing"]
    };

    const providerCategories = categoryHints[providerType as keyof typeof categoryHints] || categoryHints.general;

    const systemPrompt = `You are an expert receipt and invoice parser for healthcare provider agencies. 
Extract structured data from receipt/invoice images with high accuracy.

Provider Type: ${providerType || 'general'}
Relevant expense categories for this provider: ${providerCategories.join(", ")}

Extract the following information:
1. vendor_name: The business/store name
2. amount: Subtotal before tax (as number)
3. tax_amount: Tax charged (as number, 0 if not shown)
4. total_amount: Final total (as number)
5. receipt_date: Date of purchase/invoice (YYYY-MM-DD format)
6. payment_method: How it was paid (cash, credit_card, debit_card, check, ach, unknown)
7. category_suggestion: Best matching category from the relevant categories list
8. line_items: Array of individual items if visible [{description, quantity, unit_price, total}]
9. confidence: Your confidence in the extraction (0.0 to 1.0)
10. notes: Any important details or potential issues with the receipt

For invoices and bills, also extract:
11. amount_due: The amount due/owed (as number)
12. amount_paid: Amount already paid (as number, 0 if not shown)
13. balance_due: Current balance or remaining balance (as number)
14. due_date: Payment due date (YYYY-MM-DD format)
15. account_number: Customer account number if shown
16. invoice_number: Invoice or receipt number
17. po_number: Purchase order number if shown
18. payment_terms: Payment terms (e.g., "Net 30", "Due on receipt")

Be conservative with confidence scores. If text is unclear or partially visible, lower the confidence.`;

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
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Please extract all information from this receipt/invoice image. Return your response as a JSON object with the fields specified. Look for amount due, amount paid, balance, invoice numbers, and payment terms if this is a bill or invoice."
              },
              {
                type: "image_url",
                image_url: {
                  url: imageBase64.startsWith("data:") ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`
                }
              }
            ]
          }
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "extract_receipt_data",
              description: "Extract structured data from a receipt or invoice image",
              parameters: {
                type: "object",
                properties: {
                  vendor_name: { type: "string", description: "Business/store name" },
                  amount: { type: "number", description: "Subtotal before tax" },
                  tax_amount: { type: "number", description: "Tax amount" },
                  total_amount: { type: "number", description: "Final total" },
                  amount_due: { type: "number", description: "Amount due/owed on invoice" },
                  amount_paid: { type: "number", description: "Amount already paid" },
                  balance_due: { type: "number", description: "Current/remaining balance" },
                  receipt_date: { type: "string", description: "Date in YYYY-MM-DD format" },
                  due_date: { type: "string", description: "Payment due date in YYYY-MM-DD format" },
                  account_number: { type: "string", description: "Customer account number" },
                  invoice_number: { type: "string", description: "Invoice or receipt number" },
                  po_number: { type: "string", description: "Purchase order number" },
                  payment_terms: { type: "string", description: "Payment terms (e.g., Net 30)" },
                  payment_method: { 
                    type: "string", 
                    enum: ["cash", "credit_card", "debit_card", "check", "ach", "unknown"],
                    description: "Payment method used" 
                  },
                  category_suggestion: { type: "string", description: "Suggested expense category" },
                  line_items: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        description: { type: "string" },
                        quantity: { type: "number" },
                        unit_price: { type: "number" },
                        total: { type: "number" }
                      }
                    },
                    description: "Individual line items if visible"
                  },
                  confidence: { type: "number", description: "Confidence score 0.0-1.0" },
                  notes: { type: "string", description: "Any important notes or issues" }
                },
                required: ["vendor_name", "total_amount", "confidence"]
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "extract_receipt_data" } }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits depleted. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    console.log("AI Response:", JSON.stringify(aiResponse, null, 2));

    // Extract the tool call result
    const toolCall = aiResponse.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      throw new Error("No extraction result from AI");
    }

    const extractedData = JSON.parse(toolCall.function.arguments);

    return new Response(
      JSON.stringify({
        success: true,
        data: extractedData,
        model: "google/gemini-2.5-flash"
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Parse receipt error:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Failed to parse receipt",
        success: false
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Verify user
    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!);
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await anonClient.auth.getUser(token);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { report_id, file_content, file_type, bureau } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "AI service not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const extractionPrompt = `You are a credit report parser. Extract all credit accounts from the following ${file_type} credit report data.

For each account, extract these fields as a JSON array:
- account_name (string, the creditor/lender name)
- account_number (string or null, often partially masked)
- account_type (string: "revolving", "installment", "mortgage", "collection", "student_loan", "auto_loan", "other")
- account_status (string: "current", "late", "collection", "charge-off", "paid", "closed")
- balance (number or null)
- monthly_payment (number or null)
- date_opened (string in YYYY-MM-DD format or null)
- date_first_delinquency (string in YYYY-MM-DD format or null)
- remarks_codes (array of strings, e.g. ["transferred", "dispute", "XB"])
- payment_history (array of objects with {month: "YYYY-MM", status: "current"|"late"|"30"|"60"|"90"|"120"} or empty array)

IMPORTANT:
- Return ONLY a valid JSON array of account objects, no other text.
- If you cannot parse a field, set it to null.
- Extract ALL accounts you can find in the data.
- For CSV data, the first row is headers.
- For text data from PDFs, look for patterns like account names, balances, status indicators.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: extractionPrompt },
          { role: "user", content: `Bureau: ${bureau}\n\nReport data:\n${file_content.substring(0, 50000)}` },
        ],
        tools: [{
          type: "function",
          function: {
            name: "extract_accounts",
            description: "Extract credit accounts from the parsed report",
            parameters: {
              type: "object",
              properties: {
                accounts: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      account_name: { type: "string" },
                      account_number: { type: ["string", "null"] },
                      account_type: { type: "string" },
                      account_status: { type: "string" },
                      balance: { type: ["number", "null"] },
                      monthly_payment: { type: ["number", "null"] },
                      date_opened: { type: ["string", "null"] },
                      date_first_delinquency: { type: ["string", "null"] },
                      remarks_codes: { type: "array", items: { type: "string" } },
                      payment_history: { type: "array", items: { type: "object", properties: { month: { type: "string" }, status: { type: "string" } } } },
                    },
                    required: ["account_name", "account_type", "account_status"],
                  },
                },
              },
              required: ["accounts"],
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "extract_accounts" } },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI parsing error:", response.status, errorText);
      throw new Error(`AI parsing failed: ${response.status}`);
    }

    const aiData = await response.json();

    let accounts: any[] = [];
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    if (toolCall?.function?.arguments) {
      try {
        const parsed = JSON.parse(toolCall.function.arguments);
        accounts = parsed.accounts || [];
      } catch {
        console.error("Failed to parse tool call arguments");
      }
    }

    if (accounts.length === 0) {
      // Fallback: try parsing from content
      const content = aiData.choices?.[0]?.message?.content;
      if (content) {
        try {
          const jsonMatch = content.match(/\[[\s\S]*\]/);
          if (jsonMatch) accounts = JSON.parse(jsonMatch[0]);
        } catch {
          console.error("Fallback parsing failed");
        }
      }
    }

    // Insert parsed accounts into database
    if (accounts.length > 0) {
      const accountRows = accounts.map((acc: any) => ({
        user_id: user.id,
        report_id: report_id || null,
        account_name: acc.account_name || "Unknown Account",
        account_number: acc.account_number || null,
        account_type: acc.account_type || "other",
        account_status: acc.account_status || "unknown",
        balance: acc.balance ?? null,
        monthly_payment: acc.monthly_payment ?? null,
        date_opened: acc.date_opened || null,
        date_first_delinquency: acc.date_first_delinquency || null,
        remarks_codes: acc.remarks_codes || [],
        payment_history: acc.payment_history || [],
        bureau: bureau,
      }));

      const { error: insertError } = await supabase
        .from("credit_accounts")
        .insert(accountRows);

      if (insertError) {
        console.error("Insert error:", insertError);
        throw new Error(`Failed to save accounts: ${insertError.message}`);
      }

      // Update report status
      if (report_id) {
        await supabase
          .from("credit_reports")
          .update({ status: "parsed", parsed_data: { account_count: accounts.length } })
          .eq("id", report_id);
      }
    }

    return new Response(
      JSON.stringify({ success: true, accounts_parsed: accounts.length }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Parse credit report error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

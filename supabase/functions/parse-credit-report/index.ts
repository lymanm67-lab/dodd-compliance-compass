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

    const { report_id, file_content, file_type, bureau, file_path } = await req.json();
    console.log(`[PARSE] Starting parse for report ${report_id}, type: ${file_type}, bureau: ${bureau}, content length: ${file_content?.length || 0}, file_path: ${file_path || 'none'}`);

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("[PARSE] LOVABLE_API_KEY not configured");
      return new Response(JSON.stringify({ error: "AI service not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // For PDFs stored in storage, download and extract text
    let contentToAnalyze = file_content || "";
    
    if ((!contentToAnalyze || contentToAnalyze.length < 50) && file_path) {
      console.log(`[PARSE] No text content provided, downloading file from storage: ${file_path}`);
      const { data: fileData, error: downloadError } = await supabase.storage
        .from("documents")
        .download(file_path);
      
      if (downloadError) {
        console.error("[PARSE] Storage download error:", downloadError);
        throw new Error(`Failed to download file: ${downloadError.message}`);
      }

      if (file_type === "pdf") {
        // For PDFs, convert to base64 using chunked approach to avoid stack overflow
        const arrayBuffer = await fileData.arrayBuffer();
        const bytes = new Uint8Array(arrayBuffer);
        
        // Chunk-based base64 encoding to prevent stack overflow on large files
        const CHUNK_SIZE = 8192;
        let binary = "";
        for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
          const chunk = bytes.subarray(i, Math.min(i + CHUNK_SIZE, bytes.length));
          binary += String.fromCharCode.apply(null, Array.from(chunk));
        }
        const base64 = btoa(binary);
        console.log(`[PARSE] PDF converted to base64, size: ${base64.length}, original bytes: ${bytes.length}`);

        // Cap at ~4MB base64 (roughly 3MB PDF) to avoid request size limits
        if (base64.length > 4_000_000) {
          console.log("[PARSE] PDF too large for vision API, truncating");
        }
        const base64Capped = base64.substring(0, 4_000_000);
        
        const extractionPrompt = `You are a credit report parser. Analyze this PDF credit report and extract ALL credit/trade accounts.

For each account, provide these fields as a JSON array:
- account_name (string, the creditor/lender name)
- account_number (string or null, often partially masked)
- account_type (one of: "revolving", "installment", "mortgage", "collection", "student_loan", "auto_loan", "other")
- account_status (one of: "current", "late", "collection", "charge-off", "paid", "closed")
- balance (number or null, the current balance in dollars)
- monthly_payment (number or null)
- date_opened (string "YYYY-MM-DD" or null)
- date_first_delinquency (string "YYYY-MM-DD" or null)
- remarks_codes (array of strings like ["transferred", "dispute"] or empty array)
- payment_history (array of {month: "YYYY-MM", status: "current"|"30"|"60"|"90"|"120"} or empty array)

CRITICAL RULES:
- Return ONLY a valid JSON object with key "accounts" containing the array. No markdown, no backticks, no explanation.
- Extract EVERY account visible in the report.
- If unsure about a field, set it to null.
- For balances, strip $ and commas, return as number.
- Bureau: ${bureau}`;

        const visionResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: extractionPrompt },
              { 
                role: "user", 
                content: [
                  {
                    type: "image_url",
                    image_url: {
                      url: `data:application/pdf;base64,${base64Capped}`
                    }
                  },
                  {
                    type: "text",
                    text: "Extract all credit accounts from this credit report PDF. Return JSON only."
                  }
                ]
              },
            ],
            temperature: 0.1,
            max_tokens: 8000,
          }),
        });

        if (!visionResponse.ok) {
          const errText = await visionResponse.text();
          console.error("[PARSE] Vision API error:", visionResponse.status, errText);
          
          // Fallback: if vision fails (e.g. PDF not supported), suggest text format
          if (report_id) {
            await supabase.from("credit_reports").update({ 
              status: "parse_failed", 
              parsed_data: { error: "PDF parsing not supported by current AI model. Please upload HTML or CSV format." } 
            }).eq("id", report_id);
          }
          return new Response(
            JSON.stringify({ 
              success: false, 
              accounts_parsed: 0, 
              error: "PDF vision parsing failed. For best results, download your credit report in HTML format from AnnualCreditReport.com and re-upload." 
            }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const visionData = await visionResponse.json();
        const visionContent = visionData.choices?.[0]?.message?.content || "";
        console.log(`[PARSE] Vision response length: ${visionContent.length}`);
        
        const accounts = extractAccountsFromResponse(visionContent);
        console.log(`[PARSE] Extracted ${accounts.length} accounts from PDF`);
        
        return await saveAndRespond(supabase, user.id, report_id, accounts, bureau, corsHeaders);
      } else {
        // For non-PDF binary files, read as text
        contentToAnalyze = await fileData.text();
        console.log(`[PARSE] Downloaded text content, length: ${contentToAnalyze.length}`);
      }
    }

    if (!contentToAnalyze || contentToAnalyze.length < 20) {
      console.error("[PARSE] No usable content to parse");
      // Update report status to indicate failure
      if (report_id) {
        await supabase.from("credit_reports").update({ status: "parse_failed", parsed_data: { error: "No readable content" } }).eq("id", report_id);
      }
      return new Response(
        JSON.stringify({ success: false, accounts_parsed: 0, error: "No readable content in file" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Text-based parsing (CSV, JSON, HTML, TXT)
    const extractionPrompt = `You are a credit report parser. Extract ALL credit/trade accounts from the following ${file_type} credit report data.

For each account, provide these fields as a JSON array:
- account_name (string, the creditor/lender name)
- account_number (string or null, often partially masked)
- account_type (one of: "revolving", "installment", "mortgage", "collection", "student_loan", "auto_loan", "other")
- account_status (one of: "current", "late", "collection", "charge-off", "paid", "closed")
- balance (number or null, the current balance in dollars)
- monthly_payment (number or null)
- date_opened (string "YYYY-MM-DD" or null)
- date_first_delinquency (string "YYYY-MM-DD" or null)
- remarks_codes (array of strings or empty array)
- payment_history (array of {month: "YYYY-MM", status: "current"|"30"|"60"|"90"|"120"} or empty array)

CRITICAL RULES:
- Return ONLY a valid JSON object with key "accounts" containing the array. No markdown, no backticks, no explanation.
- Extract EVERY account in the data.
- If unsure about a field, set it to null.
- For balances, strip $ and commas, return as number.
- For CSV, first row is usually headers. Map columns dynamically.
- For HTML, look for tables and structured data.
- Bureau: ${bureau}`;

    console.log(`[PARSE] Sending ${contentToAnalyze.length} chars to AI for text parsing`);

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
          { role: "user", content: `Bureau: ${bureau}\n\nReport data:\n${contentToAnalyze.substring(0, 50000)}` },
        ],
        temperature: 0.1,
        max_tokens: 8000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[PARSE] AI parsing error:", response.status, errorText);
      if (report_id) {
        await supabase.from("credit_reports").update({ status: "parse_failed", parsed_data: { error: `AI error: ${response.status}` } }).eq("id", report_id);
      }
      throw new Error(`AI parsing failed: ${response.status}`);
    }

    const aiData = await response.json();
    const content = aiData.choices?.[0]?.message?.content || "";
    console.log(`[PARSE] AI response length: ${content.length}`);

    const accounts = extractAccountsFromResponse(content);
    console.log(`[PARSE] Extracted ${accounts.length} accounts from text content`);

    return await saveAndRespond(supabase, user.id, report_id, accounts, bureau, corsHeaders);
  } catch (err) {
    console.error("[PARSE] Error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function extractAccountsFromResponse(content: string): any[] {
  if (!content) return [];
  
  // Strip markdown code fences if present
  let cleaned = content.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  
  try {
    // Try parsing as direct JSON object with accounts key
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed)) return parsed;
    if (parsed.accounts && Array.isArray(parsed.accounts)) return parsed.accounts;
  } catch {
    // Try extracting JSON array or object from text
    try {
      const objMatch = cleaned.match(/\{[\s\S]*"accounts"\s*:\s*\[[\s\S]*\]\s*\}/);
      if (objMatch) {
        const parsed = JSON.parse(objMatch[0]);
        return parsed.accounts || [];
      }
    } catch { /* continue */ }
    
    try {
      const arrMatch = cleaned.match(/\[[\s\S]*\]/);
      if (arrMatch) return JSON.parse(arrMatch[0]);
    } catch { /* continue */ }
  }
  
  console.error("[PARSE] Could not extract accounts from AI response:", cleaned.substring(0, 500));
  return [];
}

async function saveAndRespond(
  supabase: any,
  userId: string,
  reportId: string | null,
  accounts: any[],
  bureau: string,
  corsHeaders: Record<string, string>
) {
  if (accounts.length > 0) {
    const accountRows = accounts.map((acc: any) => ({
      user_id: userId,
      report_id: reportId || null,
      account_name: acc.account_name || "Unknown Account",
      account_number: acc.account_number || null,
      account_type: acc.account_type || "other",
      account_status: acc.account_status || "unknown",
      balance: typeof acc.balance === "number" ? acc.balance : (parseFloat(String(acc.balance || "").replace(/[$,]/g, "")) || null),
      monthly_payment: typeof acc.monthly_payment === "number" ? acc.monthly_payment : (parseFloat(String(acc.monthly_payment || "").replace(/[$,]/g, "")) || null),
      date_opened: acc.date_opened || null,
      date_first_delinquency: acc.date_first_delinquency || null,
      remarks_codes: acc.remarks_codes || [],
      payment_history: acc.payment_history || [],
      bureau: bureau,
    }));

    console.log(`[PARSE] Inserting ${accountRows.length} accounts into database`);
    
    const { error: insertError } = await supabase
      .from("credit_accounts")
      .insert(accountRows);

    if (insertError) {
      console.error("[PARSE] Insert error:", insertError);
      throw new Error(`Failed to save accounts: ${insertError.message}`);
    }

    // Update report status to parsed
    if (reportId) {
      await supabase
        .from("credit_reports")
        .update({ status: "parsed", parsed_data: { account_count: accounts.length } })
        .eq("id", reportId);
    }
    
    console.log(`[PARSE] Successfully saved ${accounts.length} accounts`);
  } else {
    console.log("[PARSE] No accounts extracted");
    if (reportId) {
      await supabase
        .from("credit_reports")
        .update({ status: "parsed", parsed_data: { account_count: 0, note: "No accounts found in report" } })
        .eq("id", reportId);
    }
  }

  return new Response(
    JSON.stringify({ success: true, accounts_parsed: accounts.length }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

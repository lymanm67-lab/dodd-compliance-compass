import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AdminRule {
  rule_number: string;
  title: string;
  effective_date: string;
  category: string;
  description: string;
  url: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("FIRECRAWL_API_KEY") || Deno.env.get("FIRECRAWL_API_KEY_1");
    if (!apiKey) {
      console.error("FIRECRAWL_API_KEY not configured");
      return new Response(
        JSON.stringify({ success: false, error: "Firecrawl not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log("Scraping DODD Administrative Rules page...");

    // Scrape the administrative rules page
    const scrapeResponse = await fetch("https://api.firecrawl.dev/v1/scrape", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        url: "https://dodd.ohio.gov/forms-and-rules/rules-in-effect/administrative-rules-list",
        formats: ["markdown", "html"],
        onlyMainContent: true,
      }),
    });

    if (!scrapeResponse.ok) {
      const errorText = await scrapeResponse.text();
      console.error("Firecrawl API error:", errorText);
      return new Response(
        JSON.stringify({ success: false, error: `Firecrawl error: ${scrapeResponse.status}` }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const scrapeData = await scrapeResponse.json();
    const markdown = scrapeData.data?.markdown || scrapeData.markdown || "";
    const html = scrapeData.data?.html || scrapeData.html || "";

    console.log("Scraped content length:", markdown.length);

    // Parse the rules from the scraped content
    const rules: AdminRule[] = [];
    
    // Extract rule patterns like "5123-X-XX" followed by title
    const rulePattern = /\*?\*?(5123[-–][\d]+[-–][\d]+(?:[-–][\d]+)?)\*?\*?\s*[-–:]\s*([^\n\r|]+)/gi;
    let match;
    
    while ((match = rulePattern.exec(markdown)) !== null) {
      const ruleNumber = match[1].replace(/–/g, "-").trim();
      const title = match[2].trim().replace(/\*+/g, "").replace(/\|.*$/, "").trim();
      
      if (title.length > 5 && title.length < 200) {
        // Determine category based on rule number
        let category = "General";
        if (ruleNumber.includes("5123-2")) category = "Provider Certification";
        else if (ruleNumber.includes("5123-3")) category = "County Boards";
        else if (ruleNumber.includes("5123-4")) category = "ICFs";
        else if (ruleNumber.includes("5123-5")) category = "Home Services";
        else if (ruleNumber.includes("5123-6")) category = "Individual Rights";
        else if (ruleNumber.includes("5123-7")) category = "Supported Living";
        else if (ruleNumber.includes("5123-9")) category = "Waiver Services";
        else if (ruleNumber.includes("5123-10")) category = "Early Intervention";
        else if (ruleNumber.includes("5123-17")) category = "MUI/UI";
        else if (ruleNumber.includes("5123-18")) category = "Employment";

        rules.push({
          rule_number: ruleNumber,
          title: title,
          effective_date: new Date().toISOString().split("T")[0], // Will be updated if found
          category: category,
          description: `Ohio Administrative Code ${ruleNumber}`,
          url: `https://codes.ohio.gov/ohio-administrative-code/rule-${ruleNumber}`,
        });
      }
    }

    // Remove duplicates
    const uniqueRules = rules.filter((rule, index, self) =>
      index === self.findIndex((r) => r.rule_number === rule.rule_number)
    );

    console.log(`Parsed ${uniqueRules.length} unique rules`);

    // Store scraped content in dodd_content table
    const { error: contentError } = await supabase
      .from("dodd_content")
      .upsert(
        {
          url: "https://dodd.ohio.gov/forms-and-rules/rules-in-effect/administrative-rules-list",
          title: "Administrative Rules List",
          content: markdown,
          category: "admin_rules",
          last_scraped: new Date().toISOString(),
        },
        { onConflict: "url" }
      );

    if (contentError) {
      console.error("Error storing content:", contentError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        rulesFound: uniqueRules.length,
        rules: uniqueRules,
        rawContentLength: markdown.length,
        lastScraped: new Date().toISOString(),
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in scrape-admin-rules:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

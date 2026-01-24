import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface DODDForm {
  id: string;
  name: string;
  description: string;
  url: string;
  category: string;
  form_number: string | null;
  critical: boolean;
}

// URLs to scrape for comprehensive form coverage
const DODD_FORM_URLS = [
  { url: "https://dodd.ohio.gov/forms-and-rules/forms", name: "Main Forms" },
  { url: "https://dodd.ohio.gov/compliance/Office+of+Compliance/Provider-Resources", name: "Provider Resources" },
  { url: "https://dodd.ohio.gov/providers/provider-certification", name: "Provider Certification" },
];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("FIRECRAWL_API_KEY");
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

    console.log("Scraping DODD Forms pages...");

    // Define critical form keywords
    const criticalKeywords = [
      "background check", "bci", "fbi", "certification", "provider application",
      "mui", "major unusual incident", "rights", "abuse", "neglect",
      "medication", "isp", "service plan", "emergency", "fire safety",
      "hrc", "human rights committee", "incident", "billing", "waiver",
      "form 004", "compliance review", "required", "registry"
    ];

    // Define category mappings
    const categoryMappings: Record<string, RegExp> = {
      "Provider Certification": /provider|certification|application|renewal|license|form.?004|compliance.?review/i,
      "Incident Reporting": /incident|mui|unusual|abuse|neglect|exploitation|investigation/i,
      "Staff Compliance": /background|bci|fbi|registry|abuser|training|staff|employee|personnel|orientation/i,
      "ISP Documentation": /isp|service plan|individual|person.centered|outcomes|goals/i,
      "Rights Protection": /rights|hrc|human rights|restriction|behavior|bsp|consent/i,
      "Billing & Reimbursement": /billing|waiver|medicaid|reimbursement|claim|evv|service doc/i,
      "Health & Safety": /medication|health|medical|safety|emergency|fire|evacuation|first aid/i,
      "Transportation": /transport|vehicle|driving|driver/i,
      "Quality Improvement": /quality|improvement|survey|feedback/i,
    };

    const forms: DODDForm[] = [];
    const allLinks: string[] = [];
    let formCounter = 0;

    // Scrape each URL
    for (const source of DODD_FORM_URLS) {
      console.log(`Scraping: ${source.name} - ${source.url}`);
      
      try {
        const scrapeResponse = await fetch("https://api.firecrawl.dev/v1/scrape", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            url: source.url,
            formats: ["markdown", "links"],
            onlyMainContent: true,
          }),
        });

        if (!scrapeResponse.ok) {
          console.error(`Failed to scrape ${source.name}: ${scrapeResponse.status}`);
          continue;
        }

        const scrapeData = await scrapeResponse.json();
        const markdown = scrapeData.data?.markdown || scrapeData.markdown || "";
        const links = scrapeData.data?.links || scrapeData.links || [];

        console.log(`${source.name}: ${markdown.length} chars, ${links.length} links`);
        allLinks.push(...links);

        // Extract links that are forms/documents
        for (const link of links) {
          if (typeof link !== 'string') continue;
          
          // Focus on PDF and document links
          const isPDF = link.toLowerCase().includes('.pdf');
          const isDoc = link.toLowerCase().includes('.doc') || link.toLowerCase().includes('.docx');
          const isFormLink = link.includes('/forms/') || link.includes('/resources/') || link.includes('/compliance/');
          
          if (isPDF || isDoc || isFormLink) {
            // Extract title from link URL
            const urlParts = link.split('/');
            const filename = urlParts[urlParts.length - 1]
              .replace(/\.pdf$/i, '')
              .replace(/\.docx?$/i, '')
              .replace(/[-_]/g, ' ')
              .replace(/%20/g, ' ')
              .trim();
            
            if (filename.length < 3 || filename.includes('error') || filename.includes('404')) continue;
            
            // Determine category
            let category = "General";
            for (const [cat, pattern] of Object.entries(categoryMappings)) {
              if (pattern.test(filename) || pattern.test(link)) {
                category = cat;
                break;
              }
            }
            
            // Determine if critical
            const isCritical = criticalKeywords.some(kw => 
              filename.toLowerCase().includes(kw) || link.toLowerCase().includes(kw)
            );
            
            // Extract form number if present
            const formNumMatch = filename.match(/(?:form\s*)?(\d{3,4}[A-Z]?)/i);
            const formNumber = formNumMatch ? formNumMatch[1] : null;
            
            formCounter++;
            forms.push({
              id: `form-${formCounter}`,
              name: filename.charAt(0).toUpperCase() + filename.slice(1),
              description: `Official DODD ${isPDF ? 'PDF' : 'document'}: ${filename}`,
              url: link.startsWith('http') ? link : `https://dodd.ohio.gov${link}`,
              category,
              form_number: formNumber,
              critical: isCritical,
            });
          }
        }

        // Also parse markdown for form references
        const lines = markdown.split('\n');
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          
          // Look for markdown links
          const linkMatches = line.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g);
          for (const match of linkMatches) {
            const [, title, url] = match;
            
            if (title.length < 3 || url.includes('error') || url.includes('404')) continue;
            if (title.toLowerCase().includes('home') || title.toLowerCase().includes('menu')) continue;
            
            const isPDF = url.toLowerCase().includes('.pdf');
            const isRelevant = url.includes('/forms') || url.includes('/resources') || 
                             url.includes('/compliance') || url.includes('/provider') ||
                             isPDF;
            
            if (!isRelevant) continue;
            
            // Check for duplicates
            const normalizedTitle = title.toLowerCase().replace(/\s+/g, '');
            const exists = forms.some(f => 
              f.name.toLowerCase().replace(/\s+/g, '') === normalizedTitle ||
              f.url === url
            );
            
            if (exists) continue;
            
            // Determine category
            let category = "General";
            for (const [cat, pattern] of Object.entries(categoryMappings)) {
              if (pattern.test(title) || pattern.test(url)) {
                category = cat;
                break;
              }
            }
            
            // Determine if critical
            const isCritical = criticalKeywords.some(kw => 
              title.toLowerCase().includes(kw)
            );
            
            // Extract form number
            const formNumMatch = title.match(/(?:form\s*)?(\d{3,4}[A-Z]?)/i);
            const formNumber = formNumMatch ? formNumMatch[1] : null;
            
            formCounter++;
            forms.push({
              id: `form-${formCounter}`,
              name: title.replace(/\*+/g, '').trim(),
              description: lines[i + 1]?.trim().slice(0, 200) || `Official DODD form: ${title}`,
              url: url.startsWith('http') ? url : `https://dodd.ohio.gov${url}`,
              category,
              form_number: formNumber,
              critical: isCritical,
            });
          }
        }

        // Small delay between requests to be polite
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (err) {
        console.error(`Error scraping ${source.name}:`, err);
      }
    }

    // Remove duplicates
    const uniqueForms = forms.filter((form, index, self) =>
      index === self.findIndex((f) => 
        f.url === form.url ||
        (f.name.toLowerCase().replace(/\s+/g, '') === form.name.toLowerCase().replace(/\s+/g, ''))
      )
    );

    // Sort by category and criticality
    uniqueForms.sort((a, b) => {
      if (a.critical !== b.critical) return a.critical ? -1 : 1;
      return a.category.localeCompare(b.category);
    });

    console.log(`Parsed ${uniqueForms.length} unique forms from ${DODD_FORM_URLS.length} sources`);

    // Store scraped content
    const { error: contentError } = await supabase
      .from("dodd_content")
      .upsert(
        {
          url: "https://dodd.ohio.gov/forms-and-rules/forms",
          title: "DODD Provider Forms",
          content: JSON.stringify({ 
            forms: uniqueForms, 
            sources: DODD_FORM_URLS.map(s => s.url),
            totalLinks: allLinks.length 
          }),
          category: "provider_forms",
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
        formsFound: uniqueForms.length,
        forms: uniqueForms,
        categories: [...new Set(uniqueForms.map(f => f.category))],
        criticalCount: uniqueForms.filter(f => f.critical).length,
        sourcesScraped: DODD_FORM_URLS.length,
        lastScraped: new Date().toISOString(),
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in scrape-dodd-forms:", error);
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

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { getNewDODDContentEmail } from "../_shared/email-templates.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ScrapedContent {
  url: string;
  title: string;
  content: string;
  lastUpdated: string;
  category: string;
}

interface NewContentItem {
  title: string;
  category: string;
  url: string;
}

const DODD_URLS = [
  // Core DODD resources
  {
    url: "https://dodd.ohio.gov/about-us/resources/rules-in-effect",
    category: "rules",
    name: "Rules in Effect"
  },
  {
    url: "https://dodd.ohio.gov/about-us/resources/oac-5123",
    category: "oac",
    name: "OAC 5123 Rules"
  },
  {
    url: "https://dodd.ohio.gov/providers-and-agencies/provider-certification",
    category: "certification",
    name: "Provider Certification"
  },
  {
    url: "https://dodd.ohio.gov/providers-and-agencies/training-development",
    category: "training",
    name: "Training & Development"
  },
  // Programs and Initiatives
  {
    url: "https://dodd.ohio.gov/about-us/our-programs/programs-and-initiatives",
    category: "programs",
    name: "Programs and Initiatives"
  },
  {
    url: "https://dodd.ohio.gov/about-us/our-programs/technology-first",
    category: "programs",
    name: "Technology First Initiative"
  },
  {
    url: "https://dodd.ohio.gov/about-us/our-programs/employment-first",
    category: "programs",
    name: "Employment First Initiative"
  },
  // OAC Chapters
  {
    url: "https://codes.ohio.gov/ohio-administrative-code/chapter-5123-2",
    category: "orc",
    name: "OAC Chapter 5123-2 Provider Requirements"
  },
  {
    url: "https://codes.ohio.gov/ohio-administrative-code/chapter-5123-17",
    category: "orc",
    name: "OAC Chapter 5123-17 MUI/UI"
  },
  {
    url: "https://codes.ohio.gov/ohio-administrative-code/chapter-5123-9",
    category: "orc",
    name: "OAC Chapter 5123-9 Services"
  },
  // Charting the LifeCourse resources
  {
    url: "https://www.lifecoursetools.com/lifecourse-library/",
    category: "lifecourse",
    name: "LifeCourse Tools Library"
  },
  {
    url: "https://www.lifecoursetools.com/lifecourse-library/exploring-the-life-domains/",
    category: "lifecourse",
    name: "LifeCourse - Life Domains"
  },
  {
    url: "https://www.lifecoursetools.com/lifecourse-library/charting-the-lifecourse/",
    category: "lifecourse",
    name: "Charting the LifeCourse Framework"
  },
  {
    url: "https://dodd.ohio.gov/about-us/resources/charting-the-lifecourse",
    category: "lifecourse",
    name: "Ohio DODD LifeCourse Resources"
  },
  // Waiver information
  {
    url: "https://dodd.ohio.gov/individuals-and-families/getting-services/waivers",
    category: "waivers",
    name: "DODD Waivers Overview"
  },
  {
    url: "https://dodd.ohio.gov/individuals-and-families/getting-services/waivers/individual-options",
    category: "waivers",
    name: "Individual Options Waiver"
  },
  {
    url: "https://dodd.ohio.gov/individuals-and-families/getting-services/waivers/level-one",
    category: "waivers",
    name: "Level One Waiver"
  },
  {
    url: "https://dodd.ohio.gov/individuals-and-families/getting-services/waivers/self-empowered-life-funding",
    category: "waivers",
    name: "Self-Empowered Life Funding"
  },
  // MUI Resources
  {
    url: "https://dodd.ohio.gov/about-us/resources/mui-registry",
    category: "mui",
    name: "MUI Registry"
  }
];

async function scrapeWithFirecrawl(url: string): Promise<{ markdown: string; title: string } | null> {
  const apiKey = Deno.env.get("FIRECRAWL_API_KEY");
  if (!apiKey) {
    console.error("FIRECRAWL_API_KEY not configured");
    return null;
  }

  try {
    console.log(`Scraping URL: ${url}`);
    
    const response = await fetch("https://api.firecrawl.dev/v1/scrape", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        url: url,
        formats: ["markdown"],
        onlyMainContent: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Firecrawl error for ${url}:`, errorText);
      return null;
    }

    const data = await response.json();
    
    if (data.success && data.data) {
      return {
        markdown: data.data.markdown || "",
        title: data.data.metadata?.title || url,
      };
    }
    
    return null;
  } catch (error) {
    console.error(`Error scraping ${url}:`, error);
    return null;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const results: ScrapedContent[] = [];
    const errors: string[] = [];

    // Scrape each URL
    for (const source of DODD_URLS) {
      console.log(`Processing: ${source.name}`);
      
      const scraped = await scrapeWithFirecrawl(source.url);
      
      if (scraped) {
        results.push({
          url: source.url,
          title: source.name,
          content: scraped.markdown,
          lastUpdated: new Date().toISOString(),
          category: source.category,
        });
        console.log(`Successfully scraped: ${source.name}`);
      } else {
        errors.push(`Failed to scrape: ${source.name}`);
      }
      
      // Rate limiting - wait between requests
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Track new content for notifications
    const newContent: NewContentItem[] = [];

    // Store results in database
    if (results.length > 0) {
      for (const content of results) {
        // Check if this URL already exists
        const { data: existing } = await supabase
          .from("dodd_content")
          .select("id, content")
          .eq("url", content.url)
          .single();

        const isNew = !existing;
        const hasChanged = existing && existing.content !== content.content;

        const { error } = await supabase
          .from("dodd_content")
          .upsert(
            {
              url: content.url,
              title: content.title,
              content: content.content,
              category: content.category,
              last_scraped: content.lastUpdated,
            },
            { onConflict: "url" }
          );

        if (error) {
          console.error(`Error storing content for ${content.url}:`, error);
          errors.push(`Storage error: ${content.title}`);
        } else if (isNew || hasChanged) {
          // Track this as new/updated content
          newContent.push({
            title: content.title,
            category: content.category,
            url: content.url,
          });
        }
      }
    }

    // Send email notifications if there's new content
    let emailsSent = 0;
    if (newContent.length > 0) {
      const resendApiKey = Deno.env.get("RESEND_API_KEY");
      if (resendApiKey) {
        const resend = new Resend(resendApiKey);

        // Get users subscribed to DODD updates (notify_all = true)
        const { data: subscribers } = await supabase
          .from("dodd_subscriptions")
          .select("user_id, email_notifications")
          .eq("notify_all", true)
          .eq("email_notifications", true);

        if (subscribers && subscribers.length > 0) {
          // Get user emails from auth
          for (const subscriber of subscribers) {
            try {
              const { data: userData } = await supabase.auth.admin.getUserById(subscriber.user_id);
              if (userData?.user?.email) {
                const emailContent = getNewDODDContentEmail(
                  userData.user.email.split("@")[0],
                  newContent
                );

                await resend.emails.send({
                  from: "DODD Updates <notifications@focuseddrivencompliance.com>",
                  to: [userData.user.email],
                  subject: emailContent.subject,
                  html: emailContent.html,
                });
                emailsSent++;
              }
            } catch (emailError) {
              console.error("Error sending notification email:", emailError);
            }
          }
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        scraped: results.length,
        newContent: newContent.length,
        emailsSent,
        errors: errors,
        message: `Successfully scraped ${results.length} pages. ${newContent.length} new/updated items. ${emailsSent} notifications sent. ${errors.length} errors.`,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error) {
    console.error("Error in scrape-dodd function:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});

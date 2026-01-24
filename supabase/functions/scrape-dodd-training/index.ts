import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface TrainingEvent {
  title: string;
  description: string | null;
  event_date: string | null;
  event_time: string | null;
  location: string | null;
  event_type: string;
  registration_url: string | null;
  source_url: string;
  is_empathy_training: boolean;
}

const TRAINING_URLS = [
  {
    url: "https://dodd.ohio.gov/training/training",
    name: "DODD Training Calendar",
  },
  {
    url: "https://dodd.ohio.gov/training/training-opportunities",
    name: "Training Opportunities",
  },
  {
    url: "https://dodd.ohio.gov/training/empathy-initiative",
    name: "Empathy Initiative",
  },
];

// Keywords to identify empathy training
const EMPATHY_KEYWORDS = [
  "empathy",
  "trauma-informed",
  "trauma informed",
  "person-centered",
  "person centered",
  "emotional intelligence",
  "compassion",
  "dignity",
  "rights",
];

async function scrapeWithFirecrawl(url: string): Promise<string | null> {
  const apiKey = Deno.env.get("FIRECRAWL_API_KEY");
  if (!apiKey) {
    console.error("FIRECRAWL_API_KEY not configured");
    return null;
  }

  try {
    console.log(`Scraping training URL: ${url}`);
    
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
      return data.data.markdown || "";
    }
    
    return null;
  } catch (error) {
    console.error(`Error scraping ${url}:`, error);
    return null;
  }
}

function parseTrainingEvents(markdown: string, sourceUrl: string): TrainingEvent[] {
  const events: TrainingEvent[] = [];
  
  // Split by common training event patterns
  const lines = markdown.split('\n');
  let currentEvent: Partial<TrainingEvent> | null = null;
  
  // Common date patterns
  const datePatterns = [
    /(\d{1,2}\/\d{1,2}\/\d{2,4})/g,
    /(\w+ \d{1,2},? \d{4})/g,
    /(\d{1,2}-\d{1,2}-\d{2,4})/g,
  ];
  
  // Time patterns
  const timePattern = /(\d{1,2}:\d{2}\s*(?:AM|PM|am|pm)?(?:\s*-\s*\d{1,2}:\d{2}\s*(?:AM|PM|am|pm)?)?)/i;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Skip empty lines
    if (!line) continue;
    
    // Check if this is a header (potential training title)
    if (line.startsWith('#') || line.startsWith('**') || line.startsWith('###')) {
      // Save previous event if exists
      if (currentEvent && currentEvent.title) {
        events.push({
          title: currentEvent.title,
          description: currentEvent.description || null,
          event_date: currentEvent.event_date || null,
          event_time: currentEvent.event_time || null,
          location: currentEvent.location || null,
          event_type: currentEvent.event_type || 'training',
          registration_url: currentEvent.registration_url || null,
          source_url: sourceUrl,
          is_empathy_training: currentEvent.is_empathy_training || false,
        });
      }
      
      // Start new event
      const title = line.replace(/^[#*]+\s*/, '').replace(/\*+$/, '').trim();
      if (title.length > 5 && title.length < 200) {
        const isEmpathy = EMPATHY_KEYWORDS.some(keyword => 
          title.toLowerCase().includes(keyword)
        );
        
        currentEvent = {
          title,
          is_empathy_training: isEmpathy,
          event_type: isEmpathy ? 'empathy' : 'training',
        };
      }
    } else if (currentEvent) {
      // Look for dates
      for (const pattern of datePatterns) {
        const dateMatch = line.match(pattern);
        if (dateMatch && !currentEvent.event_date) {
          try {
            const parsedDate = new Date(dateMatch[1]);
            if (!isNaN(parsedDate.getTime()) && parsedDate > new Date()) {
              currentEvent.event_date = parsedDate.toISOString().split('T')[0];
            }
          } catch {
            // Invalid date, skip
          }
          break;
        }
      }
      
      // Look for times
      const timeMatch = line.match(timePattern);
      if (timeMatch && !currentEvent.event_time) {
        currentEvent.event_time = timeMatch[1];
      }
      
      // Look for registration links
      const linkMatch = line.match(/\[.*?\]\((https?:\/\/[^\)]+)\)/);
      if (linkMatch && !currentEvent.registration_url) {
        const url = linkMatch[1];
        if (url.includes('register') || url.includes('signup') || url.includes('event')) {
          currentEvent.registration_url = url;
        }
      }
      
      // Check description in content
      if (!currentEvent.description && line.length > 20 && !line.startsWith('[')) {
        currentEvent.description = line.substring(0, 500);
        
        // Check for empathy keywords in description
        if (!currentEvent.is_empathy_training) {
          currentEvent.is_empathy_training = EMPATHY_KEYWORDS.some(keyword =>
            line.toLowerCase().includes(keyword)
          );
          if (currentEvent.is_empathy_training) {
            currentEvent.event_type = 'empathy';
          }
        }
      }
      
      // Look for location
      if (line.toLowerCase().includes('location:') || line.toLowerCase().includes('venue:')) {
        currentEvent.location = line.replace(/^.*?:\s*/i, '').trim();
      }
    }
  }
  
  // Don't forget last event
  if (currentEvent && currentEvent.title) {
    events.push({
      title: currentEvent.title,
      description: currentEvent.description || null,
      event_date: currentEvent.event_date || null,
      event_time: currentEvent.event_time || null,
      location: currentEvent.location || null,
      event_type: currentEvent.event_type || 'training',
      registration_url: currentEvent.registration_url || null,
      source_url: sourceUrl,
      is_empathy_training: currentEvent.is_empathy_training || false,
    });
  }
  
  return events;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const allEvents: TrainingEvent[] = [];
    const errors: string[] = [];

    // Scrape each training URL
    for (const source of TRAINING_URLS) {
      console.log(`Processing: ${source.name}`);
      
      const markdown = await scrapeWithFirecrawl(source.url);
      
      if (markdown) {
        const events = parseTrainingEvents(markdown, source.url);
        allEvents.push(...events);
        console.log(`Found ${events.length} events from ${source.name}`);
      } else {
        errors.push(`Failed to scrape: ${source.name}`);
      }
      
      // Rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Store events in database
    let inserted = 0;
    let updated = 0;

    for (const event of allEvents) {
      if (!event.title) continue;
      
      const { data, error } = await supabase
        .from("dodd_training_events")
        .upsert(
          {
            title: event.title,
            description: event.description,
            event_date: event.event_date,
            event_time: event.event_time,
            location: event.location,
            event_type: event.event_type,
            registration_url: event.registration_url,
            source_url: event.source_url,
            is_empathy_training: event.is_empathy_training,
          },
          { 
            onConflict: "title,event_date,source_url",
            ignoreDuplicates: false 
          }
        )
        .select();

      if (error) {
        console.error(`Error storing event "${event.title}":`, error);
        errors.push(`Storage error: ${event.title}`);
      } else if (data) {
        inserted++;
      }
    }

    // Also store in dodd_content for general reference
    await supabase
      .from("dodd_content")
      .upsert(
        {
          url: "https://dodd.ohio.gov/training/training",
          title: "DODD Training Calendar",
          content: `Scraped ${allEvents.length} training events. ${allEvents.filter(e => e.is_empathy_training).length} empathy training events identified.`,
          category: "training",
          last_scraped: new Date().toISOString(),
        },
        { onConflict: "url" }
      );

    return new Response(
      JSON.stringify({
        success: true,
        total_events: allEvents.length,
        empathy_events: allEvents.filter(e => e.is_empathy_training).length,
        stored: inserted,
        errors: errors,
        message: `Scraped ${allEvents.length} training events (${allEvents.filter(e => e.is_empathy_training).length} empathy). ${errors.length} errors.`,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error) {
    console.error("Error in scrape-dodd-training function:", error);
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

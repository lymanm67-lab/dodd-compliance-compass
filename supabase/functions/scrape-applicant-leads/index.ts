import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ScrapedLead {
  source_url: string;
  source_site: string;
  candidate_name?: string;
  headline?: string;
  location?: string;
  zip_code?: string;
  years_experience?: number;
  certifications?: string[];
  fit_score?: number;
  fit_reasoning?: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userErr } = await userClient.auth.getUser();
    if (userErr || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verify admin role
    const { data: roleData } = await userClient
      .from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle();
    if (!roleData) {
      return new Response(JSON.stringify({ error: 'Admin role required' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const {
      zipCode,
      keyword = 'direct support professional',
      synonyms = [],
      roleKey = null,
      radius = 25,
      limit = 10,
    } = await req.json();
    if (!zipCode || !/^\d{5}$/.test(zipCode)) {
      return new Response(JSON.stringify({ error: 'Valid 5-digit ZIP required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const firecrawlKey = Deno.env.get('FIRECRAWL_API_KEY');
    const lovableKey = Deno.env.get('LOVABLE_API_KEY');
    if (!firecrawlKey) {
      return new Response(JSON.stringify({ error: 'Firecrawl not configured' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Build keyword variants — primary + up to 4 synonyms
    const keywordVariants = [keyword, ...(Array.isArray(synonyms) ? synonyms : [])]
      .filter(Boolean)
      .slice(0, 5);

    const allResults: any[] = [];
    const perVariantLimit = Math.max(2, Math.ceil(limit / keywordVariants.length));

    for (const kw of keywordVariants) {
      const searchQuery = `"${kw}" jobs near ${zipCode} site:indeed.com OR site:ziprecruiter.com OR site:simplyhired.com`;
      console.log('Searching:', searchQuery);

      const searchRes = await fetch('https://api.firecrawl.dev/v2/search', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${firecrawlKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: searchQuery,
          limit: Math.min(perVariantLimit, 10),
          scrapeOptions: { formats: ['markdown'] },
        }),
      });

      const searchData = await searchRes.json();
      if (!searchRes.ok) {
        console.error('Firecrawl error for variant', kw, ':', searchData);
        continue; // skip this variant, try next
      }
      const variantResults = searchData.data?.web || searchData.data || [];
      allResults.push(...variantResults);
    }

    // Deduplicate by URL
    const seen = new Set<string>();
    const results = allResults.filter((r) => {
      const u = r.url || r.link;
      if (!u || seen.has(u)) return false;
      seen.add(u);
      return true;
    }).slice(0, limit);

    console.log(`Found ${results.length} unique results across ${keywordVariants.length} variants`);

    // Use Lovable AI to score & extract
    const leads: ScrapedLead[] = [];
    for (const r of results.slice(0, limit)) {
      const url = r.url || r.link;
      if (!url) continue;
      const site = url.includes('indeed.com') ? 'Indeed'
        : url.includes('ziprecruiter.com') ? 'ZipRecruiter'
        : url.includes('simplyhired.com') ? 'SimplyHired'
        : new URL(url).hostname;

      let lead: ScrapedLead = {
        source_url: url,
        source_site: site,
        headline: r.title,
        fit_score: 50,
        fit_reasoning: r.description || 'Unscored',
      };

      if (lovableKey && r.markdown) {
        try {
          const aiRes = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${lovableKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model: 'google/gemini-2.5-flash',
              messages: [
                { role: 'system', content: 'You score DSP/caregiver job posts for relevance to an Ohio DODD HCBS agency. Return JSON only.' },
                { role: 'user', content: `Extract candidate fit for a DSP role in ZIP ${zipCode}. Page:\n\n${(r.markdown || '').slice(0, 3000)}\n\nReturn JSON: {"location":"city, state","years_experience":number_or_null,"certifications":["CPR","First Aid","STNA"],"fit_score":0-100,"fit_reasoning":"1-2 sentences"}` },
              ],
              response_format: { type: 'json_object' },
            }),
          });
          if (aiRes.ok) {
            const aiData = await aiRes.json();
            const parsed = JSON.parse(aiData.choices[0].message.content);
            lead = { ...lead, ...parsed, source_url: url, source_site: site };
          }
        } catch (e) {
          console.error('AI scoring failed for', url, e);
        }
      }
      leads.push(lead);
    }

    // Standard 8-item compliance packet auto-attached to every new lead
    const standardChecklist = {
      "BCI/FBI Background Check": false,
      "Ohio Abuser Registry Check": false,
      "OIG/SAM Exclusion Check": false,
      "I-9 Employment Eligibility": false,
      "W-4 Tax Withholding": false,
      "TB Test": false,
      "CPR/First Aid Certification": false,
      "Abuse/Neglect Recognition Training": false,
    };

    // Insert via service role (RLS still requires admin, already verified)
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);
    const inserted: any[] = [];
    for (const lead of leads) {
      const { data, error } = await adminClient.from('applicant_leads').upsert({
        ...lead,
        zip_code: zipCode,
        search_query: keyword,
        search_zip: zipCode,
        role_key: roleKey,
        lifecycle_stage: 'sourced',
        checklist: standardChecklist,
        created_by: user.id,
      }, { onConflict: 'source_url' }).select().maybeSingle();
      if (error) console.error('Insert error:', error);
      if (data) inserted.push(data);
    }

    return new Response(JSON.stringify({ success: true, count: inserted.length, leads: inserted }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('scrape-applicant-leads error:', err);
    const msg = err instanceof Error ? err.message : 'Unknown error';
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

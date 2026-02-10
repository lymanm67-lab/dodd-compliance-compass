const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const PROVIDER_SERVICE_URL = 'https://maps.ohio.gov/arcgis/rest/services/Hosted/AllProviderDataProd23/FeatureServer/0';

interface ProviderRecord {
  providername: string;
  sitecontactname: string | null;
  sitecontacttype: string | null;
  siteemailaddress: string | null;
  sitephonenumber: string | null;
  phonenumber: number | null;
  city: string | null;
  county: string | null;
  state: string | null;
  servicename: string | null;
  sitedescription: string | null;
  addressline1: string | null;
  zipcode: string | null;
}

interface MappedContact {
  email: string;
  first_name: string;
  last_name: string;
  company: string;
  phone: string;
  city: string;
  state: string;
  tags: string[];
  source: string;
}

function parseContactName(raw: string | null): { first: string; last: string } {
  if (!raw) return { first: '', last: '' };
  // Format is typically "LAST, FIRST" or "FIRST LAST"
  const cleaned = raw.trim();
  if (cleaned.includes(',')) {
    const [last, first] = cleaned.split(',').map(s => s.trim());
    return {
      first: titleCase(first || ''),
      last: titleCase(last || ''),
    };
  }
  const parts = cleaned.split(/\s+/);
  return {
    first: titleCase(parts[0] || ''),
    last: titleCase(parts.slice(1).join(' ') || ''),
  };
}

function titleCase(s: string): string {
  return s.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

function formatPhone(phone: string | number | null): string {
  if (!phone) return '';
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return digits;
}

function mapToContact(record: ProviderRecord): MappedContact | null {
  const email = (record.siteemailaddress || '').trim().toLowerCase();
  if (!email || !email.includes('@')) return null;

  const { first, last } = parseContactName(record.sitecontactname);
  const phone = formatPhone(record.sitephonenumber || record.phonenumber);

  const tags: string[] = [];
  if (record.sitecontacttype) tags.push(record.sitecontacttype);
  if (record.sitedescription) tags.push(record.sitedescription);
  if (record.servicename) tags.push(record.servicename);

  return {
    email,
    first_name: first,
    last_name: last,
    company: titleCase(record.providername || ''),
    phone,
    city: titleCase(record.city || ''),
    state: record.state || 'OH',
    tags: [...new Set(tags.filter(Boolean))],
    source: 'dodd-scraper',
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { county } = await req.json();

    const where = county ? `county = '${county.toUpperCase()}'` : '1=1';
    const allFeatures: ProviderRecord[] = [];
    let offset = 0;
    const pageSize = 1000;
    let hasMore = true;

    while (hasMore) {
      const queryUrl = `${PROVIDER_SERVICE_URL}/query?where=${encodeURIComponent(where)}&outFields=providername,sitecontactname,sitecontacttype,siteemailaddress,sitephonenumber,phonenumber,city,county,state,servicename,sitedescription,addressline1,zipcode&returnGeometry=false&f=json&resultOffset=${offset}&resultRecordCount=${pageSize}`;

      console.log(`Fetching offset ${offset}...`);
      const resp = await fetch(queryUrl);
      const data = await resp.json();

      const features = (data.features || []).map((f: { attributes: ProviderRecord }) => f.attributes);
      allFeatures.push(...features);

      hasMore = data.exceededTransferLimit === true;
      offset += pageSize;

      // Safety limit
      if (offset > 50000) break;
    }

    console.log(`Total raw records: ${allFeatures.length}`);

    // Map to contacts and filter out those without email
    const mapped = allFeatures.map(mapToContact).filter(Boolean) as MappedContact[];

    // Deduplicate by email (keep richest record) and company name
    const byEmail = new Map<string, MappedContact>();
    const byCompany = new Map<string, string>(); // company -> first email seen

    for (const contact of mapped) {
      const emailKey = contact.email.toLowerCase();
      const companyKey = contact.company.toLowerCase().trim();

      // Check email dedup
      if (byEmail.has(emailKey)) {
        // Merge tags
        const existing = byEmail.get(emailKey)!;
        existing.tags = [...new Set([...existing.tags, ...contact.tags])];
        continue;
      }

      // Check company dedup (if same company name exists, merge into that)
      if (companyKey && byCompany.has(companyKey)) {
        const existingEmail = byCompany.get(companyKey)!;
        const existing = byEmail.get(existingEmail);
        if (existing) {
          existing.tags = [...new Set([...existing.tags, ...contact.tags])];
          continue;
        }
      }

      byEmail.set(emailKey, contact);
      if (companyKey) {
        byCompany.set(companyKey, emailKey);
      }
    }

    const deduplicated = Array.from(byEmail.values());
    console.log(`Deduplicated contacts: ${deduplicated.length}`);

    return new Response(
      JSON.stringify({
        success: true,
        contacts: deduplicated,
        stats: {
          totalRaw: allFeatures.length,
          withEmail: mapped.length,
          afterDedup: deduplicated.length,
          duplicatesRemoved: mapped.length - deduplicated.length,
        },
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error scraping DODD providers:', error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

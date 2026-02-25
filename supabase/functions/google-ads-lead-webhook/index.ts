import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate Google Ads webhook key
    const url = new URL(req.url);
    const key = url.searchParams.get('key');
    const expectedKey = Deno.env.get('GOOGLE_ADS_WEBHOOK_KEY');
    
    if (expectedKey && key !== expectedKey) {
      return new Response(JSON.stringify({ error: 'Invalid key' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    console.log('Google Ads lead received:', JSON.stringify(body));

    // Extract lead data from Google Ads format
    const leadData = body.lead_form_submission || body;
    
    // Google Ads sends column_data as an array of {column_id, string_value}
    const columnData = leadData.column_data || [];
    const getValue = (columnId: string) => {
      const col = columnData.find((c: any) => 
        c.column_id === columnId || c.column_name?.toLowerCase() === columnId.toLowerCase()
      );
      return col?.string_value || col?.value || null;
    };

    const fullName = getValue('FULL_NAME') || getValue('full_name') || body.name || '';
    const email = getValue('EMAIL') || getValue('email') || body.email || '';
    const phone = getValue('PHONE_NUMBER') || getValue('phone') || body.phone || '';

    // Split name
    const nameParts = fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Insert into leads table
    const { data, error } = await supabase
      .from('leads')
      .insert({
        first_name: firstName.substring(0, 200),
        last_name: lastName.substring(0, 200),
        email: email.substring(0, 320),
        phone: phone || null,
        source: 'google_ads',
        status: 'new',
        description: `Google Ads Lead Form submission. Campaign: ${leadData.campaign_id || body.campaign_id || 'unknown'}`,
      })
      .select('id')
      .single();

    if (error) {
      console.error('Failed to insert lead:', error);
      return new Response(JSON.stringify({ error: 'Failed to store lead' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Lead stored successfully:', data.id);

    return new Response(JSON.stringify({ success: true, id: data.id }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Webhook error:', err);
    return new Response(JSON.stringify({ error: 'Internal error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

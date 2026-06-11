// Triggered by DB after insert into pause_webinar_registrations.
// Sends an admin notification email to Dr. Lyman + info@focuseddriven.com.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'

const ADMIN_TO = ['lymanm67@gmail.com', 'info@focuseddriven.com']

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const payload = await req.json().catch(() => ({}))
    const reg = payload.record ?? payload // supports both pg_net trigger and direct calls
    if (!reg?.id || !reg?.email) {
      return new Response(JSON.stringify({ error: 'missing registration data' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const { count } = await supabase
      .from('pause_webinar_registrations')
      .select('id', { count: 'exact', head: true })

    const templateData = {
      firstName: reg.first_name,
      lastName: reg.last_name,
      email: reg.email,
      phone: reg.phone,
      providerType: reg.provider_type,
      currentStatus: reg.current_status,
      county: reg.county,
      currentlyCertified: reg.currently_certified,
      biggestConcern: reg.biggest_concern,
      wantsReadinessCall: !!reg.wants_readiness_call,
      totalRegistrations: count ?? undefined,
    }

    const results = await Promise.all(ADMIN_TO.map((to) =>
      supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'webinar-registration-notify',
          recipientEmail: to,
          idempotencyKey: `webinar-reg-notify-${reg.id}-${to}`,
          templateData,
        },
      })
    ))

    return new Response(JSON.stringify({ ok: true, sent: results.length }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    console.error('notify-webinar-registration error', e)
    return new Response(JSON.stringify({ error: String(e?.message ?? e) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

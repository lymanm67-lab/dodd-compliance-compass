import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { z } from 'npm:zod@3.23.8'

const schema = z.object({
  series_id: z.string().uuid(),
  first_name: z.string().trim().min(1).max(100),
  last_name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(50).optional().or(z.literal('')),
  audience_type: z.string().trim().min(1).max(200),
  registration_type: z.enum(['single', 'full_series']),
  session_ids: z.array(z.string().uuid()).max(20).default([]),
  sms_opt_in: z.boolean().optional().default(false),
  website: z.string().max(0).optional().or(z.literal('')), // honeypot
  utm_source: z.string().max(200).optional(),
  utm_medium: z.string().max(200).optional(),
  utm_campaign: z.string().max(200).optional(),
})

function toE164(raw: string): string | null {
  const digits = raw.replace(/[^\d]/g, '')
  if (digits.length === 10) return `+1${digits}`
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`
  if (digits.length >= 8 && digits.length <= 15) return `+${digits}`
  return null
}

async function sendSms(to: string, body: string) {
  const lovableKey = Deno.env.get('LOVABLE_API_KEY')
  const twilioKey = Deno.env.get('TWILIO_API_KEY')
  if (!lovableKey || !twilioKey) {
    console.warn('SMS skipped: missing Twilio gateway credentials')
    return
  }
  const res = await fetch('https://connector-gateway.lovable.dev/twilio/Messages.json', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      'X-Connection-Api-Key': twilioKey,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ To: to, Body: body }),
  })
  const data = await res.json()
  if (!res.ok) {
    console.error('Twilio SMS error', res.status, data)
    throw new Error(`Twilio ${res.status}`)
  }
  return data
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: parsed.error.flatten() }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    if (parsed.data.website) {
      // honeypot — pretend success
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    const d = parsed.data
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const smsPhone = d.sms_opt_in && d.phone ? toE164(d.phone) : null
    const smsOptIn = !!(d.sms_opt_in && smsPhone)

    const { data: reg, error } = await supabase
      .from('webinar_series_registrations')
      .insert({
        series_id: d.series_id,
        first_name: d.first_name,
        last_name: d.last_name,
        email: d.email.toLowerCase(),
        phone: d.phone || null,
        audience_type: d.audience_type,
        registration_type: d.registration_type,
        session_ids: d.session_ids,
        sms_opt_in: smsOptIn,
        sms_consent_at: smsOptIn ? new Date().toISOString() : null,
        sms_phone: smsPhone,
        utm_source: d.utm_source ?? null,
        utm_medium: d.utm_medium ?? null,
        utm_campaign: d.utm_campaign ?? null,
        source: 'funded-and-ready-page',
      })
      .select()
      .single()
    if (error) throw error

    // Confirmation SMS (best-effort)
    if (smsOptIn && smsPhone) {
      try {
        await sendSms(
          smsPhone,
          `FocusOS: You're registered for Funded & Ready. We'll text 24h + 1h before each session. Reply STOP to opt out.`,
        )
      } catch (e) {
        console.error('confirmation SMS failed', e)
      }
    }

    // Fetch sessions for email context
    const { data: sess } = await supabase
      .from('webinar_sessions')
      .select('id, session_number, scheduled_at, title, focus_area')
      .eq('series_id', d.series_id)
      .order('scheduled_at', { ascending: true })

    const selected = (sess ?? []).filter((s: any) =>
      d.registration_type === 'full_series' ? true : d.session_ids.includes(s.id),
    )

    // Confirmation email (best-effort)
    try {
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'funded-ready-registration-confirmation',
          recipientEmail: d.email,
          idempotencyKey: `funded-ready-confirm-${reg.id}`,
          templateData: {
            firstName: d.first_name,
            registrationType: d.registration_type,
            sessions: selected.map((s: any) => ({
              date: new Date(s.scheduled_at).toLocaleDateString('en-US', {
                weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
              }),
              time: new Date(s.scheduled_at).toLocaleTimeString('en-US', {
                hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
              }),
              title: s.title,
              focus: s.focus_area,
            })),
          },
        },
      })
    } catch (e) {
      console.error('confirm email failed', e)
    }

    // Admin notify
    try {
      for (const to of ['lymanm67@gmail.com', 'info@focuseddriven.com']) {
        await supabase.functions.invoke('send-transactional-email', {
          body: {
            templateName: 'funded-ready-admin-registration-notify',
            recipientEmail: to,
            idempotencyKey: `funded-ready-admin-${reg.id}-${to}`,
            templateData: {
              firstName: d.first_name,
              lastName: d.last_name,
              email: d.email,
              phone: d.phone,
              audienceType: d.audience_type,
              registrationType: d.registration_type,
              sessionCount: selected.length,
            },
          },
        })
      }
    } catch (e) {
      console.error('admin notify failed', e)
    }

    return new Response(JSON.stringify({ ok: true, id: reg.id }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e: any) {
    console.error('funded-and-ready-register error', e)
    return new Response(JSON.stringify({ error: String(e?.message ?? e) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

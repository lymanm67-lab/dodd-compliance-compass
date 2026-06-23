// Scheduled function: sends 24h + 1h email + SMS reminders for Funded and Ready
// webinar sessions. Idempotent via webinar_reminder_sends unique constraint.
// Designed to be cron-invoked every ~10 minutes; uses a +/- window to catch each session once.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'

const SERIES_SLUG = 'funded-and-ready'

function toE164(raw: string): string | null {
  const digits = (raw || '').replace(/[^\d]/g, '')
  if (digits.length === 10) return `+1${digits}`
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`
  if (digits.length >= 8 && digits.length <= 15) return `+${digits}`
  return null
}

async function sendSms(to: string, body: string) {
  const lovableKey = Deno.env.get('LOVABLE_API_KEY')
  const twilioKey = Deno.env.get('TWILIO_API_KEY')
  if (!lovableKey || !twilioKey) throw new Error('missing twilio gateway creds')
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
  if (!res.ok) throw new Error(`twilio ${res.status} ${JSON.stringify(data)}`)
  return data
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  try {
    const url = new URL(req.url)
    const dryRun = url.searchParams.get('dry') === '1'

    // Find sessions in the 24h or 1h reminder windows (+/- 10 min)
    const now = Date.now()
    const windows = [
      { kind: '24h' as const, center: now + 24 * 3600_000, label: 'Tomorrow' },
      { kind: '1h'  as const, center: now + 1  * 3600_000, label: 'In 1 hour' },
    ]
    const slackMs = 10 * 60_000

    const { data: series } = await supabase
      .from('webinar_series').select('id').eq('slug', SERIES_SLUG).maybeSingle()
    if (!series) return new Response(JSON.stringify({ ok: true, skipped: 'no series' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

    const summary: Record<string, any> = { windows: [] }

    for (const w of windows) {
      const lo = new Date(w.center - slackMs).toISOString()
      const hi = new Date(w.center + slackMs).toISOString()

      const { data: sessions } = await supabase
        .from('webinar_sessions')
        .select('id, title, scheduled_at, focus_area, zoom_url')
        .eq('series_id', series.id)
        .gte('scheduled_at', lo)
        .lte('scheduled_at', hi)

      const winSummary: any = { kind: w.kind, sessions: [] }

      for (const s of sessions ?? []) {
        // Eligible regs: full_series OR session_ids contains s.id
        const { data: regs } = await supabase
          .from('webinar_series_registrations')
          .select('id, email, first_name, sms_phone, sms_opt_in, registration_type, session_ids')
          .eq('series_id', series.id)

        const eligible = (regs ?? []).filter((r: any) =>
          r.registration_type === 'full_series' ||
          (Array.isArray(r.session_ids) && r.session_ids.includes(s.id))
        )

        // Already-sent lookups
        const { data: sentRows } = await supabase
          .from('webinar_reminder_sends')
          .select('registration_id, channel')
          .eq('session_id', s.id)
          .eq('window_kind', w.kind)
        const sentKey = new Set((sentRows ?? []).map((r: any) => `${r.registration_id}:${r.channel}`))

        const dateLabel = new Date(s.scheduled_at).toLocaleDateString('en-US', {
          weekday: 'long', month: 'long', day: 'numeric',
        })
        const timeLabel = new Date(s.scheduled_at).toLocaleTimeString('en-US', {
          hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
        })

        let emailsSent = 0, smsSent = 0, errors = 0

        for (const r of eligible) {
          // Email
          if (r.email && !sentKey.has(`${r.id}:email`)) {
            if (!dryRun) {
              try {
                await supabase.functions.invoke('send-transactional-email', {
                  body: {
                    templateName: 'funded-ready-reminder',
                    recipientEmail: r.email,
                    idempotencyKey: `funded-ready-${w.kind}-${s.id}-${r.id}`,
                    templateData: {
                      firstName: r.first_name,
                      sessionTitle: s.title,
                      sessionDate: dateLabel,
                      sessionTime: timeLabel,
                      joinUrl: s.zoom_url,
                      windowLabel: w.label,
                    },
                  },
                })
                await supabase.from('webinar_reminder_sends').insert({
                  registration_id: r.id, session_id: s.id, window_kind: w.kind, channel: 'email',
                })
                emailsSent++
              } catch (e) { errors++; console.error('email err', r.email, e) }
            } else emailsSent++
          }

          // SMS
          if (r.sms_opt_in && r.sms_phone && !sentKey.has(`${r.id}:sms`)) {
            const to = toE164(r.sms_phone)
            if (to) {
              const body = `FocusOS: ${w.label} — "${s.title}" at ${timeLabel}. ${s.zoom_url ?? ''} Reply STOP to opt out.`.trim()
              if (!dryRun) {
                try {
                  await sendSms(to, body)
                  await supabase.from('webinar_reminder_sends').insert({
                    registration_id: r.id, session_id: s.id, window_kind: w.kind, channel: 'sms',
                  })
                  smsSent++
                } catch (e) { errors++; console.error('sms err', to, e) }
              } else smsSent++
            }
          }
        }

        winSummary.sessions.push({
          id: s.id, title: s.title, scheduled_at: s.scheduled_at,
          eligible: eligible.length, emailsSent, smsSent, errors,
        })
      }

      summary.windows.push(winSummary)
    }

    return new Response(JSON.stringify({ ok: true, dryRun, ...summary }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e: any) {
    console.error('funded-and-ready-reminders error', e)
    return new Response(JSON.stringify({ error: String(e?.message ?? e) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

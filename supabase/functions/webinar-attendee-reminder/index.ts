// Sends reminders to people already in pause_webinar_registrations.
// Variants: dayBefore | eveningBefore | morningOf | oneHour
// Idempotency-keyed by variant + send date + registration id.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'

const WEBINAR_DATE = new Date('2026-06-23T15:00:00Z') // 11 AM EDT
const DEFAULT_JOIN_URL = 'https://focusosapp.com/webinars/dodd-pause-readiness'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const url = new URL(req.url)
    const dryRun = url.searchParams.get('dry') === '1'
    const variant = url.searchParams.get('variant') || 'dayBefore'
    const joinUrl = url.searchParams.get('joinUrl') || DEFAULT_JOIN_URL

    const subjectMap: Record<string, string> = {
      dayBefore:     "✅ You're in — DODD Pause Readiness webinar tomorrow at 11 AM EST",
      eveningBefore: "🔔 Tomorrow morning at 11 AM EST — DODD Pause Readiness webinar",
      morningOf:     "📣 Today at 11 AM EST — your DODD Pause Readiness webinar",
      oneHour:       "🚨 Starting in 1 hour — DODD Pause Readiness webinar",
    }
    const urgencyMap: Record<string, string> = {
      dayBefore:     "You're registered — webinar is tomorrow",
      eveningBefore: "You're registered — webinar is tomorrow morning",
      morningOf:     "You're registered — webinar is today at 11 AM EST",
      oneHour:       "Starting in 1 hour",
    }
    const headlineMap: Record<string, string> = {
      dayBefore:     'See you tomorrow at 11 AM EST.',
      eveningBefore: 'See you in the morning — 11 AM EST sharp.',
      morningOf:     "It's today — we go live at 11 AM EST.",
      oneHour:       'We start in 1 hour. Join when ready.',
    }
    const bodyMap: Record<string, string> = {
      dayBefore:     "Thanks for registering. The DODD Provider Pause Readiness webinar goes live tomorrow, Tuesday June 23 at 11:00 AM EST. Bookmark this email — you'll use the button below to join.",
      eveningBefore: "Quick reminder: the webinar is tomorrow morning at 11:00 AM EST. Bookmark this email so you can find the join link fast in the morning.",
      morningOf:     "It's webinar day. We go live at 11:00 AM EST. Use the button below at start time to join.",
      oneHour:       "We're 1 hour out from going live. Grab a coffee, find a quiet spot, and click the button below at 11:00 AM EST.",
    }

    // Stop sending 6 hours after webinar ends
    if (new Date() > new Date(WEBINAR_DATE.getTime() + 6 * 60 * 60 * 1000)) {
      return new Response(JSON.stringify({ ok: true, skipped: 'after webinar' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (!subjectMap[variant]) {
      return new Response(JSON.stringify({ error: `invalid variant: ${variant}` }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const { data: regs, error: regErr } = await supabase
      .from('pause_webinar_registrations')
      .select('id, email, first_name')
      .not('email', 'is', null)
    if (regErr) throw regErr

    // Dedupe by lowercased email
    const seen = new Set<string>()
    let targets = (regs ?? []).filter((r: any) => {
      const e = (r.email || '').toLowerCase()
      if (!e || seen.has(e)) return false
      seen.add(e)
      return true
    })

    // Self-dedup: skip recipients we already sent/queued this variant to today
    const today = new Date().toISOString().slice(0, 10)
    const { data: alreadyLogged } = await supabase
      .from('email_send_log')
      .select('recipient_email, status')
      .eq('template_name', 'webinar-pause-attendee-reminder')
      .gte('created_at', `${today}T00:00:00Z`)
      .in('status', ['pending', 'sent', 'suppressed'])
    const alreadySet = new Set(
      (alreadyLogged ?? []).map((r: any) => (r.recipient_email || '').toLowerCase()).filter(Boolean)
    )
    const skipped = targets.filter((r: any) => alreadySet.has((r.email || '').toLowerCase())).length
    targets = targets.filter((r: any) => !alreadySet.has((r.email || '').toLowerCase()))

    if (dryRun) {
      return new Response(JSON.stringify({ ok: true, variant, eligible: targets.length, skippedAlreadySent: skipped }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }


    const today = new Date().toISOString().slice(0, 10)
    let sent = 0, errors = 0

    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

    const sendOne = async (r: any) => {
      return supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'webinar-pause-attendee-reminder',
          recipientEmail: r.email,
          idempotencyKey: `webinar-attendee-${variant}-${today}-${r.id}`,
          templateData: {
            name: r.first_name || undefined,
            joinUrl,
            subject: subjectMap[variant],
            urgencyLine: urgencyMap[variant],
            headline: r.first_name
              ? `${r.first_name}, ${headlineMap[variant].toLowerCase()}`
              : headlineMap[variant],
            bodyLine: bodyMap[variant],
          },
        },
      })
    }

    for (const r of targets) {
      let attempt = 0
      while (attempt < 4) {
        try {
          const { error } = await sendOne(r)
          if (!error) { sent++; break }
          const ctx: any = (error as any).context
          if (ctx?.name === 'RateLimitError' && ctx?.retryAfterMs) {
            await sleep(Math.min(ctx.retryAfterMs + 250, 35000))
            attempt++
            continue
          }
          errors++; console.error('send err', r.email, error); break
        } catch (e: any) {
          const ctx: any = e?.context
          if (ctx?.name === 'RateLimitError' && ctx?.retryAfterMs) {
            await sleep(Math.min(ctx.retryAfterMs + 250, 35000))
            attempt++
            continue
          }
          errors++; console.error('invoke err', r.email, e); break
        }
      }
      await sleep(150)
    }


    return new Response(JSON.stringify({ ok: true, variant, eligible: targets.length, sent, errors }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    console.error('webinar-attendee-reminder error', e)
    return new Response(JSON.stringify({ error: String((e as any)?.message ?? e) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

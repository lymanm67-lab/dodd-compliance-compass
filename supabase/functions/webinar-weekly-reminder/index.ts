// Sends a short reminder to email_contacts who haven't registered for the webinar.
// Idempotency key includes the send date so re-runs don't double-send the same day.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'

const WEBINAR_DATE = new Date('2026-06-23T15:00:00Z') // 11am EST

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const url = new URL(req.url)
    const dryRun = url.searchParams.get('dry') === '1'
    const variant = url.searchParams.get('variant') || 'monday' // 'monday' | 'eveningBefore' | 'dayof'

    const subjectMap: Record<string, string> = {
      monday:        '⏰ Tomorrow — free DODD Pause Readiness training, June 23 at 11 AM EST',
      eveningBefore: '🔔 Last call — DODD Pause Readiness webinar tomorrow at 11 AM EST',
      dayof:         '🚨 Today at 11 AM EST — DODD Pause Readiness webinar',
    }
    const urgencyMap: Record<string, string> = {
      monday:        'Reminder — webinar is tomorrow, June 23',
      eveningBefore: 'Last call — webinar is tomorrow morning',
      dayof:         'Happening today at 11:00 AM EST',
    }
    const headlineMap: Record<string, string> = {
      monday:        'Your seat is still open for tomorrow.',
      eveningBefore: "Last chance to register before tomorrow morning.",
      dayof:         "It's today — join us live at 11 AM EST.",
    }

    // Don't send after the webinar
    if (new Date() > new Date(WEBINAR_DATE.getTime() + 6 * 60 * 60 * 1000)) {
      return new Response(JSON.stringify({ ok: true, skipped: 'after webinar' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    // Pull subscribed contacts
    const { data: contacts, error: contactsErr } = await supabase
      .from('email_contacts')
      .select('id, email, first_name')
      .eq('subscribed', true)
      .not('email', 'is', null)

    if (contactsErr) throw contactsErr

    // Pull already-registered emails
    const { data: registered, error: regErr } = await supabase
      .from('pause_webinar_registrations')
      .select('email')
    if (regErr) throw regErr

    const registeredSet = new Set(
      (registered ?? []).map((r: any) => (r.email || '').toLowerCase()).filter(Boolean)
    )

    let targets = (contacts ?? []).filter(
      (c: any) => c.email && !registeredSet.has(c.email.toLowerCase())
    )

    // Self-dedup: skip recipients we already sent/queued this variant to today
    const today = new Date().toISOString().slice(0, 10)
    const { data: alreadyLogged } = await supabase
      .from('email_send_log')
      .select('recipient_email, status')
      .eq('template_name', 'webinar-pause-reminder')
      .gte('created_at', `${today}T00:00:00Z`)
      .in('status', ['pending', 'sent', 'suppressed'])
    const alreadySet = new Set(
      (alreadyLogged ?? []).map((r: any) => (r.recipient_email || '').toLowerCase()).filter(Boolean)
    )
    const skipped = targets.filter((c: any) => alreadySet.has((c.email || '').toLowerCase())).length
    targets = targets.filter((c: any) => !alreadySet.has((c.email || '').toLowerCase()))

    if (dryRun) {
      return new Response(JSON.stringify({
        ok: true, variant, eligible: targets.length, skippedAlreadySent: skipped, registered: registeredSet.size,
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    let sent = 0, errors = 0


    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

    const sendOne = (c: any) => supabase.functions.invoke('send-transactional-email', {
      body: {
        templateName: 'webinar-pause-reminder',
        recipientEmail: c.email,
        idempotencyKey: `webinar-reminder-${variant}-${today}-${c.id}`,
        templateData: {
          name: c.first_name || undefined,
          subject: subjectMap[variant],
          urgencyLine: urgencyMap[variant],
          headline: c.first_name
            ? `${c.first_name}, ${headlineMap[variant].toLowerCase()}`
            : headlineMap[variant],
        },
      },
    })

    for (const c of targets) {
      let attempt = 0
      while (attempt < 4) {
        try {
          const { error } = await sendOne(c)
          if (!error) { sent++; break }
          const ctx: any = (error as any).context
          if (ctx?.name === 'RateLimitError' && ctx?.retryAfterMs) {
            await sleep(Math.min(ctx.retryAfterMs + 250, 35000))
            attempt++
            continue
          }
          errors++; console.error('send err', c.email, error); break
        } catch (e: any) {
          const ctx: any = e?.context
          if (ctx?.name === 'RateLimitError' && ctx?.retryAfterMs) {
            await sleep(Math.min(ctx.retryAfterMs + 250, 35000))
            attempt++
            continue
          }
          errors++; console.error('invoke err', c.email, e); break
        }
      }
      await sleep(150)
    }

    return new Response(JSON.stringify({ ok: true, variant, eligible: targets.length, sent, errors }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    console.error('webinar-weekly-reminder error', e)
    return new Response(JSON.stringify({ error: String(e?.message ?? e) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

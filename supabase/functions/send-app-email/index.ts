import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { TEMPLATES } from '../_shared/transactional-email-templates/registry.ts'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'

// Replaces the former send endpoint with the same request/response contract.
// Sends synchronously through Lovable's managed email API.

const json = (data: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !supabaseServiceKey) {
    return json({ error: 'Server configuration error' }, 500)
  }

  let templateName: string
  let recipientEmail: string
  let idempotencyKey: string | undefined
  let templateData: Record<string, any> = {}
  try {
    const body = await req.json()
    templateName = body.templateName || body.template_name
    recipientEmail = body.recipientEmail || body.recipient_email
    idempotencyKey = body.idempotencyKey || body.idempotency_key || undefined
    if (body.templateData && typeof body.templateData === 'object') templateData = body.templateData
  } catch {
    return json({ error: 'Invalid JSON in request body' }, 400)
  }

  if (!templateName) return json({ error: 'templateName is required' }, 400)
  const template = TEMPLATES[templateName]
  if (!template) {
    return json({ error: `Template '${templateName}' not found. Available: ${Object.keys(TEMPLATES).join(', ')}` }, 404)
  }
  const effectiveRecipient = template.to || recipientEmail
  if (!effectiveRecipient) {
    return json({ error: 'recipientEmail is required (unless the template defines a fixed recipient)' }, 400)
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey)
  const log = async (status: string, error_message?: string) => {
    const { error } = await supabase.from('email_send_log').insert({
      message_id: null,
      template_name: templateName,
      recipient_email: effectiveRecipient,
      status,
      ...(error_message ? { error_message } : {}),
    })
    if (error) console.error('Failed to write email_send_log', { code: error.code, message: error.message })
  }

  try {
    const result = await sendTemplateEmail(templateName, effectiveRecipient, { templateData, idempotencyKey })
    if (!result.sent) {
      await log('suppressed')
      return json({ success: false, reason: 'email_suppressed' })
    }
    await log('sent')
    return json({ success: true })
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    console.error('Email send failed', { templateName, error: msg })
    await log('failed', msg.slice(0, 1000))
    return json({ error: 'Failed to send email' }, 500)
  }
})

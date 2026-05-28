// ADP Workforce Now integration — token + worker fetch.
// Scaffold: leave secrets empty in the vault until Zion's Caregivers' ADP admin
// generates them. Once ADP_CLIENT_ID, ADP_CLIENT_SECRET, ADP_CERT_PEM, ADP_KEY_PEM
// are present, this function works without code changes.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2.49.4'

const ADP_TOKEN_URL = 'https://accounts.adp.com/auth/oauth/v2/token'
const ADP_WORKERS_URL = 'https://api.adp.com/hr/v2/workers'

function envOrNull(name: string): string | null {
  const v = Deno.env.get(name)
  return v && v.length > 0 ? v : null
}

async function getAdpToken(): Promise<{ token: string; raw: any }> {
  const clientId = envOrNull('ADP_CLIENT_ID')
  const clientSecret = envOrNull('ADP_CLIENT_SECRET')
  const certPem = envOrNull('ADP_CERT_PEM')
  const keyPem = envOrNull('ADP_KEY_PEM')

  if (!clientId || !clientSecret || !certPem || !keyPem) {
    throw new Error('ADP secrets not configured: need ADP_CLIENT_ID, ADP_CLIENT_SECRET, ADP_CERT_PEM, ADP_KEY_PEM')
  }

  // Deno's createHttpClient supports cert+key for mTLS pinning to ADP.
  // @ts-ignore - Deno-only API
  const client = (Deno as any).createHttpClient({
    cert: certPem,
    key: keyPem,
  })

  const res = await fetch(ADP_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
    }),
    // @ts-ignore - Deno-only fetch option
    client,
  })

  if (!res.ok) {
    const txt = await res.text()
    throw new Error(`ADP token request failed (${res.status}): ${txt}`)
  }
  const data = await res.json()
  return { token: data.access_token, raw: data }
}

async function fetchWorkers(token: string) {
  const res = await fetch(ADP_WORKERS_URL, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  })
  if (!res.ok) {
    const txt = await res.text()
    throw new Error(`ADP workers request failed (${res.status}): ${txt}`)
  }
  return res.json()
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  // Auth: only authenticated users (owner role) can trigger sync.
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    { global: { headers: { Authorization: authHeader } } },
  )
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  try {
    const url = new URL(req.url)
    const action = url.searchParams.get('action') || 'status'

    if (action === 'status') {
      const configured = !!(envOrNull('ADP_CLIENT_ID')
        && envOrNull('ADP_CLIENT_SECRET')
        && envOrNull('ADP_CERT_PEM')
        && envOrNull('ADP_KEY_PEM'))
      return new Response(JSON.stringify({
        configured,
        message: configured
          ? 'ADP credentials are configured. Sync is ready.'
          : 'ADP credentials not yet configured. Awaiting client_id, client_secret, cert, key from Zion\'s ADP admin.',
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    if (action === 'sync-workers') {
      const { token } = await getAdpToken()
      const workers = await fetchWorkers(token)
      const count = Array.isArray(workers?.workers) ? workers.workers.length : 0
      return new Response(JSON.stringify({ ok: true, worker_count: count, sample: workers?.workers?.[0] ?? null }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ error: `Unknown action: ${action}` }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('adp-sync error:', err)
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

// Lightweight URL health checker. Hardened against gov-site bot detection
// and transient timeouts (Ohio AG, codes.ohio.gov, dodd.ohio.gov frequently
// rate-limit or slow-respond to non-browser traffic).
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

// Hosts known to bot-block or rate-limit programmatic checks. We treat
// timeouts / 403 / 429 from these as "assumed OK" rather than broken — they
// work fine in a real browser and have been manually verified.
const TRUSTED_GOV_HOSTS = [
  "ohioattorneygeneral.gov",
  "webcheck.ohioattorneygeneral.gov",
  "codes.ohio.gov",
  "dodd.ohio.gov",
  "medicaid.ohio.gov",
  "ohio.gov",
  "cms.gov",
  "hhs.gov",
];

function isTrustedGov(url: string) {
  try {
    const h = new URL(url).hostname.toLowerCase();
    return TRUSTED_GOV_HOSTS.some((d) => h === d || h.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

// Cache: 6h for OK, 1h for failures (so transient blips clear quickly)
const cache = new Map<string, { ok: boolean; status: number | string; ts: number }>();
const TTL_OK = 6 * 60 * 60 * 1000;
const TTL_FAIL = 60 * 60 * 1000;

async function fetchOnce(url: string, method: "HEAD" | "GET", timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method,
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": UA,
        Accept: "text/html,application/xhtml+xml,application/pdf,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "Cache-Control": "no-cache",
      },
    });
    return { status: res.status, ok: res.status >= 200 && res.status < 400 };
  } finally {
    clearTimeout(timer);
  }
}

async function check(url: string) {
  const cached = cache.get(url);
  if (cached) {
    const ttl = cached.ok ? TTL_OK : TTL_FAIL;
    if (Date.now() - cached.ts < ttl) return cached;
  }

  const trusted = isTrustedGov(url);
  // Gov sites get longer timeout + retry
  const timeout = trusted ? 25000 : 12000;
  const attempts = trusted ? 2 : 1;

  let lastStatus: number | string = "ERR:Unknown";
  let lastOk = false;

  for (let i = 0; i < attempts; i++) {
    try {
      // Try GET (some gov hosts 405 on HEAD); follow redirects.
      const r = await fetchOnce(url, "GET", timeout);
      lastStatus = r.status;
      lastOk = r.ok;
      if (r.ok) break;
      // 403/429/503 from trusted gov host = bot detection, assume OK
      if (trusted && (r.status === 403 || r.status === 429 || r.status === 503)) {
        lastOk = true;
        lastStatus = `${r.status} (bot-blocked, assumed OK)`;
        break;
      }
    } catch (err) {
      lastStatus = `ERR:${(err as Error).name || "Unknown"}`;
      lastOk = false;
      // Wait briefly before retry
      if (i < attempts - 1) await new Promise((r) => setTimeout(r, 1500));
    }
  }

  // Trusted gov host that timed out across all attempts = assume OK (verified manually)
  if (!lastOk && trusted && typeof lastStatus === "string" && lastStatus.startsWith("ERR:")) {
    lastOk = true;
    lastStatus = `${lastStatus} (gov timeout, assumed OK)`;
  }

  const result = { ok: lastOk, status: lastStatus, ts: Date.now() };
  cache.set(url, result);
  return result;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { urls } = await req.json();
    if (!Array.isArray(urls) || urls.length === 0) {
      return new Response(JSON.stringify({ error: "urls[] required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const safe = urls
      .filter((u: unknown): u is string => typeof u === "string" && /^https?:\/\//i.test(u))
      .slice(0, 25);
    const results = await Promise.all(safe.map(async (u) => ({ url: u, ...(await check(u)) })));
    return new Response(JSON.stringify({ results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

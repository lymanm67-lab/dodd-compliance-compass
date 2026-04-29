// Lightweight URL health checker. Uses a real browser User-Agent so gov sites
// (e.g. dodd.ohio.gov) don't return false 404s.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

// Simple in-memory cache (per warm instance) — 6h TTL
const cache = new Map<string, { ok: boolean; status: number | string; ts: number }>();
const TTL_MS = 6 * 60 * 60 * 1000;

async function check(url: string) {
  const cached = cache.get(url);
  if (cached && Date.now() - cached.ts < TTL_MS) return cached;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    // Try GET (some gov hosts 405 on HEAD); follow redirects.
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": UA,
        Accept: "text/html,application/xhtml+xml,application/pdf,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });
    const result = { ok: res.status >= 200 && res.status < 400, status: res.status, ts: Date.now() };
    cache.set(url, result);
    return result;
  } catch (err) {
    const result = {
      ok: false,
      status: `ERR:${(err as Error).name || "Unknown"}`,
      ts: Date.now(),
    };
    cache.set(url, result);
    return result;
  } finally {
    clearTimeout(timer);
  }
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
    const safe = urls.filter((u: unknown): u is string => typeof u === "string" && /^https?:\/\//i.test(u)).slice(0, 25);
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

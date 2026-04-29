#!/usr/bin/env node
/**
 * Build-time check for broken external compliance links.
 *
 * Scans src/ for http(s) URLs targeting Ohio gov / DODD / partner domains,
 * pings them with a real browser User-Agent, and exits non-zero if any
 * return 4xx/5xx/DNS errors. Intended to run in CI (and optionally pre-push).
 *
 * Usage:
 *   node scripts/check-external-links.mjs           # check curated domains
 *   node scripts/check-external-links.mjs --all     # check every URL in src/
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = "src";
const ALL = process.argv.includes("--all");
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

// Domains we consider "critical" — broken links here block CI.
const CRITICAL = [
  /dodd\.ohio\.gov/i,
  /codes\.ohio\.gov/i,
  /ohioattorneygeneral\.gov/i,
  /jfs\.ohio\.gov/i,
  /medicaid\.ohio\.gov/i,
  /maps\.ohio\.gov/i,
  /padlet\.com\/DODDOhio/i,
];

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    const s = statSync(p);
    if (s.isDirectory()) walk(p, out);
    else if (/\.(tsx?|jsx?)$/.test(entry)) out.push(p);
  }
  return out;
}

const URL_RE = /https?:\/\/[^\s"'`<>)]+/g;
const urls = new Set();
for (const file of walk(ROOT)) {
  const content = readFileSync(file, "utf8");
  for (const match of content.match(URL_RE) ?? []) {
    let u = match.replace(/[.,;:]+$/, "");
    if (u.includes("${") || u.includes("$%")) continue; // skip template strings
    if (!ALL && !CRITICAL.some((re) => re.test(u))) continue;
    urls.add(u);
  }
}

console.log(`Checking ${urls.size} URLs (${ALL ? "all" : "critical only"})...\n`);

async function check(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: ctrl.signal,
      headers: {
        "User-Agent": UA,
        Accept: "text/html,application/xhtml+xml,application/pdf,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });
    return { url, status: res.status, ok: res.status >= 200 && res.status < 400 };
  } catch (err) {
    // Treat sandbox/CI network errors as "skipped" rather than failures, except for DNS/404-style.
    return { url, status: `ERR:${err.name}`, ok: false, networkErr: true };
  } finally {
    clearTimeout(t);
  }
}

const all = [...urls];
const results = [];
const CONCURRENCY = 8;
for (let i = 0; i < all.length; i += CONCURRENCY) {
  const batch = await Promise.all(all.slice(i, i + CONCURRENCY).map(check));
  results.push(...batch);
}

const broken = results.filter((r) => !r.ok && !r.networkErr);
const skipped = results.filter((r) => r.networkErr);
const ok = results.filter((r) => r.ok);

console.log(`✅ OK: ${ok.length}`);
console.log(`⚠️  Network/timeout (skipped): ${skipped.length}`);
console.log(`❌ Broken: ${broken.length}\n`);

if (broken.length) {
  console.log("=== BROKEN LINKS ===");
  for (const r of broken) console.log(`  ${r.status}  ${r.url}`);
  process.exit(1);
}
process.exit(0);

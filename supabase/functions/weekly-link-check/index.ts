// Weekly DODD/Ohio gov link health check.
// - Pings a curated list of critical links + every URL already tracked in link_health_status
// - Upserts results into link_health_status
// - Emails a summary report to lymanm67@gmail.com
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const REPORT_TO = "lymanm67@gmail.com";

// Curated critical DODD / Ohio gov URLs. ValidatedExternalLink-rendered URLs
// are merged in dynamically from the existing link_health_status table.
const CURATED_LINKS: { url: string; label: string; category: string }[] = [
  { url: "https://dodd.ohio.gov/", label: "DODD Home", category: "DODD" },
  { url: "https://dodd.ohio.gov/forms-and-rules/abuser-registry", label: "DODD Abuser Registry", category: "Registry" },
  { url: "https://www.ohioattorneygeneral.gov/webcheck", label: "Ohio AG WebCheck (BCI/FBI)", category: "Background Check" },
  { url: "https://codes.ohio.gov/ohio-administrative-code/chapter-5123-2", label: "OAC 5123-2 (Provider Certification)", category: "OAC" },
  { url: "https://codes.ohio.gov/ohio-administrative-code/chapter-5123-9", label: "OAC 5123-9 (Waiver Services)", category: "OAC" },
  { url: "https://codes.ohio.gov/ohio-administrative-code/chapter-5123-17", label: "OAC 5123-17 (MUI/UI)", category: "OAC" },
  { url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-4-02", label: "OAC 5123-4-02 (ISP/OTS)", category: "OAC" },
  { url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-08", label: "OAC 5123-2-08 (Cert Standards)", category: "OAC" },
  { url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-09", label: "OAC 5123-2-09 (Compliance Reviews)", category: "OAC" },
  { url: "https://dodd.ohio.gov/forms-and-rules/rules-in-effect", label: "DODD Rules In Effect", category: "DODD" },
  { url: "https://dodd.ohio.gov/about-us/contact-us", label: "DODD Contact", category: "DODD" },
  { url: "https://dodd.ohio.gov/forms-and-rules/forms", label: "DODD Forms", category: "DODD" },
  { url: "https://dodd.ohio.gov/your-county-board", label: "DODD County Boards", category: "DODD" },
  { url: "https://dodd.ohio.gov/about-us/dodd-news", label: "DODD News", category: "DODD" },
  { url: "https://www.sandata.com/", label: "Sandata EVV", category: "EVV" },
  { url: "https://medicaid.ohio.gov/", label: "Ohio Medicaid", category: "Medicaid" },
];

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

async function checkUrl(url: string): Promise<{ ok: boolean; status: number | null; error?: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    // Try HEAD first (cheaper); fall back to GET if HEAD is rejected
    let res = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      headers: { "User-Agent": UA, Accept: "text/html,*/*" },
      signal: controller.signal,
    }).catch(() => null);
    if (!res || res.status === 405 || res.status === 403) {
      res = await fetch(url, {
        method: "GET",
        redirect: "follow",
        headers: { "User-Agent": UA, Accept: "text/html,*/*" },
        signal: controller.signal,
      });
    }
    clearTimeout(timeout);
    return { ok: res.ok, status: res.status };
  } catch (e) {
    clearTimeout(timeout);
    return { ok: false, status: null, error: (e as Error).message };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // Merge curated list with any URLs already tracked (links rendered through ValidatedExternalLink
  // get registered there on first check)
  const { data: tracked } = await supabase
    .from("link_health_status")
    .select("url, label, category");

  const merged = new Map<string, { url: string; label: string; category: string }>();
  for (const l of CURATED_LINKS) merged.set(l.url, l);
  for (const t of tracked ?? []) {
    if (!merged.has(t.url)) {
      merged.set(t.url, {
        url: t.url,
        label: t.label ?? t.url,
        category: t.category ?? "Tracked",
      });
    }
  }

  const items = Array.from(merged.values());
  const broken: { url: string; label: string; category: string; status: number | null; error?: string }[] = [];
  const okCount = { n: 0 };

  // Sequential to be polite to gov sites
  for (const item of items) {
    const result = await checkUrl(item.url);
    if (result.ok) okCount.n++;
    else broken.push({ ...item, status: result.status, error: result.error });

    // Upsert
    const { data: existing } = await supabase
      .from("link_health_status")
      .select("consecutive_failures")
      .eq("url", item.url)
      .maybeSingle();

    const prevFails = existing?.consecutive_failures ?? 0;
    await supabase
      .from("link_health_status")
      .upsert(
        {
          url: item.url,
          label: item.label,
          category: item.category,
          last_status_code: result.status,
          is_ok: result.ok,
          last_error: result.error ?? null,
          last_checked_at: new Date().toISOString(),
          consecutive_failures: result.ok ? 0 : prevFails + 1,
        },
        { onConflict: "url" },
      );
  }

  // Build email
  const total = items.length;
  const brokenRows = broken
    .map(
      (b) =>
        `<tr><td style="padding:6px 10px;border:1px solid #eee">${b.category}</td><td style="padding:6px 10px;border:1px solid #eee">${b.label}</td><td style="padding:6px 10px;border:1px solid #eee"><a href="${b.url}">${b.url}</a></td><td style="padding:6px 10px;border:1px solid #eee">${b.status ?? "ERR"}</td></tr>`,
    )
    .join("");

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:680px;margin:0 auto;padding:24px">
      <h2 style="color:#0f172a;margin:0 0 8px">FocusOS — Weekly DODD Link Health Report</h2>
      <p style="color:#475569;margin:0 0 16px">Run at ${new Date().toUTCString()}</p>
      <div style="display:flex;gap:12px;margin-bottom:20px">
        <div style="flex:1;padding:12px;border-radius:8px;background:#ecfdf5;border:1px solid #a7f3d0">
          <div style="font-size:12px;color:#065f46">OK</div>
          <div style="font-size:24px;font-weight:600;color:#065f46">${okCount.n}</div>
        </div>
        <div style="flex:1;padding:12px;border-radius:8px;background:${broken.length ? "#fef2f2" : "#f1f5f9"};border:1px solid ${broken.length ? "#fecaca" : "#e2e8f0"}">
          <div style="font-size:12px;color:${broken.length ? "#991b1b" : "#475569"}">Broken</div>
          <div style="font-size:24px;font-weight:600;color:${broken.length ? "#991b1b" : "#475569"}">${broken.length}</div>
        </div>
        <div style="flex:1;padding:12px;border-radius:8px;background:#f8fafc;border:1px solid #e2e8f0">
          <div style="font-size:12px;color:#475569">Total</div>
          <div style="font-size:24px;font-weight:600;color:#0f172a">${total}</div>
        </div>
      </div>
      ${
        broken.length
          ? `<h3 style="color:#991b1b;margin:0 0 8px">Broken links</h3>
             <table style="width:100%;border-collapse:collapse;font-size:13px">
               <thead><tr style="background:#f8fafc"><th style="padding:6px 10px;border:1px solid #eee;text-align:left">Category</th><th style="padding:6px 10px;border:1px solid #eee;text-align:left">Label</th><th style="padding:6px 10px;border:1px solid #eee;text-align:left">URL</th><th style="padding:6px 10px;border:1px solid #eee;text-align:left">Status</th></tr></thead>
               <tbody>${brokenRows}</tbody>
             </table>
             <p style="color:#475569;font-size:12px;margin-top:16px">These links are now flagged in the app — users see a "Backup link" badge automatically.</p>`
          : `<p style="color:#065f46;background:#ecfdf5;padding:12px;border-radius:8px;border:1px solid #a7f3d0">All tracked DODD/Ohio gov links are healthy. ✅</p>`
      }
    </div>
  `;

  // Send email via existing transactional pipeline (best effort)
  try {
    await supabase.functions.invoke("send-transactional-email", {
      body: {
        to: REPORT_TO,
        subject: `[FocusOS] Weekly DODD Link Health — ${broken.length} broken / ${total} total`,
        html,
        templateName: "weekly-link-health",
      },
    });
  } catch (e) {
    console.error("Failed to send report email", e);
  }

  return new Response(
    JSON.stringify({ total, ok: okCount.n, broken: broken.length, brokenLinks: broken }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const format = url.searchParams.get("format") || "sitemap";

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: posts, error } = await supabase
      .from("content_drafts")
      .select("slug, title, excerpt, content, meta_description, meta_keywords, target_keyword, published_at, updated_at")
      .eq("content_type", "blog")
      .eq("status", "published")
      .not("slug", "is", null)
      .order("published_at", { ascending: false });

    if (error) {
      console.error("Query error:", error);
      return new Response("Internal error", { status: 500 });
    }

    const baseUrl = "https://focusdrivencompliance.com";

    if (format === "rss") {
      const items = (posts || []).map((p) => `
    <item>
      <title><![CDATA[${p.title}]]></title>
      <link>${baseUrl}/blog/${p.slug}</link>
      <description><![CDATA[${p.meta_description || p.excerpt || ""}]]></description>
      <pubDate>${new Date(p.published_at || p.updated_at).toUTCString()}</pubDate>
      <guid isPermaLink="true">${baseUrl}/blog/${p.slug}</guid>
      ${p.meta_keywords ? `<category>${p.meta_keywords.split(",")[0].trim()}</category>` : ""}
    </item>`).join("");

      const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>FocusOS Blog — Ohio DODD Compliance Insights</title>
    <link>${baseUrl}/blog</link>
    <description>Expert insights on Ohio DODD compliance, provider operations, and industry best practices from FocusOS.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml" />${items}
  </channel>
</rss>`;

      return new Response(rss, {
        headers: { ...corsHeaders, "Content-Type": "application/rss+xml; charset=utf-8" },
      });
    }

    // Default: sitemap XML
    const urls = (posts || []).map((p) => `
  <url>
    <loc>${baseUrl}/blog/${p.slug}</loc>
    <lastmod>${new Date(p.updated_at || p.published_at).toISOString().split("T")[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`).join("");

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/blog</loc>
    <lastmod>${new Date().toISOString().split("T")[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>${urls}
</urlset>`;

    return new Response(sitemap, {
      headers: { ...corsHeaders, "Content-Type": "application/xml; charset=utf-8" },
    });
  } catch (e) {
    console.error("blog-feed error:", e);
    return new Response("Internal error", { status: 500 });
  }
});

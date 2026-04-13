import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

type Specialist = "marketing" | "pr" | "blog" | "seo";

const SPECIALIST_PROMPTS: Record<Specialist, { system: string; task: string }> = {
  marketing: {
    system: `You are the Marketing Specialist AI Employee for FocusOS™, an Ohio DODD compliance platform. You create and send targeted email marketing campaigns to provider audiences. Today is ${new Date().toISOString().split("T")[0]}. You focus on lead nurturing, audience segmentation, and campaign performance.`,
    task: `Create this week's email marketing campaign. Consider seasonal relevance, provider pain points, and compliance deadlines. Generate a compelling subject line, preview text, and a full HTML-ready email body that promotes FocusOS and drives engagement.`,
  },
  pr: {
    system: `You are the PR Specialist AI Employee for FocusOS™, an Ohio DODD compliance platform. You write professional press releases, announcements, and thought leadership pieces. Today is ${new Date().toISOString().split("T")[0]}. You follow AP style and focus on newsworthy angles.`,
    task: `Create a press release or announcement for FocusOS. Consider recent product updates, industry milestones, regulatory changes, or community impact. Make it newsworthy with strong quotes and a clear narrative.`,
  },
  blog: {
    system: `You are the Blog Specialist AI Employee for FocusOS™, an Ohio DODD compliance platform. You write SEO-optimized, in-depth blog articles for Ohio DD providers. Today is ${new Date().toISOString().split("T")[0]}. Your posts are 800-1200 words with proper heading hierarchy, actionable takeaways, and Ohio Administrative Code references.`,
    task: `Write this week's blog post. Pick a trending topic relevant to Ohio DODD providers. Include internal links to: /compliance-snapshot, /first30, /dodd-updates, /dsp-wages, /evv, /billing, /ehr, /training, /pricing. Generate social media posts for LinkedIn, Twitter, and Facebook to promote the article.`,
  },
  seo: {
    system: `You are the SEO Specialist AI Employee for FocusOS™, an Ohio DODD compliance platform. You analyze keyword opportunities, optimize existing content, and develop SEO strategies. Today is ${new Date().toISOString().split("T")[0]}. You focus on long-tail keywords, content gaps, and search intent for Ohio DD provider searches.`,
    task: `Conduct an SEO analysis for FocusOS. Identify 5 keyword opportunities, suggest content optimizations for existing pages, and create a meta-optimized content brief for the next priority piece. Focus on Ohio DODD compliance, HCBS provider operations, and DSP workforce topics.`,
  },
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

  if (!LOVABLE_API_KEY) {
    return new Response(JSON.stringify({ error: "LOVABLE_API_KEY not configured" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  let body: { specialist?: string; trigger?: string } = {};
  try { body = await req.json(); } catch { /* empty body from cron */ }

  const specialist = (body.specialist || "marketing") as Specialist;
  if (!["marketing", "pr", "blog", "seo"].includes(specialist)) {
    return new Response(JSON.stringify({ error: "Invalid specialist type" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Create run record
  const { data: run, error: runErr } = await supabase
    .from("marketing_agent_runs")
    .insert({ status: "running", specialist })
    .select("id")
    .single();

  if (runErr || !run) {
    return new Response(JSON.stringify({ error: "Failed to create run" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const runId = run.id;

  try {
    // Find admin user
    const { data: adminRole } = await supabase
      .from("user_roles").select("user_id").eq("role", "admin").limit(1).single();
    if (!adminRole?.user_id) throw new Error("No admin user found");
    const userId = adminRole.user_id;

    const prompts = SPECIALIST_PROMPTS[specialist];

    // ========== BLOG SPECIALIST ==========
    if (specialist === "blog") {
      const blogRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: prompts.system },
            { role: "user", content: prompts.task },
          ],
          tools: [{
            type: "function",
            function: {
              name: "create_blog",
              description: "Return blog post with social media pack",
              parameters: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  slug: { type: "string" },
                  content: { type: "string" },
                  excerpt: { type: "string" },
                  meta_description: { type: "string" },
                  meta_keywords: { type: "string" },
                  target_keyword: { type: "string" },
                  virality_score: { type: "integer" },
                  trend_reasoning: { type: "string" },
                  internal_links: { type: "array", items: { type: "object", properties: { url: { type: "string" }, anchor_text: { type: "string" } }, required: ["url", "anchor_text"], additionalProperties: false } },
                  social_media_pack: { type: "object", properties: { linkedin: { type: "string" }, twitter: { type: "string" }, facebook: { type: "string" } }, required: ["linkedin", "twitter", "facebook"], additionalProperties: false },
                },
                required: ["title", "slug", "content", "excerpt", "meta_description", "meta_keywords", "target_keyword", "virality_score", "trend_reasoning", "social_media_pack"],
                additionalProperties: false,
              },
            },
          }],
          tool_choice: { type: "function", function: { name: "create_blog" } },
        }),
      });

      if (!blogRes.ok) throw new Error(`Blog generation failed: ${blogRes.status}`);
      const blogData = await blogRes.json();
      const blog = JSON.parse(blogData.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments || "null");
      if (!blog) throw new Error("No blog content generated");

      const { data: blogPost, error: blogErr } = await supabase.from("content_drafts").insert({
        user_id: userId, content_type: "blog", title: blog.title, slug: blog.slug, content: blog.content,
        excerpt: blog.excerpt, meta_description: blog.meta_description, meta_keywords: blog.meta_keywords,
        target_keyword: blog.target_keyword, ai_model: "google/gemini-3-flash-preview",
        ai_prompt: `Blog Specialist: ${blog.title}`, status: "published", published_at: new Date().toISOString(),
        virality_score: blog.virality_score, trend_reasoning: blog.trend_reasoning,
        internal_links: blog.internal_links, social_media_pack: blog.social_media_pack,
      }).select("id").single();

      if (blogErr) throw new Error(`Blog save failed: ${blogErr.message}`);

      await supabase.from("marketing_agent_runs").update({
        status: "completed", completed_at: new Date().toISOString(),
        blog_post_id: blogPost.id, blog_topic: blog.title, social_media_pack: blog.social_media_pack,
      }).eq("id", runId);

      return new Response(JSON.stringify({ success: true, run_id: runId, blog_title: blog.title, blog_id: blogPost.id, social_media_pack: blog.social_media_pack }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ========== PR SPECIALIST ==========
    if (specialist === "pr") {
      const prRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: prompts.system },
            { role: "user", content: prompts.task },
          ],
          tools: [{
            type: "function",
            function: {
              name: "create_press_release",
              description: "Return a press release",
              parameters: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  content: { type: "string" },
                  excerpt: { type: "string" },
                  meta_description: { type: "string" },
                  meta_keywords: { type: "string" },
                  social_media_pack: { type: "object", properties: { linkedin: { type: "string" }, twitter: { type: "string" }, facebook: { type: "string" } }, required: ["linkedin", "twitter", "facebook"], additionalProperties: false },
                },
                required: ["title", "content", "excerpt", "meta_description", "meta_keywords", "social_media_pack"],
                additionalProperties: false,
              },
            },
          }],
          tool_choice: { type: "function", function: { name: "create_press_release" } },
        }),
      });

      if (!prRes.ok) throw new Error(`PR generation failed: ${prRes.status}`);
      const prData = await prRes.json();
      const pr = JSON.parse(prData.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments || "null");
      if (!pr) throw new Error("No PR content generated");

      const { data: prPost, error: prErr } = await supabase.from("content_drafts").insert({
        user_id: userId, content_type: "press_release", title: pr.title, content: pr.content,
        excerpt: pr.excerpt, meta_description: pr.meta_description, meta_keywords: pr.meta_keywords,
        ai_model: "google/gemini-3-flash-preview", ai_prompt: `PR Specialist: ${pr.title}`,
        status: "published", published_at: new Date().toISOString(), social_media_pack: pr.social_media_pack,
      }).select("id").single();

      if (prErr) throw new Error(`PR save failed: ${prErr.message}`);

      await supabase.from("marketing_agent_runs").update({
        status: "completed", completed_at: new Date().toISOString(),
        blog_post_id: prPost.id, blog_topic: pr.title, social_media_pack: pr.social_media_pack,
      }).eq("id", runId);

      return new Response(JSON.stringify({ success: true, run_id: runId, title: pr.title }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ========== SEO SPECIALIST ==========
    if (specialist === "seo") {
      const seoRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: prompts.system },
            { role: "user", content: prompts.task },
          ],
          tools: [{
            type: "function",
            function: {
              name: "seo_analysis",
              description: "Return SEO analysis and recommendations",
              parameters: {
                type: "object",
                properties: {
                  title: { type: "string", description: "Analysis title" },
                  keyword_opportunities: { type: "array", items: { type: "object", properties: { keyword: { type: "string" }, search_intent: { type: "string" }, difficulty: { type: "string" }, priority: { type: "string" } }, required: ["keyword", "search_intent", "difficulty", "priority"], additionalProperties: false } },
                  content_optimizations: { type: "array", items: { type: "object", properties: { page: { type: "string" }, recommendation: { type: "string" } }, required: ["page", "recommendation"], additionalProperties: false } },
                  content_brief: { type: "object", properties: { topic: { type: "string" }, target_keyword: { type: "string" }, outline: { type: "string" }, meta_description: { type: "string" } }, required: ["topic", "target_keyword", "outline", "meta_description"], additionalProperties: false },
                  summary: { type: "string" },
                },
                required: ["title", "keyword_opportunities", "content_optimizations", "content_brief", "summary"],
                additionalProperties: false,
              },
            },
          }],
          tool_choice: { type: "function", function: { name: "seo_analysis" } },
        }),
      });

      if (!seoRes.ok) throw new Error(`SEO analysis failed: ${seoRes.status}`);
      const seoData = await seoRes.json();
      const seo = JSON.parse(seoData.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments || "null");
      if (!seo) throw new Error("No SEO analysis generated");

      await supabase.from("marketing_agent_runs").update({
        status: "completed", completed_at: new Date().toISOString(),
        blog_topic: seo.title,
        social_media_pack: { keyword_opportunities: seo.keyword_opportunities, content_optimizations: seo.content_optimizations, content_brief: seo.content_brief, summary: seo.summary },
      }).eq("id", runId);

      return new Response(JSON.stringify({ success: true, run_id: runId, analysis: seo }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ========== MARKETING SPECIALIST (Email Campaign) ==========
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");
    const resend = new Resend(RESEND_API_KEY);

    // Generate email campaign content
    const mktRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: prompts.system },
          { role: "user", content: prompts.task },
        ],
        tools: [{
          type: "function",
          function: {
            name: "create_email_campaign",
            description: "Return email campaign content",
            parameters: {
              type: "object",
              properties: {
                subject: { type: "string" },
                preview_text: { type: "string" },
                headline: { type: "string" },
                body_text: { type: "string" },
                cta_text: { type: "string" },
                cta_url: { type: "string" },
                topic: { type: "string" },
              },
              required: ["subject", "preview_text", "headline", "body_text", "cta_text", "cta_url", "topic"],
              additionalProperties: false,
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "create_email_campaign" } },
      }),
    });

    if (!mktRes.ok) throw new Error(`Email generation failed: ${mktRes.status}`);
    const mktData = await mktRes.json();
    const emailContent = JSON.parse(mktData.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments || "null");
    if (!emailContent) throw new Error("No email content generated");

    await supabase.from("marketing_agent_runs").update({ blog_topic: emailContent.topic, email_subject: emailContent.subject }).eq("id", runId);

    const emailHtml = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f0f2f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:20px;">
    <div style="background:white;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,0.08);">
      <!-- Hero Header -->
      <div style="background:linear-gradient(135deg,#0f172a 0%,#1e3a5f 50%,#1e56c1 100%);padding:40px 32px;text-align:center;">
        <div style="display:inline-block;width:56px;height:56px;background:rgba(255,255,255,0.15);border-radius:16px;line-height:56px;font-size:28px;margin-bottom:16px;border:2px solid rgba(255,255,255,0.2);">⚡</div>
        <h1 style="margin:0;font-size:26px;color:#fff;font-weight:800;letter-spacing:-0.5px;">FocusOS™</h1>
        <p style="margin:10px 0 0;color:rgba(255,255,255,0.7);font-size:14px;line-height:1.5;max-width:400px;display:inline-block;">${emailContent.preview_text}</p>
      </div>
      <!-- Content -->
      <div style="padding:32px;">
        <h2 style="color:#0f172a;margin:0 0 16px;font-size:22px;font-weight:700;line-height:1.3;">${emailContent.headline}</h2>
        <div style="height:4px;width:48px;background:linear-gradient(90deg,#1e56c1,#3b82f6);border-radius:4px;margin-bottom:20px;"></div>
        <p style="color:#4b5563;line-height:1.7;margin:0 0 28px;font-size:15px;">${emailContent.body_text}</p>
        <div style="text-align:center;margin:32px 0;">
          <a href="${emailContent.cta_url}" style="display:inline-block;background:linear-gradient(135deg,#1e56c1,#1e3a5f);color:#fff;padding:16px 40px;border-radius:12px;text-decoration:none;font-weight:700;font-size:15px;box-shadow:0 4px 14px rgba(30,86,193,0.4);">${emailContent.cta_text}</a>
        </div>
      </div>
      <!-- Footer -->
      <div style="background:linear-gradient(135deg,#f8fafc,#f1f5f9);padding:24px 32px;border-top:1px solid #e5e7eb;text-align:center;">
        <div style="display:inline-block;width:32px;height:32px;background:linear-gradient(135deg,#1e56c1,#1e3a5f);border-radius:8px;line-height:32px;font-size:16px;margin-bottom:10px;">⚡</div>
        <p style="margin:0;font-size:13px;color:#6b7280;font-weight:600;">FocusOS™ — The Compliance OS for Ohio DD Providers</p>
        <p style="margin:8px 0 0;font-size:11px;color:#9ca3af;">
          <a href="https://focusosapp.com" style="color:#6b7280;text-decoration:underline;">focusosapp.com</a>
        </p>
      </div>
    </div>
  </div>
</body>
</html>`;

    // Create campaign
    const { data: campaign, error: campErr } = await supabase.from("email_campaigns").insert({
      user_id: userId, name: `Marketing AI: ${emailContent.topic}`, subject: emailContent.subject,
      body_html: emailHtml, template_type: "marketing", audience_type: "all", status: "draft",
    }).select("id").single();
    if (campErr) throw new Error(`Campaign create failed: ${campErr.message}`);

    // Gather all recipients (paginated + deduped)
    const emailSet = new Set<string>();
    const recipients: { email: string; name: string }[] = [];

    let offset = 0;
    while (true) {
      const { data: contacts } = await supabase.from("email_contacts").select("email, first_name").eq("status", "subscribed").range(offset, offset + 999);
      if (!contacts || contacts.length === 0) break;
      for (const c of contacts) { const e = c.email.toLowerCase(); if (!emailSet.has(e)) { emailSet.add(e); recipients.push({ email: c.email, name: c.first_name || "" }); } }
      if (contacts.length < 1000) break;
      offset += 1000;
    }
    const { data: blogSubs } = await supabase.from("blog_subscribers").select("email").is("unsubscribed_at", null);
    for (const s of blogSubs || []) { const e = s.email.toLowerCase(); if (!emailSet.has(e)) { emailSet.add(e); recipients.push({ email: s.email, name: "" }); } }
    const { data: leads } = await supabase.from("leads").select("email, first_name").not("email", "is", null);
    for (const l of leads || []) { if (l.email) { const e = l.email.toLowerCase(); if (!emailSet.has(e)) { emailSet.add(e); recipients.push({ email: l.email, name: l.first_name || "" }); } } }

    // Insert recipients in batches
    if (recipients.length > 0) {
      for (let i = 0; i < recipients.length; i += 500) {
        await supabase.from("email_campaign_recipients").insert(
          recipients.slice(i, i + 500).map(r => ({ campaign_id: campaign.id, email: r.email, name: r.name || null, status: "pending", merge_data: { first_name: r.name || "there" } }))
        );
      }
      await supabase.from("email_campaigns").update({ total_recipients: recipients.length }).eq("id", campaign.id);
    }

    // Send emails
    let sentCount = 0, bouncedCount = 0;
    const { data: pending } = await supabase.from("email_campaign_recipients").select("*").eq("campaign_id", campaign.id).eq("status", "pending");

    if (pending && pending.length > 0) {
      await supabase.from("email_campaigns").update({ status: "sending" }).eq("id", campaign.id);
      for (let i = 0; i < pending.length; i += 10) {
        const batch = pending.slice(i, i + 10);
        await Promise.allSettled(batch.map(async (r) => {
          try {
            await resend.emails.send({ from: "FocusOS™ <notifications@focusOSapp.com>", to: [r.email], subject: emailContent.subject, html: emailHtml });
            await supabase.from("email_campaign_recipients").update({ status: "sent", sent_at: new Date().toISOString() }).eq("id", r.id);
            sentCount++;
          } catch (e: unknown) {
            await supabase.from("email_campaign_recipients").update({ status: "bounced", bounced_at: new Date().toISOString(), error_message: e instanceof Error ? e.message : "Unknown" }).eq("id", r.id);
            bouncedCount++;
          }
        }));
        if (i + 10 < pending.length) await new Promise(r => setTimeout(r, 1000));
      }
      await supabase.from("email_campaigns").update({ status: "sent", sent_at: new Date().toISOString(), total_sent: sentCount, total_bounced: bouncedCount }).eq("id", campaign.id);
    }

    await supabase.from("marketing_agent_runs").update({
      status: "completed", completed_at: new Date().toISOString(),
      email_campaign_id: campaign.id, emails_sent: sentCount,
    }).eq("id", runId);

    return new Response(JSON.stringify({ success: true, run_id: runId, emails_sent: sentCount, campaign_id: campaign.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e) {
    const errorMsg = e instanceof Error ? e.message : "Unknown error";
    console.error(`[${specialist} Specialist] Error:`, errorMsg);
    await supabase.from("marketing_agent_runs").update({ status: "failed", completed_at: new Date().toISOString(), error_message: errorMsg }).eq("id", runId);
    return new Response(JSON.stringify({ error: errorMsg, run_id: runId }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});

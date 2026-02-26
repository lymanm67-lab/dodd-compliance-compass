import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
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
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  if (!RESEND_API_KEY) {
    return new Response(JSON.stringify({ error: "RESEND_API_KEY not configured" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  const resend = new Resend(RESEND_API_KEY);

  // Create tracking record
  const { data: run, error: runErr } = await supabase
    .from("marketing_agent_runs")
    .insert({ status: "running" })
    .select("id")
    .single();

  if (runErr || !run) {
    console.error("Failed to create run record:", runErr);
    return new Response(JSON.stringify({ error: "Failed to create run" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const runId = run.id;

  try {
    // Find admin user
    const { data: adminRole } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin")
      .limit(1)
      .single();

    if (!adminRole?.user_id) throw new Error("No admin user found");
    const userId = adminRole.user_id;

    // ========== STEP 1: GENERATE BLOG POST ==========
    console.log("[Marketing Agent] Step 1: Generating blog post...");

    const topicRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: `You are a marketing strategist for FocusOS™, an Ohio DODD compliance platform. Today is ${new Date().toISOString().split("T")[0]}. Suggest ONE high-impact blog topic for this week's marketing push. The topic should be timely, SEO-optimized, and relevant to Ohio DD providers. Also create a compelling email subject line and brief email teaser to promote this content.`,
          },
          { role: "user", content: "What should this week's marketing topic be? Consider seasonal relevance, compliance deadlines, workforce trends, and provider pain points." },
        ],
        tools: [{
          type: "function",
          function: {
            name: "plan_weekly_marketing",
            description: "Return the weekly marketing plan",
            parameters: {
              type: "object",
              properties: {
                blog_topic: { type: "string", description: "Blog post topic" },
                target_keyword: { type: "string", description: "Primary SEO keyword" },
                email_subject: { type: "string", description: "Email campaign subject line (under 60 chars)" },
                email_teaser: { type: "string", description: "Email preview/teaser text (2-3 sentences)" },
                marketing_angle: { type: "string", description: "The key marketing angle/hook" },
              },
              required: ["blog_topic", "target_keyword", "email_subject", "email_teaser", "marketing_angle"],
              additionalProperties: false,
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "plan_weekly_marketing" } },
      }),
    });

    if (!topicRes.ok) throw new Error(`Topic planning failed: ${topicRes.status}`);

    const topicData = await topicRes.json();
    const topicCall = topicData.choices?.[0]?.message?.tool_calls?.[0];
    const plan = topicCall?.function?.arguments
      ? JSON.parse(topicCall.function.arguments)
      : { blog_topic: "Ohio DODD compliance tips", target_keyword: "DODD compliance", email_subject: "This Week in DODD Compliance", email_teaser: "Stay ahead of compliance changes.", marketing_angle: "Timely compliance updates" };

    console.log("[Marketing Agent] Plan:", plan.blog_topic);

    // Update run with topic info
    await supabase.from("marketing_agent_runs").update({
      blog_topic: plan.blog_topic,
      email_subject: plan.email_subject,
    }).eq("id", runId);

    // Generate full blog post
    const blogRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: `You are an expert SEO content writer for FocusOS™, an Ohio DODD compliance platform. Write a blog post that is 800-1200 words, SEO-optimized, with proper H2/H3 headings, actionable takeaways, and Ohio Administrative Code references where relevant. Include internal links to: /compliance-snapshot, /first30, /dodd-updates, /dsp-wages, /evv, /billing, /ehr, /training, /pricing. Also generate social media posts for LinkedIn, Twitter, and Facebook.`,
          },
          { role: "user", content: `Write a blog post about: ${plan.blog_topic}\nTarget keyword: ${plan.target_keyword}\nMarketing angle: ${plan.marketing_angle}` },
        ],
        tools: [{
          type: "function",
          function: {
            name: "create_blog",
            description: "Return the blog post and social pack",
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
                internal_links: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: { url: { type: "string" }, anchor_text: { type: "string" } },
                    required: ["url", "anchor_text"],
                    additionalProperties: false,
                  },
                },
                social_media_pack: {
                  type: "object",
                  properties: {
                    linkedin: { type: "string" },
                    twitter: { type: "string" },
                    facebook: { type: "string" },
                  },
                  required: ["linkedin", "twitter", "facebook"],
                  additionalProperties: false,
                },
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
    const blogCall = blogData.choices?.[0]?.message?.tool_calls?.[0];
    const blog = blogCall?.function?.arguments ? JSON.parse(blogCall.function.arguments) : null;
    if (!blog) throw new Error("No blog content generated");

    // Save blog post as published
    const { data: blogPost, error: blogErr } = await supabase
      .from("content_drafts")
      .insert({
        user_id: userId,
        content_type: "blog",
        title: blog.title,
        slug: blog.slug,
        content: blog.content,
        excerpt: blog.excerpt,
        meta_description: blog.meta_description,
        meta_keywords: blog.meta_keywords,
        target_keyword: blog.target_keyword,
        ai_model: "google/gemini-3-flash-preview",
        ai_prompt: `Weekly Marketing Agent: ${plan.blog_topic}`,
        status: "published",
        published_at: new Date().toISOString(),
        virality_score: blog.virality_score,
        trend_reasoning: blog.trend_reasoning,
        internal_links: blog.internal_links,
        social_media_pack: blog.social_media_pack,
      })
      .select("id")
      .single();

    if (blogErr) throw new Error(`Blog save failed: ${blogErr.message}`);
    console.log("[Marketing Agent] Blog published:", blog.title);

    // Update run with blog ID and social pack
    await supabase.from("marketing_agent_runs").update({
      blog_post_id: blogPost.id,
      social_media_pack: blog.social_media_pack,
    }).eq("id", runId);

    // ========== STEP 2: CREATE & SEND EMAIL CAMPAIGN ==========
    console.log("[Marketing Agent] Step 2: Creating email campaign...");

    const blogUrl = `https://dodd-compliance-compass.lovable.app/blog/${blog.slug}`;

    // Generate email HTML
    const emailHtml = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:20px;">
    <div style="background:#1a1a2e;padding:24px 32px;border-radius:12px 12px 0 0;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:22px;">FocusOS™ Weekly</h1>
      <p style="color:#a0a0b0;margin:8px 0 0;font-size:14px;">Your Ohio DODD Compliance Update</p>
    </div>
    <div style="background:#ffffff;padding:32px;border-radius:0 0 12px 12px;">
      <h2 style="color:#1a1a2e;margin:0 0 12px;font-size:20px;">${blog.title}</h2>
      <p style="color:#555;line-height:1.6;margin:0 0 20px;">${plan.email_teaser}</p>
      <p style="color:#555;line-height:1.6;margin:0 0 24px;">${blog.excerpt}</p>
      <div style="text-align:center;margin:24px 0;">
        <a href="${blogUrl}" style="display:inline-block;background:#6366f1;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;font-size:16px;">Read Full Article →</a>
      </div>
      <hr style="border:none;border-top:1px solid #e5e5ea;margin:24px 0;">
      <p style="color:#888;font-size:12px;text-align:center;margin:0;">
        FocusOS™ — The Compliance Operating System for Ohio DD Providers<br>
        <a href="https://dodd-compliance-compass.lovable.app" style="color:#6366f1;">Visit FocusOS</a> |
        <a href="https://dodd-compliance-compass.lovable.app/compliance-snapshot" style="color:#6366f1;">Free Compliance Snapshot</a>
      </p>
    </div>
  </div>
</body>
</html>`;

    // Create email campaign
    const { data: campaign, error: campErr } = await supabase
      .from("email_campaigns")
      .insert({
        user_id: userId,
        name: `Weekly Marketing: ${blog.title}`,
        subject: plan.email_subject,
        body_html: emailHtml,
        template_type: "marketing",
        audience_type: "all",
        status: "draft",
      })
      .select("id")
      .single();

    if (campErr) throw new Error(`Campaign create failed: ${campErr.message}`);

    // Get all email contacts (paginated to handle >1000)
    let allContacts: { id: string; email: string; first_name: string | null }[] = [];
    let offset = 0;
    const pageSize = 1000;
    while (true) {
      const { data: contacts, error: contactErr } = await supabase
        .from("email_contacts")
        .select("id, email, first_name")
        .eq("status", "subscribed")
        .range(offset, offset + pageSize - 1);

      if (contactErr) throw new Error(`Contact fetch failed: ${contactErr.message}`);
      if (!contacts || contacts.length === 0) break;
      allContacts = allContacts.concat(contacts);
      if (contacts.length < pageSize) break;
      offset += pageSize;
    }

    // Also get blog subscribers
    const { data: blogSubs } = await supabase
      .from("blog_subscribers")
      .select("email")
      .is("unsubscribed_at", null);

    // Also get leads
    const { data: leads } = await supabase
      .from("leads")
      .select("email, first_name")
      .not("email", "is", null);

    // Deduplicate all emails
    const emailSet = new Set<string>();
    const recipients: { email: string; name: string }[] = [];

    for (const c of allContacts) {
      const e = c.email.toLowerCase();
      if (!emailSet.has(e)) {
        emailSet.add(e);
        recipients.push({ email: c.email, name: c.first_name || "" });
      }
    }
    for (const s of blogSubs || []) {
      const e = s.email.toLowerCase();
      if (!emailSet.has(e)) {
        emailSet.add(e);
        recipients.push({ email: s.email, name: "" });
      }
    }
    for (const l of leads || []) {
      if (l.email) {
        const e = l.email.toLowerCase();
        if (!emailSet.has(e)) {
          emailSet.add(e);
          recipients.push({ email: l.email, name: l.first_name || "" });
        }
      }
    }

    console.log(`[Marketing Agent] ${recipients.length} unique recipients`);

    // Insert recipients
    if (recipients.length > 0) {
      const recipientRows = recipients.map(r => ({
        campaign_id: campaign.id,
        email: r.email,
        name: r.name || null,
        status: "pending",
        merge_data: { first_name: r.name || "there" },
      }));

      // Insert in batches of 500
      for (let i = 0; i < recipientRows.length; i += 500) {
        const batch = recipientRows.slice(i, i + 500);
        await supabase.from("email_campaign_recipients").insert(batch);
      }

      // Update campaign total
      await supabase.from("email_campaigns").update({
        total_recipients: recipients.length,
      }).eq("id", campaign.id);
    }

    // Send emails in batches
    let sentCount = 0;
    let bouncedCount = 0;

    const { data: pendingRecipients } = await supabase
      .from("email_campaign_recipients")
      .select("*")
      .eq("campaign_id", campaign.id)
      .eq("status", "pending");

    if (pendingRecipients && pendingRecipients.length > 0) {
      await supabase.from("email_campaigns").update({ status: "sending" }).eq("id", campaign.id);

      const batchSize = 10;
      for (let i = 0; i < pendingRecipients.length; i += batchSize) {
        const batch = pendingRecipients.slice(i, i + batchSize);

        await Promise.allSettled(
          batch.map(async (recipient) => {
            let html = emailHtml;
            const mergeData = (recipient.merge_data as Record<string, string>) || {};
            for (const [key, value] of Object.entries(mergeData)) {
              html = html.replace(new RegExp(`\\{\\{${key}\\}\\}`, "g"), value || "");
            }

            try {
              await resend.emails.send({
                from: "FocusOS™ <notifications@compliancecompassapp.com>",
                to: [recipient.email],
                subject: plan.email_subject,
                html,
              });

              await supabase.from("email_campaign_recipients")
                .update({ status: "sent", sent_at: new Date().toISOString() })
                .eq("id", recipient.id);
              sentCount++;
            } catch (sendErr: unknown) {
              const errMsg = sendErr instanceof Error ? sendErr.message : "Unknown error";
              await supabase.from("email_campaign_recipients")
                .update({ status: "bounced", bounced_at: new Date().toISOString(), error_message: errMsg })
                .eq("id", recipient.id);
              bouncedCount++;
            }
          })
        );

        if (i + batchSize < pendingRecipients.length) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      await supabase.from("email_campaigns").update({
        status: "sent",
        sent_at: new Date().toISOString(),
        total_sent: sentCount,
        total_bounced: bouncedCount,
      }).eq("id", campaign.id);
    }

    console.log(`[Marketing Agent] Emails sent: ${sentCount}, bounced: ${bouncedCount}`);

    // ========== STEP 3: COMPLETE ==========
    await supabase.from("marketing_agent_runs").update({
      status: "completed",
      completed_at: new Date().toISOString(),
      email_campaign_id: campaign.id,
      emails_sent: sentCount,
    }).eq("id", runId);

    console.log("[Marketing Agent] Weekly run completed successfully!");

    return new Response(JSON.stringify({
      success: true,
      run_id: runId,
      blog_title: blog.title,
      blog_id: blogPost.id,
      campaign_id: campaign.id,
      emails_sent: sentCount,
      social_media_pack: blog.social_media_pack,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e) {
    const errorMsg = e instanceof Error ? e.message : "Unknown error";
    console.error("[Marketing Agent] Error:", errorMsg);

    await supabase.from("marketing_agent_runs").update({
      status: "failed",
      completed_at: new Date().toISOString(),
      error_message: errorMsg,
    }).eq("id", runId);

    return new Response(JSON.stringify({ error: errorMsg, run_id: runId }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

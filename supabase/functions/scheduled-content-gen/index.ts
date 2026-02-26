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
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Step 1: Ask AI for a trending topic
    const suggestRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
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
            content: `You are a content strategist for FocusOS™, an Ohio DODD compliance platform. Suggest ONE high-impact blog topic for Ohio DODD providers. Consider current trends, seasonal relevance (today: ${new Date().toISOString().split("T")[0]}), policy changes, and workforce challenges. Pick a topic that hasn't been covered recently.`,
          },
          { role: "user", content: "Suggest one trending blog topic with high virality potential." },
        ],
        tools: [{
          type: "function",
          function: {
            name: "suggest_topic",
            description: "Return a single topic suggestion",
            parameters: {
              type: "object",
              properties: {
                topic: { type: "string" },
                target_keyword: { type: "string" },
              },
              required: ["topic", "target_keyword"],
              additionalProperties: false,
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "suggest_topic" } },
      }),
    });

    if (!suggestRes.ok) {
      const errText = await suggestRes.text();
      console.error("Suggest error:", suggestRes.status, errText);
      throw new Error(`Topic suggestion failed: ${suggestRes.status}`);
    }

    const suggestData = await suggestRes.json();
    const suggestCall = suggestData.choices?.[0]?.message?.tool_calls?.[0];
    const suggestion = suggestCall?.function?.arguments
      ? JSON.parse(suggestCall.function.arguments)
      : { topic: "Ohio DODD compliance best practices", target_keyword: "DODD compliance" };

    console.log("Generating content for topic:", suggestion.topic);

    // Step 2: Generate full blog post
    const systemPrompt = `You are an expert SEO content writer specializing in Ohio DODD compliance, developmental disabilities services, and HCBS provider operations. You write for FocusOS™, the leading compliance operating system for Ohio DD providers.

Your articles must:
- Target specific SEO keywords naturally (2-3% keyword density)
- Use proper heading hierarchy (H2, H3)
- Include actionable takeaways for provider agency owners
- Reference Ohio Administrative Code (OAC) rules when relevant
- Be 800-1200 words
- Include a compelling meta description (under 160 chars)
- Include 5-8 relevant meta keywords
- Write in a professional but approachable tone
- Include 2-4 internal links to relevant FocusOS pages using markdown links. Available pages:
  - /compliance-snapshot, /first30, /dodd-updates, /dsp-wages, /evv, /billing, /ehr, /training, /pricing

Return structured content with social media posts for LinkedIn, X/Twitter, and Facebook.`;

    const genRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Create a blog post about: ${suggestion.topic}\nTarget keyword: ${suggestion.target_keyword}` },
        ],
        tools: [{
          type: "function",
          function: {
            name: "create_content",
            description: "Return the generated blog content",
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
        tool_choice: { type: "function", function: { name: "create_content" } },
      }),
    });

    if (!genRes.ok) {
      const errText = await genRes.text();
      console.error("Generate error:", genRes.status, errText);
      throw new Error(`Content generation failed: ${genRes.status}`);
    }

    const genData = await genRes.json();
    const genCall = genData.choices?.[0]?.message?.tool_calls?.[0];
    const generated = genCall?.function?.arguments
      ? JSON.parse(genCall.function.arguments)
      : null;

    if (!generated) throw new Error("No content generated");

    // Step 3: Find the first admin user to attribute the content to
    const { data: adminRole } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin")
      .limit(1)
      .single();

    const userId = adminRole?.user_id;
    if (!userId) throw new Error("No admin user found to attribute content");

    // Step 4: Save as published draft
    const { data: draft, error: insertError } = await supabase
      .from("content_drafts")
      .insert({
        user_id: userId,
        content_type: "blog",
        title: generated.title,
        slug: generated.slug,
        content: generated.content,
        excerpt: generated.excerpt,
        meta_description: generated.meta_description,
        meta_keywords: generated.meta_keywords,
        target_keyword: generated.target_keyword,
        ai_model: "google/gemini-3-flash-preview",
        ai_prompt: `Scheduled auto-generation: ${suggestion.topic}`,
        status: "published",
        published_at: new Date().toISOString(),
        virality_score: generated.virality_score,
        trend_reasoning: generated.trend_reasoning,
        internal_links: generated.internal_links,
        social_media_pack: generated.social_media_pack,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Insert error:", insertError);
      throw new Error("Failed to save generated content");
    }

    console.log("Auto-generated blog post:", draft.title, "ID:", draft.id);

    // Step 5: Auto-publish to social media
    let socialResults = null;
    if (generated.social_media_pack) {
      try {
        const publishUrl = `${supabaseUrl}/functions/v1/publish-social`;
        const publishRes = await fetch(publishUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${supabaseKey}`,
          },
          body: JSON.stringify({
            content_draft_id: draft.id,
            platforms: ["twitter", "linkedin", "facebook"],
            social_media_pack: generated.social_media_pack,
          }),
        });
        socialResults = await publishRes.json();
        console.log("Social media publish results:", JSON.stringify(socialResults));
      } catch (socialErr) {
        console.error("Social media publish error (non-fatal):", socialErr);
      }
    }

    return new Response(
      JSON.stringify({ success: true, title: draft.title, id: draft.id, social: socialResults }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("scheduled-content-gen error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

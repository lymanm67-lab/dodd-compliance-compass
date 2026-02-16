import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPTS: Record<string, string> = {
  blog: `You are an expert SEO content writer specializing in Ohio DODD compliance, developmental disabilities services, and HCBS provider operations. You write for FocusOS™, the leading compliance operating system for Ohio DD providers.

Your articles must:
- Target specific SEO keywords naturally (2-3% keyword density)
- Use proper heading hierarchy (H2, H3)
- Include actionable takeaways for provider agency owners
- Reference Ohio Administrative Code (OAC) rules when relevant
- Be 800-1200 words
- Include a compelling meta description (under 160 chars)
- Include 5-8 relevant meta keywords
- Write in a professional but approachable tone
- IMPORTANT: Include 2-4 internal links to relevant FocusOS pages using markdown links. Available pages:
  - /compliance-snapshot (Compliance Snapshot assessment)
  - /first30 (First 30 Days startup guide)
  - /dodd-updates (DODD regulatory updates)
  - /dsp-wages (DSP Wage benchmarks)
  - /evv (EVV tracking)
  - /billing (Billing & claims)
  - /ehr (Electronic health records)
  - /training (Staff training tracker)
  - /pricing (Pricing page)
  Use natural anchor text that fits the article context.

Return your response as JSON with these fields:
- title: SEO-optimized article title (under 60 chars)
- slug: URL-friendly slug
- content: Full article in markdown
- excerpt: 2-3 sentence summary
- meta_description: Under 160 chars
- meta_keywords: Comma-separated keywords
- target_keyword: The primary keyword targeted
- internal_links: Array of objects with {url, anchor_text} for each internal link used`,

  press_release: `You are a PR specialist for FocusOS™, an Ohio DODD compliance technology platform. You write professional press releases about product launches, milestones, partnerships, and industry developments.

Your press releases must:
- Follow AP style and standard press release format
- Include a strong headline and subheadline
- Include a quote from leadership (use "FocusOS team" as attribution)
- Be 400-600 words
- Include boilerplate "About FocusOS" section
- Be newsworthy and factual

Return your response as JSON with these fields:
- title: Press release headline
- content: Full press release in markdown
- excerpt: One-line summary
- meta_description: Under 160 chars
- meta_keywords: Comma-separated keywords`,

  social_media: `You are a social media strategist for FocusOS™, creating engaging content for Ohio DODD provider communities. You create platform-specific content.

For each platform, follow these guidelines:
- LinkedIn: Professional, 150-300 words, thought leadership, include relevant hashtags
- Twitter/X: Concise, under 280 chars, punchy, 2-3 hashtags
- Facebook: Community-focused, 100-200 words, conversational

Return your response as JSON with these fields:
- title: Post topic summary
- content: The social media post text
- excerpt: One-line summary
- platform: The target platform`,

  suggest_topics: `You are a content strategist for FocusOS™, an Ohio DODD compliance platform. You analyze current trends in developmental disabilities services, HCBS compliance, Medicaid policy, workforce issues (DSP retention/wages), and Ohio regulatory changes.

Evaluate each topic suggestion for virality potential using these criteria:
- Search volume potential (are people actively searching for this?)
- Timeliness (is this relevant right now due to policy changes, seasons, or events?)
- Shareability (would providers share this with peers?)
- Controversy/debate potential (does it spark discussion?)
- Practical value (does it solve an immediate pain point?)

Score each topic 1-100 for virality potential.`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { content_type, topic, platform, additional_context } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "AI service not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // --- SUGGEST TOPICS MODE ---
    if (content_type === "suggest_topics") {
      const suggestResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: SYSTEM_PROMPTS.suggest_topics },
            { role: "user", content: `Suggest 5 trending content topics for Ohio DODD providers right now. Consider current industry trends, seasonal relevance (current date: ${new Date().toISOString().split('T')[0]}), recent policy changes, and workforce challenges. For each topic, provide a virality score and explain why it would perform well.${additional_context ? `\nAdditional context: ${additional_context}` : ""}` },
          ],
          tools: [{
            type: "function",
            function: {
              name: "suggest_trending_topics",
              description: "Return trending topic suggestions with virality scores",
              parameters: {
                type: "object",
                properties: {
                  suggestions: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        topic: { type: "string", description: "The suggested topic/title" },
                        content_type: { type: "string", enum: ["blog", "press_release", "social_media"], description: "Best content type for this topic" },
                        virality_score: { type: "integer", description: "Virality potential score 1-100" },
                        reasoning: { type: "string", description: "Why this topic would trend (2-3 sentences)" },
                        target_keyword: { type: "string", description: "Primary SEO keyword" },
                      },
                      required: ["topic", "content_type", "virality_score", "reasoning", "target_keyword"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["suggestions"],
                additionalProperties: false,
              },
            },
          }],
          tool_choice: { type: "function", function: { name: "suggest_trending_topics" } },
        }),
      });

      if (!suggestResponse.ok) {
        const errText = await suggestResponse.text();
        console.error("AI suggest error:", suggestResponse.status, errText);
        return new Response(JSON.stringify({ error: "Failed to generate suggestions" }), {
          status: suggestResponse.status === 429 ? 429 : suggestResponse.status === 402 ? 402 : 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const suggestData = await suggestResponse.json();
      const toolCall = suggestData.choices?.[0]?.message?.tool_calls?.[0];
      let suggestions = [];
      if (toolCall?.function?.arguments) {
        const parsed = JSON.parse(toolCall.function.arguments);
        suggestions = parsed.suggestions || [];
      }

      return new Response(JSON.stringify({ suggestions }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // --- GENERATE CONTENT MODE ---
    if (!content_type || !topic) {
      return new Response(JSON.stringify({ error: "content_type and topic are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const systemPrompt = SYSTEM_PROMPTS[content_type];
    if (!systemPrompt) {
      return new Response(JSON.stringify({ error: "Invalid content_type" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let userPrompt = `Create content about: ${topic}`;
    if (platform) userPrompt += `\nTarget platform: ${platform}`;
    if (additional_context) userPrompt += `\nAdditional context: ${additional_context}`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [{
          type: "function",
          function: {
            name: "create_content",
            description: "Return the generated content as structured data",
            parameters: {
              type: "object",
              properties: {
                title: { type: "string", description: "Content title" },
                slug: { type: "string", description: "URL-friendly slug (blog only)" },
                content: { type: "string", description: "Full content in markdown" },
                excerpt: { type: "string", description: "Brief summary" },
                meta_description: { type: "string", description: "SEO meta description under 160 chars" },
                meta_keywords: { type: "string", description: "Comma-separated keywords" },
                target_keyword: { type: "string", description: "Primary SEO keyword" },
                platform: { type: "string", description: "Social media platform (social only)" },
                virality_score: { type: "integer", description: "Estimated virality potential 1-100 based on topic timeliness, search volume, shareability, and practical value" },
                trend_reasoning: { type: "string", description: "2-3 sentence explanation of why this topic would or would not trend" },
                internal_links: { type: "array", items: { type: "object", properties: { url: { type: "string" }, anchor_text: { type: "string" } }, required: ["url", "anchor_text"], additionalProperties: false }, description: "Internal links used in the article" },
                social_media_pack: {
                  type: "object",
                  description: "Platform-specific social media posts to promote this content. Generate for all three platforms.",
                  properties: {
                    linkedin: { type: "string", description: "Professional LinkedIn post, 150-300 words, thought leadership tone, include 3-5 hashtags" },
                    twitter: { type: "string", description: "Concise X/Twitter post under 280 chars with 2-3 hashtags and a call to action" },
                    facebook: { type: "string", description: "Community-focused Facebook post, 100-200 words, conversational and engaging with emojis" },
                  },
                  required: ["linkedin", "twitter", "facebook"],
                  additionalProperties: false,
                },
              },
              required: ["title", "content", "excerpt", "virality_score", "trend_reasoning"],
              additionalProperties: false,
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "create_content" } },
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResponse.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errText = await aiResponse.text();
      console.error("AI gateway error:", aiResponse.status, errText);
      return new Response(JSON.stringify({ error: "AI generation failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await aiResponse.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    
    let generated;
    if (toolCall?.function?.arguments) {
      generated = JSON.parse(toolCall.function.arguments);
    } else {
      const rawContent = aiData.choices?.[0]?.message?.content || "";
      try {
        generated = JSON.parse(rawContent);
      } catch {
        generated = {
          title: topic,
          content: rawContent,
          excerpt: rawContent.substring(0, 200),
          virality_score: 50,
          trend_reasoning: "Unable to evaluate trend potential.",
        };
      }
    }

    const { data: draft, error: insertError } = await supabase
      .from("content_drafts")
      .insert({
        user_id: user.id,
        content_type,
        title: generated.title || topic,
        slug: generated.slug || null,
        content: generated.content,
        excerpt: generated.excerpt || null,
        meta_description: generated.meta_description || null,
        meta_keywords: generated.meta_keywords || null,
        target_keyword: generated.target_keyword || null,
        platform: platform || generated.platform || null,
        ai_model: "google/gemini-3-flash-preview",
        ai_prompt: userPrompt,
        status: "draft",
        virality_score: generated.virality_score || null,
        trend_reasoning: generated.trend_reasoning || null,
        internal_links: generated.internal_links || null,
        social_media_pack: generated.social_media_pack || null,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Insert error:", insertError);
      return new Response(JSON.stringify({ error: "Failed to save draft" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ draft }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-content error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

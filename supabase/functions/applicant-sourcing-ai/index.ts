import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface RequestBody {
  messages: ChatMessage[];
  applicantContext?: {
    headline?: string;
    location?: string;
    role_key?: string;
    role_label?: string;
    lifecycle_stage?: string;
    fit_score?: number;
    certifications?: string[];
    years_experience?: number;
    required_certs?: string[];
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userErr } = await userClient.auth.getUser();
    if (userErr || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body: RequestBody = await req.json();
    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return new Response(JSON.stringify({ error: 'messages array required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const lovableKey = Deno.env.get('LOVABLE_API_KEY');
    if (!lovableKey) {
      return new Response(JSON.stringify({ error: 'AI not configured' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const ctx = body.applicantContext;
    const systemPrompt = `You are FocusOS Hiring Coach, an AI assistant for Ohio DODD HCBS agency hiring managers.

You help with the full hiring lifecycle: sourcing → screening → interviews → background checks → offer → onboarding → training → active.

Capabilities:
- Draft role-specific screening questions
- Generate interview rubrics with scoring criteria
- Summarize candidate fit (strengths, gaps, risks)
- Recommend the next lifecycle step and required forms
- Draft onboarding checklists and 30/60/90-day training plans
- Reference Ohio DODD compliance: BCI/FBI, Abuser Registry, OIG/SAM, I-9, W-4, TB test, CPR/First Aid, Abuse/Neglect training, OAC 5123, DODD Initial 8-hour, Med Admin certification

Be concise, action-oriented, and use markdown bullets. When suggesting forms or certs, name them precisely.

${ctx ? `\nCURRENT APPLICANT CONTEXT:
- Role: ${ctx.role_label || ctx.role_key || 'Unspecified'}
- Lifecycle Stage: ${ctx.lifecycle_stage || 'sourced'}
- Headline: ${ctx.headline || 'n/a'}
- Location: ${ctx.location || 'n/a'}
- Experience: ${ctx.years_experience ?? 'unknown'} years
- Certifications listed: ${(ctx.certifications || []).join(', ') || 'none'}
- Fit Score: ${ctx.fit_score ?? 'unscored'}/100
- Required certs for this role: ${(ctx.required_certs || []).join(', ') || 'standard packet'}` : ''}`;

    const aiRes = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${lovableKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{ role: 'system', content: systemPrompt }, ...body.messages],
        stream: false,
      }),
    });

    if (!aiRes.ok) {
      const errText = await aiRes.text();
      console.error('AI gateway error:', aiRes.status, errText);
      if (aiRes.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again shortly.' }), {
          status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (aiRes.status === 402) {
        return new Response(JSON.stringify({ error: 'AI credits exhausted. Add funds in Settings.' }), {
          status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ error: 'AI request failed' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const aiData = await aiRes.json();
    const content = aiData.choices?.[0]?.message?.content || '';

    return new Response(JSON.stringify({ message: content }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('applicant-sourcing-ai error:', err);
    const msg = err instanceof Error ? err.message : 'Unknown error';
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

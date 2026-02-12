export interface BetaCampaignEmail {
  id: string;
  name: string;
  timing: string;
  subject: string;
  body_html: string;
  description: string;
}

export const BETA_CAMPAIGN_EMAILS: BetaCampaignEmail[] = [
  {
    id: "beta-invite",
    name: "Beta Invite (Day 1)",
    timing: "Feb 14 — 10 days before webinar",
    description: "Pain-driven hook + transparency — recruit beta testers",
    subject: "I spent 40 hours prepping for a DODD survey. Never again.",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#1a1a2e;">
  <div style="background:linear-gradient(135deg,#6d28d9,#4f46e5);padding:30px;border-radius:12px 12px 0 0;text-align:center;">
    <h1 style="color:#fff;margin:0;font-size:24px;">🔬 Beta Testers Wanted</h1>
    <p style="color:#e0d4ff;margin:8px 0 0;font-size:14px;">Exclusive early access for Ohio DODD providers</p>
  </div>
  <div style="padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px;">
    <p>Hi {{name}},</p>
    <p>I'm <strong>{{sender_name}}</strong>. I ran an HCBS agency for years — and every survey season, I'd spend <strong>40+ hours</strong> pulling binders, chasing EVV records, and praying I didn't miss something.</p>
    <p>Sound familiar?</p>
    <p>So I built <strong>FocusOS</strong> — and early testers are cutting audit prep from <strong>40 hours to under 5</strong>.</p>

    <div style="background:#f0fdf4;padding:16px;border-radius:8px;border-left:4px solid #22c55e;margin:20px 0;">
      <strong>I'm looking for 50 Ohio providers to beta test it — completely free for 30 days.</strong>
      <p style="margin:8px 0 0;font-size:14px;">No credit card. No commitment. Just honest feedback from real providers.</p>
    </div>

    <p><strong>What beta testers get:</strong></p>
    <ul>
      <li>Full access to EVV tracking, billing tools, mock audits, and staff onboarding</li>
      <li>Compliance Snapshot — your agency score in under 5 minutes</li>
      <li>Direct line to me for support and feature requests</li>
      <li><strong>Beta testers vote on the next 3 features we build</strong></li>
      <li>Keep the free tier forever after beta ends</li>
    </ul>

    <p><strong>What I need from you:</strong></p>
    <ul>
      <li>Use the platform for 30 days</li>
      <li>Share honest feedback (10-min survey at the end)</li>
      <li>Tell me what's missing — your input drives the roadmap</li>
    </ul>

    <div style="text-align:center;margin:24px 0;">
      <a href="{{webinar_url}}" style="background:#6d28d9;color:white;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">Join the Live Demo — Feb 24 →</a>
    </div>

    <div style="background:#faf5ff;padding:12px 16px;border-radius:8px;margin:16px 0;">
      <p style="margin:0;font-size:13px;color:#6d28d9;font-weight:bold;">📊 Spots filling up: {{spots_claimed}} of 50 beta slots claimed</p>
    </div>

    <p style="font-size:14px;color:#6b7280;">I'll walk through the platform live on Feb 24. See it in action, ask questions, and get immediate free access.</p>
    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "beta-pain-point",
    name: "Pain Point (Day 2)",
    timing: "Feb 17 — 7 days before webinar",
    description: "Agitate pain with real costs + consequences",
    subject: "That missed EVV entry just cost you $1,200",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#1a1a2e;">
  <div style="padding:24px;border:1px solid #e5e7eb;border-radius:12px;">
    <h2 style="margin-top:0;">Hi {{name}},</h2>
    <p>Quick question — how many different systems does your agency use for:</p>
    
    <div style="background:#fef3c7;padding:16px;border-radius:8px;margin:16px 0;">
      <ul style="margin:0;padding-left:20px;">
        <li>EVV clock-in/clock-out</li>
        <li>Billing and claims</li>
        <li>Staff training tracking</li>
        <li>Compliance documentation</li>
        <li>Incident reporting</li>
      </ul>
    </div>

    <p>If the answer is "too many" — you're not alone. Most DODD providers I talk to use <strong>4-6 different tools</strong>, plus spreadsheets, plus binders.</p>

    <div style="background:#fef2f2;padding:16px;border-radius:8px;border-left:4px solid #ef4444;margin:16px 0;">
      <p style="margin:0;font-weight:bold;color:#dc2626;">Here's what that actually costs you:</p>
      <ul style="margin:8px 0 0;padding-left:20px;font-size:14px;">
        <li><strong>$1,200+</strong> per missed EVV billing window</li>
        <li><strong>20+ hours/month</strong> on manual compliance tracking</li>
        <li><strong>$5,000–$15,000</strong> in potential survey remediation costs</li>
        <li><strong>Priceless:</strong> The stress of wondering "are we survey-ready?"</li>
      </ul>
    </div>

    <p>That's why I built <strong>FocusOS</strong> — one platform that handles all of it. Providers using it report saving <strong>15+ hours per month</strong> on compliance tasks alone.</p>

    <div style="background:#f3f4f6;padding:16px;border-radius:8px;margin:16px 0;">
      <p style="margin:0;font-weight:bold;">🎯 Live demo on Feb 24 — not a pitch, a walkthrough</p>
      <p style="margin:8px 0 0;font-size:14px;">I'll show you exactly how it replaces those 4-6 tools. And you'll get <strong>free beta access</strong> on the spot.</p>
    </div>

    <div style="text-align:center;margin:24px 0;">
      <a href="{{webinar_url}}" style="background:#6d28d9;color:white;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">See How It Works + Get Free Access →</a>
    </div>

    <div style="background:#faf5ff;padding:12px 16px;border-radius:8px;margin:16px 0;">
      <p style="margin:0;font-size:13px;color:#6d28d9;font-weight:bold;">📊 {{spots_claimed}} of 50 beta spots claimed</p>
    </div>

    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "beta-demo-invite",
    name: "Demo Invite (Day 3)",
    timing: "Feb 20 — 4 days before webinar",
    description: "Direct registration push — working session framing",
    subject: "Monday: I demo. You decide. No strings attached.",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#1a1a2e;">
  <div style="padding:24px;border:1px solid #e5e7eb;border-radius:12px;">
    <h2 style="margin-top:0;">{{name}}, here's what Monday looks like:</h2>
    
    <div style="background:#ede9fe;padding:20px;border-radius:8px;margin:16px 0;">
      <p style="margin:0;font-weight:bold;color:#6d28d9;">📅 Monday, Feb 24 — Live Demo</p>
      <ul style="margin:12px 0 0;padding-left:20px;color:#4c1d95;">
        <li>I walk you through FocusOS in real time</li>
        <li>You ask questions — I answer them live</li>
        <li>You get free beta access immediately after</li>
        <li>No credit card. No obligation. No catch.</li>
      </ul>
    </div>

    <p><strong>This is a working session</strong> — I demo, you decide if it's worth testing.</p>
    <p>I'm a former provider who built what I wish existed. Now I need real providers to test it, break it, and help me make it better.</p>

    <p><strong>The deal is simple:</strong></p>
    <ol>
      <li>Show up (or watch the replay)</li>
      <li>Get 30 days of full access — free</li>
      <li>Tell me what works and what doesn't</li>
    </ol>

    <div style="background:#f0fdf4;padding:16px;border-radius:8px;border-left:4px solid #22c55e;margin:20px 0;">
      <p style="margin:0;font-size:14px;"><strong>🔒 Risk-free guarantee:</strong> Don't like it? Delete your account in one click. We'll never auto-bill you. Ever.</p>
    </div>

    <div style="text-align:center;margin:24px 0;">
      <a href="{{webinar_url}}" style="background:#6d28d9;color:white;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">Save My Spot + Get Free Access →</a>
    </div>

    <div style="background:#faf5ff;padding:12px 16px;border-radius:8px;margin:16px 0;">
      <p style="margin:0;font-size:13px;color:#6d28d9;font-weight:bold;">📊 {{spots_claimed}} of 50 beta spots claimed — reserve yours now</p>
    </div>

    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "beta-urgency",
    name: "Urgency (Day 4)",
    timing: "Feb 22 — 2 days before webinar",
    description: "Sneak peek with real outcomes + emotional weight",
    subject: "3 things you'll see Monday that you can't unsee",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#1a1a2e;">
  <div style="padding:24px;border:1px solid #e5e7eb;border-radius:12px;">
    <h2 style="margin-top:0;">{{name}}, Monday is almost here.</h2>
    <p>Here's a sneak peek of what I'm showing — and what real providers discovered:</p>

    <div style="margin:20px 0;">
      <div style="padding:16px;border-left:4px solid #6d28d9;margin-bottom:12px;background:#faf5ff;">
        <strong>1. The Compliance Snapshot</strong>
        <p style="margin:4px 0 0;font-size:14px;">Answer 10 questions → get your compliance score instantly. Most agencies score below 60% on their first try.</p>
        <p style="margin:4px 0 0;font-size:13px;color:#6d28d9;font-style:italic;">"One provider ran the Snapshot and found 4 gaps their consultant missed." 🎯</p>
      </div>
      <div style="padding:16px;border-left:4px solid #22c55e;margin-bottom:12px;background:#f0fdf4;">
        <strong>2. One-Click Mock Audit</strong>
        <p style="margin:4px 0 0;font-size:14px;">Run a simulated DODD survey against your own data. Find the gaps before the state does.</p>
        <p style="margin:4px 0 0;font-size:13px;color:#16a34a;font-style:italic;">Providers using this report 80% less anxiety going into surveys. 🛡️</p>
      </div>
      <div style="padding:16px;border-left:4px solid #f59e0b;margin-bottom:0;background:#fefce8;">
        <strong>3. The 30-Day Roadmap</strong>
        <p style="margin:4px 0 0;font-size:14px;">A personalized checklist that tells you exactly what to do — day by day — to get survey-ready.</p>
        <p style="margin:4px 0 0;font-size:13px;color:#d97706;font-style:italic;">No more guesswork. No more "I hope we're ready." 📋</p>
      </div>
    </div>

    <p>These are the tools I wished I had when I was running my agency. Now I need <strong>your help making them even better.</strong></p>

    <div style="text-align:center;margin:24px 0;">
      <a href="{{webinar_url}}" style="background:#6d28d9;color:white;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">Show Me the 3 Tools →</a>
    </div>

    <div style="background:#faf5ff;padding:12px 16px;border-radius:8px;margin:16px 0;">
      <p style="margin:0;font-size:13px;color:#6d28d9;font-weight:bold;">📊 {{spots_claimed}} of 50 beta spots claimed</p>
    </div>

    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "beta-day-of",
    name: "Day-Of Reminder (Day 5)",
    timing: "Feb 24 AM — morning of webinar",
    description: "Day-of reminder with replay fallback above CTA",
    subject: "We're live tonight — here's your link 🔴",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#1a1a2e;">
  <div style="background:#dc2626;padding:20px;border-radius:12px 12px 0 0;text-align:center;">
    <h1 style="color:#fff;margin:0;font-size:22px;">🔴 LIVE TODAY</h1>
  </div>
  <div style="padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px;">
    <p>Hey {{name}},</p>
    <p>Quick reminder — the <strong>FocusOS live demo</strong> is happening today.</p>

    <div style="background:#f3f4f6;padding:16px;border-radius:8px;margin:16px 0;text-align:center;">
      <p style="margin:0;font-size:18px;font-weight:bold;">Today • {{webinar_time}} EST</p>
      <p style="margin:8px 0 0;font-size:14px;color:#6b7280;">30 min demo + live Q&A + instant free beta access</p>
    </div>

    <div style="background:#fef3c7;padding:12px 16px;border-radius:8px;margin:16px 0;border-left:4px solid #f59e0b;">
      <p style="margin:0;font-size:14px;"><strong>⏰ Can't make it live?</strong> No worries — register anyway and I'll send you the replay + your free beta access link tomorrow. You won't miss a thing.</p>
    </div>

    <div style="text-align:center;margin:24px 0;">
      <a href="{{webinar_url}}" style="background:#dc2626;color:white;padding:16px 40px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:16px;">Join the Demo Now →</a>
    </div>

    <div style="text-align:center;margin:12px 0;">
      <a href="{{webinar_url}}" style="color:#6b7280;font-size:13px;text-decoration:underline;">Send me the replay instead →</a>
    </div>

    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "beta-replay",
    name: "Replay + Access (Day 6)",
    timing: "Feb 25 — day after webinar",
    description: "Value-led replay delivery with sequenced CTAs",
    subject: "Your replay is ready + free beta access inside",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#1a1a2e;">
  <div style="padding:24px;border:1px solid #e5e7eb;border-radius:12px;">
    <h2 style="margin-top:0;">Good news, {{name}} — the replay is ready.</h2>
    <p>Whether you watched live or not, here's everything you need:</p>

    <div style="background:#faf5ff;padding:20px;border-radius:8px;margin:20px 0;text-align:center;">
      <p style="margin:0 0 12px;font-weight:bold;font-size:16px;">📹 Step 1: Watch the 30-Min Demo</p>
      <a href="{{replay_url}}" style="background:#6d28d9;color:white;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">🎬 Watch the Replay →</a>
      <p style="margin:12px 0 0;font-size:13px;color:#6b7280;">See the Compliance Snapshot, Mock Audit, and EVV tools in action</p>
    </div>

    <div style="background:#f0fdf4;padding:20px;border-radius:8px;border-left:4px solid #22c55e;margin:20px 0;text-align:center;">
      <p style="margin:0 0 12px;font-weight:bold;font-size:16px;">🚀 Step 2: Claim Your Free Beta Access</p>
      <a href="{{beta_signup_url}}" style="background:#22c55e;color:white;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">Get My Free Beta Access →</a>
      <p style="margin:12px 0 0;font-size:13px;color:#6b7280;">30 days full access • No credit card • Free tier forever after</p>
    </div>

    <p><strong>What beta testers get:</strong></p>
    <ul>
      <li>Full platform access (EVV, billing, mock audits, staff tools)</li>
      <li>Compliance Snapshot + personalized 30-day action plan</li>
      <li>Direct support channel with me</li>
      <li><strong>Vote on the next 3 features we build</strong></li>
    </ul>

    <div style="background:#faf5ff;padding:12px 16px;border-radius:8px;margin:16px 0;">
      <p style="margin:0;font-size:13px;color:#6d28d9;font-weight:bold;">📊 {{spots_claimed}} of 50 beta spots remaining — claim yours before they're gone</p>
    </div>

    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "beta-activation",
    name: "Beta Activation (Day 7)",
    timing: "Feb 28 — 3 days after webinar",
    description: "Celebrate decision + Day 1 quick win focus",
    subject: "You made a great call — here's your Day 1 action plan",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#1a1a2e;">
  <div style="background:linear-gradient(135deg,#22c55e,#16a34a);padding:24px;border-radius:12px 12px 0 0;text-align:center;">
    <h1 style="color:#fff;margin:0;font-size:22px;">🎉 Welcome to the Beta, {{name}}!</h1>
    <p style="color:#dcfce7;margin:8px 0 0;font-size:14px;">You just joined an exclusive group of 50 Ohio providers shaping the future</p>
  </div>
  <div style="padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px;">
    <p>You made a great call. Here's why:</p>

    <div style="background:#f0fdf4;padding:16px;border-radius:8px;border-left:4px solid #22c55e;margin:16px 0;">
      <p style="margin:0;font-weight:bold;font-size:16px;">⚡ Your Day 1 Quick Win (under 5 minutes)</p>
      <ol style="margin:8px 0 0;padding-left:20px;font-size:14px;">
        <li>Log in to FocusOS</li>
        <li>Run your <strong>Compliance Snapshot</strong></li>
        <li>See your agency's score instantly</li>
        <li>Get your personalized action plan</li>
      </ol>
      <p style="margin:8px 0 0;font-size:13px;color:#16a34a;">Most providers are surprised by what they find — in a good way. 🎯</p>
    </div>

    <div style="text-align:center;margin:24px 0;">
      <a href="{{login_url}}" style="background:#6d28d9;color:white;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">Log In + Run My Snapshot →</a>
    </div>

    <p><strong>Your 30-day roadmap:</strong></p>
    <div style="margin:16px 0;">
      <div style="padding:12px 16px;border-left:4px solid #6d28d9;margin-bottom:8px;background:#faf5ff;">
        <strong>Day 1-3:</strong> Run your Compliance Snapshot — see where you stand
      </div>
      <div style="padding:12px 16px;border-left:4px solid #6d28d9;margin-bottom:8px;background:#faf5ff;">
        <strong>Day 4-10:</strong> Set up EVV tracking and add your staff
      </div>
      <div style="padding:12px 16px;border-left:4px solid #6d28d9;margin-bottom:8px;background:#faf5ff;">
        <strong>Day 11-20:</strong> Run a mock audit and start billing workflows
      </div>
      <div style="padding:12px 16px;border-left:4px solid #22c55e;margin-bottom:0;background:#f0fdf4;">
        <strong>Day 21-30:</strong> Share feedback + vote on the next features we build
      </div>
    </div>

    <div style="background:#f3f4f6;padding:16px;border-radius:8px;margin:20px 0;">
      <p style="margin:0;font-weight:bold;">🔒 Zero-risk guarantee:</p>
      <ul style="margin:8px 0 0;padding-left:20px;font-size:14px;">
        <li><strong>No credit card on file</strong> — we can't charge you even if we wanted to</li>
        <li><strong>Delete your account in one click</strong> anytime</li>
        <li><strong>Free tier stays free forever</strong> — Snapshot + dashboard + basic tools</li>
      </ul>
    </div>

    <p style="font-size:14px;">Got questions? Just reply to this email — I read every one.</p>
    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
];

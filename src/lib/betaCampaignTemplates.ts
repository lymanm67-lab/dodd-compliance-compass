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
    description: "Transparency + curiosity — recruit beta testers",
    subject: "Looking for 15 DODD providers to beta test new compliance software",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#1a1a2e;">
  <div style="background:linear-gradient(135deg,#6d28d9,#4f46e5);padding:30px;border-radius:12px 12px 0 0;text-align:center;">
    <h1 style="color:#fff;margin:0;font-size:24px;">🔬 Beta Testers Wanted</h1>
    <p style="color:#e0d4ff;margin:8px 0 0;font-size:14px;">Exclusive early access for DODD providers</p>
  </div>
  <div style="padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px;">
    <p>Hi {{name}},</p>
    <p>I'm <strong>{{sender_name}}</strong>, a former HCBS provider who spent years buried in compliance paperwork, missed EVV entries, and billing headaches.</p>
    <p>So I built something: <strong>FocusOS</strong> — an all-in-one compliance platform designed specifically for Ohio DODD providers.</p>

    <div style="background:#f0fdf4;padding:16px;border-radius:8px;border-left:4px solid #22c55e;margin:20px 0;">
      <strong>I'm looking for 15 providers to beta test it — completely free for 30 days.</strong>
      <p style="margin:8px 0 0;font-size:14px;">No credit card. No commitment. Just honest feedback.</p>
    </div>

    <p><strong>What you get:</strong></p>
    <ul>
      <li>Full access to EVV tracking, billing tools, mock audits, and staff onboarding</li>
      <li>Compliance Snapshot assessment showing exactly where your agency stands</li>
      <li>Direct line to me for support and feature requests</li>
      <li>Keep using the free tier forever after the beta ends</li>
    </ul>

    <p><strong>What I need from you:</strong></p>
    <ul>
      <li>Use the platform for 30 days</li>
      <li>Share honest feedback (10-min survey at the end)</li>
      <li>Tell me what's missing</li>
    </ul>

    <div style="text-align:center;margin:24px 0;">
      <a href="{{webinar_url}}" style="background:#6d28d9;color:white;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">Join the Live Demo — Feb 24 →</a>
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
    description: "Address the core pain points",
    subject: "What if EVV, billing & compliance were in one place?",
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

    <p>That's why I built <strong>FocusOS</strong> — one platform that handles all of it.</p>

    <div style="background:#f3f4f6;padding:16px;border-radius:8px;margin:16px 0;">
      <p style="margin:0;font-weight:bold;">🎯 I'm doing a live demo on Feb 24</p>
      <p style="margin:8px 0 0;font-size:14px;">Not a pitch — a walkthrough. I'll show you exactly how it works and you'll get <strong>free beta access</strong> on the spot.</p>
    </div>

    <div style="text-align:center;margin:24px 0;">
      <a href="{{webinar_url}}" style="background:#6d28d9;color:white;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">Register for the Demo →</a>
    </div>

    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "beta-demo-invite",
    name: "Demo Invite (Day 3)",
    timing: "Feb 20 — 4 days before webinar",
    description: "Direct registration push — no pitch, just a demo",
    subject: "See the tool live — no pitch, just a demo + free access",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#1a1a2e;">
  <div style="padding:24px;border:1px solid #e5e7eb;border-radius:12px;">
    <h2 style="margin-top:0;">{{name}}, here's what Monday looks like:</h2>
    
    <div style="background:#ede9fe;padding:20px;border-radius:8px;margin:16px 0;">
      <p style="margin:0;font-weight:bold;color:#6d28d9;">📅 Monday, Feb 24 — Live Demo</p>
      <ul style="margin:12px 0 0;padding-left:20px;color:#4c1d95;">
        <li>I walk you through FocusOS in real time</li>
        <li>You ask questions — I answer them live</li>
        <li>You get free beta access immediately after</li>
        <li>No credit card. No obligation. No pitch.</li>
      </ul>
    </div>

    <p><strong>This isn't a sales webinar.</strong></p>
    <p>I'm a former provider who built what I wish existed. Now I need real providers to test it, break it, and help me make it better.</p>

    <p><strong>The deal is simple:</strong></p>
    <ol>
      <li>Show up (or watch the replay)</li>
      <li>Get 30 days of full access — free</li>
      <li>Tell me what works and what doesn't</li>
    </ol>

    <div style="text-align:center;margin:24px 0;">
      <a href="{{webinar_url}}" style="background:#6d28d9;color:white;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">Save My Spot →</a>
    </div>

    <p style="font-size:13px;color:#6b7280;">Only looking for 15 beta testers. Spots are limited.</p>
    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "beta-urgency",
    name: "Urgency (Day 4)",
    timing: "Feb 22 — 2 days before webinar",
    description: "Create urgency with preview of what they'll see",
    subject: "3 things you'll see Monday that you can't unsee",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#1a1a2e;">
  <div style="padding:24px;border:1px solid #e5e7eb;border-radius:12px;">
    <h2 style="margin-top:0;">{{name}}, Monday is almost here.</h2>
    <p>Here's a sneak peek of what I'm showing:</p>

    <div style="margin:20px 0;">
      <div style="padding:16px;border-left:4px solid #6d28d9;margin-bottom:12px;background:#faf5ff;">
        <strong>1. The Compliance Snapshot</strong>
        <p style="margin:4px 0 0;font-size:14px;">Answer 10 questions → get your compliance score instantly. Most agencies score below 60% on their first try.</p>
      </div>
      <div style="padding:16px;border-left:4px solid #22c55e;margin-bottom:12px;background:#f0fdf4;">
        <strong>2. One-Click Mock Audit</strong>
        <p style="margin:4px 0 0;font-size:14px;">Run a simulated DODD survey against your own data. Find the gaps before the state does.</p>
      </div>
      <div style="padding:16px;border-left:4px solid #f59e0b;margin-bottom:0;background:#fefce8;">
        <strong>3. The 30-Day Roadmap</strong>
        <p style="margin:4px 0 0;font-size:14px;">A personalized checklist that tells you exactly what to do — day by day — to get survey-ready.</p>
      </div>
    </div>

    <p>These are the tools I wished I had when I was running my agency. Now I need <strong>your help making them even better.</strong></p>

    <div style="text-align:center;margin:24px 0;">
      <a href="{{webinar_url}}" style="background:#6d28d9;color:white;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">I'll Be There Monday →</a>
    </div>

    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "beta-day-of",
    name: "Day-Of Reminder (Day 5)",
    timing: "Feb 24 AM — morning of webinar",
    description: "Day-of reminder with direct link",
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
      <p style="margin:8px 0 0;font-size:14px;color:#6b7280;">30 min demo + Q&A + instant free access</p>
    </div>

    <div style="text-align:center;margin:24px 0;">
      <a href="{{webinar_url}}" style="background:#dc2626;color:white;padding:16px 40px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:16px;">Join the Demo Now →</a>
    </div>

    <p style="font-size:14px;color:#6b7280;"><strong>Can't make it?</strong> No worries — I'll send you the replay + your free beta access link tomorrow.</p>
    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "beta-replay",
    name: "Replay + Access (Day 6)",
    timing: "Feb 25 — day after webinar",
    description: "No-show recovery with replay link and beta access",
    subject: "Missed it? Watch the replay + get free access",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#1a1a2e;">
  <div style="padding:24px;border:1px solid #e5e7eb;border-radius:12px;">
    <h2 style="margin-top:0;">Hey {{name}},</h2>
    <p>You missed the live demo yesterday — but I've got you covered.</p>

    <div style="text-align:center;margin:24px 0;">
      <a href="{{replay_url}}" style="background:#6d28d9;color:white;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">🎬 Watch the Replay</a>
    </div>

    <p>And as promised, here's your <strong>free beta access</strong> — no credit card, no catch:</p>

    <div style="background:#f0fdf4;padding:20px;border-radius:8px;border-left:4px solid #22c55e;margin:20px 0;text-align:center;">
      <p style="margin:0 0 12px;font-weight:bold;font-size:18px;">Your Free Beta Access</p>
      <a href="{{beta_signup_url}}" style="background:#22c55e;color:white;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">Create Your Free Account →</a>
      <p style="margin:12px 0 0;font-size:13px;color:#6b7280;">30 days full access • Then free tier forever</p>
    </div>

    <p><strong>What beta testers get:</strong></p>
    <ul>
      <li>Full platform access (EVV, billing, mock audits, staff tools)</li>
      <li>Compliance Snapshot + personalized action plan</li>
      <li>Direct support channel with me</li>
      <li>Your feedback shapes the product</li>
    </ul>

    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "beta-activation",
    name: "Beta Activation (Day 7)",
    timing: "Feb 28 — 3 days after webinar",
    description: "Activate beta testers who signed up but haven't logged in",
    subject: "Your 30-day beta starts now — here's your login",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#1a1a2e;">
  <div style="background:linear-gradient(135deg,#22c55e,#16a34a);padding:24px;border-radius:12px 12px 0 0;text-align:center;">
    <h1 style="color:#fff;margin:0;font-size:22px;">🚀 Your Beta Access is Live</h1>
    <p style="color:#dcfce7;margin:8px 0 0;font-size:14px;">30 days of full access starts today</p>
  </div>
  <div style="padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px;">
    <p>Hi {{name}},</p>
    <p>Your FocusOS beta account is ready. Here's how to make the most of your 30 days:</p>

    <div style="margin:20px 0;">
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
        <strong>Day 21-30:</strong> Share feedback + decide if you want to keep going
      </div>
    </div>

    <div style="text-align:center;margin:24px 0;">
      <a href="{{login_url}}" style="background:#6d28d9;color:white;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">Log In to FocusOS →</a>
    </div>

    <div style="background:#f3f4f6;padding:16px;border-radius:8px;margin:20px 0;">
      <p style="margin:0;font-weight:bold;">💡 After 30 days:</p>
      <ul style="margin:8px 0 0;padding-left:20px;font-size:14px;">
        <li><strong>Stay free forever</strong> — keep the Snapshot, dashboard, and basic tools</li>
        <li><strong>Upgrade anytime</strong> — unlock EVV, billing, mock audits with a paid plan</li>
        <li><strong>No surprise charges</strong> — we'll never auto-bill you</li>
      </ul>
    </div>

    <p style="font-size:14px;">Got questions? Just reply to this email — I read every one.</p>
    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
];

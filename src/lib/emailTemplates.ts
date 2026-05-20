export interface EmailTemplate {
  id: string;
  name: string;
  description: string;
  subject: string;
  body_html: string;
}

export { BETA_CAMPAIGN_EMAILS } from "./betaCampaignTemplates";

export const EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    id: "newsletter",
    name: "Newsletter",
    description: "Monthly newsletter with updates and insights",
    subject: "{{company_name}} Newsletter — {{month}}",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <h1 style="color:#6d28d9;">Hello {{name}},</h1>
  <p>Here's what's new this month at <strong>{{company_name}}</strong>:</p>
  <div style="background:#f3f4f6;padding:20px;border-radius:8px;margin:20px 0;">
    <h3 style="margin-top:0;">📋 Updates</h3>
    <p>{{content}}</p>
  </div>
  <p>As always, reach out if you have questions.</p>
  <p style="color:#6b7280;font-size:14px;">Best regards,<br/>{{sender_name}}</p>
</div>`,
  },
  {
    id: "announcement",
    name: "Announcement",
    description: "Important announcement or regulatory update",
    subject: "Important Update: {{title}}",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <div style="background:#dc2626;color:white;padding:15px;border-radius:8px 8px 0 0;">
    <h1 style="margin:0;font-size:20px;">⚠️ Important Announcement</h1>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;padding:20px;border-radius:0 0 8px 8px;">
    <p>Hi {{name}},</p>
    <h2>{{title}}</h2>
    <p>{{content}}</p>
    <div style="background:#fef3c7;padding:15px;border-radius:8px;border-left:4px solid #f59e0b;">
      <strong>Action Required:</strong> {{action_item}}
    </div>
    <p style="margin-top:20px;color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "follow-up",
    name: "Follow-Up",
    description: "Follow up with clients after meetings or consultations",
    subject: "Following Up — {{topic}}",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <h2>Hi {{name}},</h2>
  <p>Thank you for taking the time to connect regarding <strong>{{topic}}</strong>.</p>
  <p>{{content}}</p>
  <h3>Next Steps:</h3>
  <ul>
    <li>{{next_step_1}}</li>
    <li>{{next_step_2}}</li>
  </ul>
  <p>Feel free to reply to this email if you have any questions.</p>
  <p style="color:#6b7280;">Best,<br/>{{sender_name}}</p>
</div>`,
  },
  {
    id: "webinar-replay",
    name: "Webinar Replay",
    description: "Share webinar replay with registrants",
    subject: "Watch the Replay: {{webinar_name}}",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <h1 style="color:#6d28d9;">🎬 Replay Available</h1>
  <p>Hi {{name}},</p>
  <p>The replay for <strong>"{{webinar_name}}"</strong> is now available.</p>
  <div style="text-align:center;margin:30px 0;">
    <a href="{{replay_url}}" style="background:#6d28d9;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;">Watch Replay →</a>
  </div>
  <p>This replay will be available for a limited time, so don't wait!</p>
  <p style="color:#6b7280;">— {{sender_name}}</p>
</div>`,
  },
  {
    id: "no-show",
    name: "No-Show Re-engagement",
    description: "Re-engage webinar no-shows with value content",
    subject: "You missed it — but here's a summary: {{webinar_name}}",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <h2>Hi {{name}},</h2>
  <p>We noticed you weren't able to join <strong>"{{webinar_name}}"</strong> — no worries, we've got you covered.</p>
  <h3>Key Takeaways:</h3>
  <div style="background:#f0fdf4;padding:15px;border-radius:8px;border-left:4px solid #22c55e;">
    <p>{{key_takeaways}}</p>
  </div>
  <div style="text-align:center;margin:30px 0;">
    <a href="{{replay_url}}" style="background:#22c55e;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;">Watch the Replay</a>
  </div>
  <p style="color:#6b7280;">— {{sender_name}}</p>
</div>`,
  },
  {
    id: "webinar-invite",
    name: "Webinar Invite",
    description: "Invite contacts to register for a live webinar or demo",
    subject: "You're Invited: {{webinar_name}} — {{webinar_date}}",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <div style="background:linear-gradient(135deg,#6d28d9,#4f46e5);color:white;padding:30px;border-radius:12px 12px 0 0;text-align:center;">
    <h1 style="margin:0;font-size:24px;">🎯 You're Invited</h1>
    <p style="margin:8px 0 0;font-size:16px;opacity:0.9;">{{webinar_name}}</p>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;padding:25px;border-radius:0 0 12px 12px;">
    <p>Hi {{name}},</p>
    <p>{{intro_text}}</p>
    <div style="background:#f5f3ff;padding:20px;border-radius:8px;margin:20px 0;">
      <p style="margin:0 0 8px;font-weight:bold;">📅 {{webinar_date}}</p>
      <p style="margin:0 0 8px;">🕐 {{webinar_time}}</p>
      <p style="margin:0;">💻 Live on Zoom — Free to attend</p>
    </div>
    <h3 style="color:#6d28d9;">What You'll Learn:</h3>
    <ul>
      <li>{{bullet_1}}</li>
      <li>{{bullet_2}}</li>
      <li>{{bullet_3}}</li>
    </ul>
    <div style="text-align:center;margin:30px 0;">
      <a href="{{registration_url}}" style="background:#6d28d9;color:white;padding:16px 32px;text-decoration:none;border-radius:8px;font-weight:bold;font-size:16px;">Reserve My Spot →</a>
    </div>
    <p style="color:#6b7280;font-size:13px;">Spots are limited. Register now to secure your seat.</p>
    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "tier-starter",
    name: "Tier Pitch — Starter ($109/mo)",
    description: "Outreach to solo providers / small agencies — Starter tier",
    subject: "{{name}}, stay survey-ready without the spreadsheets",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#111827;">
  <div style="background:linear-gradient(135deg,#0ea5e9,#2563eb);color:white;padding:28px;border-radius:12px 12px 0 0;">
    <h1 style="margin:0;font-size:22px;">FocusOS™ Starter</h1>
    <p style="margin:6px 0 0;opacity:0.9;">Compliance on autopilot for solo & small DODD providers</p>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;padding:24px;border-radius:0 0 12px 12px;">
    <p>Hi {{name}},</p>
    <p>If you're running a small {{provider_type}} agency and audit prep still lives in spreadsheets, FocusOS Starter was built for you.</p>
    <h3 style="color:#2563eb;margin-bottom:8px;">What you get</h3>
    <ul>
      <li>Mock Audits across 20+ OAC categories</li>
      <li>DODD regulatory monitoring (22 sources)</li>
      <li>Ohio OTS tracking & MUI incident reporting</li>
      <li>HIPAA-gated client records & e-signatures</li>
    </ul>
    <div style="background:#eff6ff;padding:16px;border-radius:8px;margin:18px 0;">
      <p style="margin:0;"><strong>$109/mo</strong> · billed quarterly · cancel anytime</p>
    </div>
    <div style="text-align:center;margin:24px 0;">
      <a href="{{cta_url}}" style="background:#2563eb;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;">Start Free Trial →</a>
    </div>
    <p style="color:#6b7280;font-size:14px;">Questions? Just reply to this email.</p>
    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "tier-growth",
    name: "Tier Pitch — Growth ($209/mo)",
    description: "Outreach to growing agencies adding staff & locations — Growth tier",
    subject: "Scaling {{company_name}}? Here's the toolkit growing DODD agencies use",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#111827;">
  <div style="background:linear-gradient(135deg,#10b981,#059669);color:white;padding:28px;border-radius:12px 12px 0 0;">
    <h1 style="margin:0;font-size:22px;">FocusOS™ Growth</h1>
    <p style="margin:6px 0 0;opacity:0.9;">For agencies hiring DSPs and adding service lines</p>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;padding:24px;border-radius:0 0 12px 12px;">
    <p>Hi {{name}},</p>
    <p>You've outgrown the spreadsheet phase. FocusOS Growth gives {{company_name}} the staff scheduling, billing, and audit prep your team needs to scale without chaos.</p>
    <h3 style="color:#059669;margin-bottom:8px;">Everything in Starter, plus</h3>
    <ul>
      <li>Advanced Staff Scheduling (16 shift templates, AI caregiver matching)</li>
      <li>Ohio DODD Waiver Billing & DSP Pay</li>
      <li>Provider Contract Generator with branded PDFs</li>
      <li>AI Expense Tracker with OCR receipts</li>
      <li>Team management (up to 5 seats)</li>
    </ul>
    <div style="background:#ecfdf5;padding:16px;border-radius:8px;margin:18px 0;">
      <p style="margin:0;"><strong>$209/mo</strong> · billed quarterly</p>
    </div>
    <div style="text-align:center;margin:24px 0;">
      <a href="{{cta_url}}" style="background:#059669;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;">See a Live Demo →</a>
    </div>
    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "tier-agency",
    name: "Tier Pitch — Agency ($349/mo)",
    description: "Outreach to multi-location / multi-service agencies — Agency tier",
    subject: "{{name}}, run your entire DODD agency from one dashboard",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#111827;">
  <div style="background:linear-gradient(135deg,#7c3aed,#4f46e5);color:white;padding:28px;border-radius:12px 12px 0 0;">
    <h1 style="margin:0;font-size:22px;">FocusOS™ Agency</h1>
    <p style="margin:6px 0 0;opacity:0.9;">Full operations suite for established providers</p>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;padding:24px;border-radius:0 0 12px 12px;">
    <p>Hi {{name}},</p>
    <p>{{company_name}} has the team, the clients, and the contracts. What's missing is one platform that ties EVV, billing, HR, and compliance together. That's FocusOS Agency.</p>
    <h3 style="color:#7c3aed;margin-bottom:8px;">Built for multi-service agencies</h3>
    <ul>
      <li>EVV + 837P Billing + Payroll integration (QuickBooks, Gusto)</li>
      <li>Full HR Hub: org charts, PTO, performance reviews</li>
      <li>Revenue & denial-prevention dashboards</li>
      <li>Vocational Habilitation & Home Health workflows</li>
      <li>Unlimited seats (within plan) + role-based access</li>
    </ul>
    <div style="background:#f5f3ff;padding:16px;border-radius:8px;margin:18px 0;">
      <p style="margin:0;"><strong>$349/mo</strong> · billed quarterly</p>
    </div>
    <div style="text-align:center;margin:24px 0;">
      <a href="{{cta_url}}" style="background:#7c3aed;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;">Book a Walkthrough →</a>
    </div>
    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "tier-enterprise",
    name: "Tier Pitch — Enterprise ($839/mo)",
    description: "Outreach to large multi-state providers & county boards — Enterprise tier",
    subject: "Enterprise-grade compliance for {{company_name}}",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#111827;">
  <div style="background:linear-gradient(135deg,#0f172a,#1e293b);color:white;padding:28px;border-radius:12px 12px 0 0;">
    <h1 style="margin:0;font-size:22px;">FocusOS™ Enterprise</h1>
    <p style="margin:6px 0 0;opacity:0.85;">Multi-state, multi-location, SOC 2-ready</p>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;padding:24px;border-radius:0 0 12px 12px;">
    <p>Hi {{name}},</p>
    <p>When you operate across multiple states and locations, compliance gaps cost real money. FocusOS Enterprise gives {{company_name}} the governance, integrations, and audit trails large providers and county boards expect.</p>
    <h3 style="color:#0f172a;margin-bottom:8px;">Enterprise capabilities</h3>
    <ul>
      <li>Multi-state regulatory hub (6 states + MCO tracking)</li>
      <li>Multi-location operations & consolidated reporting</li>
      <li>OASIS-E1 clinical documentation</li>
      <li>SOC 2 tracking, API access, SAML SSO</li>
      <li>County Board Portal (B2B partnerships)</li>
      <li>Dedicated success manager</li>
    </ul>
    <div style="background:#f1f5f9;padding:16px;border-radius:8px;margin:18px 0;">
      <p style="margin:0;"><strong>From $839/mo</strong> · custom contracts available</p>
    </div>
    <div style="text-align:center;margin:24px 0;">
      <a href="{{cta_url}}" style="background:#0f172a;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;">Request Enterprise Demo →</a>
    </div>
    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "custom",
    name: "Custom",
    description: "Start from a blank canvas",
    subject: "",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <p>Hi {{name}},</p>
  <p></p>
  <p style="color:#6b7280;">— {{sender_name}}</p>
</div>`,
  },
  ...(["starter", "growth", "agency", "enterprise"] as const).map((tier) => {
    const meta = {
      starter:    { label: "Starter",    price: "$109/mo",  c1: "#0ea5e9", c2: "#2563eb", pitch: "Solo & small DODD providers — get audit-ready without spreadsheets." },
      growth:     { label: "Growth",     price: "$209/mo",  c1: "#10b981", c2: "#059669", pitch: "Scaling your team? Add scheduling, billing, and contracts to your compliance workflow." },
      agency:     { label: "Agency",     price: "$349/mo",  c1: "#7c3aed", c2: "#4f46e5", pitch: "Multi-service agencies — run EVV, billing, HR, and compliance from one platform." },
      enterprise: { label: "Enterprise", price: "$839/mo",  c1: "#0f172a", c2: "#1e293b", pitch: "Multi-state, multi-location operators — enterprise governance and integrations." },
    }[tier];
    return {
      id: `trial-15day-${tier}`,
      name: `15-Day Trial — ${meta.label} (${meta.price})`,
      description: `Free 15-day trial invitation for the ${meta.label} tier`,
      subject: `{{name}}, your 15-day FocusOS™ ${meta.label} trial is ready`,
      body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#111827;">
  <div style="background:linear-gradient(135deg,${meta.c1},${meta.c2});color:white;padding:28px;border-radius:12px 12px 0 0;">
    <p style="margin:0;font-size:12px;letter-spacing:1px;text-transform:uppercase;opacity:0.85;">15-Day Free Trial</p>
    <h1 style="margin:6px 0 0;font-size:24px;">FocusOS™ ${meta.label}</h1>
    <p style="margin:6px 0 0;opacity:0.9;">${meta.pitch}</p>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;padding:24px;border-radius:0 0 12px 12px;">
    <p>Hi {{name}},</p>
    <p>You're invited to a <strong>15-day free trial</strong> of FocusOS™ ${meta.label} for {{company_name}} — full access, no credit card required.</p>
    <h3 style="color:${meta.c2};margin-bottom:8px;">What you can do in 15 days</h3>
    <ul style="padding-left:20px;line-height:1.6;">
      <li>Run a Mock Audit and see your compliance score</li>
      <li>Import staff, clients, and active service plans</li>
      <li>Track Ohio OTS metrics & MUI incidents</li>
      <li>Test ${meta.label === "Starter" ? "core compliance tools" : meta.label === "Growth" ? "staff scheduling & billing" : meta.label === "Agency" ? "EVV, payroll, and HR Hub" : "multi-state and SOC 2 workflows"}</li>
    </ul>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;padding:16px;border-radius:8px;margin:18px 0;">
      <p style="margin:0 0 4px;font-weight:bold;">Trial details</p>
      <p style="margin:0;font-size:14px;color:#475569;">15 days · cancel anytime · then ${meta.price}, billed quarterly</p>
    </div>
    <div style="text-align:center;margin:28px 0;">
      <a href="{{cta_url}}" style="background:${meta.c2};color:white;padding:16px 32px;text-decoration:none;border-radius:8px;font-weight:bold;font-size:16px;display:inline-block;">Start My 15-Day Trial →</a>
    </div>
    <p style="font-size:13px;color:#6b7280;">Have questions? Reply to this email and our team will help you get set up.</p>
    <p style="color:#6b7280;font-size:14px;margin-top:24px;">— {{sender_name}}</p>
  </div>
</div>`,
    };
  }),
];

export function replaceMergeTags(html: string, data: Record<string, string>): string {
  let result = html;
  for (const [key, value] of Object.entries(data)) {
    result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, "g"), value || "");
  }
  return result;
}

export function extractMergeTags(html: string): string[] {
  const matches = html.match(/\{\{(\w+)\}\}/g) || [];
  return [...new Set(matches.map(m => m.replace(/\{\{|\}\}/g, "")))];
}

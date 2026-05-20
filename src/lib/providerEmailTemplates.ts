import { ProviderTypeId } from "@/constants/providerTypes";

export interface ProviderEmailTemplate {
  id: string;
  name: string;
  description: string;
  subject: string;
  body_html: string;
  providerTypes: ProviderTypeId[] | "all";
  category: "nurture" | "recruitment" | "compliance" | "engagement" | "operations" | "custom";
}

export const PROVIDER_EMAIL_TEMPLATES: ProviderEmailTemplate[] = [
  // ===== SHARED (ALL) =====
  {
    id: "newsletter",
    name: "Newsletter",
    description: "Monthly newsletter with updates and insights",
    subject: "{{company_name}} Newsletter — {{month}}",
    category: "engagement",
    providerTypes: "all",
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
    category: "compliance",
    providerTypes: "all",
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
    id: "trial-offer-15day",
    name: "15-Day Trial — Pathway to Success",
    description: "Mirrors the live trial-onboarding email: hero, Start Here checklist, and 15-day game plan",
    subject: "Your 15-day FocusOS™ trial — {{company_name}}'s Pathway to Success",
    category: "nurture",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:'Inter',Arial,sans-serif;background:#ffffff;padding:32px 24px;color:#0f172a;">
  <div style="text-align:center;margin-bottom:8px;">
    <h1 style="font-size:28px;font-weight:800;color:#1e56c1;margin:0;">FocusOS™</h1>
    <p style="font-size:12px;color:#6b7280;margin:4px 0 0;letter-spacing:0.5px;">The Compliance Operating System for HCBS Providers</p>
  </div>

  <img src="https://wsnrbiavnlmjxadarsbd.supabase.co/storage/v1/object/public/email-assets/trial-onboarding/hero.jpg" width="552" alt="FocusOS dashboard overview" style="border-radius:12px;width:100%;height:auto;margin:16px 0 8px;display:block;" />

  <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />

  <h1 style="font-size:26px;font-weight:700;color:#0f172a;margin:0 0 12px;">Welcome, {{name}} — your trial starts now.</h1>

  <p style="font-size:15px;color:#334155;line-height:1.6;margin:0 0 18px;">
    {{company_name}}'s 15-day Enterprise trial is live. You and your whole team have full access — unlimited seats, no credit card.
  </p>

  <div style="text-align:center;margin:8px 0 24px;">
    <a href="{{cta_url}}" style="background:#0f766e;color:#ffffff;padding:14px 32px;border-radius:12px;font-size:16px;font-weight:600;text-decoration:none;display:inline-block;">Sign in to FocusOS →</a>
  </div>

  <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />

  <div style="background:#f0fdfa;border-radius:12px;padding:20px;margin:0 0 24px;border-left:4px solid #0f766e;">
    <h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 12px;">🚀 Start Here: Your Pathway to Success</h2>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">1. Sign in via the magic link above</p>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">2. Complete the HIPAA acknowledgment gate</p>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">3. <strong>Run the Compliance Snapshot</strong> — sets the baseline for your 15 days</p>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">4. Finish Agency Profile setup</p>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">5. Invite your team from the Team page</p>
  </div>

  <h2 style="font-size:22px;font-weight:700;color:#0f172a;margin:24px 0 8px;">📅 Your 15-Day Game Plan</h2>
  <p style="font-size:15px;color:#334155;line-height:1.6;margin:0 0 18px;">
    Each block below points you straight into the screens you need. The plan is your kickoff — no live call required for trial users.
  </p>

  <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:0 0 18px;border:1px solid #e2e8f0;">
    <p style="font-size:12px;font-weight:700;color:#1e56c1;margin:0 0 4px;letter-spacing:0.8px;text-transform:uppercase;">Days 1–2</p>
    <h3 style="font-size:17px;font-weight:700;color:#0f172a;margin:4px 0 10px;">Foundation — Start Here: Your Pathway to Success</h3>
    <img src="https://wsnrbiavnlmjxadarsbd.supabase.co/storage/v1/object/public/email-assets/trial-onboarding/foundation.jpg" width="552" alt="Foundation" style="border-radius:8px;width:100%;height:auto;margin:0 0 12px;display:block;" />

    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Sign in with the magic link</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Complete the HIPAA acknowledgment gate</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Run your Compliance Snapshot at /get-started</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Finish your Agency Profile setup</p>
  </div>

  <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:0 0 18px;border:1px solid #e2e8f0;">
    <p style="font-size:12px;font-weight:700;color:#1e56c1;margin:0 0 4px;letter-spacing:0.8px;text-transform:uppercase;">Days 3–4</p>
    <h3 style="font-size:17px;font-weight:700;color:#0f172a;margin:4px 0 10px;">Learn the Platform</h3>
    <img src="https://wsnrbiavnlmjxadarsbd.supabase.co/storage/v1/object/public/email-assets/trial-onboarding/learn.jpg" width="552" alt="Learn the Platform" style="border-radius:8px;width:100%;height:auto;margin:0 0 12px;display:block;" />

    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Learn → Cinematic Demos</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Learn → Onboarding walkthrough</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Walkthroughs — pick your role track</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Knowledge → Waiver Levels Guide</p>
  </div>

  <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:0 0 18px;border:1px solid #e2e8f0;">
    <p style="font-size:12px;font-weight:700;color:#1e56c1;margin:0 0 4px;letter-spacing:0.8px;text-transform:uppercase;">Days 5–7</p>
    <h3 style="font-size:17px;font-weight:700;color:#0f172a;margin:4px 0 10px;">Team &amp; Hiring</h3>
    <img src="https://wsnrbiavnlmjxadarsbd.supabase.co/storage/v1/object/public/email-assets/trial-onboarding/team.jpg" width="552" alt="Team and Hiring" style="border-radius:8px;width:100%;height:auto;margin:0 0 12px;display:block;" />

    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Invite unlimited employees from the Team page</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• HR Hub → Employee Records, credentials, training matrix</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Run hiring pipeline + e-sign offer</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Assign roles: owner, qa_lead, dsp, admin</p>
  </div>

  <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:0 0 18px;border:1px solid #e2e8f0;">
    <p style="font-size:12px;font-weight:700;color:#1e56c1;margin:0 0 4px;letter-spacing:0.8px;text-transform:uppercase;">Days 8–10</p>
    <h3 style="font-size:17px;font-weight:700;color:#0f172a;margin:4px 0 10px;">Compliance &amp; Reporting Cadence</h3>
    <img src="https://wsnrbiavnlmjxadarsbd.supabase.co/storage/v1/object/public/email-assets/trial-onboarding/compliance.jpg" width="552" alt="Compliance and Reporting" style="border-radius:8px;width:100%;height:auto;margin:0 0 12px;display:block;" />

    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Reporting Calendar — what's due this month</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Run a Mock Audit + export the branded Compliance PDF</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Complete a form from the Forms Library</p>
  </div>

  <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:0 0 18px;border:1px solid #e2e8f0;">
    <p style="font-size:12px;font-weight:700;color:#1e56c1;margin:0 0 4px;letter-spacing:0.8px;text-transform:uppercase;">Days 11–13</p>
    <h3 style="font-size:17px;font-weight:700;color:#0f172a;margin:4px 0 10px;">Daily Operations &amp; Logs</h3>
    <img src="https://wsnrbiavnlmjxadarsbd.supabase.co/storage/v1/object/public/email-assets/trial-onboarding/logs.jpg" width="552" alt="Daily Operations and Logs" style="border-radius:8px;width:100%;height:auto;margin:0 0 12px;display:block;" />

    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Time Clock from the Employee Portal</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• EVV — electronic visit verification</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• HPC and NMT daily logs</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• File an MUI/UI incident, route for QA review</p>
  </div>

  <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:0 0 18px;border:1px solid #e2e8f0;">
    <p style="font-size:12px;font-weight:700;color:#1e56c1;margin:0 0 4px;letter-spacing:0.8px;text-transform:uppercase;">Days 14–15</p>
    <h3 style="font-size:17px;font-weight:700;color:#0f172a;margin:4px 0 10px;">Billing &amp; Conversion</h3>
    <img src="https://wsnrbiavnlmjxadarsbd.supabase.co/storage/v1/object/public/email-assets/trial-onboarding/billing.jpg" width="552" alt="Billing and Conversion" style="border-radius:8px;width:100%;height:auto;margin:0 0 12px;display:block;" />

    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• 837P Billing + Waiver Billing review</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Review denial-prevention alerts</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Convert to paid Enterprise from the Team page</p>
  </div>

  <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />

  <h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 12px;">Need help while you explore?</h2>
  <p style="font-size:15px;color:#334155;line-height:1.6;margin:0 0 8px;">
    Ask <strong>FLO</strong>, your in-app AI assistant — open it from any page. Browse the Help Center and Community Forum any time.
  </p>
  <p style="font-size:13px;color:#64748b;line-height:1.5;margin:8px 0 16px;font-style:italic;">
    Live onboarding kickoff calls are included with paid Enterprise plans.
  </p>

  <div style="text-align:center;margin:8px 0 24px;">
    <a href="{{cta_url}}" style="background:#0f766e;color:#ffffff;padding:14px 32px;border-radius:12px;font-size:16px;font-weight:600;text-decoration:none;display:inline-block;">Open your workspace →</a>
  </div>

  <p style="font-size:13px;color:#64748b;text-align:center;margin:8px 0 16px;">Your trial ends on {{trial_end_date}}. Upgrade anytime from the Team page.</p>

  <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />
  <p style="font-size:12px;color:#9ca3af;margin:0 0 4px;">Questions? Reply to this email or reach us at info@focuseddriven.com</p>
  <p style="font-size:12px;color:#9ca3af;margin:0 0 4px;">— The FocusOS™ Team · Focused Driven Compliance Advisors, LLC</p>
</div>`,
  },
  {
    id: "trial-offer-15day-starter",
    name: "15-Day Trial — Starter Tier",
    description: "Trial onboarding tailored to Starter tier (solo / <4 clients, $447/qtr)",
    subject: "Your 15-day FocusOS™ Starter trial — {{company_name}}",
    category: "nurture",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:'Inter',Arial,sans-serif;background:#ffffff;padding:32px 24px;color:#0f172a;">
  <div style="text-align:center;margin-bottom:8px;">
    <h1 style="font-size:28px;font-weight:800;color:#0ea5e9;margin:0;">FocusOS™ Starter</h1>
    <p style="font-size:12px;color:#6b7280;margin:4px 0 0;letter-spacing:0.5px;">The Compliance Operating System for Solo HCBS Providers</p>
  </div>

  <img src="https://wsnrbiavnlmjxadarsbd.supabase.co/storage/v1/object/public/email-assets/trial-onboarding/hero.jpg" width="552" alt="FocusOS dashboard overview" style="border-radius:12px;width:100%;height:auto;margin:16px 0 8px;display:block;" />

  <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />

  <h1 style="font-size:26px;font-weight:700;color:#0f172a;margin:0 0 12px;">Welcome, {{name}} — your Starter trial starts now.</h1>

  <p style="font-size:15px;color:#334155;line-height:1.6;margin:0 0 18px;">
    {{company_name}}'s 15-day <strong>Starter</strong> trial is live. Get audit-ready without spreadsheets — designed for solo providers with under 4 clients. No credit card required.
  </p>

  <div style="text-align:center;margin:8px 0 24px;">
    <a href="{{cta_url}}" style="background:#0ea5e9;color:#ffffff;padding:14px 32px;border-radius:12px;font-size:16px;font-weight:600;text-decoration:none;display:inline-block;">Sign in to FocusOS →</a>
  </div>

  <div style="background:#f0f9ff;border-radius:12px;padding:20px;margin:0 0 24px;border-left:4px solid #0ea5e9;">
    <h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 12px;">🚀 Start Here</h2>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">1. Sign in via the magic link above</p>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">2. Complete the HIPAA acknowledgment</p>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">3. <strong>Run your Compliance Snapshot</strong></p>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">4. Finish Agency Profile setup</p>
  </div>

  <h2 style="font-size:22px;font-weight:700;color:#0f172a;margin:24px 0 8px;">📅 Your 15-Day Game Plan</h2>

  <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:0 0 18px;border:1px solid #e2e8f0;">
    <p style="font-size:12px;font-weight:700;color:#0ea5e9;margin:0 0 4px;letter-spacing:0.8px;text-transform:uppercase;">Days 1–4</p>
    <h3 style="font-size:17px;font-weight:700;color:#0f172a;margin:4px 0 10px;">Foundation &amp; Learn</h3>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Complete HIPAA gate &amp; Agency Profile</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Run your Compliance Snapshot</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Watch Cinematic Demos in Learn</p>
  </div>

  <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:0 0 18px;border:1px solid #e2e8f0;">
    <p style="font-size:12px;font-weight:700;color:#0ea5e9;margin:0 0 4px;letter-spacing:0.8px;text-transform:uppercase;">Days 5–10</p>
    <h3 style="font-size:17px;font-weight:700;color:#0f172a;margin:4px 0 10px;">Core Compliance</h3>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Reporting Calendar — what's due this month</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Run a Mock Audit &amp; export branded PDF</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Complete a form from the Forms Library</p>
  </div>

  <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:0 0 18px;border:1px solid #e2e8f0;">
    <p style="font-size:12px;font-weight:700;color:#0ea5e9;margin:0 0 4px;letter-spacing:0.8px;text-transform:uppercase;">Days 11–15</p>
    <h3 style="font-size:17px;font-weight:700;color:#0f172a;margin:4px 0 10px;">Daily Logs &amp; Conversion</h3>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• HPC and NMT daily logs</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• File an MUI/UI incident</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Convert to paid Starter ($447/qtr) from the Team page</p>
  </div>

  <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />

  <h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 12px;">Need help?</h2>
  <p style="font-size:15px;color:#334155;line-height:1.6;margin:0 0 8px;">
    Ask <strong>FLO</strong>, your in-app AI assistant — open it from any page.
  </p>

  <div style="text-align:center;margin:8px 0 24px;">
    <a href="{{cta_url}}" style="background:#0ea5e9;color:#ffffff;padding:14px 32px;border-radius:12px;font-size:16px;font-weight:600;text-decoration:none;display:inline-block;">Open your workspace →</a>
  </div>

  <p style="font-size:13px;color:#64748b;text-align:center;margin:8px 0 16px;">Your trial ends on {{trial_end_date}}. Upgrade anytime from the Team page.</p>

  <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />
  <p style="font-size:12px;color:#9ca3af;margin:0 0 4px;">Questions? Reply to this email or reach us at info@focuseddriven.com</p>
  <p style="font-size:12px;color:#9ca3af;margin:0 0 4px;">— The FocusOS™ Team · Focused Driven Compliance Advisors, LLC</p>
</div>`,
  },
  {
    id: "trial-offer-15day-professional",
    name: "15-Day Trial — Professional Tier",
    description: "Trial onboarding tailored to Professional tier (growing agencies, $1,047/qtr)",
    subject: "Your 15-day FocusOS™ Professional trial — {{company_name}}",
    category: "nurture",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:'Inter',Arial,sans-serif;background:#ffffff;padding:32px 24px;color:#0f172a;">
  <div style="text-align:center;margin-bottom:8px;">
    <h1 style="font-size:28px;font-weight:800;color:#7c3aed;margin:0;">FocusOS™ Professional</h1>
    <p style="font-size:12px;color:#6b7280;margin:4px 0 0;letter-spacing:0.5px;">The Compliance Operating System for Growing HCBS Agencies</p>
  </div>

  <img src="https://wsnrbiavnlmjxadarsbd.supabase.co/storage/v1/object/public/email-assets/trial-onboarding/hero.jpg" width="552" alt="FocusOS dashboard overview" style="border-radius:12px;width:100%;height:auto;margin:16px 0 8px;display:block;" />

  <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />

  <h1 style="font-size:26px;font-weight:700;color:#0f172a;margin:0 0 12px;">Welcome, {{name}} — your Professional trial starts now.</h1>

  <p style="font-size:15px;color:#334155;line-height:1.6;margin:0 0 18px;">
    {{company_name}}'s 15-day <strong>Professional</strong> trial is live. Add staff scheduling, billing automation, and full team management on top of core compliance. No credit card required.
  </p>

  <div style="text-align:center;margin:8px 0 24px;">
    <a href="{{cta_url}}" style="background:#7c3aed;color:#ffffff;padding:14px 32px;border-radius:12px;font-size:16px;font-weight:600;text-decoration:none;display:inline-block;">Sign in to FocusOS →</a>
  </div>

  <div style="background:#f5f3ff;border-radius:12px;padding:20px;margin:0 0 24px;border-left:4px solid #7c3aed;">
    <h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 12px;">🚀 Start Here</h2>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">1. Sign in via the magic link above</p>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">2. Complete the HIPAA acknowledgment</p>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">3. <strong>Run the Compliance Snapshot</strong></p>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">4. Invite your team from the Team page</p>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">5. Connect Stripe/QuickBooks for billing</p>
  </div>

  <h2 style="font-size:22px;font-weight:700;color:#0f172a;margin:24px 0 8px;">📅 Your 15-Day Game Plan</h2>

  <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:0 0 18px;border:1px solid #e2e8f0;">
    <p style="font-size:12px;font-weight:700;color:#7c3aed;margin:0 0 4px;letter-spacing:0.8px;text-transform:uppercase;">Days 1–4</p>
    <h3 style="font-size:17px;font-weight:700;color:#0f172a;margin:4px 0 10px;">Foundation</h3>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Complete HIPAA gate &amp; Agency Profile</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Run your Compliance Snapshot</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Invite staff &amp; assign roles (owner, qa_lead, dsp)</p>
  </div>

  <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:0 0 18px;border:1px solid #e2e8f0;">
    <p style="font-size:12px;font-weight:700;color:#7c3aed;margin:0 0 4px;letter-spacing:0.8px;text-transform:uppercase;">Days 5–10</p>
    <h3 style="font-size:17px;font-weight:700;color:#0f172a;margin:4px 0 10px;">Scheduling, Billing &amp; Compliance</h3>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Build your 7-day staff schedule</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Run Waiver Billing + review denial alerts</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Run a Mock Audit &amp; export branded PDF</p>
  </div>

  <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:0 0 18px;border:1px solid #e2e8f0;">
    <p style="font-size:12px;font-weight:700;color:#7c3aed;margin:0 0 4px;letter-spacing:0.8px;text-transform:uppercase;">Days 11–15</p>
    <h3 style="font-size:17px;font-weight:700;color:#0f172a;margin:4px 0 10px;">Operations &amp; Conversion</h3>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• EVV — electronic visit verification</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• HPC / NMT daily logs + MUI incident routing</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Convert to paid Professional ($1,047/qtr) from the Team page</p>
  </div>

  <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />

  <h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 12px;">Need help?</h2>
  <p style="font-size:15px;color:#334155;line-height:1.6;margin:0 0 8px;">
    Ask <strong>FLO</strong>, your in-app AI assistant — open it from any page.
  </p>

  <div style="text-align:center;margin:8px 0 24px;">
    <a href="{{cta_url}}" style="background:#7c3aed;color:#ffffff;padding:14px 32px;border-radius:12px;font-size:16px;font-weight:600;text-decoration:none;display:inline-block;">Open your workspace →</a>
  </div>

  <p style="font-size:13px;color:#64748b;text-align:center;margin:8px 0 16px;">Your trial ends on {{trial_end_date}}. Upgrade anytime from the Team page.</p>

  <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />
  <p style="font-size:12px;color:#9ca3af;margin:0 0 4px;">Questions? Reply to this email or reach us at info@focuseddriven.com</p>
  <p style="font-size:12px;color:#9ca3af;margin:0 0 4px;">— The FocusOS™ Team · Focused Driven Compliance Advisors, LLC</p>
</div>`,
  },
  {
    id: "trial-offer-15day-agency",
    name: "15-Day Trial — Agency Tier",
    description: "Trial onboarding tailored to Agency tier (EVV, Payroll, HR Hub, $1,468/qtr)",
    subject: "Your 15-day FocusOS™ Agency trial — {{company_name}}",
    category: "nurture",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:'Inter',Arial,sans-serif;background:#ffffff;padding:32px 24px;color:#0f172a;">
  <div style="text-align:center;margin-bottom:8px;">
    <h1 style="font-size:28px;font-weight:800;color:#0f766e;margin:0;">FocusOS™ Agency</h1>
    <p style="font-size:12px;color:#6b7280;margin:4px 0 0;letter-spacing:0.5px;">The Compliance Operating System for Established HCBS Agencies</p>
  </div>

  <img src="https://wsnrbiavnlmjxadarsbd.supabase.co/storage/v1/object/public/email-assets/trial-onboarding/hero.jpg" width="552" alt="FocusOS dashboard overview" style="border-radius:12px;width:100%;height:auto;margin:16px 0 8px;display:block;" />

  <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />

  <h1 style="font-size:26px;font-weight:700;color:#0f172a;margin:0 0 12px;">Welcome, {{name}} — your Agency trial starts now.</h1>

  <p style="font-size:15px;color:#334155;line-height:1.6;margin:0 0 18px;">
    {{company_name}}'s 15-day <strong>Agency</strong> trial is live. Full access to EVV, Payroll, HR Hub, 837P Billing, and the entire compliance suite. No credit card required.
  </p>

  <div style="text-align:center;margin:8px 0 24px;">
    <a href="{{cta_url}}" style="background:#0f766e;color:#ffffff;padding:14px 32px;border-radius:12px;font-size:16px;font-weight:600;text-decoration:none;display:inline-block;">Sign in to FocusOS →</a>
  </div>

  <div style="background:#f0fdfa;border-radius:12px;padding:20px;margin:0 0 24px;border-left:4px solid #0f766e;">
    <h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 12px;">🚀 Start Here</h2>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">1. Sign in via the magic link above</p>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">2. Complete the HIPAA acknowledgment</p>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">3. <strong>Run the Compliance Snapshot</strong></p>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">4. Invite your team &amp; configure HR Hub</p>
    <p style="font-size:14px;color:#0f172a;line-height:1.6;margin:0 0 6px;">5. Connect Payroll (QuickBooks/Gusto)</p>
  </div>

  <h2 style="font-size:22px;font-weight:700;color:#0f172a;margin:24px 0 8px;">📅 Your 15-Day Game Plan</h2>

  <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:0 0 18px;border:1px solid #e2e8f0;">
    <p style="font-size:12px;font-weight:700;color:#0f766e;margin:0 0 4px;letter-spacing:0.8px;text-transform:uppercase;">Days 1–4</p>
    <h3 style="font-size:17px;font-weight:700;color:#0f172a;margin:4px 0 10px;">Foundation &amp; Team</h3>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Complete HIPAA gate &amp; Agency Profile</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Run your Compliance Snapshot</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Invite staff, assign roles (owner, qa_lead, dsp, admin)</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• HR Hub → Employee Records &amp; credentials</p>
  </div>

  <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:0 0 18px;border:1px solid #e2e8f0;">
    <p style="font-size:12px;font-weight:700;color:#0f766e;margin:0 0 4px;letter-spacing:0.8px;text-transform:uppercase;">Days 5–10</p>
    <h3 style="font-size:17px;font-weight:700;color:#0f172a;margin:4px 0 10px;">EVV, Payroll &amp; Compliance</h3>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Set up EVV — electronic visit verification</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Connect Payroll (QuickBooks/Gusto OAuth sync)</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Reporting Calendar + Mock Audit + branded PDF</p>
  </div>

  <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:0 0 18px;border:1px solid #e2e8f0;">
    <p style="font-size:12px;font-weight:700;color:#0f766e;margin:0 0 4px;letter-spacing:0.8px;text-transform:uppercase;">Days 11–15</p>
    <h3 style="font-size:17px;font-weight:700;color:#0f172a;margin:4px 0 10px;">Billing &amp; Conversion</h3>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• 837P Billing + Waiver Billing review</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Review denial-prevention alerts &amp; MCO deadlines</p>
    <p style="font-size:14px;color:#334155;line-height:1.55;margin:0 0 4px;">• Convert to paid Agency ($1,468/qtr) from the Team page</p>
  </div>

  <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />

  <h2 style="font-size:18px;font-weight:700;color:#0f172a;margin:0 0 12px;">Need help while you explore?</h2>
  <p style="font-size:15px;color:#334155;line-height:1.6;margin:0 0 8px;">
    Ask <strong>FLO</strong>, your in-app AI assistant — open it from any page. Browse the Help Center and Community Forum any time.
  </p>

  <div style="text-align:center;margin:8px 0 24px;">
    <a href="{{cta_url}}" style="background:#0f766e;color:#ffffff;padding:14px 32px;border-radius:12px;font-size:16px;font-weight:600;text-decoration:none;display:inline-block;">Open your workspace →</a>
  </div>

  <p style="font-size:13px;color:#64748b;text-align:center;margin:8px 0 16px;">Your trial ends on {{trial_end_date}}. Upgrade anytime from the Team page.</p>

  <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />
  <p style="font-size:12px;color:#9ca3af;margin:0 0 4px;">Questions? Reply to this email or reach us at info@focuseddriven.com</p>
  <p style="font-size:12px;color:#9ca3af;margin:0 0 4px;">— The FocusOS™ Team · Focused Driven Compliance Advisors, LLC</p>
</div>`,
  },
  {
    id: "custom",
    name: "Custom",
    description: "Start from a blank canvas",
    subject: "",
    category: "custom",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <p>Hi {{name}},</p>
  <p></p>
  <p style="color:#6b7280;">— {{sender_name}}</p>
</div>`,
  },

  // ===== CONSULTANT =====
  {
    id: "consultant-lead-nurture",
    name: "Lead Nurture Drip",
    description: "Multi-touch lead warming sequence for prospective clients",
    subject: "Is Your Agency Ready for the Next DODD Review?",
    category: "nurture",
    providerTypes: ["consultant"],
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <h2 style="color:#0891b2;">Hi {{name}},</h2>
  <p>Many agencies in Ohio face the same challenge: <strong>staying compliant without burning out their team</strong>.</p>
  <p>At {{company_name}}, we've helped agencies like {{client_company}} reduce citations by an average of 70% while saving 15+ hours per month on documentation.</p>
  <div style="background:#ecfeff;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #0891b2;">
    <h3 style="margin-top:0;color:#0891b2;">🎯 Quick Self-Assessment</h3>
    <p>Are you confident your agency would pass a surprise DODD review today? If not, let's talk.</p>
  </div>
  <div style="text-align:center;margin:30px 0;">
    <a href="{{booking_url}}" style="background:#0891b2;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;">Book a Free Compliance Check →</a>
  </div>
  <p style="color:#6b7280;font-size:14px;">— {{sender_name}}, {{company_name}}</p>
</div>`,
  },
  {
    id: "consultant-proposal-followup",
    name: "Proposal Follow-Up",
    description: "Follow up after sending a consulting proposal",
    subject: "Following Up on Your Compliance Consulting Proposal",
    category: "nurture",
    providerTypes: ["consultant"],
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <h2>Hi {{name}},</h2>
  <p>I wanted to follow up on the proposal we shared for <strong>{{client_company}}</strong>.</p>
  <p>We outlined a {{engagement_type}} engagement that includes:</p>
  <ul>
    <li>{{service_1}}</li>
    <li>{{service_2}}</li>
    <li>{{service_3}}</li>
  </ul>
  <p>Do you have any questions, or would you like to schedule a brief call to discuss next steps?</p>
  <div style="text-align:center;margin:30px 0;">
    <a href="{{booking_url}}" style="background:#0891b2;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;">Schedule a Call</a>
  </div>
  <p style="color:#6b7280;">Best,<br/>{{sender_name}}</p>
</div>`,
  },
  {
    id: "consultant-client-update",
    name: "Client Status Update",
    description: "Monthly compliance update for active consulting clients",
    subject: "{{client_company}} — Monthly Compliance Summary",
    category: "engagement",
    providerTypes: ["consultant"],
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <h2 style="color:#0891b2;">Monthly Compliance Summary</h2>
  <p>Hi {{name}},</p>
  <p>Here's your monthly compliance status update for <strong>{{client_company}}</strong>:</p>
  <div style="background:#f0fdf4;padding:15px;border-radius:8px;margin:15px 0;">
    <h3 style="margin-top:0;color:#16a34a;">✅ Compliance Score: {{compliance_score}}%</h3>
  </div>
  <h3>Completed This Month:</h3>
  <ul><li>{{completed_item_1}}</li><li>{{completed_item_2}}</li></ul>
  <h3>Upcoming Actions:</h3>
  <ul><li>{{upcoming_item_1}}</li><li>{{upcoming_item_2}}</li></ul>
  <p style="color:#6b7280;">— {{sender_name}}</p>
</div>`,
  },
  {
    id: "consultant-webinar-replay",
    name: "Webinar Replay",
    description: "Share webinar replay with registrants",
    subject: "Watch the Replay: {{webinar_name}}",
    category: "engagement",
    providerTypes: ["consultant"],
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <h1 style="color:#0891b2;">🎬 Replay Available</h1>
  <p>Hi {{name}},</p>
  <p>The replay for <strong>"{{webinar_name}}"</strong> is now available.</p>
  <div style="text-align:center;margin:30px 0;">
    <a href="{{replay_url}}" style="background:#0891b2;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;">Watch Replay →</a>
  </div>
  <p>This replay will be available for a limited time.</p>
  <p style="color:#6b7280;">— {{sender_name}}</p>
</div>`,
  },



  // ===== GROUP HOME / ICF / SHARED LIVING (Residential) =====
  {
    id: "residential-dsp-recruiting",
    name: "DSP Recruiting Outreach",
    description: "Attract Direct Support Professionals to your agency",
    subject: "Join Our Team — Make a Difference as a DSP at {{company_name}}",
    category: "recruitment",
    providerTypes: ["group-home", "icf", "shared-living", "agency-nonmed"],
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <div style="background:linear-gradient(135deg,#3b82f6,#6366f1);color:white;padding:25px;border-radius:8px 8px 0 0;text-align:center;">
    <h1 style="margin:0;font-size:22px;">🤝 We're Hiring DSPs!</h1>
    <p style="margin:8px 0 0;opacity:0.9;">Make a real difference every day</p>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;padding:20px;border-radius:0 0 8px 8px;">
    <p>Hi {{name}},</p>
    <p><strong>{{company_name}}</strong> is looking for compassionate Direct Support Professionals to join our team.</p>
    <h3>What We Offer:</h3>
    <ul>
      <li>💰 Competitive pay: {{pay_range}}</li>
      <li>🏥 Health insurance & benefits</li>
      <li>📚 Paid training & certification support</li>
      <li>📈 Career advancement opportunities</li>
    </ul>
    <div style="text-align:center;margin:25px 0;">
      <a href="{{apply_url}}" style="background:#3b82f6;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;">Apply Now →</a>
    </div>
    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}, {{company_name}}</p>
  </div>
</div>`,
  },
  {
    id: "residential-family-update",
    name: "Family Newsletter",
    description: "Monthly update for families and guardians",
    subject: "{{company_name}} Family Update — {{month}}",
    category: "engagement",
    providerTypes: ["group-home", "icf", "shared-living"],
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <h1 style="color:#3b82f6;">Family Newsletter</h1>
  <p>Dear {{name}},</p>
  <p>Here's what's been happening at <strong>{{company_name}}</strong> this month:</p>
  <div style="background:#eff6ff;padding:20px;border-radius:8px;margin:20px 0;">
    <h3 style="margin-top:0;">🏠 Community Highlights</h3>
    <p>{{highlights}}</p>
  </div>
  <div style="background:#f0fdf4;padding:20px;border-radius:8px;margin:20px 0;">
    <h3 style="margin-top:0;">📅 Upcoming Events</h3>
    <p>{{events}}</p>
  </div>
  <p>We're always grateful for your partnership in supporting your loved one.</p>
  <p style="color:#6b7280;font-size:14px;">Warm regards,<br/>{{sender_name}}</p>
</div>`,
  },
  {
    id: "residential-cert-reminder",
    name: "Certification Expiry Reminder",
    description: "Remind staff about upcoming certification expirations",
    subject: "⚠️ Certification Expiring Soon — Action Required",
    category: "compliance",
    providerTypes: ["group-home", "icf", "shared-living", "home-health", "agency-nonmed"],
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <div style="background:#f59e0b;color:white;padding:15px;border-radius:8px 8px 0 0;">
    <h1 style="margin:0;font-size:18px;">⚠️ Certification Expiry Notice</h1>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;padding:20px;border-radius:0 0 8px 8px;">
    <p>Hi {{name}},</p>
    <p>Your <strong>{{cert_name}}</strong> is expiring on <strong>{{expiry_date}}</strong>.</p>
    <p>Please complete your renewal before the expiration date to maintain compliance.</p>
    <div style="background:#fef3c7;padding:15px;border-radius:8px;margin:15px 0;border-left:4px solid #f59e0b;">
      <strong>Steps to Renew:</strong>
      <ol style="margin:8px 0 0;padding-left:20px;">
        <li>{{renewal_step_1}}</li>
        <li>{{renewal_step_2}}</li>
      </ol>
    </div>
    <p style="color:#6b7280;font-size:14px;">— {{sender_name}}</p>
  </div>
</div>`,
  },

  // ===== HOME HEALTH =====
  {
    id: "homehealth-onboarding",
    name: "Staff Onboarding Welcome",
    description: "Welcome new home health staff with orientation details",
    subject: "Welcome to {{company_name}} — Your Onboarding Guide",
    category: "operations",
    providerTypes: ["home-health"],
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <h1 style="color:#dc2626;">Welcome to {{company_name}}!</h1>
  <p>Hi {{name}},</p>
  <p>We're thrilled to have you join our home health team. Here's everything you need to get started:</p>
  <div style="background:#fef2f2;padding:20px;border-radius:8px;margin:20px 0;">
    <h3 style="margin-top:0;">📋 Onboarding Checklist</h3>
    <ul>
      <li>Complete orientation training by {{orientation_date}}</li>
      <li>Submit BCI/FBI background check documentation</li>
      <li>Review POC documentation requirements</li>
      <li>Set up EVV mobile app</li>
    </ul>
  </div>
  <p>Your supervisor <strong>{{supervisor_name}}</strong> will be your point of contact.</p>
  <p style="color:#6b7280;font-size:14px;">— HR Team, {{company_name}}</p>
</div>`,
  },
  {
    id: "homehealth-poc-reminder",
    name: "POC Update Reminder",
    description: "Remind staff about Plan of Care documentation deadlines",
    subject: "📋 POC Update Due — {{client_name}}",
    category: "compliance",
    providerTypes: ["home-health"],
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <h2>Hi {{name}},</h2>
  <p>The Plan of Care (POC) for <strong>{{client_name}}</strong> is due for update by <strong>{{due_date}}</strong>.</p>
  <div style="background:#fef3c7;padding:15px;border-radius:8px;border-left:4px solid #f59e0b;margin:15px 0;">
    <strong>Required Documentation:</strong>
    <ul style="margin:8px 0 0;">
      <li>Updated service authorization</li>
      <li>Physician signature</li>
      <li>Current diagnosis codes</li>
    </ul>
  </div>
  <p>Timely POC updates prevent claim denials and ensure continued service delivery.</p>
  <p style="color:#6b7280;">— {{sender_name}}</p>
</div>`,
  },

  // ===== NEMT =====
  {
    id: "nemt-driver-recruiting",
    name: "Driver Recruiting",
    description: "Recruit new NEMT drivers with competitive offers",
    subject: "Drive With Us — {{company_name}} is Hiring!",
    category: "recruitment",
    providerTypes: ["medical-transport"],
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <div style="background:linear-gradient(135deg,#64748b,#475569);color:white;padding:25px;border-radius:8px 8px 0 0;text-align:center;">
    <h1 style="margin:0;font-size:22px;">🚗 Join Our NEMT Team</h1>
    <p style="margin:8px 0 0;opacity:0.9;">Help Medicaid members get to their appointments</p>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;padding:20px;border-radius:0 0 8px 8px;">
    <p>Hi {{name}},</p>
    <p><strong>{{company_name}}</strong> is looking for reliable drivers to provide non-emergency medical transportation.</p>
    <h3>Requirements:</h3>
    <ul>
      <li>Valid driver's license ({{license_type}})</li>
      <li>Clean driving record</li>
      <li>CPR/First Aid certification preferred</li>
    </ul>
    <h3>What We Offer:</h3>
    <ul>
      <li>Competitive per-trip compensation</li>
      <li>Flexible scheduling</li>
      <li>Vehicle maintenance support</li>
    </ul>
    <div style="text-align:center;margin:25px 0;">
      <a href="{{apply_url}}" style="background:#475569;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;">Apply Today →</a>
    </div>
  </div>
</div>`,
  },
  {
    id: "nemt-fleet-update",
    name: "Fleet & Route Update",
    description: "Announce fleet changes or route updates to drivers",
    subject: "Fleet Update: {{update_title}}",
    category: "operations",
    providerTypes: ["medical-transport"],
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <h2>Hi {{name}},</h2>
  <p>We have important fleet and route updates to share:</p>
  <div style="background:#f1f5f9;padding:20px;border-radius:8px;margin:20px 0;">
    <h3 style="margin-top:0;">🚗 {{update_title}}</h3>
    <p>{{update_details}}</p>
  </div>
  <p><strong>Effective Date:</strong> {{effective_date}}</p>
  <p>Please review and acknowledge this update. Contact dispatch with questions.</p>
  <p style="color:#6b7280;">— {{sender_name}}, Operations</p>
</div>`,
  },


  // ===== ADDED TO BALANCE CATEGORIES (target: 6 per non-custom segment) =====

  // --- ENGAGEMENT (+1) ---
  {
    id: "client-satisfaction-survey",
    name: "Client Satisfaction Survey",
    description: "Invite clients and families to share feedback via a short survey",
    subject: "Your feedback shapes {{company_name}} — 2 minutes?",
    category: "engagement",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#0f172a;">
  <h1 style="color:#7c3aed;">We'd love your feedback, {{name}}</h1>
  <p>At <strong>{{company_name}}</strong>, your experience drives every decision we make.</p>
  <p>Please take 2 minutes to share how we're doing — your input directly informs our next quarter of improvements.</p>
  <div style="text-align:center;margin:28px 0;">
    <a href="{{survey_url}}" style="background:#7c3aed;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:600;">Take the 2-Minute Survey →</a>
  </div>
  <p style="color:#6b7280;font-size:14px;">Thank you,<br/>{{sender_name}}</p>
</div>`,
  },

  // --- COMPLIANCE (+3) ---
  {
    id: "compliance-policy-update",
    name: "Policy & Procedure Update",
    description: "Notify staff of a revised policy and require acknowledgment",
    subject: "Policy Update — Acknowledgment Required by {{due_date}}",
    category: "compliance",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#0f172a;">
  <div style="background:#0f766e;color:#fff;padding:18px;border-radius:8px 8px 0 0;">
    <h1 style="margin:0;font-size:20px;">📘 Policy Update</h1>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;padding:20px;border-radius:0 0 8px 8px;">
    <p>Hi {{name}},</p>
    <p>We've updated the <strong>{{policy_name}}</strong> policy effective <strong>{{effective_date}}</strong>.</p>
    <p>{{summary_of_change}}</p>
    <div style="background:#ecfdf5;padding:14px;border-left:4px solid #10b981;border-radius:6px;margin:16px 0;">
      <strong>Action required:</strong> Read &amp; acknowledge by <strong>{{due_date}}</strong>.
    </div>
    <div style="text-align:center;margin:24px 0;">
      <a href="{{ack_url}}" style="background:#0f766e;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">Acknowledge Policy →</a>
    </div>
    <p style="color:#6b7280;font-size:13px;">— {{sender_name}}, Compliance</p>
  </div>
</div>`,
  },
  {
    id: "compliance-training-due",
    name: "Mandatory Training Due",
    description: "Remind staff that an annual or required training is due",
    subject: "Training Due: {{training_name}} — Complete by {{due_date}}",
    category: "compliance",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#0f172a;">
  <h2 style="color:#dc2626;">⏰ Training Due Soon</h2>
  <p>Hi {{name}},</p>
  <p>Your <strong>{{training_name}}</strong> certification expires on <strong>{{due_date}}</strong>. Please complete the renewal to stay compliant.</p>
  <ul>
    <li>Estimated time: {{duration}}</li>
    <li>Required for: {{role}}</li>
  </ul>
  <div style="text-align:center;margin:24px 0;">
    <a href="{{training_url}}" style="background:#dc2626;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">Start Training →</a>
  </div>
  <p style="color:#6b7280;font-size:13px;">— {{sender_name}}, HR &amp; Compliance</p>
</div>`,
  },
  {
    id: "compliance-audit-prep",
    name: "Audit Prep Checklist",
    description: "Pre-audit checklist for staff before a state or DODD site visit",
    subject: "Site Visit Prep — Checklist for {{audit_date}}",
    category: "compliance",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#0f172a;">
  <h1 style="color:#0f172a;">Site Visit Prep — {{audit_date}}</h1>
  <p>Hi {{name}},</p>
  <p>A {{audit_type}} review is scheduled for <strong>{{audit_date}}</strong>. Please complete the following before close of business <strong>{{prep_deadline}}</strong>:</p>
  <ol>
    <li>Review your client charts &amp; ISP signatures</li>
    <li>Confirm all MUI/UI incidents are filed and resolved</li>
    <li>Confirm training matrix is current</li>
    <li>Print Compliance Snapshot PDF from FocusOS</li>
    <li>Brief on-duty staff on Q&amp;A protocol</li>
  </ol>
  <div style="text-align:center;margin:24px 0;">
    <a href="{{prep_url}}" style="background:#1e56c1;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">Open Audit Prep →</a>
  </div>
  <p style="color:#6b7280;font-size:13px;">— {{sender_name}}, QA Lead</p>
</div>`,
  },

  // --- RECRUITMENT (+4) ---
  {
    id: "recruitment-application-received",
    name: "Application Received",
    description: "Confirm application receipt and outline next steps",
    subject: "We received your application — {{company_name}}",
    category: "recruitment",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#0f172a;">
  <h1 style="color:#0ea5e9;">Thanks for applying, {{name}}!</h1>
  <p>We've received your application for <strong>{{position}}</strong> at <strong>{{company_name}}</strong>.</p>
  <p><strong>What happens next:</strong></p>
  <ol>
    <li>Our team will review within 3 business days</li>
    <li>Qualified candidates receive an interview invite</li>
    <li>Offers are extended within 1 week of interview</li>
  </ol>
  <p>Have questions in the meantime? Just reply to this email.</p>
  <p style="color:#6b7280;font-size:13px;">— {{sender_name}}, Hiring Team</p>
</div>`,
  },
  {
    id: "recruitment-interview-invite",
    name: "Interview Invitation",
    description: "Invite candidate to schedule an interview",
    subject: "Let's talk — interview invite for {{position}}",
    category: "recruitment",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#0f172a;">
  <h2 style="color:#10b981;">You're invited to interview! 🎉</h2>
  <p>Hi {{name}},</p>
  <p>We were impressed by your application for <strong>{{position}}</strong> and would love to chat further.</p>
  <p>Please book a time that works for you:</p>
  <div style="text-align:center;margin:24px 0;">
    <a href="{{schedule_url}}" style="background:#10b981;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:600;">Schedule Interview →</a>
  </div>
  <p>Interviews are roughly 30 minutes via video call.</p>
  <p style="color:#6b7280;font-size:13px;">— {{sender_name}}, {{company_name}}</p>
</div>`,
  },
  {
    id: "recruitment-offer-letter",
    name: "Offer Letter",
    description: "Extend a formal offer to a candidate",
    subject: "Your offer from {{company_name}} 🎉",
    category: "recruitment",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#0f172a;">
  <div style="background:linear-gradient(135deg,#10b981,#0ea5e9);color:#fff;padding:24px;border-radius:8px 8px 0 0;text-align:center;">
    <h1 style="margin:0;">Welcome to the team, {{name}}!</h1>
  </div>
  <div style="border:1px solid #e5e7eb;border-top:none;padding:24px;border-radius:0 0 8px 8px;">
    <p>We're thrilled to offer you the <strong>{{position}}</strong> role at <strong>{{company_name}}</strong>.</p>
    <ul>
      <li><strong>Start date:</strong> {{start_date}}</li>
      <li><strong>Compensation:</strong> {{pay_rate}}</li>
      <li><strong>Schedule:</strong> {{schedule}}</li>
    </ul>
    <p>Please review the full offer details and sign electronically below.</p>
    <div style="text-align:center;margin:24px 0;">
      <a href="{{offer_url}}" style="background:#10b981;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:600;">Review &amp; Sign Offer →</a>
    </div>
    <p style="color:#6b7280;font-size:13px;">Welcome aboard,<br/>{{sender_name}}</p>
  </div>
</div>`,
  },
  {
    id: "recruitment-talent-pool",
    name: "Talent Pool Nurture",
    description: "Keep silver-medal candidates warm for future openings",
    subject: "We haven't forgotten about you, {{name}}",
    category: "recruitment",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#0f172a;">
  <h2 style="color:#7c3aed;">Still on our radar 🎯</h2>
  <p>Hi {{name}},</p>
  <p>Thanks again for interviewing with <strong>{{company_name}}</strong>. While we went with another candidate this round, you stood out — and we'd love to keep in touch.</p>
  <p>We expect new openings in <strong>{{timeframe}}</strong>. Would you like to be the first to hear when {{role_type}} roles open up?</p>
  <div style="text-align:center;margin:24px 0;">
    <a href="{{optin_url}}" style="background:#7c3aed;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">Keep Me Posted →</a>
  </div>
  <p style="color:#6b7280;font-size:13px;">— {{sender_name}}, Hiring Team</p>
</div>`,
  },

  // --- OPERATIONS (+4) ---
  {
    id: "ops-shift-coverage-needed",
    name: "Shift Coverage Needed",
    description: "Alert staff that a shift needs coverage",
    subject: "Shift coverage needed — {{shift_date}} {{shift_time}}",
    category: "operations",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#0f172a;">
  <h2 style="color:#f59e0b;">🆘 Shift Coverage Needed</h2>
  <p>Hi {{name}},</p>
  <p>We need coverage for the following shift:</p>
  <div style="background:#fffbeb;border-left:4px solid #f59e0b;padding:14px;border-radius:6px;margin:14px 0;">
    <p style="margin:0;"><strong>Date:</strong> {{shift_date}}</p>
    <p style="margin:0;"><strong>Time:</strong> {{shift_time}}</p>
    <p style="margin:0;"><strong>Location:</strong> {{location}}</p>
    <p style="margin:0;"><strong>Client:</strong> {{client_initials}}</p>
  </div>
  <div style="text-align:center;margin:24px 0;">
    <a href="{{claim_url}}" style="background:#f59e0b;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">Claim This Shift →</a>
  </div>
  <p style="color:#6b7280;font-size:13px;">— {{sender_name}}, Scheduling</p>
</div>`,
  },
  {
    id: "ops-payroll-reminder",
    name: "Payroll Cutoff Reminder",
    description: "Remind staff to submit timesheets before payroll cutoff",
    subject: "Timesheet due by {{cutoff_time}} — {{cutoff_date}}",
    category: "operations",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#0f172a;">
  <h2 style="color:#0f766e;">⏱ Timesheet Cutoff</h2>
  <p>Hi {{name}},</p>
  <p>Friendly reminder: timesheets are due by <strong>{{cutoff_time}}</strong> on <strong>{{cutoff_date}}</strong> for pay period <strong>{{pay_period}}</strong>.</p>
  <p>Late submissions will be processed on the next pay cycle.</p>
  <div style="text-align:center;margin:24px 0;">
    <a href="{{timesheet_url}}" style="background:#0f766e;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">Submit Timesheet →</a>
  </div>
  <p style="color:#6b7280;font-size:13px;">— {{sender_name}}, Payroll</p>
</div>`,
  },
  {
    id: "ops-system-maintenance",
    name: "System Maintenance Notice",
    description: "Notify users of scheduled downtime or maintenance",
    subject: "Scheduled maintenance — {{maintenance_date}}",
    category: "operations",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#0f172a;">
  <h2 style="color:#475569;">🛠 Scheduled Maintenance</h2>
  <p>Hi {{name}},</p>
  <p>FocusOS will be briefly offline for scheduled maintenance:</p>
  <ul>
    <li><strong>Date:</strong> {{maintenance_date}}</li>
    <li><strong>Window:</strong> {{start_time}} – {{end_time}} ({{timezone}})</li>
    <li><strong>Impact:</strong> {{impact_summary}}</li>
  </ul>
  <p>Please plan time-clock and EVV entries accordingly. Offline mode will auto-sync once service is restored.</p>
  <p style="color:#6b7280;font-size:13px;">— {{sender_name}}, Operations</p>
</div>`,
  },
  {
    id: "ops-monthly-ops-report",
    name: "Monthly Ops Report",
    description: "Send leadership a recap of operational KPIs for the month",
    subject: "{{company_name}} — {{month}} Operations Recap",
    category: "operations",
    providerTypes: "all",
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#0f172a;">
  <h1 style="color:#1e56c1;">{{month}} Operations Recap</h1>
  <p>Hi {{name}},</p>
  <p>Here's how {{company_name}} performed this month:</p>
  <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px;margin:16px 0;">
    <p style="margin:0 0 6px;"><strong>Billable hours:</strong> {{billable_hours}}</p>
    <p style="margin:0 0 6px;"><strong>Active clients:</strong> {{active_clients}}</p>
    <p style="margin:0 0 6px;"><strong>Open shifts:</strong> {{open_shifts}}</p>
    <p style="margin:0 0 6px;"><strong>MUI/UI filed:</strong> {{incidents}}</p>
    <p style="margin:0;"><strong>Audit readiness:</strong> {{audit_score}}%</p>
  </div>
  <div style="text-align:center;margin:24px 0;">
    <a href="{{report_url}}" style="background:#1e56c1;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">View Full Report →</a>
  </div>
  <p style="color:#6b7280;font-size:13px;">— {{sender_name}}, Operations</p>
</div>`,
  },

  // ===== ADULT DAY =====
  {
    id: "ads-activity-highlights",
    name: "Activity Highlights",
    description: "Share weekly activity highlights with families",
    subject: "This Week at {{company_name}} — Activities & Fun!",
    category: "engagement",
    providerTypes: ["adult-day"],
    body_html: `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
  <h1 style="color:#eab308;">🌞 This Week's Highlights</h1>
  <p>Dear {{name}},</p>
  <p>Here's what your loved one enjoyed at <strong>{{company_name}}</strong> this week:</p>
  <div style="background:#fefce8;padding:20px;border-radius:8px;margin:20px 0;">
    <p>{{activity_summary}}</p>
  </div>
  <h3>📅 Coming Up Next Week:</h3>
  <ul><li>{{upcoming_1}}</li><li>{{upcoming_2}}</li></ul>
  <p style="color:#6b7280;font-size:14px;">— {{sender_name}}, {{company_name}}</p>
</div>`,
  },
];

/**
 * Get templates filtered by provider type. Returns "all" templates plus provider-specific ones.
 */
export function getTemplatesForProvider(providerType: ProviderTypeId): ProviderEmailTemplate[] {
  return PROVIDER_EMAIL_TEMPLATES.filter(
    (t) => t.providerTypes === "all" || t.providerTypes.includes(providerType)
  );
}

/**
 * Get unique template categories for a provider.
 */
export function getTemplateCategoriesForProvider(providerType: ProviderTypeId): string[] {
  const templates = getTemplatesForProvider(providerType);
  return [...new Set(templates.map((t) => t.category))];
}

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

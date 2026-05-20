import { useState } from "react";
import DOMPurify from "dompurify";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Eye, Mail, MousePointer } from "lucide-react";
import { motion } from "framer-motion";

// Email template definitions (matching edge function)
const EMAIL_TEMPLATES = {
  // Standard follow-up sequences
  reminder_snapshot: {
    name: "Reminder: Take Snapshot",
    sequence: "email_to_snapshot",
    step: 1,
    subjects: [
      { id: "control", subject: "Your free compliance check is waiting" },
      { id: "urgency", subject: "⏰ Don't let compliance gaps catch you off guard" },
      { id: "benefit", subject: "See your compliance score in 5 minutes (free)" },
    ],
    preview: `
      <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #1a1a2e;">Hey [First Name],</h1>
        <p>You signed up for our free compliance resources, but haven't taken your <strong>5-minute Compliance Snapshot</strong> yet.</p>
        <p>This quick assessment will show you:</p>
        <ul>
          <li>Your current compliance score across 5 key domains</li>
          <li>Specific gaps that could trip you up during surveys</li>
          <li>Actionable fixes you can implement today</li>
        </ul>
        <p style="margin: 30px 0;">
          <a href="#" style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Take Your Free Snapshot →
          </a>
        </p>
        <p style="color: #666;">It takes just 5 minutes and requires no signup.</p>
        <p>Best,<br>The FocusOS Team</p>
      </div>
    `,
  },
  value_content: {
    name: "Value: Common Gaps",
    sequence: "email_to_snapshot",
    step: 2,
    subjects: [
      { id: "control", subject: "3 compliance gaps most agencies miss" },
      { id: "curiosity", subject: "The #1 thing surveyors look for (that agencies forget)" },
      { id: "social", subject: "Why 500+ agencies avoid these common mistakes" },
    ],
    preview: `
      <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #1a1a2e;">3 Compliance Gaps Most Agencies Miss</h1>
        <p>Hey [First Name],</p>
        <p>After working with hundreds of Ohio DODD agencies, we've identified the three most common compliance blind spots:</p>
        <ol>
          <li><strong>Outdated Training Records</strong> - Staff certifications that expired without anyone noticing</li>
          <li><strong>Missing Documentation</strong> - Critical forms that aren't where they should be</li>
          <li><strong>Policy Inconsistencies</strong> - Policies that don't match current DODD requirements</li>
        </ol>
        <p>Want to know if these affect your agency?</p>
        <p style="margin: 30px 0;">
          <a href="#" style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Check Your Compliance Score →
          </a>
        </p>
        <p>Best,<br>The FocusOS Team</p>
      </div>
    `,
  },
  final_reminder: {
    name: "Final Reminder",
    sequence: "email_to_snapshot",
    step: 3,
    subjects: [
      { id: "control", subject: "Last chance: Free compliance assessment" },
      { id: "fomo", subject: "We're closing this offer soon..." },
      { id: "personal", subject: "Quick question about your agency" },
    ],
    preview: `
      <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #1a1a2e;">Last Chance: Your Free Assessment</h1>
        <p>Hey [First Name],</p>
        <p>This is my last email about our free Compliance Snapshot.</p>
        <p>I don't want to keep bugging you, but I also don't want you to miss out on a free tool that could save you hours of stress before your next survey.</p>
        <p><strong>500+ Ohio agencies</strong> have used this assessment to identify and fix compliance gaps before surveyors found them.</p>
        <p style="margin: 30px 0;">
          <a href="#" style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Take the 5-Minute Assessment →
          </a>
        </p>
        <p style="color: #666;">No signup required. No credit card. Just actionable insights.</p>
        <p>All the best,<br>The FocusOS Team</p>
      </div>
    `,
  },
  post_snapshot_value: {
    name: "Post-Snapshot Value",
    sequence: "snapshot_to_signup",
    step: 1,
    subjects: [
      { id: "control", subject: "Here's how to act on your compliance score" },
      { id: "action", subject: "Your 3-step action plan is ready" },
    ],
    preview: `
      <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #1a1a2e;">Your Next Steps After the Snapshot</h1>
        <p>Hey [First Name],</p>
        <p>Thanks for completing your Compliance Snapshot! Now let's turn those insights into action.</p>
        <p><strong>Here's what successful agencies do next:</strong></p>
        <ol>
          <li>Create a free account to save your results</li>
          <li>Use our 90-Day Game Plan to prioritize fixes</li>
          <li>Track progress with our compliance calendar</li>
        </ol>
        <p style="margin: 30px 0;">
          <a href="#" style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Create Your Free Account →
          </a>
        </p>
        <p>Best,<br>The FocusOS Team</p>
      </div>
    `,
  },
  free_tools_intro: {
    name: "Free Tools Intro",
    sequence: "snapshot_to_signup",
    step: 2,
    subjects: [
      { id: "control", subject: "Free tools to fix your top compliance gaps" },
      { id: "value", subject: "10+ hours saved weekly — here's how" },
    ],
    preview: `
      <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #1a1a2e;">Free Tools to Fix Your Top Gaps</h1>
        <p>Hey [First Name],</p>
        <p>Based on your Snapshot results, here are free tools that can help:</p>
        <ul>
          <li><strong>Training Matrix</strong> - Track all staff certifications in one place</li>
          <li><strong>DODD Forms Library</strong> - Quick access to required forms</li>
          <li><strong>Compliance Calendar</strong> - Never miss a deadline</li>
        </ul>
        <p>All of these are included in our free tier - no credit card required.</p>
        <p style="margin: 30px 0;">
          <a href="#" style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Access Free Tools →
          </a>
        </p>
        <p>Best,<br>The FocusOS Team</p>
      </div>
    `,
  },
  social_proof: {
    name: "Social Proof",
    sequence: "snapshot_to_signup",
    step: 3,
    subjects: [
      { id: "control", subject: "Join 500+ agencies who passed their last audit" },
      { id: "testimonial", subject: '"Our last survey was citation-free" — Sarah M.' },
    ],
    preview: `
      <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #1a1a2e;">Join 500+ Agencies Who Pass DODD Audits</h1>
        <p>Hey [First Name],</p>
        <p>Here's what other agency directors are saying:</p>
        <blockquote style="border-left: 4px solid #E07A5F; padding-left: 20px; margin: 20px 0; font-style: italic;">
          "This platform saved us 10+ hours weekly on compliance tracking. Our last survey was citation-free!"
          <br><br>— Sarah M., Agency Director
        </blockquote>
        <p>Ready to join them?</p>
        <p style="margin: 30px 0;">
          <a href="#" style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Start Your Free Account →
          </a>
        </p>
        <p>Best,<br>The FocusOS Team</p>
      </div>
    `,
  },
};

// Behavioral segment templates
const BEHAVIORAL_TEMPLATES = {
  opened_not_clicked: {
    name: "Opened But Didn't Click",
    segment: "Re-engagement",
    subjects: [
      { id: "curiosity", subject: "Did something catch your eye?" },
      { id: "value", subject: "Here's what you're missing..." },
      { id: "direct", subject: "Quick question about compliance" },
    ],
    preview: `
      <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #1a1a2e;">Hey [First Name],</h1>
        <p>I noticed you opened my last email but didn't get a chance to check out the Compliance Snapshot.</p>
        <p>Totally get it — busy days happen!</p>
        <p>Here's what makes the Snapshot worth 5 minutes:</p>
        <ul style="line-height: 1.8;">
          <li><strong>Instant score</strong> across 5 compliance domains</li>
          <li><strong>Zero signup required</strong> — just answer a few questions</li>
          <li><strong>Personalized tips</strong> you can implement today</li>
        </ul>
        <p style="margin: 30px 0;">
          <a href="#" style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Get Your Score Now →
          </a>
        </p>
        <p style="color: #666;">No strings attached. Just actionable insights.</p>
        <p>Best,<br>The FocusOS Team</p>
      </div>
    `,
  },
  clicked_not_converted: {
    name: "Clicked But Didn't Convert",
    segment: "Objection Handling",
    subjects: [
      { id: "objection", subject: "Is something holding you back?" },
      { id: "social", subject: "500+ agencies made the switch — here's why" },
      { id: "value", subject: "Unlock your full compliance toolkit" },
    ],
    preview: `
      <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #1a1a2e;">Hey [First Name],</h1>
        <p>I saw you checked out our compliance tools — that's awesome!</p>
        <p>I'm curious: <strong>what's holding you back from signing up?</strong></p>
        <p>If it's any of these, I want you to know:</p>
        <ul style="line-height: 1.8;">
          <li><strong>"Is it really free?"</strong> — Yes! No credit card, no trial limits</li>
          <li><strong>"Will it take too long?"</strong> — 5 minutes to set up, saves 10+ hours/week</li>
          <li><strong>"Is it DODD-specific?"</strong> — Built by Ohio compliance experts</li>
        </ul>
        <p style="margin: 30px 0;">
          <a href="#" style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Start Your Free Account →
          </a>
        </p>
        <p style="color: #666;">Or just reply to this email — I'd love to hear what's on your mind.</p>
        <p>Best,<br>The FocusOS Team</p>
      </div>
    `,
  },
  cold_lead: {
    name: "Cold Lead - Break Up",
    segment: "Win-Back",
    subjects: [
      { id: "last_chance", subject: "Should I close your file?" },
      { id: "new_angle", subject: "Compliance doesn't have to be hard" },
    ],
    preview: `
      <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #1a1a2e;">Should I close your file, [First Name]?</h1>
        <p>I've sent a few emails about our free compliance tools, but haven't heard back from you.</p>
        <p>No worries if it's not the right time — I just don't want to keep emailing if you're not interested.</p>
        <p><strong>If you still want to:</strong></p>
        <ul style="line-height: 1.8;">
          <li>Get a free compliance score in 5 minutes</li>
          <li>Access DODD-specific resources and templates</li>
          <li>Join 500+ Ohio agencies who trust our tools</li>
        </ul>
        <p style="margin: 30px 0;">
          <a href="#" style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Yes, Keep Me Updated →
          </a>
        </p>
        <p style="color: #666;">If I don't hear from you, I'll stop emailing. Thanks for your time either way!</p>
        <p>Best,<br>The FocusOS Team</p>
      </div>
    `,
  },
};

// 15-Day Free Trial invitations per tier (matches CampaignComposer trial templates)
const TIER_META = {
  starter:      { label: "Starter",      price: "$447/quarter",   c1: "#0ea5e9", c2: "#2563eb", pitch: "Solo providers (<4 clients) — get audit-ready without spreadsheets.",          feature: "core compliance tools" },
  growth:       { label: "Growth",       price: "$627/quarter",   c1: "#10b981", c2: "#059669", pitch: "Small agencies (5-15 clients) — add EVV, county board tracking, and reminders.", feature: "EVV & compliance cycles" },
  professional: { label: "Professional", price: "$1,047/quarter", c1: "#0891b2", c2: "#0e7490", pitch: "Mid-size agencies — 837P claims, MCO submission, and full audit scenarios.",   feature: "billing automation & HR Hub" },
  agency:       { label: "Agency",       price: "$1,468/quarter", c1: "#7c3aed", c2: "#4f46e5", pitch: "Large agencies (15-30 clients) — revenue forecasting, family portal, full HR.", feature: "EVV, payroll, and HR Hub" },
  enterprise:   { label: "Enterprise",   price: "$2,517/quarter", c1: "#0f172a", c2: "#1e293b", pitch: "Multi-state, multi-location operators — enterprise governance.",                 feature: "multi-state and SOC 2 workflows" },
} as const;

const TRIAL_TEMPLATES = Object.fromEntries(
  (Object.keys(TIER_META) as (keyof typeof TIER_META)[]).map((tier) => {
    const m = TIER_META[tier];
    return [
      `trial_15day_${tier}`,
      {
        name: `15-Day Trial — ${m.label} (${m.price})`,
        tier: m.label,
        subjects: [
          { id: "control",   subject: `[First Name], your 15-day FocusOS™ ${m.label} trial is ready` },
          { id: "benefit",   subject: `Try FocusOS™ ${m.label} free for 15 days — full access, no card` },
          { id: "urgency",   subject: `Start your free ${m.label} trial before audit season hits` },
        ],
        preview: `
          <div style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;color:#111827;">
            <div style="background:linear-gradient(135deg,${m.c1},${m.c2});color:white;padding:24px;border-radius:12px 12px 0 0;">
              <p style="margin:0;font-size:11px;letter-spacing:1px;text-transform:uppercase;opacity:0.85;">15-Day Free Trial</p>
              <h1 style="margin:6px 0 0;font-size:22px;">FocusOS™ ${m.label}</h1>
              <p style="margin:6px 0 0;opacity:0.9;font-size:14px;">${m.pitch}</p>
            </div>
            <div style="border:1px solid #e5e7eb;border-top:none;padding:20px;border-radius:0 0 12px 12px;">
              <p>Hi [First Name],</p>
              <p>You're invited to a <strong>15-day free trial</strong> of FocusOS™ ${m.label} — full access, no credit card required.</p>
              <h3 style="color:${m.c2};margin-bottom:8px;">What you can do in 15 days</h3>
              <ul style="padding-left:20px;line-height:1.6;">
                <li>Run a Mock Audit and see your compliance score</li>
                <li>Import staff, clients, and active service plans</li>
                <li>Track Ohio OTS metrics &amp; MUI incidents</li>
                <li>Test ${m.feature}</li>
              </ul>
              <div style="background:#f8fafc;border:1px solid #e2e8f0;padding:14px;border-radius:8px;margin:16px 0;font-size:13px;color:#475569;">
                15 days · cancel anytime · then ${m.price}, billed quarterly
              </div>
              <p style="text-align:center;margin:24px 0;">
                <a href="#" style="background:${m.c2};color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">Start My 15-Day Trial →</a>
              </p>
              <p style="color:#6b7280;font-size:13px;">— The FocusOS Team</p>
            </div>
          </div>
        `,
      },
    ];
  })
) as Record<string, { name: string; tier: string; subjects: { id: string; subject: string }[]; preview: string }>;

type TemplateBase = {
  name: string;
  subjects: { id: string; subject: string }[];
  preview: string;
};

type SequenceTemplate = TemplateBase & {
  sequence: string;
  step: number;
};

type BehavioralTemplate = TemplateBase & {
  segment: string;
};

type TrialTemplate = TemplateBase & {
  tier: string;
};

export default function EmailTemplatePreview() {
  const [selectedType, setSelectedType] = useState<"sequence" | "behavioral" | "trial">("sequence");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("reminder_snapshot");

  const templates =
    selectedType === "sequence" ? EMAIL_TEMPLATES :
    selectedType === "behavioral" ? BEHAVIORAL_TEMPLATES :
    TRIAL_TEMPLATES;
  const currentTemplate =
    selectedType === "sequence"
      ? (EMAIL_TEMPLATES[selectedTemplate as keyof typeof EMAIL_TEMPLATES] as SequenceTemplate | undefined)
      : selectedType === "behavioral"
        ? (BEHAVIORAL_TEMPLATES[selectedTemplate as keyof typeof BEHAVIORAL_TEMPLATES] as BehavioralTemplate | undefined)
        : (TRIAL_TEMPLATES[selectedTemplate] as TrialTemplate | undefined);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Tabs value={selectedType} onValueChange={(v) => {
          const next = v as "sequence" | "behavioral" | "trial";
          setSelectedType(next);
          setSelectedTemplate(
            next === "sequence" ? "reminder_snapshot" :
            next === "behavioral" ? "opened_not_clicked" :
            "trial_15day_starter"
          );
        }}>
          <TabsList>
            <TabsTrigger value="sequence">Sequence Emails</TabsTrigger>
            <TabsTrigger value="behavioral">Behavioral Emails</TabsTrigger>
            <TabsTrigger value="trial">Trial Invitations</TabsTrigger>
          </TabsList>
        </Tabs>

        <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
          <SelectTrigger className="w-[280px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(templates).map(([key, template]) => (
              <SelectItem key={key} value={key}>
                {template.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Template Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-primary" />
              {currentTemplate?.name}
            </CardTitle>
            <CardDescription>
              {selectedType === "sequence"
                ? `Sequence: ${(currentTemplate as any).sequence} • Step ${(currentTemplate as any).step}`
                : selectedType === "behavioral"
                  ? `Segment: ${(currentTemplate as any).segment}`
                  : `Tier: ${(currentTemplate as any).tier} • 15-Day Free Trial`
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                <Eye className="w-4 h-4" />
                A/B Subject Line Variants
              </h4>
              <div className="space-y-2">
                {currentTemplate?.subjects.map((variant, idx) => (
                  <div 
                    key={variant.id}
                    className="p-3 rounded-lg bg-muted/50 border border-border/50"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-xs capitalize">
                        {variant.id}
                      </Badge>
                      {idx === 0 && (
                        <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">
                          Control
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm">{variant.subject}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-border/50">
              <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                <MousePointer className="w-4 h-4" />
                Tracked Elements
              </h4>
              <ul className="text-sm text-foreground space-y-1">
                <li>• Open tracking pixel (invisible 1x1 GIF)</li>
                <li>• CTA button clicks with UTM parameters</li>
                <li>• Unsubscribe link in footer</li>
                <li>• A/B variant identifier for analytics</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Email Preview */}
        <Card>
          <CardHeader>
            <CardTitle>Email Preview</CardTitle>
            <CardDescription>How recipients will see this email</CardDescription>
          </CardHeader>
          <CardContent>
            <motion.div 
              key={selectedTemplate}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-lg border shadow-inner overflow-hidden"
            >
              <div 
                className="p-4 text-gray-900"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(currentTemplate?.preview || "", { ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'a', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'div', 'span', 'img', 'table', 'tr', 'td', 'th', 'tbody', 'thead', 'hr', 'b', 'i', 'blockquote', 'pre', 'code'], ALLOWED_ATTR: ['href', 'style', 'src', 'alt', 'class', 'id', 'target', 'rel', 'width', 'height', 'colspan', 'rowspan'] }) }}
              />
              {/* Footer preview */}
              <div className="border-t p-4 text-center text-xs text-gray-400">
                © 2026 Focused Driven Compliance Advisors, LLC<br />
                <span className="text-blue-500 underline cursor-pointer">Manage email preferences</span> | 
                <span className="text-blue-500 underline cursor-pointer ml-1">Unsubscribe</span>
              </div>
            </motion.div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

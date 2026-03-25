import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CheckCircle2, Rocket, Camera, Compass, GraduationCap, Shield, Settings2, Smartphone, AlertTriangle, Lightbulb } from "lucide-react";

const steps = [
  {
    id: "step-1",
    number: 1,
    title: "Create Your Account",
    icon: Rocket,
    color: "text-pink-500",
    description: "Walk the user through signing up and verifying their email.",
    actions: [
      "Navigate to the FocusOS login page",
      'Click "Sign Up" and enter email + password (or use Google sign-in)',
      "Check email for verification link and click to confirm",
      "Once verified, log in to access the platform",
    ],
    tip: "Users must verify their email before they can sign in. If they don't see the email, check the spam folder.",
  },
  {
    id: "step-2",
    number: 2,
    title: "Agency Setup Wizard",
    icon: Settings2,
    color: "text-orange-500",
    description: "Guide the user through the initial agency profile configuration.",
    actions: [
      "After first login, the user is automatically redirected to /welcome",
      "Select the correct Provider Type (e.g., ICF, Group Home, Shared Living)",
      "Enter agency name, NPI, and contact information",
      'Complete all required fields and click "Save"',
      "The setup wizard marks their profile as complete",
    ],
    tip: "The provider type selection drives which features and compliance modules are shown throughout the app.",
  },
  {
    id: "step-3",
    number: 3,
    title: "Take the FocusOS Snapshot",
    icon: Camera,
    color: "text-emerald-500",
    description: "A 5-minute compliance self-assessment to establish a baseline.",
    actions: [
      "Navigate to Get Started → FocusOS™ Snapshot",
      "Answer questions about current compliance status across domains",
      "Review the generated compliance score and risk areas",
      "Save results — these persist for historical tracking",
    ],
    tip: "The Snapshot results feed into the Command Center dashboard and help prioritize next steps.",
  },
  {
    id: "step-4",
    number: 4,
    title: "Explore the Command Center",
    icon: Compass,
    color: "text-sky-500",
    description: "The daily dashboard showing compliance scores and action items.",
    actions: [
      "Navigate to Command Center (home page for authenticated users)",
      "Review the Ready Score and traffic-light indicators",
      "Check the Daily Digest for upcoming deadlines and nudges",
      "Explore onboarding nudges that suggest next actions",
    ],
    tip: "Encourage users to check the Command Center daily — aim for a Ready Score of 90%+.",
  },
  {
    id: "step-5",
    number: 5,
    title: "Complete the Onboarding Path",
    icon: GraduationCap,
    color: "text-violet-500",
    description: "A 7-step guided learning path covering all platform areas.",
    actions: [
      "Navigate to Learn & Grow → Onboarding",
      "Work through each module sequentially (1–7)",
      "Use the \"Listen\" icon for audio walkthroughs of each section",
      "Modules cover: Agency Setup, Command Center, Launch Plan, Compliance, Operations, Growth, and Succession",
    ],
    tip: "Each module has a TTS walkthrough. Encourage users to listen while following along on screen.",
  },
  {
    id: "step-6",
    number: 6,
    title: "Set Up Compliance Essentials",
    icon: Shield,
    color: "text-rose-500",
    description: "Configure the core compliance tracking tools.",
    actions: [
      "Navigate to Operations → Compliance",
      "Review compliance domains and current status",
      "Upload required certifications and documents",
      "Set up compliance calendar reminders for key deadlines",
      "Run a Site Prep checklist if preparing for an audit",
    ],
    tip: "The Paperwork Playbook (Learn & Grow) explains what documents are needed for each provider type.",
  },
  {
    id: "step-7",
    number: 7,
    title: "Configure Operations",
    icon: Settings2,
    color: "text-cyan-500",
    description: "Set up billing, EVV, and workforce management.",
    actions: [
      "Set up EVV clients (Operations → relevant module)",
      "Configure billing codes and MCO contracts (Operations → Finance)",
      "Add caregivers/staff to the system",
      "Explore the Workspace for document management",
    ],
    tip: "Not all features are available on the free tier. Growth and Professional features are marked with tier badges in the sidebar.",
  },
  {
    id: "step-8",
    number: 8,
    title: "Install the App & Ongoing Use",
    icon: Smartphone,
    color: "text-green-500",
    description: "Help users add the app to their device and establish daily habits.",
    actions: [
      "Navigate to Settings → Install App for PWA installation instructions",
      "Set up notification preferences (Settings → Notifications)",
      "Encourage daily Command Center check-ins",
      "Point users to Settings → Help for the full User Guide",
    ],
    tip: "The app works offline after installation. GPS must be enabled for EVV location capture.",
  },
];

const troubleshooting = [
  { issue: "User can't log in", solution: "Check email verification status; resend verification email" },
  { issue: "Empty dashboard", solution: "Ensure Agency Setup Wizard is completed" },
  { issue: "Missing sidebar items", solution: "Check provider type selection — some features are type-specific" },
  { issue: "Tier-locked features", solution: "Upgrade subscription or contact admin for access" },
  { issue: "EVV location not working", solution: "Enable GPS/location services on the device" },
];

export default function AdminOnboardingGuidePage() {
  return (
    <div className="container max-w-4xl mx-auto py-8 px-4 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <Badge variant="secondary" className="gap-1 mb-2">
          <Rocket className="h-3 w-3" /> Admin Guide
        </Badge>
        <h1 className="text-3xl font-bold text-foreground">New User Onboarding Guide</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Use this guide to walk a new user through the app from account creation to daily use. 
          Each step includes talking points and tips.
        </p>
      </div>

      {/* Steps */}
      <Accordion type="single" collapsible className="space-y-3">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <AccordionItem key={step.id} value={step.id} className="border rounded-lg px-1">
              <AccordionTrigger className="hover:no-underline px-4 py-3">
                <div className="flex items-center gap-3 text-left">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm shrink-0">
                    {step.number}
                  </div>
                  <Icon className={`h-5 w-5 shrink-0 ${step.color}`} />
                  <div>
                    <p className="font-semibold text-foreground">{step.title}</p>
                    <p className="text-xs text-muted-foreground font-normal">{step.description}</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <div className="space-y-4 ml-11">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-foreground">Walk the user through:</p>
                    <ol className="space-y-1.5">
                      {step.actions.map((action, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <span>{action}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  <Card className="border-primary/20 bg-primary/5">
                    <CardContent className="p-3 flex items-start gap-2">
                      <Lightbulb className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-primary">Admin Tip</p>
                        <p className="text-xs text-muted-foreground">{step.tip}</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>

      {/* Troubleshooting */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Troubleshooting
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {troubleshooting.map((item, i) => (
              <div key={i} className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4 text-sm border-b last:border-0 pb-2 last:pb-0">
                <span className="font-medium text-foreground min-w-[180px]">{item.issue}</span>
                <span className="text-muted-foreground">{item.solution}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Reference */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Reference: Navigation Map</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 text-sm">
            {[
              ["Agency Setup", "Get Started → Agency Setup Wizard"],
              ["Compliance Snapshot", "Get Started → FocusOS™ Snapshot"],
              ["Daily Dashboard", "Command Center"],
              ["Learning Path", "Learn & Grow → Onboarding"],
              ["Compliance Hub", "Operations → Compliance"],
              ["Billing & Finance", "Operations → Finance"],
              ["Document Vault", "Operations → Workspace"],
              ["User Profile", "Settings → Profile"],
              ["Help / User Guide", "Settings → Help"],
              ["Install App", "Settings → Install App"],
            ].map(([task, path], i) => (
              <div key={i} className="flex justify-between items-center py-1.5 border-b last:border-0">
                <span className="font-medium text-foreground">{task}</span>
                <span className="text-muted-foreground text-xs">{path}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

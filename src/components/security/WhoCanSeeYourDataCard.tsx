import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, EyeOff, Eye, KeyRound, FileLock2, Users, AlertTriangle } from "lucide-react";

const CANT_SEE = [
  {
    icon: EyeOff,
    title: "Your client PHI/PII rows",
    body: "Every sensitive table is protected by Row-Level Security. Policies restrict access to rows where user_id = auth.uid() (or your agency/team). Even our own app code uses your logged-in session — it can only return your rows.",
  },
  {
    icon: FileLock2,
    title: "Files in private storage",
    body: "Uploaded documents (signed BAAs, audit evidence, ISP attachments, etc.) live in private buckets with per-user path policies. URLs are short-lived signed links, not public.",
  },
  {
    icon: KeyRound,
    title: "Auth secrets",
    body: "Passwords are hashed by the auth provider. We never see plaintext passwords, MFA codes, or session tokens.",
  },
];

const CAN_SEE = [
  {
    icon: Users,
    title: "Account metadata",
    body: "Your email, agency name, plan, seat count, and billing info — needed to run your account and invoice you.",
  },
  {
    icon: AlertTriangle,
    title: "Audited break-glass actions",
    body: "If you open a support ticket and explicitly grant access, an authorized engineer can act on your behalf. Every break-glass action is logged in an immutable audit trail and covered by the BAA.",
  },
  {
    icon: Eye,
    title: "Aggregate, de-identified usage",
    body: "Counts like 'number of forms generated this month' — never the contents of those forms, and never anything tied to a client.",
  },
];

export function WhoCanSeeYourDataCard() {
  return (
    <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50/60 to-background dark:from-emerald-950/20">
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-emerald-100 dark:bg-emerald-900/40 p-2">
            <ShieldCheck className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <CardTitle className="text-xl">Who can see your data?</CardTitle>
              <Badge variant="outline" className="border-emerald-300 text-emerald-700 dark:text-emerald-400">
                Enforced, not just policy
              </Badge>
            </div>
            <CardDescription className="mt-1">
              Read this before you enter PHI. When you log private or medical information into FocusOS,
              <strong className="text-foreground"> only your agency</strong> can see and access it — not FocusOS the vendor.
              Here's exactly how that's enforced.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-3 flex items-center gap-2">
            <EyeOff className="h-4 w-4" /> What FocusOS staff cannot see
          </h3>
          <div className="grid md:grid-cols-3 gap-3">
            {CANT_SEE.map((item) => (
              <div key={item.title} className="rounded-lg border bg-background p-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <item.icon className="h-4 w-4 text-emerald-600" />
                  <p className="font-semibold text-sm">{item.title}</p>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-400 mb-3 flex items-center gap-2">
            <Eye className="h-4 w-4" /> What FocusOS does see
          </h3>
          <div className="grid md:grid-cols-3 gap-3">
            {CAN_SEE.map((item) => (
              <div key={item.title} className="rounded-lg border bg-background p-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <item.icon className="h-4 w-4 text-amber-600" />
                  <p className="font-semibold text-sm">{item.title}</p>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-md border bg-background/60 p-4 text-sm">
          <p>
            <strong>In plain English:</strong> day-to-day, no FocusOS staff or system can browse, query, or read
            your clients' PHI. The only paths in are <em>(a)</em> you explicitly granting access for support, or
            <em> (b)</em> authorized break-glass admin actions — both audited and BAA-covered.
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Note: anything you choose to export (PDFs, CSV exports, emailed reports) is obviously visible to whoever you send it to.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

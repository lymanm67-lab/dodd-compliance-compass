import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ShieldCheck, Lock, Database, FileCheck2, Eye, Users } from "lucide-react";
import { motion } from "framer-motion";

const HIPAA_CONTROLS = [
  { icon: Lock, label: "Encryption at Rest", detail: "AES-256 on all PHI columns" },
  { icon: ShieldCheck, label: "Encryption in Transit", detail: "TLS 1.3 enforced" },
  { icon: Users, label: "Access Controls", detail: "Role-based (owner, qa_lead, dsp, admin) + RLS" },
  { icon: FileCheck2, label: "Audit Logging", detail: "Immutable trail on all PHI access" },
  { icon: Database, label: "Data Minimization", detail: "SSN/Medicaid IDs stripped before AI processing" },
  { icon: Eye, label: "Breach Notification", detail: "60-day HHS notification process documented" },
];

export function HIPAAReadinessCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Card className="border-green-200 bg-gradient-to-br from-green-50 via-emerald-50 to-white dark:from-green-950/20 dark:via-emerald-950/10 dark:to-background">
        <CardContent className="pt-6 space-y-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 p-2.5 shadow-sm">
                <ShieldCheck className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2 flex-wrap">
                  HIPAA Safeguards
                  <Badge className="bg-green-600 hover:bg-green-600 text-white">100% Implemented</Badge>
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  All Administrative, Physical, and Technical Safeguards required by 45 CFR §164 are active.
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-4xl font-bold text-green-600">100%</p>
              <Badge variant="outline" className="border-green-600 text-green-700">
                BAA Available
              </Badge>
            </div>
          </div>

          <Progress value={100} className="h-2 [&>div]:bg-gradient-to-r [&>div]:from-green-500 [&>div]:to-emerald-600" />

          <div className="grid sm:grid-cols-2 gap-2.5">
            {HIPAA_CONTROLS.map((c) => (
              <div
                key={c.label}
                className="flex items-start gap-2.5 rounded-lg border border-green-100 bg-white/60 dark:bg-background/40 p-2.5"
              >
                <c.icon className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-tight">{c.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{c.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed">
            <strong>Note:</strong> HIPAA compliance and SOC 2 Type II are separate frameworks.
            HIPAA is fully implemented for PHI handling. SOC 2 Type II (below) is an optional
            third-party-audited certification we&apos;re actively pursuing — required only by some enterprise buyers.
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

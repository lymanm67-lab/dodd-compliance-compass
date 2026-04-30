import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileSignature, Mail, ShieldCheck, AlertCircle, PenLine, Download } from "lucide-react";
import { motion } from "framer-motion";
import { BAASignDialog } from "./BAASignDialog";
import { BAAList } from "./BAAList";
import { useAuth } from "@/hooks/useAuth";
import { generateBAAPdf } from "@/lib/baa/generateBAAPdf";
import { toast } from "sonner";

const BAA_COVERAGE = [
  "All Protected Health Information (PHI) entered, stored, or processed in FocusOS",
  "Caregiver/DSP records, client demographics, service notes, incident reports",
  "Billing data tied to Medicaid IDs and waiver claims",
  "AI-assisted features (PHI is stripped before model calls)",
  "Backups, replicas, and disaster-recovery copies",
];

const BAA_OBLIGATIONS = [
  { party: "FocusOS", duties: "Safeguard PHI, restrict use to permitted purposes, breach notification within 60 days, subcontractor BAAs (Supabase, Resend, etc.)" },
  { party: "Provider (You)", duties: "Maintain workforce HIPAA training, configure access controls, report suspected breaches" },
];

export function BAASection() {
  const { user } = useAuth();
  const [signOpen, setSignOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const baaEmail = "compliance@focusosapp.com";
  const subject = encodeURIComponent("BAA Question — FocusOS");
  const body = encodeURIComponent("Hi FocusOS Compliance Team,\n\nI have a question about the Business Associate Agreement.\n\n");

  const handleDownloadBlank = async () => {
    try {
      const blob = await generateBAAPdf({
        agencyName: "[Provider Agency Name]",
        signerName: "[Authorized Signer Name]",
        signerTitle: "[Title]",
        signerEmail: "[email@agency.com]",
        agencyAddress: "[Agency Address]",
        signatureMethod: "typed",
        signatureData: "[Sign here]",
        signedAt: new Date(),
        templateVersion: "v1.0-template",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `FocusOS-BAA-Template-${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("Blank BAA downloaded for review");
    } catch (e) {
      console.error(e);
      toast.error("Failed to generate BAA PDF");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.1 }}
    >
      <Card className="border-blue-200 bg-gradient-to-br from-blue-50 via-sky-50 to-white dark:from-blue-950/20 dark:via-sky-950/10 dark:to-background">
        <CardHeader>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-gradient-to-br from-blue-500 to-sky-600 p-2.5 shadow-sm">
                <FileSignature className="h-6 w-6 text-white" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2 flex-wrap">
                  Business Associate Agreement (BAA)
                  <Badge className="bg-blue-600 hover:bg-blue-600 text-white">Self-Serve · Download or Sign</Badge>
                </CardTitle>
                <CardDescription className="mt-1">
                  Required under HIPAA whenever a vendor handles PHI on a covered entity&apos;s behalf.
                  FocusOS provides a signed BAA at no extra cost on Pro and Enterprise tiers.
                </CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* What is a BAA */}
          <section className="space-y-2">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              What is a BAA?
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              A Business Associate Agreement is a HIPAA-required contract between a covered entity
              (your DODD provider agency) and a business associate (FocusOS) that creates, receives,
              maintains, or transmits PHI. It legally binds FocusOS to safeguard PHI and limits how
              we may use it. Without a signed BAA, using a vendor for PHI is itself a HIPAA violation.
            </p>
          </section>

          {/* What's covered */}
          <section className="space-y-2">
            <h3 className="font-semibold text-sm">What our BAA covers</h3>
            <ul className="space-y-1.5">
              {BAA_COVERAGE.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm">
                  <span className="text-blue-600 mt-1">•</span>
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Obligations table */}
          <section className="space-y-2">
            <h3 className="font-semibold text-sm">Key obligations</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {BAA_OBLIGATIONS.map((row) => (
                <div key={row.party} className="rounded-lg border bg-white/60 dark:bg-background/40 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">{row.party}</p>
                  <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{row.duties}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Subprocessors note */}
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/20 p-3">
            <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
            <div className="text-xs leading-relaxed">
              <strong>Subprocessors:</strong> FocusOS uses HIPAA-eligible infrastructure providers
              (Supabase/AWS, Resend, Google AI Gateway with PHI stripping). Each has a signed BAA
              with us. The full subprocessor list is included as Exhibit A in our BAA.
            </div>
          </div>

          {/* Sign Now Actions */}
          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              onClick={() => setSignOpen(true)}
              disabled={!user}
              className="bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-700 hover:to-sky-700"
            >
              <PenLine className="h-4 w-4 mr-2" />
              {user ? "Sign BAA Now" : "Sign in to Sign BAA"}
            </Button>
            <Button onClick={handleDownloadBlank} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Download Blank BAA
            </Button>
            <Button asChild variant="outline">
              <a href={`mailto:${baaEmail}?subject=${subject}&body=${body}`}>
                <Mail className="h-4 w-4 mr-2" />
                Email Compliance Team
              </a>
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            Self-signing is instant — your countersigned BAA PDF is generated, stored securely in your account, and emailed to you. Enterprise customers receive a pre-negotiated BAA as part of onboarding.
          </p>

          {/* Signed BAAs list */}
          {user && (
            <section className="space-y-2 pt-2 border-t">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <FileSignature className="h-4 w-4 text-blue-600" />
                Your Signed BAAs
              </h3>
              <BAAList refreshKey={refreshKey} />
            </section>
          )}
        </CardContent>
      </Card>

      <BAASignDialog
        open={signOpen}
        onOpenChange={setSignOpen}
        onSigned={() => setRefreshKey((k) => k + 1)}
      />
    </motion.div>
  );
}

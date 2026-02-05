import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Shield, Lock, FileCheck, AlertTriangle, Eye, UserCheck } from "lucide-react";
import { useHIPAAAcknowledgment } from "@/hooks/useHIPAAAcknowledgment";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

export function HIPAAComplianceGate({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const { hasAcknowledged, isLoading, isSubmitting, submitAcknowledgment } = useHIPAAAcknowledgment();

  // Don't gate if not logged in or still loading
  if (authLoading || isLoading || !user) return <>{children}</>;
  
  // Already acknowledged
  if (hasAcknowledged) return <>{children}</>;

  return <HIPAAAcknowledgmentPage onSubmit={submitAcknowledgment} isSubmitting={isSubmitting} />;
}

interface AcknowledgmentPageProps {
  onSubmit: (fullName: string) => Promise<boolean>;
  isSubmitting: boolean;
}

function HIPAAAcknowledgmentPage({ onSubmit, isSubmitting }: AcknowledgmentPageProps) {
  const [fullName, setFullName] = useState("");
  const [checks, setChecks] = useState({
    readPolicy: false,
    understandPHI: false,
    agreeToProtect: false,
    reportBreaches: false,
    acceptConsequences: false,
  });

  const allChecked = Object.values(checks).every(Boolean) && fullName.trim().length >= 2;

  const handleSubmit = async () => {
    if (!allChecked) return;
    const success = await onSubmit(fullName.trim());
    if (success) {
      toast({ title: "Acknowledgment Recorded", description: "Your HIPAA compliance acknowledgment has been securely saved." });
    } else {
      toast({ title: "Error", description: "Failed to record acknowledgment. Please try again.", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
      <Card className="w-full max-w-3xl shadow-2xl border-primary/20">
        <CardHeader className="text-center space-y-3 pb-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-xl sm:text-2xl font-display">
            Data Protection & HIPAA Compliance Agreement
          </CardTitle>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            Before accessing the platform, you must review and acknowledge the following data protection and HIPAA compliance requirements. This protects you, your organization, and the individuals you serve.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Scrollable terms */}
          <ScrollArea className="h-[300px] sm:h-[340px] rounded-lg border bg-muted/30 p-4">
            <div className="space-y-5 pr-4 text-sm leading-relaxed">
              <Section
                icon={<Lock className="h-5 w-5 text-blue-500" />}
                title="1. Data Encryption & Security"
              >
                All data transmitted to and from this platform is encrypted using industry-standard TLS/SSL encryption. Data stored in our systems is encrypted at rest. Access to sensitive information is controlled through role-based permissions and multi-factor authentication where applicable.
              </Section>

              <Section
                icon={<Eye className="h-5 w-5 text-purple-500" />}
                title="2. Protected Health Information (PHI)"
              >
                This platform may store or process Protected Health Information as defined by the Health Insurance Portability and Accountability Act (HIPAA). PHI includes any individually identifiable health information related to an individual's past, present, or future physical or mental health condition, provision of health care, or payment for health care. You agree to handle all PHI in accordance with HIPAA Privacy and Security Rules.
              </Section>

              <Section
                icon={<FileCheck className="h-5 w-5 text-green-500" />}
                title="3. User Responsibilities"
              >
                <ul className="list-disc pl-5 space-y-1.5 mt-2">
                  <li>Use strong, unique passwords and never share login credentials</li>
                  <li>Log out of sessions when leaving your workstation unattended</li>
                  <li>Only access PHI that is necessary for your job function (Minimum Necessary Standard)</li>
                  <li>Never download, screenshot, or share PHI through unsecured channels (text, personal email, social media)</li>
                  <li>Ensure any devices used to access this platform are secured with passwords/biometrics</li>
                  <li><strong>Use a VPN</strong> when accessing PHI over public or open Wi-Fi networks (airports, hotels, restaurants, coffee shops, etc.) to prevent data interception</li>
                  <li>Verify recipient identity before sharing any individual information</li>
                </ul>
              </Section>

              <Section
                icon={<AlertTriangle className="h-5 w-5 text-amber-500" />}
                title="4. Breach Notification & Reporting"
              >
                You are required to immediately report any suspected or confirmed data breach, unauthorized access, or security incident to your supervisor and compliance officer. Under HIPAA, breaches must be reported within 60 days of discovery. Failure to report a breach may result in civil and criminal penalties including fines up to $1.5 million per violation category per year.
              </Section>

              <Section
                icon={<UserCheck className="h-5 w-5 text-teal-500" />}
                title="5. Audit Trail & Accountability"
              >
                All access to sensitive records within this platform is logged and auditable. The system records who accessed what information, when, and any modifications made. These audit logs are maintained for compliance verification and may be reviewed during internal or external audits. Unauthorized access or misuse of information will be investigated and may result in disciplinary action, termination, and/or legal prosecution.
              </Section>

              <Section
                icon={<Shield className="h-5 w-5 text-red-500" />}
                title="6. Consequences of Non-Compliance"
              >
                <ul className="list-disc pl-5 space-y-1.5 mt-2">
                  <li><strong>Civil penalties:</strong> $100 to $50,000 per violation, up to $1.5 million per year</li>
                  <li><strong>Criminal penalties:</strong> Up to $250,000 in fines and up to 10 years imprisonment for intentional violations</li>
                  <li><strong>Organizational consequences:</strong> Termination of employment, loss of professional licensure, loss of Medicare/Medicaid participation</li>
                  <li><strong>Reputational harm:</strong> Public notification requirements for breaches affecting 500+ individuals</li>
                </ul>
              </Section>
            </div>
          </ScrollArea>

          {/* Acknowledgment checkboxes */}
          <div className="space-y-3">
            <AckCheckbox
              id="readPolicy"
              checked={checks.readPolicy}
              onChange={(v) => setChecks(p => ({ ...p, readPolicy: v }))}
              label="I have read and understand the data protection and HIPAA compliance terms above"
            />
            <AckCheckbox
              id="understandPHI"
              checked={checks.understandPHI}
              onChange={(v) => setChecks(p => ({ ...p, understandPHI: v }))}
              label="I understand what constitutes Protected Health Information (PHI) and my obligation to protect it"
            />
            <AckCheckbox
              id="agreeToProtect"
              checked={checks.agreeToProtect}
              onChange={(v) => setChecks(p => ({ ...p, agreeToProtect: v }))}
              label="I agree to follow all security practices including password protection, minimum necessary access, and secure communications"
            />
            <AckCheckbox
              id="reportBreaches"
              checked={checks.reportBreaches}
              onChange={(v) => setChecks(p => ({ ...p, reportBreaches: v }))}
              label="I will immediately report any suspected or confirmed data breach or unauthorized access"
            />
            <AckCheckbox
              id="acceptConsequences"
              checked={checks.acceptConsequences}
              onChange={(v) => setChecks(p => ({ ...p, acceptConsequences: v }))}
              label="I acknowledge the civil and criminal penalties for HIPAA violations and accept responsibility for compliance"
            />
          </div>

          {/* Digital signature */}
          <div className="space-y-2">
            <Label htmlFor="fullName" className="text-sm font-semibold">
              Digital Signature — Type your full legal name to acknowledge
            </Label>
            <Input
              id="fullName"
              placeholder="e.g. Maria Johnson"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="text-base"
              maxLength={100}
            />
            <p className="text-xs text-muted-foreground">
              By typing your name and clicking "I Acknowledge & Agree," you are providing a legally binding electronic signature under the ESIGN Act.
            </p>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!allChecked || isSubmitting}
            className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                Recording Acknowledgment...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                I Acknowledge & Agree
              </span>
            )}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            Your acknowledgment is timestamped, recorded, and stored securely for compliance verification.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1.5 font-semibold text-foreground">
        {icon}
        <span>{title}</span>
      </div>
      <div className="text-muted-foreground">{children}</div>
    </div>
  );
}

function AckCheckbox({ id, checked, onChange, label }: { id: string; checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <div className="flex items-start gap-3">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(v) => onChange(v === true)}
        className="mt-0.5"
      />
      <Label htmlFor={id} className="text-sm leading-snug cursor-pointer">
        {label}
      </Label>
    </div>
  );
}

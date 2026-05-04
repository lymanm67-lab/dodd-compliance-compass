import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { HIPAAComplianceGate } from "@/components/HIPAAComplianceGate";
import { useHIPAAAcknowledgment } from "@/hooks/useHIPAAAcknowledgment";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowLeft, Download } from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { SEOHead } from "@/components/SEOHead";
import { useAutoSEO } from "@/hooks/useAutoSEO";

/**
 * Standalone HIPAA Acknowledgment page.
 * - If the user has NOT signed: HIPAAComplianceGate renders the full agreement form.
 * - If the user HAS signed: shows a confirmation card with their signature details.
 * - If not logged in: redirect to /auth.
 */
export default function HIPAAAcknowledgmentPage() {
  useAutoSEO();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { hasAcknowledged, acknowledgmentData, isLoading } = useHIPAAAcknowledgment();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth?redirect=/hipaa-acknowledgment", { replace: true });
    }
  }, [user, authLoading, navigate]);

  if (authLoading || isLoading || !user) return null;

  // Already signed → confirmation view
  if (hasAcknowledged && acknowledgmentData) {
    return (
      <div className="min-h-screen bg-background">
        <SEOHead
          title="HIPAA Acknowledgment — FocusOS"
          description="Your HIPAA compliance acknowledgment record on FocusOS."
          url="/hipaa-acknowledgment"
        />
        <div className="container max-w-2xl px-4 py-12">
          <Button asChild variant="ghost" size="sm" className="mb-6">
            <Link to="/compliance-legal">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Compliance & Legal
            </Link>
          </Button>

          <Card className="border-traffic-green/30 bg-traffic-green/5">
            <CardContent className="p-8 text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-traffic-green flex items-center justify-center mb-4">
                <CheckCircle2 className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold mb-2">HIPAA Acknowledgment On File</h1>
              <p className="text-muted-foreground mb-6">
                Your data protection and HIPAA compliance acknowledgment is recorded and
                timestamped for audit verification.
              </p>

              <div className="bg-background border rounded-lg p-4 text-left text-sm space-y-2 mb-6">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Signed by</span>
                  <span className="font-semibold">{acknowledgmentData.full_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Signed on</span>
                  <span className="font-semibold">
                    {format(
                      new Date(acknowledgmentData.acknowledged_at),
                      "MMM d, yyyy 'at' h:mm a"
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Version</span>
                  <span className="font-semibold">v{acknowledgmentData.version}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button asChild variant="outline">
                  <Link to="/trust">
                    <Download className="mr-2 h-4 w-4" /> View Trust & Security Center
                  </Link>
                </Button>
                <Button asChild>
                  <Link to="/compliance-legal">Compliance & Legal Hub</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Not signed yet → render the full gating form
  return (
    <>
      <SEOHead
        title="HIPAA Acknowledgment Required — FocusOS"
        description="Sign the FocusOS HIPAA compliance and data protection acknowledgment."
        url="/hipaa-acknowledgment"
      />
      <HIPAAComplianceGate>
        {/* Children never render in unsigned state — gate takes over */}
        <div />
      </HIPAAComplianceGate>
    </>
  );
}

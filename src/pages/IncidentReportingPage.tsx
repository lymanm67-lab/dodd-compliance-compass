import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, Shield, Clock, FileText, Phone } from "lucide-react";
import { IncidentReportingWorkflow } from "@/components/compliance/IncidentReportingWorkflow";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";
import { useSubscription } from "@/hooks/useSubscription";
import { IncidentReportingTTSGuide } from "@/components/incident/IncidentReportingTTSGuide";
import { HIPAATrustBadge } from "@/components/shared/HIPAATrustBadge";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";

export default function IncidentReportingPage() {
  const { hasFeatureAccess } = useSubscription();
  const hasAccess = hasFeatureAccess("incident_reporting");
  const { liveMode, setLiveMode } = useLiveMode("livedemo:incident-reporting");

  return (
    <div className="min-h-screen bg-background">
      {!liveMode && <DemoDataBadge className="mb-4" />}
      <main className="container px-4 py-6 max-w-7xl mx-auto">
        <div className="flex justify-end mb-3">
          <LiveDemoToggle storageKey="livedemo:incident-reporting" value={liveMode} onChange={setLiveMode} />
        </div>
        {/* Header */}
        <section className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 text-center sm:text-left">
            <div>
              <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap mb-2">
                <Badge variant="outline" className="gap-1 text-xs">
                  <Shield className="h-3 w-3" />
                  <span className="hidden sm:inline">Compliance Tool</span>
                  <span className="sm:hidden">Tool</span>
                </Badge>
                <Badge className="bg-orange-500 text-white text-xs">OAC 5123-17-02</Badge>
              </div>
              <h1 className="font-display text-xl sm:text-2xl md:text-3xl font-bold text-foreground flex items-center justify-center sm:justify-start gap-2">
                <AlertTriangle className="h-6 w-6 sm:h-8 sm:w-8 text-orange-500 flex-shrink-0" />
                MUI Reporting
              </h1>
              <p className="text-xs sm:text-sm mt-1 text-muted-foreground">
                Step-by-step MUI workflow per Ohio DODD
              </p>
              <div className="mt-3 flex justify-center sm:justify-start">
                <HIPAATrustBadge />
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                </div>
                <p className="text-2xl font-bold">13</p>
                <p className="text-xs text-muted-foreground">MUI Categories</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <p className="text-2xl font-bold">6</p>
                <p className="text-xs text-muted-foreground">Workflow Steps</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center mx-auto mb-2">
                  <Clock className="h-5 w-5 text-orange-500" />
                </div>
                <p className="text-2xl font-bold">24hr</p>
                <p className="text-xs text-muted-foreground">Critical Deadline</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-2">
                  <Clock className="h-5 w-5 text-amber-500" />
                </div>
                <p className="text-2xl font-bold">3 days</p>
                <p className="text-xs text-muted-foreground">Standard Deadline</p>
              </CardContent>
            </Card>
          </div>

          {/* Important Alert */}
          <Alert className="mt-4 border-amber-500/50 bg-amber-500/5">
            <Phone className="h-4 w-4 text-amber-600" />
            <AlertTitle className="text-amber-700 dark:text-amber-400 font-semibold text-sm">
              Important Reporting Requirements
            </AlertTitle>
            <AlertDescription className="text-amber-600 dark:text-amber-300 text-sm">
              Report all MUIs <strong>immediately to your supervisor</strong> and file with the{" "}
              <strong>County Board within 24 hours</strong> for critical incidents.
            </AlertDescription>
          </Alert>

          {/* TTS Guide */}
          <div className="mt-4">
            <IncidentReportingTTSGuide />
          </div>
        </section>

        {/* Main Content */}
        {!hasAccess ? (
          <InPageUpgradeCTA
            requiredTier="growth"
            featureName="MUI Incident Reporting Workflow"
            featureDescription="Access the complete step-by-step incident reporting workflow with checklists, forms, and guidance."
            variant="card"
          />
        ) : (
          <IncidentReportingWorkflow />
        )}
      </main>
    </div>
  );
}

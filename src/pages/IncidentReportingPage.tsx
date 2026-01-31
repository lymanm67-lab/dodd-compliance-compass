import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, Shield, Clock } from "lucide-react";
import { IncidentReportingWorkflow } from "@/components/compliance/IncidentReportingWorkflow";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";
import { useSubscription } from "@/hooks/useSubscription";

export default function IncidentReportingPage() {
  const { hasFeatureAccess } = useSubscription();
  const hasAccess = hasFeatureAccess("incident_reporting");

  return (
    <div className="min-h-screen bg-background">
      <main className="container px-4 py-8 max-w-7xl mx-auto">
        {/* Hero Section */}
        <section className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary" className="gap-1">
                  <Shield className="h-3 w-3" />
                  Compliance Tool
                </Badge>
                <Badge className="bg-orange-500 text-white">OAC 5123-17-02</Badge>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                MUI Incident Reporting
              </h1>
              <p className="text-muted-foreground mt-1">
                Step-by-step workflow for Major Unusual Incidents per Ohio DODD requirements
              </p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-card border rounded-lg p-4 text-center">
              <AlertTriangle className="h-6 w-6 text-red-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">13</p>
              <p className="text-xs text-muted-foreground">MUI Categories</p>
            </div>
            <div className="bg-card border rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-foreground">6</p>
              <p className="text-xs text-muted-foreground">Workflow Steps</p>
            </div>
            <div className="bg-card border rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-foreground">24hr</p>
              <p className="text-xs text-muted-foreground">Critical Report Time</p>
            </div>
            <div className="bg-card border rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-foreground">3 days</p>
              <p className="text-xs text-muted-foreground">Standard Report Time</p>
            </div>
          </div>

          {/* Important Reporting Note */}
          <Alert className="mt-6 border-amber-500 bg-amber-50 dark:bg-amber-950/20">
            <Clock className="h-5 w-5 text-amber-600" />
            <AlertTitle className="text-amber-800 dark:text-amber-400 font-semibold">
              Important Reporting Requirements
            </AlertTitle>
            <AlertDescription className="text-amber-700 dark:text-amber-300">
              Report all MUIs <strong>immediately to your supervisor</strong> and file with the <strong>County Board within 24 hours</strong> for critical incidents. Timely reporting is required per OAC 5123-17-02.
            </AlertDescription>
          </Alert>
        </section>

        {/* Upgrade CTA or Content */}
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

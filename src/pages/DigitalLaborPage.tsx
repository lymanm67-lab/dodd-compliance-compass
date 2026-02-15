import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bot, BarChart3, ListChecks, FileSearch, Shield, CheckSquare, Map, DollarSign, BookOpen, ClipboardList, TrendingUp } from "lucide-react";
import { DigitalLaborOverview } from "@/components/digital-labor/DigitalLaborOverview";
import { DigitalLaborTaskList } from "@/components/digital-labor/DigitalLaborTaskList";
import { DigitalLaborAuditLog } from "@/components/digital-labor/DigitalLaborAuditLog";
import { DigitalLaborMissingEvidence } from "@/components/digital-labor/DigitalLaborMissingEvidence";
import { DigitalLaborApprovals } from "@/components/digital-labor/DigitalLaborApprovals";
import { DigitalLaborRoadmap } from "@/components/digital-labor/DigitalLaborRoadmap";
import { DigitalLaborPricing } from "@/components/digital-labor/DigitalLaborPricing";
import { DigitalLaborGoldenLibrary } from "@/components/digital-labor/DigitalLaborGoldenLibrary";
import { DigitalLaborEvidenceRequirements } from "@/components/digital-labor/DigitalLaborEvidenceRequirements";
import { DigitalLaborEvaluation } from "@/components/digital-labor/DigitalLaborEvaluation";
import { RoleGate, ROLE_PERMISSIONS } from "@/components/RoleGate";
import { AuditReadinessTTSNavigation } from "@/components/digital-labor/AuditReadinessTTSNavigation";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldAlert } from "lucide-react";

export default function DigitalLaborPage() {
  const [activeTab, setActiveTab] = useState("overview");

  const accessDeniedFallback = (
    <div className="container mx-auto px-4 py-12 max-w-7xl">
      <Card>
        <CardContent className="py-16 text-center">
          <ShieldAlert className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">Access Restricted</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            The Audit Readiness Specialist is available to Administrators, Agency Owners, and QA Leads.
            Contact your administrator to request access.
          </p>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>Audit Readiness Specialist | FocusOS</title>
        <meta name="description" content="AI-powered Audit Readiness Specialist for Ohio DODD compliance" />
      </Helmet>

      <RoleGate allowed={ROLE_PERMISSIONS.digitalLabor} fallback={accessDeniedFallback}>
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Demo Mode Activation Tip */}
        <DemoModeActivationTip
          description="a realistic 'Week 3 of Service' scenario with sample audit findings, tasks, risk areas, and weekly metrics"
          className="mb-6"
        />

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <Bot className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Audit Readiness Specialist</h1>
              <p className="text-muted-foreground text-sm">
                Your 24/7 AI-powered compliance worker
              </p>
            </div>
          </div>
        </div>

        {/* TTS Narration */}
        <AuditReadinessTTSNavigation activeTab={activeTab} />

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="flex w-full overflow-x-auto mb-6">
            <TabsTrigger value="overview" className="gap-1.5 text-xs sm:text-sm">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="tasks" className="gap-1.5 text-xs sm:text-sm">
              <ListChecks className="h-4 w-4" />
              <span className="hidden sm:inline">Tasks</span>
            </TabsTrigger>
            <TabsTrigger value="approvals" className="gap-1.5 text-xs sm:text-sm">
              <CheckSquare className="h-4 w-4" />
              <span className="hidden sm:inline">Approvals</span>
            </TabsTrigger>
            <TabsTrigger value="evidence" className="gap-1.5 text-xs sm:text-sm">
              <FileSearch className="h-4 w-4" />
              <span className="hidden sm:inline">Evidence</span>
            </TabsTrigger>
            <TabsTrigger value="library" className="gap-1.5 text-xs sm:text-sm">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Library</span>
            </TabsTrigger>
            <TabsTrigger value="requirements" className="gap-1.5 text-xs sm:text-sm">
              <ClipboardList className="h-4 w-4" />
              <span className="hidden sm:inline">Requirements</span>
            </TabsTrigger>
            <TabsTrigger value="evaluation" className="gap-1.5 text-xs sm:text-sm">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Metrics</span>
            </TabsTrigger>
            <TabsTrigger value="audit-log" className="gap-1.5 text-xs sm:text-sm">
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">Audit Log</span>
            </TabsTrigger>
            <TabsTrigger value="roadmap" className="gap-1.5 text-xs sm:text-sm">
              <Map className="h-4 w-4" />
              <span className="hidden sm:inline">Roadmap</span>
            </TabsTrigger>
            <TabsTrigger value="pricing" className="gap-1.5 text-xs sm:text-sm">
              <DollarSign className="h-4 w-4" />
              <span className="hidden sm:inline">Offer</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <DigitalLaborOverview />
          </TabsContent>
          <TabsContent value="tasks">
            <DigitalLaborTaskList />
          </TabsContent>
          <TabsContent value="approvals">
            <DigitalLaborApprovals />
          </TabsContent>
          <TabsContent value="evidence">
            <DigitalLaborMissingEvidence />
          </TabsContent>
          <TabsContent value="library">
            <DigitalLaborGoldenLibrary />
          </TabsContent>
          <TabsContent value="requirements">
            <DigitalLaborEvidenceRequirements />
          </TabsContent>
          <TabsContent value="evaluation">
            <DigitalLaborEvaluation />
          </TabsContent>
          <TabsContent value="audit-log">
            <DigitalLaborAuditLog />
          </TabsContent>
          <TabsContent value="roadmap">
            <DigitalLaborRoadmap />
          </TabsContent>
          <TabsContent value="pricing">
            <DigitalLaborPricing />
          </TabsContent>
        </Tabs>
      </div>
      </RoleGate>
    </>
  );
}

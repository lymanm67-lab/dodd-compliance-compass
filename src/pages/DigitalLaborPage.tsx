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

export default function DigitalLaborPage() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <>
      <Helmet>
        <title>Digital Labor AI | Compliance Compass</title>
        <meta name="description" content="AI-powered Audit Readiness Specialist for Ohio DODD compliance" />
      </Helmet>

      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <Bot className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Digital Labor AI</h1>
              <p className="text-muted-foreground text-sm">
                Audit Readiness Specialist — Your 24/7 compliance worker
              </p>
            </div>
          </div>
        </div>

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
    </>
  );
}

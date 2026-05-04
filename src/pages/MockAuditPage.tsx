import { PageSEOConfig } from "@/components/seo/PageSEO";
import { SelfServiceMockAudit } from "@/components/SelfServiceMockAudit";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClipboardCheck, Shield, AlertTriangle, FlaskConical, RefreshCw, X, Gauge } from "lucide-react";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { demoMockAuditResponses } from "@/data/demoComplianceData";
import { ComplianceSnapshotTab } from "@/components/snapshot/ComplianceSnapshotTab";

export default function MockAuditPage() {
  const { isDemoMode, enableDemoMode, disableDemoMode } = useDemo();
  
  return (
    <>
      <PageSEOConfig page="sitePrep" />
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 rounded-xl">
                <ClipboardCheck className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold whitespace-nowrap">Self-Service Mock Audit</h1>
                  <Badge className="bg-accent text-accent-foreground text-xs">AI-Powered</Badge>
                </div>
                <p className="text-xs sm:text-sm text-foreground">
                  Simulate an Ohio DODD compliance review
                </p>
              </div>
            </div>
            
            {/* Demo Mode Toggle */}
            <div className={`p-2 sm:p-3 rounded-lg border flex items-center gap-2 ${
              isDemoMode ? 'bg-gold/10 border-gold/30' : 'bg-muted/30 border-border'
            }`}>
              <FlaskConical className={`h-4 w-4 flex-shrink-0 ${isDemoMode ? 'text-gold' : 'text-muted-foreground'}`} />
              <span className="text-xs text-muted-foreground hidden sm:inline">Demo</span>
              <Switch 
                checked={isDemoMode} 
                onCheckedChange={(enabled) => enabled ? enableDemoMode() : disableDemoMode()}
                className="data-[state=checked]:bg-gold"
              />
            </div>
          </div>

          {/* Demo Mode Activation Tip */}
          <DemoModeActivationTip
            description="sample audit scenarios and compliance readiness assessments"
            className="mb-6"
          />

          {/* Demo Mode Banner */}
          {isDemoMode && (
            <Card className="mb-6 bg-gradient-to-r from-gold/10 to-amber-500/10 border-gold/30">
              <CardContent className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <FlaskConical className="h-4 w-4 text-gold flex-shrink-0" />
                    <span className="text-sm text-gold font-medium">
                      <span className="sm:hidden">Demo: Score {demoMockAuditResponses.score}%</span>
                      <span className="hidden sm:inline">Demo Mode - Sample audit with {demoMockAuditResponses.score}% compliance score</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
                      <RefreshCw className="h-3 w-3 sm:mr-1" />
                      <span className="hidden sm:inline">Refresh</span>
                    </Button>
                    <Button variant="outline" size="sm" onClick={disableDemoMode}>
                      <X className="h-3 w-3 sm:mr-1" />
                      <span className="hidden sm:inline">Exit</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info Cards */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="h-5 w-5 text-primary" />
                  <span className="font-semibold text-sm sm:text-base">20+ OAC-Referenced Items</span>
                </div>
                <p className="text-xs sm:text-sm text-foreground">
                  Questions aligned with actual DODD compliance review tools
                </p>
              </CardContent>
            </Card>
            <Card className="bg-accent/5 border-accent/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-2">
                  <ClipboardCheck className="h-5 w-5 text-accent" />
                  <span className="font-semibold text-sm sm:text-base">Instant Risk Assessment</span>
                </div>
                <p className="text-xs sm:text-sm text-foreground">
                  See your compliance score and high-risk areas immediately
                </p>
              </CardContent>
            </Card>
            <Card className="bg-amber-500/5 border-amber-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  <span className="font-semibold text-sm sm:text-base">AI Action Items</span>
                </div>
                <p className="text-xs sm:text-sm text-foreground">
                  Get personalized recommendations based on your answers
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Tabs: Mock Audit + Compliance Snapshot */}
        <Tabs defaultValue="audit" className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="audit" className="gap-2">
              <ClipboardCheck className="h-4 w-4" />
              Mock Audit
            </TabsTrigger>
            <TabsTrigger value="snapshot" className="gap-2">
              <Gauge className="h-4 w-4" />
              Snapshot
            </TabsTrigger>
          </TabsList>
          <TabsContent value="audit" className="mt-4">
            <SelfServiceMockAudit />
          </TabsContent>
          <TabsContent value="snapshot" className="mt-4">
            <ComplianceSnapshotTab />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

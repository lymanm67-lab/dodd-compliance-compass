import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AuthLoadingState } from "@/components/AuthLoadingState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Users, Calendar, FileCheck, PenLine, WifiOff, Play } from "lucide-react";
import { EVVClockInOut } from "@/components/evv/EVVClockInOut";
import { EVVVisitList } from "@/components/evv/EVVVisitList";
import { EVVClientManager } from "@/components/evv/EVVClientManager";
import { EVVCaregiverManager } from "@/components/evv/EVVCaregiverManager";
import { EVVDashboard } from "@/components/evv/EVVDashboard";
import { EVVDemoBanner } from "@/components/evv/EVVDemoBanner";
import { EVVSignatureCapture } from "@/components/evv/EVVSignatureCapture";
import { EVVOfflineSync } from "@/components/evv/EVVOfflineSync";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { EVVTTSInstructions } from "@/components/evv/EVVTTSInstructions";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { usePreviewMode } from "@/hooks/usePreviewMode";
import { PreviewModeBanner } from "@/components/PreviewModeBanner";
import { EVVDemoWalkthrough } from "@/components/evv/EVVDemoWalkthrough";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";


export default function EVVPage() {
  const { liveMode } = useLiveMode("livedemo:evv");
  const { user, loading } = useAuth();
  const { isDemoMode } = useDemo();
  const { isPreviewMode } = usePreviewMode();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [demoOpen, setDemoOpen] = useState(false);

  if (loading) {
    return <AuthLoadingState variant="dashboard" />;
  }

  if (!user && !isPreviewMode) {
    return <Navigate to="/auth" replace />;
  }

  const handleSignatureComplete = (signatureData: string) => {
    toast.success("Signature captured successfully");
    console.log("Signature captured:", signatureData.substring(0, 50) + "...");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
        {!liveMode ? <DemoDataBadge /> : <div />}
        <LiveDemoToggle storageKey="livedemo:evv" />
      </div>
      <main className="container mx-auto px-4 py-8">
        {isPreviewMode && <PreviewModeBanner />}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="text-center sm:text-left">
            <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 sm:gap-3 mb-2">
              <Clock className="h-6 w-6 sm:h-8 sm:w-8 text-primary flex-shrink-0" />
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold whitespace-nowrap">EVV System</h1>
              <Badge variant="default" className="bg-emerald-500 text-xs sm:text-sm">Active</Badge>
            </div>
            <p className="text-xs sm:text-sm text-foreground">
              GPS clock-in/out and compliance reporting
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDemoOpen(true)}
            className="gap-2 self-center sm:self-start"
          >
            <Play className="h-4 w-4 text-primary" />
            Watch Demo
          </Button>
        </div>

        <EVVDemoWalkthrough open={demoOpen} onOpenChange={setDemoOpen} />

        {/* Demo Mode Activation Tip */}
        <DemoModeActivationTip
          description="sample EVV visits, clients, and billing data"
          className="mb-6"
        />

        {/* Demo Mode Banner */}
        <EVVDemoBanner />

        {/* Demo Mode TTS Instructions */}
        <EVVTTSInstructions autoPlay={false} />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full lg:w-auto lg:inline-grid lg:grid-cols-7">
            <TabsTrigger value="dashboard" className="text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
              <FileCheck className="h-3 w-3 hidden sm:inline" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="clock" className="text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
              <Clock className="h-3 w-3 hidden sm:inline" />
              Clock In/Out
            </TabsTrigger>
            <TabsTrigger value="visits" className="text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
              <Calendar className="h-3 w-3 hidden sm:inline" />
              Visits
            </TabsTrigger>
            <TabsTrigger value="clients" className="text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
              <Users className="h-3 w-3 hidden sm:inline" />
              Clients
            </TabsTrigger>
            <TabsTrigger value="caregivers" className="text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
              <Users className="h-3 w-3 hidden sm:inline" />
              Staff
            </TabsTrigger>
            <TabsTrigger value="signature" className="text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
              <PenLine className="h-3 w-3 hidden sm:inline" />
              Signature
            </TabsTrigger>
            <TabsTrigger value="offline" className="text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
              <WifiOff className="h-3 w-3 hidden sm:inline" />
              Offline
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <EVVDashboard />
          </TabsContent>

          <TabsContent value="clock">
            <EVVClockInOut />
          </TabsContent>

          <TabsContent value="visits">
            <EVVVisitList />
          </TabsContent>

          <TabsContent value="clients">
            <EVVClientManager />
          </TabsContent>

          <TabsContent value="caregivers">
            <EVVCaregiverManager />
          </TabsContent>

          <TabsContent value="signature">
            <div className="grid md:grid-cols-2 gap-6">
              <EVVSignatureCapture 
                onSignatureComplete={handleSignatureComplete}
                label="Client Signature"
                required
              />
              <Card>
                <CardHeader>
                  <CardTitle>Signature Verification</CardTitle>
                  <CardDescription>
                    Capture electronic signatures for service documentation
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-lg bg-muted">
                    <h4 className="font-medium mb-2">Ohio EVV Signature Requirements</h4>
                    <ul className="text-sm text-foreground space-y-1">
                      <li>• Client or guardian signature required for each visit</li>
                      <li>• Electronic signatures are acceptable per OAC 5123</li>
                      <li>• Signatures must be captured at point of service</li>
                      <li>• Stored securely with visit record</li>
                    </ul>
                  </div>
                  <div className="p-4 rounded-lg border border-primary/20 bg-primary/5">
                    <h4 className="font-medium mb-2 text-primary">Uses</h4>
                    <ul className="text-sm space-y-1">
                      <li>✓ Visit clock-out confirmation</li>
                      <li>✓ Service delivery acknowledgment</li>
                      <li>✓ Incident report sign-off</li>
                      <li>✓ Care plan consent</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="offline">
            <div className="grid md:grid-cols-2 gap-6">
              <EVVOfflineSync />
              <Card>
                <CardHeader>
                  <CardTitle>Offline Mode Features</CardTitle>
                  <CardDescription>
                    Continue working even without internet connectivity
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-lg bg-muted">
                    <h4 className="font-medium mb-2">How It Works</h4>
                    <ul className="text-sm text-foreground space-y-1">
                      <li>• Visits are saved locally when offline</li>
                      <li>• Auto-sync when connection restored</li>
                      <li>• All data encrypted on device</li>
                      <li>• Conflict resolution for duplicate entries</li>
                    </ul>
                  </div>
                  <div className="p-4 rounded-lg border">
                    <h4 className="font-medium mb-2">Supported Offline Actions</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <Badge variant="outline" className="justify-center py-2">Clock In</Badge>
                      <Badge variant="outline" className="justify-center py-2">Clock Out</Badge>
                      <Badge variant="outline" className="justify-center py-2">Add Notes</Badge>
                      <Badge variant="outline" className="justify-center py-2">Signature</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, Calendar, FileCheck } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { EVVClockInOut } from "@/components/evv/EVVClockInOut";
import { EVVVisitList } from "@/components/evv/EVVVisitList";
import { EVVClientManager } from "@/components/evv/EVVClientManager";
import { EVVCaregiverManager } from "@/components/evv/EVVCaregiverManager";
import { EVVDashboard } from "@/components/evv/EVVDashboard";
import { EVVDemoBanner } from "@/components/evv/EVVDemoBanner";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";

export default function EVVPage() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Electronic Visit Verification (EVV)</h1>
            <Badge variant="default" className="bg-emerald-500">Active</Badge>
          </div>
          <p className="text-muted-foreground">
            GPS-verified clock-in/out, visit tracking, and compliance reporting for Ohio DODD services
          </p>
        </div>

        {/* Demo Mode Banner */}
        <EVVDemoBanner />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <FileCheck className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="clock" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Clock In/Out
            </TabsTrigger>
            <TabsTrigger value="visits" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Visits
            </TabsTrigger>
            <TabsTrigger value="clients" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Clients
            </TabsTrigger>
            <TabsTrigger value="caregivers" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Caregivers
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
        </Tabs>
      </main>
    </div>
  );
}

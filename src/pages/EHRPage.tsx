import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { FileHeart, Users, ClipboardList, FileText, Activity } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { EHRDashboard } from "@/components/ehr/EHRDashboard";
import { IndividualsManager } from "@/components/ehr/IndividualsManager";
import { CarePlansManager } from "@/components/ehr/CarePlansManager";
import { ProgressNotesManager } from "@/components/ehr/ProgressNotesManager";
import { AssessmentsManager } from "@/components/ehr/AssessmentsManager";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";

export default function EHRPage() {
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
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <FileHeart className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Electronic Health Records</h1>
            <Badge variant="default" className="bg-purple-500">Enterprise</Badge>
          </div>
          <p className="text-muted-foreground">
            Individual profiles, care plans, progress notes, and assessments for DODD compliance
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="dashboard" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[55px] gap-1">
              <Activity className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Dash
            </TabsTrigger>
            <TabsTrigger value="individuals" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[55px] gap-1">
              <Users className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              People
            </TabsTrigger>
            <TabsTrigger value="careplans" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[55px] gap-1">
              <ClipboardList className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Plans
            </TabsTrigger>
            <TabsTrigger value="notes" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[55px] gap-1">
              <FileText className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Notes
            </TabsTrigger>
            <TabsTrigger value="assessments" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[55px] gap-1">
              <FileHeart className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Assess
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <EHRDashboard />
          </TabsContent>

          <TabsContent value="individuals">
            <IndividualsManager />
          </TabsContent>

          <TabsContent value="careplans">
            <CarePlansManager />
          </TabsContent>

          <TabsContent value="notes">
            <ProgressNotesManager />
          </TabsContent>

          <TabsContent value="assessments">
            <AssessmentsManager />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

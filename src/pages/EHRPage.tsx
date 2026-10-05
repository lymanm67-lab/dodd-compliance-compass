import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AuthLoadingState } from "@/components/AuthLoadingState";
import { Badge } from "@/components/ui/badge";
import { FileHeart, Users, ClipboardList, FileText, Activity } from "lucide-react";
import { EHRDashboard } from "@/components/ehr/EHRDashboard";
import { IndividualsManager } from "@/components/ehr/IndividualsManager";
import { CarePlansManager } from "@/components/ehr/CarePlansManager";
import { ProgressNotesManager } from "@/components/ehr/ProgressNotesManager";
import { AssessmentsManager } from "@/components/ehr/AssessmentsManager";
import { HIPAATrustBadge } from "@/components/shared/HIPAATrustBadge";
import { useAuth } from "@/hooks/useAuth";
import { Navigate, Link } from "react-router-dom";
import { usePreviewMode } from "@/hooks/usePreviewMode";
import { PreviewModeBanner } from "@/components/PreviewModeBanner";

export default function EHRPage() {
  const { user, loading } = useAuth();
  const { isPreviewMode } = usePreviewMode();
  const [activeTab, setActiveTab] = useState("individuals");

  const steps = [
    { key: "individuals", label: "Enter People", desc: "Add individuals you serve" },
    { key: "assessments", label: "Assess", desc: "Document needs & strengths" },
    { key: "careplans", label: "Plan", desc: "Build care plans / ISPs" },
    { key: "notes", label: "Notes", desc: "Daily progress notes" },
    { key: "dashboard", label: "Dashboard", desc: "Review & report" },
  ];

  if (loading) {
    return <AuthLoadingState variant="dashboard" />;
  }

  if (!user && !isPreviewMode) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8">
        {isPreviewMode && <PreviewModeBanner />}
        <div className="mb-6 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 sm:gap-3 mb-2">
            <FileHeart className="h-6 w-6 sm:h-8 sm:w-8 text-primary flex-shrink-0" />
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold whitespace-nowrap">Health Records (EHR)</h1>
            <Badge variant="default" className="bg-purple-500 text-xs sm:text-sm">Enterprise</Badge>
          </div>
          <p className="text-xs sm:text-sm text-foreground">
            Care plans, progress notes, and assessments
          </p>
          <div className="mt-3 flex justify-center sm:justify-start">
            <HIPAATrustBadge />
          </div>
        </div>

        {/* Numbered Start Here stepper */}
        <div className="mb-6 rounded-lg border bg-card p-3 sm:p-4">
          <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Start Here — Follow the Steps</p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {steps.map((s, i) => {
              const active = activeTab === s.key;
              return (
                <button
                  key={s.key}
                  onClick={() => setActiveTab(s.key)}
                  className={`text-left rounded-md border p-2 transition-all ${
                    active ? "border-primary bg-primary/10 shadow-sm" : "border-border hover:border-primary/50 hover:bg-accent"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                      active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}>{i + 1}</span>
                    <span className="text-xs font-semibold truncate">{s.label}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground leading-tight">{s.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        <Link to="/ehr/emar" className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 hover:shadow-md transition-shadow">
          <div className="min-w-0">
            <p className="font-semibold text-foreground">eMAR & Med Pass</p>
            <p className="text-sm text-muted-foreground">Record scheduled and PRN doses with a certification check.</p>
          </div>
          <span className="text-sm font-medium text-primary shrink-0">Open →</span>
        </Link>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="individuals" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[55px] gap-1">
              <Users className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              1. People
            </TabsTrigger>
            <TabsTrigger value="assessments" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[55px] gap-1">
              <FileHeart className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              2. Assess
            </TabsTrigger>
            <TabsTrigger value="careplans" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[55px] gap-1">
              <ClipboardList className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              3. Plans
            </TabsTrigger>
            <TabsTrigger value="notes" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[55px] gap-1">
              <FileText className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              4. Notes
            </TabsTrigger>
            <TabsTrigger value="dashboard" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[55px] gap-1">
              <Activity className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              5. Dash
            </TabsTrigger>
          </TabsList>

          <TabsContent value="individuals">
            <IndividualsManager />
          </TabsContent>

          <TabsContent value="assessments">
            <AssessmentsManager />
          </TabsContent>

          <TabsContent value="careplans">
            <CarePlansManager />
          </TabsContent>

          <TabsContent value="notes">
            <ProgressNotesManager />
          </TabsContent>

          <TabsContent value="dashboard">
            <EHRDashboard />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

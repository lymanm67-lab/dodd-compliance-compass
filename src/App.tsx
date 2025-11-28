import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { AgencyAuthProvider } from "@/hooks/useAgencyAuth";
import { ProtectedAdminRoute } from "@/components/ProtectedAdminRoute";

// Main app pages
import CommandDashboard from "./pages/CommandDashboard";
import SitePrepPage from "./pages/SitePrepPage";
import TrainingPage from "./pages/TrainingPage";
import LogsPage from "./pages/LogsPage";
import DecisionsPage from "./pages/DecisionsPage";
import DocumentVaultPage from "./pages/DocumentVaultPage";
import POCHelperPage from "./pages/POCHelperPage";
import StaffOnboardingPage from "./pages/StaffOnboardingPage";
import TrainingVideoLibraryPage from "./pages/TrainingVideoLibraryPage";
import MindsetFrameworkPage from "./pages/MindsetFrameworkPage";
import MindsetJournalPage from "./pages/MindsetJournalPage";
import MindsetWorksheetPage from "./pages/MindsetWorksheetPage";
import AuthPage from "./pages/AuthPage";
import ComplianceReportPage from "./pages/ComplianceReportPage";
import ProgressAnalyticsPage from "./pages/ProgressAnalyticsPage";

// Certification tracker
import CertificationTrackerPage from "./pages/CertificationTrackerPage";
import AgencyAuthPage from "./pages/AgencyAuthPage";

// Admin
import AdminPage from "./pages/AdminPage";
import AdminAuth from "./pages/AdminAuth";
import ResetPassword from "./pages/ResetPassword";

// Legacy/Other pages
import HomePage from "./pages/HomePage";
import SnapshotPage from "./pages/SnapshotPage";
import DashboardPage from "./pages/DashboardPage";
import ResourcesPage from "./pages/ResourcesPage";
import IdeaEvaluatorPage from "./pages/IdeaEvaluatorPage";
import Index from "./pages/Index";
import Assessment from "./pages/Assessment";
import Results from "./pages/Results";
import NotFound from "./pages/NotFound";
import TeamsPage from "./pages/TeamsPage";
import OnboardingPage from "./pages/OnboardingPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AgencyAuthProvider>
            <Routes>
              {/* Main compliance command center */}
              <Route path="/" element={<CommandDashboard />} />
              <Route path="/site-prep" element={<SitePrepPage />} />
              <Route path="/training" element={<TrainingPage />} />
              <Route path="/logs" element={<LogsPage />} />
              <Route path="/decisions" element={<DecisionsPage />} />
              <Route path="/documents" element={<DocumentVaultPage />} />
              <Route path="/poc-helper" element={<POCHelperPage />} />
              <Route path="/onboarding" element={<StaffOnboardingPage />} />
              <Route path="/videos" element={<TrainingVideoLibraryPage />} />
              <Route path="/mindset" element={<MindsetFrameworkPage />} />
              <Route path="/mindset/journal" element={<MindsetJournalPage />} />
              <Route path="/mindset/worksheet" element={<MindsetWorksheetPage />} />
              <Route path="/report" element={<ComplianceReportPage />} />
              <Route path="/analytics" element={<ProgressAnalyticsPage />} />
              
              {/* Auth */}
              <Route path="/auth" element={<AuthPage />} />
              
              {/* Certification Tracker (database-backed) */}
              <Route path="/agency-auth" element={<AgencyAuthPage />} />
              <Route path="/certifications" element={<CertificationTrackerPage />} />
              
              {/* Admin routes */}
              <Route path="/admin/auth" element={<AdminAuth />} />
              <Route path="/admin/reset-password" element={<ResetPassword />} />
              <Route 
                path="/admin" 
                element={
                  <ProtectedAdminRoute>
                    <AdminPage />
                  </ProtectedAdminRoute>
                } 
              />
              
              {/* Landing page for new visitors */}
              <Route path="/welcome" element={<Index />} />
              
              {/* Legacy pages (original app) */}
              <Route path="/legacy" element={<HomePage />} />
              <Route path="/snapshot" element={<SnapshotPage />} />
              <Route path="/evaluate" element={<IdeaEvaluatorPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/assessment" element={<Assessment />} />
              <Route path="/results" element={<Results />} />
              <Route path="/scale" element={<Index />} />
              <Route path="/teams" element={<TeamsPage />} />
              <Route path="/get-started" element={<OnboardingPage />} />
              
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AgencyAuthProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

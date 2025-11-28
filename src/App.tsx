import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { AgencyAuthProvider } from "@/hooks/useAgencyAuth";
import { ProtectedAdminRoute } from "@/components/ProtectedAdminRoute";
import HomePage from "./pages/HomePage";
import SnapshotPage from "./pages/SnapshotPage";
import DashboardPage from "./pages/DashboardPage";
import ResourcesPage from "./pages/ResourcesPage";
import IdeaEvaluatorPage from "./pages/IdeaEvaluatorPage";
import CertificationTrackerPage from "./pages/CertificationTrackerPage";
import AgencyAuthPage from "./pages/AgencyAuthPage";
import AdminPage from "./pages/AdminPage";
import AdminAuth from "./pages/AdminAuth";
import ResetPassword from "./pages/ResetPassword";
import Index from "./pages/Index";
import Assessment from "./pages/Assessment";
import Results from "./pages/Results";
import NotFound from "./pages/NotFound";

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
              {/* New simplified pages */}
              <Route path="/" element={<HomePage />} />
              <Route path="/snapshot" element={<SnapshotPage />} />
              <Route path="/evaluate" element={<IdeaEvaluatorPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              
              {/* Certification Tracker */}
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
              
              {/* Legacy pages (kept for backward compatibility) */}
              <Route path="/legacy" element={<Index />} />
              <Route path="/assessment" element={<Assessment />} />
              <Route path="/results" element={<Results />} />
              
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

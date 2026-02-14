// App router v1.1.47 - Hard cache bust stale pages Feb 13 afternoon
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { AgencyAuthProvider } from "@/hooks/useAgencyAuth";
import { SubscriptionProvider } from "@/hooks/useSubscription";
import { ProtectedAdminRoute } from "@/components/ProtectedAdminRoute";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AnalyticsProvider } from "@/hooks/useAnalytics";
import { AnimatePresence, motion } from "framer-motion";
import { UpgradePromptProvider } from "@/components/UpgradePromptDialog";
import { UpdatePrompt } from "@/components/UpdatePrompt";
import { AppLayout } from "@/components/AppLayout";
import { FloGlobalCoach } from "@/components/FloGlobalCoach";
import { HIPAAComplianceGate } from "@/components/HIPAAComplianceGate";
import ErrorPage from "@/pages/ErrorPage";

// Main app pages
import CommandDashboard from "./pages/CommandDashboard";
import SitePrepPage from "./pages/SitePrepPage";
import GamePlanPage from "./pages/GamePlanPage";
import TrainingMatrixPage from "./pages/TrainingMatrixPage";
import LogsPage from "./pages/LogsPage";
import DecisionsPage from "./pages/DecisionsPage";
import DocumentVaultPage from "./pages/DocumentVaultPage";
import POCHelperPage from "./pages/POCHelperPage";
import StaffOnboardingPage from "./pages/StaffOnboardingPage";
import TrainingVideoLibraryPage from "./pages/TrainingVideoLibraryPage";
import TrainingCoursesPage from "./pages/TrainingCoursesPage";
import AchievementsPage from "./pages/AchievementsPage";
import MindsetFrameworkPage from "./pages/MindsetFrameworkPage";
import MindsetJournalPage from "./pages/MindsetJournalPage";
import MindsetWorksheetPage from "./pages/MindsetWorksheetPage";
import LeaderClarityPage from "./pages/LeaderClarityPage";
import AuthPage from "./pages/AuthPage";
import ComplianceReportPage from "./pages/ComplianceReportPage";
import ProgressAnalyticsPage from "./pages/ProgressAnalyticsPage";

// Certification tracker
import CertificationTrackerPage from "./pages/CertificationTrackerPage";
import StaffVerificationPage from "./pages/StaffVerificationPage";
import AgencyAuthPage from "./pages/AgencyAuthPage";

// Admin
import AdminPage from "./pages/AdminPage";
import AdminAuth from "./pages/AdminAuth";
import ResetPassword from "./pages/ResetPassword";

// Legal pages
import { TermsPage, PrivacyPage, DisclaimerPage } from "./pages/LegalPages";
import IPDocumentationPage from "./pages/IPDocumentationPage";
import TrademarkTrackingPage from "./pages/TrademarkTrackingPage";
import { TrademarkSplashScreen } from "./components/TrademarkSplashScreen";

// Legacy/Other pages
import SnapshotPage from "./pages/SnapshotPage";
import ResourcesPage from "./pages/ResourcesPage";
import IdeaEvaluatorPage from "./pages/IdeaEvaluatorPage";
import SavedIdeasPage from "./pages/SavedIdeasPage";
import MockAuditPage from "./pages/MockAuditPage";
import POCGeneratorPage from "./pages/POCGeneratorPage";
import EVVPage from "./pages/EVVPage";
import BillingPage from "./pages/BillingPage";
import EHRPage from "./pages/EHRPage";
import ExpenseTrackerPage from "./pages/ExpenseTrackerPage";
import ReceiptScanningLandingPage from "./pages/ReceiptScanningLandingPage";
import ClientAcquisitionPage from "./pages/ClientAcquisition";

import NotFound from "./pages/NotFound";
import TeamsPage from "./pages/TeamsPage";
import OnboardingPage from "./pages/OnboardingPage";
import ComplianceCalendarPage from "./pages/ComplianceCalendarPage";
import DemoTrainingPage from "./pages/DemoTrainingPage";
import { DemoProvider } from "./contexts/DemoContext";
import { ProviderSelectionProvider } from "./contexts/ProviderSelectionContext";
import { PresentationProvider } from "./contexts/PresentationContext";
import { DemoUrlHandler } from "./components/DemoUrlHandler";
import { DemoAutoEnablePrompt } from "./components/DemoAutoEnable";
import { KeyboardShortcutsDialog } from "./components/DemoKeyboardShortcuts";
import InstallPage from "./pages/InstallPage";
import AboutPage from "./pages/AboutPage";
import PricingPage from "./pages/PricingPage";
import CaseStudyPage from "./pages/CaseStudyPage";
import UserGuidePage from "./pages/UserGuidePage";
import ConsultationPage from "./pages/ConsultationPage";
import AdminAnalyticsPage from "./pages/AdminAnalyticsPage";
import AdminLeadsPage from "./pages/AdminLeadsPage";
import AdminABTestingPage from "./pages/AdminABTestingPage";
import AdminFunnelDashboard from "./pages/AdminFunnelDashboard";
import AdminEmailAnalyticsPage from "./pages/AdminEmailAnalyticsPage";
import AdminMultiStatePage from "./pages/AdminMultiStatePage";
import AdminLandingPagesPage from "./pages/AdminLandingPagesPage";
import ScaleEffectBlueprintPage from "./pages/ScaleEffectBlueprintPage";
import SubscriptionSuccessPage from "./pages/SubscriptionSuccessPage";
import WebinarPage from "./pages/WebinarPage";
import WebinarOfferPage from "./pages/WebinarOfferPage";
import PostWebinarPage from "./pages/PostWebinarPage";
import BetaSignupPage from "./pages/BetaSignupPage";
import LivePollsPage from "./pages/LivePollsPage";
import CustomSlidesPage from "./pages/CustomSlidesPage";
import PollJoinPage from "./pages/PollJoinPage";
import PollVotePage from "./pages/PollVotePage";
import DODDChangesPage from "./pages/DODDChangesPage";
import AgencyStartupPage from "./pages/AgencyStartupPage";
import ProjectsPage from "./pages/ProjectsPage";
import SustainingAgencyPage from "./pages/SustainingAgencyPage";
import ConsultantDashboardPage from "./pages/ConsultantDashboardPage";
import HRHubPage from "./pages/HRHubPage";
import StaffingToolsPage from "./pages/StaffingToolsPage";
import SuccessionPlanningPage from "./pages/SuccessionPlanningPage";
import BillableServicesPage from "./pages/BillableServicesPage";
import HowItWorksPage from "./pages/HowItWorksPage";
import MUIReportingPage from "./pages/MUIReportingPage";
import IncidentReportingPage from "./pages/IncidentReportingPage";
import WaiverComparisonPage from "./pages/WaiverComparisonPage";
import LifeCoursePage from "./pages/LifeCoursePage";
import DODDFormsPage from "./pages/DODDFormsPage";
import ChangelogPage from "./pages/ChangelogPage";
import ProviderTypesPage from "./pages/ProviderTypesPage";
import AdLandingPage from "./pages/AdLandingPage";
import EmailPreferencesPage from "./pages/EmailPreferencesPage";
import ProfilePage from "./pages/ProfilePage";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";
// Consolidated pages
import DDServicesPage from "./pages/DDServicesPage";
import ActivityLogPage from "./pages/ActivityLogPage";
import LeadershipPage from "./pages/LeadershipPage";
import NotificationsPage from "./pages/NotificationsPage";
import FAQPage from "./pages/FAQPage";
import CardSwapPage from "./pages/CardSwapPage";
import NetLinkLandingPage from "./pages/NetLinkLandingPage";
import PaperworkPlaybookPage from "./pages/PaperworkPlaybookPage";
import CoachingSuccessPage from "./pages/CoachingSuccessPage";
import PlatformRoadmapPage from "./pages/PlatformRoadmapPage";
import ODHLicensurePage from "./pages/ODHLicensurePage";
import MCOCredentialingPage from "./pages/MCOCredentialingPage";
import ODJFSCompliancePage from "./pages/ODJFSCompliancePage";
import PayrollIntegrationsPage from "./pages/PayrollIntegrationsPage";
import CountyBoardPortalPage from "./pages/CountyBoardPortalPage";
import IndianaRegulatoryPage from "./pages/IndianaRegulatoryPage";
import BulkImportPage from "./pages/BulkImportPage";
import CommunityForumPage from "./pages/CommunityForumPage";
import CompliancePDFReportPage from "./pages/CompliancePDFReportPage";
import ReferralProgramPage from "./pages/ReferralProgramPage";
import AffiliateDashboardPage from "./pages/AffiliateDashboardPage";
import WhiteLabelPage from "./pages/WhiteLabelPage";
import EmailMarketingPage from "./pages/EmailMarketingPage";
import First30DaysPage from "./pages/First30DaysPage";
import BookMeetingPage from "./pages/BookMeetingPage";
import GroupCoachingPage from "./pages/GroupCoachingPage";
import DigitalLaborPage from "./pages/DigitalLaborPage";

// SEO Landing Pages
import OhioDODDAuditChecklistPage from "./pages/seo/OhioDODDAuditChecklistPage";
import DODDComplianceSoftwarePage from "./pages/seo/DODDComplianceSoftwarePage";
import DSPWageBenchmarksPage from "./pages/seo/DSPWageBenchmarksPage";
import PlanOfCorrectionTemplatePage from "./pages/seo/PlanOfCorrectionTemplatePage";
import OhioDODDBillingSoftwarePage from "./pages/seo/OhioDODDBillingSoftwarePage";
import OhioEVVCompliancePage from "./pages/seo/OhioEVVCompliancePage";
import ProviderTypeLandingPage from "./pages/ProviderTypeLandingPage";
import ConsultingLandingPage from "./pages/ConsultingLandingPage";

const queryClient = new QueryClient();

// Component to handle smart routing based on auth state
function SmartHome() {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  // If user is not logged in, show Auth page (single entry point)
  if (!user) {
    return <AuthPage />;
  }
  
  // If user is logged in, show dashboard
  return <CommandDashboard />;
}

// Layout wrapper that only shows sidebar for authenticated users
function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  
  // Pages that should NOT have the sidebar (public/auth pages)
  const noSidebarRoutes = [
    '/ad-lander',
     '/webinar',
     '/webinar-next',
     '/beta',
     '/email-preferences',
    '/admin/auth',
    '/admin/reset-password',
    '/verify',
    '/ohio-dodd-audit-checklist',
    '/dodd-compliance-software',
    '/dsp-wages-ohio',
    '/plan-of-correction-template',
    '/ohio-dodd-billing-software',
    '/ohio-evv-compliance',
    '/receipt-scanning',
     '/consulting',
     '/book/',
   ];
  
  const isNoSidebarRoute = noSidebarRoutes.some(route => location.pathname.startsWith(route));
  
  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  // If not logged in or on a no-sidebar route, render without AppLayout
  if (!user || isNoSidebarRoute) {
    return <>{children}</>;
  }
  
  // Logged-in users get the sidebar layout
  return <AppLayout>{children}</AppLayout>;
}

// Animated routes wrapper component
function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <ConditionalLayout>
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 30,
          }}
        >
          <Routes location={location}>
            {/* Smart home route - shows landing for guests, dashboard for users */}
            <Route path="/" element={<SmartHome />} />
            
            {/* Main compliance features */}
            <Route path="/site-prep" element={<SitePrepPage />} />
            <Route path="/game-plan" element={<GamePlanPage />} />
            <Route path="/training" element={<Navigate to="/training-matrix" replace />} />
            <Route path="/training-matrix" element={<TrainingMatrixPage />} />
            <Route path="/logs" element={<LogsPage />} />
            <Route path="/decisions" element={<DecisionsPage />} />
            <Route path="/documents" element={<DocumentVaultPage />} />
            <Route path="/poc-helper" element={<POCHelperPage />} />
            <Route path="/poc-generator" element={<POCGeneratorPage />} />
            <Route path="/mock-audit" element={<MockAuditPage />} />
            <Route path="/evv" element={<EVVPage />} />
            <Route path="/billing" element={<BillingPage />} />
            <Route path="/ehr" element={<EHRPage />} />
            <Route path="/staff-onboarding" element={<StaffOnboardingPage />} />
            <Route path="/onboarding" element={<Navigate to="/staff-onboarding" replace />} />
            <Route path="/welcome" element={<OnboardingPage />} />
            <Route path="/first-30-days" element={<First30DaysPage />} />
            <Route path="/videos" element={<TrainingVideoLibraryPage />} />
            <Route path="/training-courses" element={<TrainingCoursesPage />} />
             {/* Accept trailing slashes/subpaths to avoid accidental 404s (e.g. /achievements/). */}
             <Route path="/achievements/*" element={<AchievementsPage />} />
            <Route path="/mindset" element={<MindsetFrameworkPage />} />
            <Route path="/mindset/journal" element={<MindsetJournalPage />} />
            <Route path="/journal" element={<MindsetJournalPage />} />
            <Route path="/mindset/worksheet" element={<MindsetWorksheetPage />} />
            <Route path="/leader-clarity" element={<LeaderClarityPage />} />
            <Route path="/report" element={<ComplianceReportPage />} />
            <Route path="/analytics" element={<ProgressAnalyticsPage />} />
            <Route path="/dsp-analytics" element={<AnalyticsDashboard />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/teams" element={<TeamsPage />} />
            <Route path="/calendar" element={<ComplianceCalendarPage />} />
            <Route path="/demo-training" element={<DemoTrainingPage />} />
            <Route path="/dodd-changes" element={<DODDChangesPage />} />
            <Route path="/start-agency" element={<AgencyStartupPage />} />
            <Route path="/sustaining-agency" element={<SustainingAgencyPage />} />
            <Route path="/consultant-dashboard" element={<ConsultantDashboardPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/hr-hub" element={<HRHubPage />} />
            <Route path="/staffing-tools" element={<StaffingToolsPage />} />
            <Route path="/paperwork-playbook" element={<PaperworkPlaybookPage />} />
            <Route path="/succession-planning" element={<SuccessionPlanningPage />} />
            <Route path="/billable-services" element={<BillableServicesPage />} />
            <Route path="/mui-reporting" element={<MUIReportingPage />} />
            <Route path="/payroll-integrations" element={<PayrollIntegrationsPage />} />
            <Route path="/county-board-portal" element={<CountyBoardPortalPage />} />
            <Route path="/incident-reporting" element={<IncidentReportingPage />} />
            <Route path="/waiver-comparison" element={<WaiverComparisonPage />} />
            <Route path="/lifecourse" element={<LifeCoursePage />} />
            <Route path="/indiana" element={<IndianaRegulatoryPage />} />
            <Route path="/bulk-import" element={<BulkImportPage />} />
            <Route path="/email-marketing" element={<EmailMarketingPage />} />
            <Route path="/community" element={<CommunityForumPage />} />
            <Route path="/compliance-pdf-report" element={<CompliancePDFReportPage />} />
            <Route path="/referral-program" element={<ReferralProgramPage />} />
            <Route path="/affiliate" element={<AffiliateDashboardPage />} />
            <Route path="/group-coaching" element={<GroupCoachingPage />} />
            <Route path="/white-label" element={<WhiteLabelPage />} />
            <Route path="/digital-labor" element={<DigitalLaborPage />} />
            
            {/* Consolidated pages */}
            <Route path="/dd-services" element={<DDServicesPage />} />
            <Route path="/dodd-resources" element={<Navigate to="/resources" replace />} />
            <Route path="/activity-log" element={<ActivityLogPage />} />
            <Route path="/leadership" element={<LeadershipPage />} />
            
            {/* User Profile */}
            <Route path="/profile" element={<ProfilePage />} />
            
            {/* Auth - redirect to root since AuthPage is now the main landing */}
            <Route path="/auth" element={<Navigate to="/" replace />} />
            
            {/* Certification Tracker (database-backed) */}
            <Route path="/agency-auth" element={<AgencyAuthPage />} />
            <Route path="/certifications" element={<CertificationTrackerPage />} />
            <Route path="/verify" element={<StaffVerificationPage />} />
            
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
            <Route 
              path="/admin/analytics" 
              element={
                <ProtectedAdminRoute>
                  <AdminAnalyticsPage />
                </ProtectedAdminRoute>
              } 
            />
            <Route 
              path="/admin/leads" 
              element={
                <ProtectedAdminRoute>
                  <AdminLeadsPage />
                </ProtectedAdminRoute>
              } 
            />
            <Route 
              path="/admin/ab-testing" 
              element={
                <ProtectedAdminRoute>
                  <AdminABTestingPage />
                </ProtectedAdminRoute>
              } 
            />
            <Route 
              path="/admin/funnel" 
              element={
                <ProtectedAdminRoute>
                  <AdminFunnelDashboard />
                </ProtectedAdminRoute>
              } 
            />
            <Route 
              path="/admin/email-analytics" 
              element={
                <ProtectedAdminRoute>
                  <AdminEmailAnalyticsPage />
                </ProtectedAdminRoute>
              } 
            />
            <Route 
              path="/admin/expansion" 
              element={
                <ProtectedAdminRoute>
                  <AdminMultiStatePage />
                </ProtectedAdminRoute>
              } 
            />
            <Route 
              path="/admin/landing-pages" 
              element={
                <ProtectedAdminRoute>
                  <AdminLandingPagesPage />
                </ProtectedAdminRoute>
              } 
            />
            
            {/* Public pages */}
            <Route path="/welcome" element={<Navigate to="/auth" replace />} />
            <Route path="/snapshot" element={<SnapshotPage />} />
            <Route path="/scale-effect-blueprint" element={<ScaleEffectBlueprintPage />} />
            <Route path="/evaluate" element={<IdeaEvaluatorPage />} />
             {/* Backwards-compatible alias */}
             <Route path="/idea-evaluator" element={<Navigate to="/evaluate" replace />} />
            <Route path="/saved-ideas" element={<SavedIdeasPage />} />
            <Route path="/get-started" element={<OnboardingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/subscription-success" element={<SubscriptionSuccessPage />} />
            <Route path="/coaching-success" element={<CoachingSuccessPage />} />
            <Route path="/case-study/:id" element={<CaseStudyPage />} />
            <Route path="/user-guide" element={<UserGuidePage />} />
            <Route path="/consultation" element={<ConsultationPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/dodd-forms" element={<DODDFormsPage />} />
            <Route path="/changelog" element={<ChangelogPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/card-swap" element={<CardSwapPage />} />
            <Route path="/book/:userId" element={<BookMeetingPage />} />
            <Route path="/community-forum" element={<CommunityForumPage />} />
            <Route path="/netlink" element={<NetLinkLandingPage />} />
            <Route path="/provider-types" element={<ProviderTypesPage />} />
            <Route path="/ad-lander" element={<AdLandingPage />} />
            <Route path="/webinar" element={<WebinarPage />} />
            <Route path="/founding25" element={<WebinarOfferPage />} />
            <Route path="/webinar-next" element={<PostWebinarPage />} />
            <Route path="/beta" element={<BetaSignupPage />} />
            <Route path="/email-preferences" element={<EmailPreferencesPage />} />
            <Route path="/poll" element={<PollJoinPage />} />
            <Route path="/poll/:code" element={<PollVotePage />} />
            <Route path="/live-polls" element={<LivePollsPage />} />
            <Route path="/custom-slides" element={<CustomSlidesPage />} />
            
            {/* SEO Landing Pages */}
            <Route path="/ohio-dodd-audit-checklist" element={<OhioDODDAuditChecklistPage />} />
            <Route path="/dodd-compliance-software" element={<DODDComplianceSoftwarePage />} />
            <Route path="/dsp-wages-ohio" element={<DSPWageBenchmarksPage />} />
            <Route path="/plan-of-correction-template" element={<PlanOfCorrectionTemplatePage />} />
            <Route path="/ohio-dodd-billing-software" element={<OhioDODDBillingSoftwarePage />} />
            <Route path="/ohio-evv-compliance" element={<OhioEVVCompliancePage />} />
            <Route path="/provider/:providerType" element={<ProviderTypeLandingPage />} />
            <Route path="/expenses" element={<ExpenseTrackerPage />} />
            <Route path="/client-acquisition" element={<ClientAcquisitionPage />} />
            <Route path="/receipt-scanning" element={<ReceiptScanningLandingPage />} />
            <Route path="/consulting" element={<ConsultingLandingPage />} />
            <Route path="/roadmap" element={<PlatformRoadmapPage />} />
            
            {/* ODH/ODJFS Integration */}
            <Route path="/odh-licensure" element={<ODHLicensurePage />} />
            <Route path="/mco-credentialing" element={<MCOCredentialingPage />} />
            <Route path="/odjfs-compliance" element={<ODJFSCompliancePage />} />
            
            {/* Legal pages */}
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/disclaimer" element={<DisclaimerPage />} />
            <Route path="/ip-documentation" element={<IPDocumentationPage />} />
            <Route path="/trademark-tracking" element={<TrademarkTrackingPage />} />
            
            {/* Legacy redirects for backwards compatibility */}
            <Route path="/dashboard" element={<Navigate to="/" replace />} />
            <Route path="/command-center" element={<Navigate to="/" replace />} />
            <Route path="/compliance-report" element={<Navigate to="/report" replace />} />
            <Route path="/install" element={<InstallPage />} />
            <Route path="/scale" element={<Navigate to="/welcome" replace />} />
            <Route path="/legacy" element={<Navigate to="/" replace />} />
            <Route path="/assessment" element={<Navigate to="/snapshot" replace />} />
            <Route path="/results" element={<Navigate to="/snapshot" replace />} />
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </ConditionalLayout>
  );
}

const App = () => (
  <ErrorBoundary>
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <Toaster />
        <Sonner />
        <TrademarkSplashScreen />
        <BrowserRouter>
          <TooltipProvider>
            <AnalyticsProvider>
              <AuthProvider>
                <SubscriptionProvider>
                  <UpgradePromptProvider>
                    <AgencyAuthProvider>
                      <DemoProvider>
                        <ProviderSelectionProvider>
                          <PresentationProvider>
                            <DemoUrlHandler />
                            <DemoAutoEnablePrompt />
                            <KeyboardShortcutsDialog />
                            <UpdatePrompt />
                            <HIPAAComplianceGate>
                              <AnimatedRoutes />
                            </HIPAAComplianceGate>
                            <FloGlobalCoach />
                          </PresentationProvider>
                        </ProviderSelectionProvider>
                      </DemoProvider>
                    </AgencyAuthProvider>
                  </UpgradePromptProvider>
                </SubscriptionProvider>
              </AuthProvider>
            </AnalyticsProvider>
          </TooltipProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </HelmetProvider>
  </ErrorBoundary>
);

export default App;


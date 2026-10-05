// App router v1.3.1 - runtime keyed to build ID for fresh preview remounts
import { Suspense, lazy } from "react";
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
import { BackToCoachBanner } from "@/components/coaching/BackToCoachBanner";
import { PausePrepBanner } from "@/components/pausePrep/PausePrepBanner";
import CommandCenterRedirect from "@/components/CommandCenterRedirect";
const FloGlobalCoach = lazy(() => import("@/components/FloGlobalCoach").then(m => ({ default: m.FloGlobalCoach })));
const FloatingRefocusButton = lazy(() => import("@/components/FloatingRefocusButton").then(m => ({ default: m.FloatingRefocusButton })));
const DemoReturnBanner = lazy(() => import("@/components/demos/DemoReturnBanner").then(m => ({ default: m.DemoReturnBanner })));
const ExitIntentPopup = lazy(() => import("@/components/ExitIntentPopup").then(m => ({ default: m.ExitIntentPopup })));
const ReEngagementNudge = lazy(() => import("@/components/ReEngagementNudge").then(m => ({ default: m.ReEngagementNudge })));
const OnboardingTour = lazy(() => import("@/components/OnboardingTour").then(m => ({ default: m.OnboardingTour })));
const PushNotificationOptIn = lazy(() => import("@/components/PushNotificationOptIn").then(m => ({ default: m.PushNotificationOptIn })));
const RateReviewPrompt = lazy(() => import("@/components/RateReviewPrompt").then(m => ({ default: m.RateReviewPrompt })));
import { CommandPalette } from "@/components/CommandPalette";
import { HIPAAComplianceGate } from "@/components/HIPAAComplianceGate";
import { useAutoSEO } from "@/hooks/useAutoSEO";
import { useSessionTimeout } from "@/hooks/useSessionTimeout";
import { useAgencySetupCompletion } from "@/hooks/useAgencySetupCompletion";
import { Loader2 } from "lucide-react";

// Keep critical-path pages eagerly loaded
import AuthPage from "./pages/AuthPage";
import CommandDashboard from "./pages/CommandDashboard";
import ErrorPage from "./pages/ErrorPage";
import NotFound from "./pages/NotFound";

// Lazy-loaded pages — split into chunks by category
// Main compliance features
const SiteDirectoryPage = lazy(() => import("./pages/SiteDirectoryPage"));
const CustomersPage = lazy(() => import("./pages/CustomersPage"));
const FamilyPortalPage = lazy(() => import("./pages/FamilyPortalPage"));
const EvidenceLibraryPage = lazy(() => import("./pages/EvidenceLibraryPage"));
const TrustCenterPublicPage = lazy(() => import("./pages/TrustCenterPublicPage"));
const TrustCenterEditorPage = lazy(() => import("./pages/TrustCenterEditorPage"));
const SeoCommandCenterPage = lazy(() => import("./pages/admin/SeoCommandCenterPage"));
const SitePrepPage = lazy(() => import("./pages/SitePrepPage"));
const GamePlanPage = lazy(() => import("./pages/GamePlanPage"));
const TrainingMatrixPage = lazy(() => import("./pages/TrainingMatrixPage"));
const LogsPage = lazy(() => import("./pages/LogsPage"));
const DecisionsPage = lazy(() => import("./pages/DecisionsPage"));
const DocumentVaultPage = lazy(() => import("./pages/DocumentVaultPage"));
const POCHelperPage = lazy(() => import("./pages/POCHelperPage"));
const StaffOnboardingPage = lazy(() => import("./pages/StaffOnboardingPage"));
const TrainingVideoLibraryPage = lazy(() => import("./pages/TrainingVideoLibraryPage"));
const TrainingCoursesPage = lazy(() => import("./pages/TrainingCoursesPage"));
const AchievementsPage = lazy(() => import("./pages/AchievementsPage"));
const MindsetFrameworkPage = lazy(() => import("./pages/MindsetFrameworkPage"));
const MindsetJournalPage = lazy(() => import("./pages/MindsetJournalPage"));
const MindsetWorksheetPage = lazy(() => import("./pages/MindsetWorksheetPage"));
const LeaderClarityPage = lazy(() => import("./pages/LeaderClarityPage"));
const ComplianceReportPage = lazy(() => import("./pages/ComplianceReportPage"));
const ComplianceHubPage = lazy(() => import("./pages/ComplianceHubPage"));
const WaiverLevelsGuide = lazy(() => import("./pages/WaiverLevelsGuide"));
const WorkspaceHubPage = lazy(() => import("./pages/WorkspaceHubPage"));
const ProgressAnalyticsPage = lazy(() => import("./pages/ProgressAnalyticsPage"));
const FormsWalkthroughPage = lazy(() => import("./pages/FormsWalkthroughPage"));
const OperationsFormsHubPage = lazy(() => import("./pages/OperationsFormsHubPage"));
const OperationsFormsLogPage = lazy(() => import("./pages/OperationsFormsLogPage"));

// Certification tracker
const CertificationTrackerPage = lazy(() => import("./pages/CertificationTrackerPage"));
const StaffVerificationPage = lazy(() => import("./pages/StaffVerificationPage"));
const AgencyAuthPage = lazy(() => import("./pages/AgencyAuthPage"));

// Admin
const AdminPage = lazy(() => import("./pages/AdminPage"));
const AdminAuth = lazy(() => import("./pages/AdminAuth"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));

// Legal pages
const LegalPages = lazy(() => import("./pages/LegalPages").then(m => ({ default: m.TermsPage })));
const IPDocumentationPage = lazy(() => import("./pages/IPDocumentationPage"));
const UnsubscribePage = lazy(() => import("./pages/Unsubscribe"));
const TrademarkTrackingPage = lazy(() => import("./pages/TrademarkTrackingPage"));
import { TrademarkSplashScreen } from "./components/TrademarkSplashScreen";
declare const __APP_BUILD_ID__: string;

// Legacy/Other pages
const SnapshotPage = lazy(() => import("./pages/SnapshotPage"));
const ComplianceDashboardPage = lazy(() => import("./pages/ComplianceDashboardPage"));
const ResourcesPage = lazy(() => import("./pages/ResourcesPage"));
const IdeaEvaluatorPage = lazy(() => import("./pages/IdeaEvaluatorPage"));
const SavedIdeasPage = lazy(() => import("./pages/SavedIdeasPage"));
const MockAuditPage = lazy(() => import("./pages/MockAuditPage"));
const POCGeneratorPage = lazy(() => import("./pages/POCGeneratorPage"));
const POCBuilderPage = lazy(() => import("./pages/POCBuilderPage"));
const EVVPage = lazy(() => import("./pages/EVVPage"));
const ShiftNotesPage = lazy(() => import("./pages/ShiftNotesPage"));
const EnterpriseTrialPage = lazy(() => import("./pages/EnterpriseTrialPage"));
const AgencyTrialPage = lazy(() => import("./pages/AgencyTrialPage"));
const ProfessionalTrialPage = lazy(() => import("./pages/ProfessionalTrialPage"));
const TrialTeamPage = lazy(() => import("./pages/TrialTeamPage"));

import { TrialBanner } from "@/components/trial/TrialBanner";
import { TrialExpiredScreen } from "@/components/trial/TrialExpiredScreen";
const BillingPage = lazy(() => import("./pages/BillingPage"));
const CustomerBillingSummaryPage = lazy(() => import("./pages/CustomerBillingSummaryPage"));
const EHRPage = lazy(() => import("./pages/EHRPage"));
const ExpenseTrackerPage = lazy(() => import("./pages/ExpenseTrackerPage"));
const ReceiptScanningLandingPage = lazy(() => import("./pages/ReceiptScanningLandingPage"));
const ComparePrimarySolutionsPage = lazy(() => import("./pages/ComparePrimarySolutionsPage"));
const CountyBoardExportPage = lazy(() => import("./pages/CountyBoardExportPage"));
const EMARPage = lazy(() => import("./pages/EMARPage"));
const CaseStudiesPage = lazy(() => import("./pages/CaseStudiesPage"));
const CaseStudyDetailPage = lazy(() => import("./pages/CaseStudyDetailPage"));
const CaseStudiesAdminPage = lazy(() => import("./pages/admin/CaseStudiesAdminPage"));
const ClientAcquisitionPage = lazy(() => import("./pages/ClientAcquisition"));
const OTSTrackingPage = lazy(() => import("./pages/OTSTrackingPage"));
const AgencyFocusModePage = lazy(() => import("./pages/AgencyFocusModePage"));
const DODDComplianceTrainingPage = lazy(() => import("./pages/DODDComplianceTrainingPage"));
const DODDTrainingInquiriesPage = lazy(() => import("./pages/DODDTrainingInquiriesPage"));
const DODDTrainingPortalPage = lazy(() => import("./pages/DODDTrainingPortalPage"));

const TeamsPage = lazy(() => import("./pages/TeamsPage"));
const OnboardingPage = lazy(() => import("./pages/OnboardingPage"));
const ComplianceCalendarPage = lazy(() => import("./pages/ComplianceCalendarPage"));
const DemoTrainingPage = lazy(() => import("./pages/DemoTrainingPage"));
const DayInTheLifeDemoPage = lazy(() => import("./pages/DayInTheLifeDemoPage"));
const HowToUseFocusOSDemoPage = lazy(() => import("./pages/HowToUseFocusOSDemoPage"));
const ZionsCaregiversPage = lazy(() => import("./pages/ZionsCaregiversPage"));
const ZionsEmployeePortalPage = lazy(() => import("./pages/ZionsEmployeePortalPage"));
const HiringLifecycleDemoPage = lazy(() => import("./pages/HiringLifecycleDemoPage"));
const NMTDriverDemoPage = lazy(() => import("./pages/NMTDriverDemoPage"));
const DSPDemoPage = lazy(() => import("./pages/DSPDemoPage"));
const QIDPDemoPage = lazy(() => import("./pages/QIDPDemoPage"));
const QADemoPage = lazy(() => import("./pages/QADemoPage"));
const SchedulerDemoPage = lazy(() => import("./pages/SchedulerDemoPage"));
const BillingDemoPage = lazy(() => import("./pages/BillingDemoPage"));
const DemosHubPage = lazy(() => import("./pages/DemosHubPage"));
const RoleWalkthroughsHubPage = lazy(() => import("./pages/RoleWalkthroughsHubPage"));
const RoleWalkthroughPage = lazy(() => import("./pages/RoleWalkthroughPage"));
const LearnHubPage = lazy(() => import("./pages/LearnHubPage"));
const CoachHubPage = lazy(() => import("./pages/CoachHubPage"));
const CredentialsHubPage = lazy(() => import("./pages/CredentialsHubPage"));
const MVRTrackerPage = lazy(() => import("./pages/MVRTrackerPage"));
const NursingBillingPage = lazy(() => import("./pages/NursingBillingPage"));
const MCOCredentialingTrackerPage = lazy(() => import("./pages/MCOCredentialingTrackerPage"));
import { DemoProvider } from "./contexts/DemoContext";
import { ProviderSelectionProvider } from "./contexts/ProviderSelectionContext";
import { PresentationProvider } from "./contexts/PresentationContext";
import { DemoUrlHandler } from "./components/DemoUrlHandler";
import { DemoAutoEnablePrompt } from "./components/DemoAutoEnable";
import { KeyboardShortcutsDialog } from "./components/DemoKeyboardShortcuts";
import { usePreviewMode } from "./hooks/usePreviewMode";
import { BackToComplianceHub } from "./components/BackToComplianceHub";
const InstallPage = lazy(() => import("./pages/InstallPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const PricingPage = lazy(() => import("./pages/PricingPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const CaseStudyPage = lazy(() => import("./pages/CaseStudyPage"));
const UserGuidePage = lazy(() => import("./pages/UserGuidePage"));
const ConsultationPage = lazy(() => import("./pages/ConsultationPage"));
const AdminAnalyticsPage = lazy(() => import("./pages/AdminAnalyticsPage"));
const AdminLeadsPage = lazy(() => import("./pages/AdminLeadsPage"));
const AdminABTestingPage = lazy(() => import("./pages/AdminABTestingPage"));
const AdminFunnelDashboard = lazy(() => import("./pages/AdminFunnelDashboard"));
const AdminEmailAnalyticsPage = lazy(() => import("./pages/AdminEmailAnalyticsPage"));
const AdminEmailDeliveryLogPage = lazy(() => import("./pages/AdminEmailDeliveryLogPage"));
const AdminMultiStatePage = lazy(() => import("./pages/AdminMultiStatePage"));
const AdminLandingPagesPage = lazy(() => import("./pages/AdminLandingPagesPage"));
const AdminOnboardingGuidePage = lazy(() => import("./pages/AdminOnboardingGuidePage"));
const AdminCommandCenter = lazy(() => import("./pages/AdminCommandCenter"));
const AdminTestTrialEmailPage = lazy(() => import("./pages/AdminTestTrialEmailPage"));
const ScaleEffectBlueprintPage = lazy(() => import("./pages/ScaleEffectBlueprintPage"));
const SubscriptionSuccessPage = lazy(() => import("./pages/SubscriptionSuccessPage"));
const PrepaySuccessPage = lazy(() => import("./pages/PrepaySuccessPage"));
const WebinarPage = lazy(() => import("./pages/WebinarPage"));
const WebinarOfferPage = lazy(() => import("./pages/WebinarOfferPage"));
const PostWebinarPage = lazy(() => import("./pages/PostWebinarPage"));
const BetaSignupPage = lazy(() => import("./pages/BetaSignupPage"));
const LivePollsPage = lazy(() => import("./pages/LivePollsPage"));
const CustomSlidesPage = lazy(() => import("./pages/CustomSlidesPage"));
const PresentationToolsPage = lazy(() => import("./pages/PresentationToolsPage"));
const PollJoinPage = lazy(() => import("./pages/PollJoinPage"));
const PollVotePage = lazy(() => import("./pages/PollVotePage"));
const JoinPageSharePage = lazy(() => import("./pages/JoinPageSharePage"));
const DODDChangesPage = lazy(() => import("./pages/DODDChangesPage"));
const DoddPausePrepPage = lazy(() => import("./pages/DoddPausePrepPage"));
const PausePrepHubPage = lazy(() => import("./pages/PausePrepHubPage"));
const WebinarPauseReadinessPage = lazy(() => import("./pages/WebinarPauseReadinessPage"));
const FundedAndReadyPage = lazy(() => import("./pages/FundedAndReadyPage"));
const FundedAndReadyAdminPage = lazy(() => import("./pages/admin/FundedAndReadyAdminPage"));
const FundedAndReadyRemindersAdminPage = lazy(() => import("./pages/admin/FundedAndReadyRemindersAdminPage"));
const WebinarPauseConfirmationPage = lazy(() => import("./pages/WebinarPauseConfirmationPage"));
const WebinarPauseBookCallPage = lazy(() => import("./pages/WebinarPauseBookCallPage"));
const WebinarPauseCallBookedPage = lazy(() => import("./pages/WebinarPauseCallBookedPage"));
const WebinarThankYouPage = lazy(() => import("./pages/WebinarThankYouPage"));
const PauseReadinessChecklistPage = lazy(() => import("./pages/PauseReadinessChecklistPage"));
const PauseReadinessVaultPage = lazy(() => import("./pages/PauseReadinessVaultPage"));
const WebinarLeadsAdminPage = lazy(() => import("./pages/admin/WebinarLeadsAdminPage"));
const WebinarInsightsPage = lazy(() => import("./pages/admin/WebinarInsightsPage"));
const WebinarBlastPage = lazy(() => import("./pages/admin/WebinarBlastPage"));
const AgencyStartupPage = lazy(() => import("./pages/AgencyStartupPage"));
const ProjectsPage = lazy(() => import("./pages/ProjectsPage"));
const SustainingAgencyPage = lazy(() => import("./pages/SustainingAgencyPage"));
const ConsultantDashboardPage = lazy(() => import("./pages/ConsultantDashboardPage"));
const HRHubPage = lazy(() => import("./pages/HRHubPage"));
const HRToolsPage = lazy(() => import("./pages/HRToolsPage"));
const HRLifecyclePage = lazy(() => import("./pages/HRLifecyclePage"));
const PathwayPage = lazy(() => import("./pages/PathwayPage"));
const MyAccessPage = lazy(() => import("./pages/MyAccessPage"));
const RoleAuditLogPage = lazy(() => import("./pages/admin/RoleAuditLogPage"));
const ContentEditorPage = lazy(() => import("./pages/admin/ContentEditor"));
import { EditModeProvider } from "@/components/editor/EditModeContext";
import { EditModeToggle } from "@/components/editor/EditModeToggle";

/** Hides the floating edit control on fullscreen / presentation routes. */
function EditModeToggleGate() {
  const location = useLocation();
  const fullscreenRoutes = ["/present", "/poll", "/join", "/share", "/pitch"];
  if (fullscreenRoutes.some((r) => location.pathname.startsWith(r))) return null;
  return <EditModeToggle />;
}
const AdminFinancingPage = lazy(() => import("./pages/AdminFinancingPage"));
const StaffingToolsPage = lazy(() => import("./pages/StaffingToolsPage"));
const ApplicantSourcingPage = lazy(() => import("./pages/ApplicantSourcingPage"));
const SuccessionPlanningPage = lazy(() => import("./pages/SuccessionPlanningPage"));
const BillableServicesPage = lazy(() => import("./pages/BillableServicesPage"));
const HowItWorksPage = lazy(() => import("./pages/HowItWorksPage"));
const MUIReportingPage = lazy(() => import("./pages/MUIReportingPage"));
const CountyBoardAnnualReportPage = lazy(() => import("./pages/CountyBoardAnnualReportPage"));
const ReportingCalendarPage = lazy(() => import("./pages/ReportingCalendarPage"));
const IncidentReportingPage = lazy(() => import("./pages/IncidentReportingPage"));
const WaiverComparisonPage = lazy(() => import("./pages/WaiverComparisonPage"));
const LifeCoursePage = lazy(() => import("./pages/LifeCoursePage"));
const DODDFormsPage = lazy(() => import("./pages/DODDFormsPage"));
const ChangelogPage = lazy(() => import("./pages/ChangelogPage"));
const ProviderTypesPage = lazy(() => import("./pages/ProviderTypesPage"));
const AdLandingPage = lazy(() => import("./pages/AdLandingPage"));
const EmailPreferencesPage = lazy(() => import("./pages/EmailPreferencesPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const AnalyticsDashboard = lazy(() => import("./pages/AnalyticsDashboard"));
// Consolidated pages
const DDServicesPage = lazy(() => import("./pages/DDServicesPage"));
const ActivityLogPage = lazy(() => import("./pages/ActivityLogPage"));
const LeadershipPage = lazy(() => import("./pages/LeadershipPage"));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const FAQPage = lazy(() => import("./pages/FAQPage"));
const CardSwapPage = lazy(() => import("./pages/CardSwapPage"));
const NetLinkLandingPage = lazy(() => import("./pages/NetLinkLandingPage"));
const PaperworkPlaybookPage = lazy(() => import("./pages/PaperworkPlaybookPage"));
const CoachingSuccessPage = lazy(() => import("./pages/CoachingSuccessPage"));
const PlatformRoadmapPage = lazy(() => import("./pages/PlatformRoadmapPage"));
const ODHLicensurePage = lazy(() => import("./pages/ODHLicensurePage"));
const MCOCredentialingPage = lazy(() => import("./pages/MCOCredentialingPage"));
const ODJFSCompliancePage = lazy(() => import("./pages/ODJFSCompliancePage"));
const PayrollIntegrationsPage = lazy(() => import("./pages/PayrollIntegrationsPage"));
const CountyBoardPortalPage = lazy(() => import("./pages/CountyBoardPortalPage"));
const IndianaRegulatoryPage = lazy(() => import("./pages/IndianaRegulatoryPage"));
const BulkImportPage = lazy(() => import("./pages/BulkImportPage"));
const CommunityForumPage = lazy(() => import("./pages/CommunityForumPage"));
const CompliancePDFReportPage = lazy(() => import("./pages/CompliancePDFReportPage"));
const ReferralProgramPage = lazy(() => import("./pages/ReferralProgramPage"));
const AffiliateDashboardPage = lazy(() => import("./pages/AffiliateDashboardPage"));
const WhiteLabelPage = lazy(() => import("./pages/WhiteLabelPage"));
const EmailMarketingPage = lazy(() => import("./pages/EmailMarketingPage"));
const First30DaysPage = lazy(() => import("./pages/First30DaysPage"));
const FirstClientRoadmapPage = lazy(() => import("./pages/FirstClientRoadmapPage"));
const BookMeetingPage = lazy(() => import("./pages/BookMeetingPage"));
const GroupCoachingPage = lazy(() => import("./pages/GroupCoachingPage"));
const DigitalLaborPage = lazy(() => import("./pages/DigitalLaborPage"));
const SecurityDocumentationPage = lazy(() => import("./pages/SecurityDocumentationPage"));
const ContentAgentPage = lazy(() => import("./pages/ContentAgentPage"));
const MarketingAgentPage = lazy(() => import("./pages/MarketingAgentPage"));
const TeamPage = lazy(() => import("./pages/TeamPage"));
const WeeklyReportPage = lazy(() => import("./pages/WeeklyReportPage"));
const BlogPage = lazy(() => import("./pages/BlogPage"));
const VideoWorkerPage = lazy(() => import("./pages/VideoWorkerPage"));
const YouTubeCallbackPage = lazy(() => import("./pages/YouTubeCallbackPage"));
const SchedulingPage = lazy(() => import("./pages/SchedulingPage"));
const CaregiverMatcherPage = lazy(() => import("./pages/CaregiverMatcherPage"));
const FocusOSCapitalPage = lazy(() => import("./pages/FocusOSCapitalPage"));
const OutreachPipelinePage = lazy(() => import("./pages/OutreachPipelinePage"));
const MultiLocationPage = lazy(() => import("./pages/MultiLocationPage"));
const ReportBuilderPage = lazy(() => import("./pages/ReportBuilderPage"));
const ReferralManagementPage = lazy(() => import("./pages/ReferralManagementPage"));
const RouteOptimizationPage = lazy(() => import("./pages/RouteOptimizationPage"));
const SecurityCompliancePage = lazy(() => import("./pages/SecurityCompliancePage"));
const SecurityTrustPage = lazy(() => import("./pages/SecurityTrustPage"));
const ComplianceLegalHubPage = lazy(() => import("./pages/ComplianceLegalHubPage"));
const HIPAAAcknowledgmentPage = lazy(() => import("./pages/HIPAAAcknowledgmentPage"));
const IntegrationsPage = lazy(() => import("./pages/IntegrationsPage"));
const APIDocumentationPage = lazy(() => import("./pages/APIDocumentationPage"));
const OfflineManagementPage = lazy(() => import("./pages/OfflineManagementPage"));
const MultiStateHubPage = lazy(() => import("./pages/MultiStateHubPage"));
const OASISClinicalPage = lazy(() => import("./pages/OASISClinicalPage"));
const AppStoreReadinessPage = lazy(() => import("./pages/AppStoreReadinessPage"));
const ExecutiveDashboardPage = lazy(() => import("./pages/ExecutiveDashboardPage"));

// Competitive gap features
const PayrollProcessingPage = lazy(() => import("./pages/PayrollProcessingPage"));
const EmployeePortalPage = lazy(() => import("./pages/EmployeePortalPage"));
const NativeIntegrationsPage = lazy(() => import("./pages/NativeIntegrationsPage"));
const DocumentESignaturesPage = lazy(() => import("./pages/DocumentESignaturesPage"));
const OnboardingWorkflowsPage = lazy(() => import("./pages/OnboardingWorkflowsPage"));
const BenefitsAdminPage = lazy(() => import("./pages/BenefitsAdminPage"));
const NativeMobilePage = lazy(() => import("./pages/NativeMobilePage"));
const MarketplacePage = lazy(() => import("./pages/MarketplacePage"));

// Score gap features
const EmployeeRecordsPage = lazy(() => import("./pages/EmployeeRecordsPage"));
const PTOManagementPage = lazy(() => import("./pages/PTOManagementPage"));
const PerformanceReviewsPage = lazy(() => import("./pages/PerformanceReviewsPage"));
const OrgChartPage = lazy(() => import("./pages/OrgChartPage"));

// SEO Landing Pages
const OhioDODDAuditChecklistPage = lazy(() => import("./pages/seo/OhioDODDAuditChecklistPage"));
const DODDComplianceSoftwarePage = lazy(() => import("./pages/seo/DODDComplianceSoftwarePage"));
const DSPWageBenchmarksPage = lazy(() => import("./pages/seo/DSPWageBenchmarksPage"));
const PlanOfCorrectionTemplatePage = lazy(() => import("./pages/seo/PlanOfCorrectionTemplatePage"));
const OhioDODDBillingSoftwarePage = lazy(() => import("./pages/seo/OhioDODDBillingSoftwarePage"));
const OhioEVVCompliancePage = lazy(() => import("./pages/seo/OhioEVVCompliancePage"));
const OhioIDDSoftwarePage = lazy(() => import("./pages/seo/OhioIDDSoftwarePage"));
const HomeHealthCompliancePage = lazy(() => import("./pages/seo/HomeHealthCompliancePage"));
const TrainingAcademyPage = lazy(() => import("./pages/TrainingAcademyPage"));
const ProviderTypeLandingPage = lazy(() => import("./pages/ProviderTypeLandingPage"));
const ConsultingLandingPage = lazy(() => import("./pages/ConsultingLandingPage"));
const RoleSelectorPage = lazy(() => import("./pages/RoleSelectorPage"));
const RoleThanksPage = lazy(() => import("./pages/RoleThanksPage"));
const RoleAdminConfigPage = lazy(() => import("./pages/RoleAdminConfigPage"));
const ResourceLeadMagnetPage = lazy(() => import("./pages/ResourceLeadMagnetPage"));
const CoachingPortalPage = lazy(() => import("./pages/CoachingPortalPage"));
const CoachingManagerPage = lazy(() => import("./pages/CoachingManagerPage"));
const CoachingRoomPage = lazy(() => import("./pages/CoachingRoomPage"));
const CoachingReviewPage = lazy(() => import("./pages/CoachingReviewPage"));
const AdminCoachingEmailLogPage = lazy(() => import("./pages/AdminCoachingEmailLogPage"));

// Lazy-loaded legal pages with named exports
const TermsPage = lazy(() => import("./pages/LegalPages").then(m => ({ default: m.TermsPage })));
const PrivacyPage = lazy(() => import("./pages/LegalPages").then(m => ({ default: m.PrivacyPage })));
const DisclaimerPage = lazy(() => import("./pages/LegalPages").then(m => ({ default: m.DisclaimerPage })));
const CookiePolicyPage = lazy(() => import("./pages/CookiePolicyPage"));
const SubprocessorsPage = lazy(() => import("./pages/SubprocessorsPage"));

const queryClient = new QueryClient();

// Suspense fallback spinner
function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

// Component to handle smart routing based on auth state
function SmartHome() {
  const { user, loading } = useAuth();
  const { isCompleted: isSetupCompleted, isLoading: isSetupLoading } = useAgencySetupCompletion();
  const { isPreviewMode } = usePreviewMode();

  if (loading || (user && isSetupLoading)) {
    return <PageLoader />;
  }

  if (!user) {
    // Allow public read-only walkthroughs of the dashboard via ?preview=1
    if (isPreviewMode) {
      return <CommandDashboard />;
    }
    return <AuthPage />;
  }

  // Redirect new users who haven't completed agency setup
  if (!isSetupCompleted) {
    return <Navigate to="/welcome" replace />;
  }

  return <CommandDashboard />;
}

// Layout wrapper that only shows sidebar for authenticated users
function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  useAutoSEO();
  useSessionTimeout();
  
  const noSidebarRoutes = [
    '/trust/',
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
     '/ohio-idd-software',
     '/ohio-home-health-compliance',
     '/academy',
     '/consulting',
     '/book/',
     '/blog',
     '/role',
     '/thanks/',
     '/resources/',
     '/demo/',
      '/enterprise-trial',
       '/agency-trial',
       '/professional-trial',
        '/dodd-pause-prep',
        '/webinars/',
    ];

  
  const isNoSidebarRoute = noSidebarRoutes.some(route => location.pathname.startsWith(route));
  
  if (loading) {
    return <PageLoader />;
  }
  
  if (!user || isNoSidebarRoute) {
    return <>{children}</>;
  }
  
  return (
    <AppLayout>
      <PausePrepBanner />
      <TrialBanner />
      <BackToCoachBanner />
      {children}
      <Suspense fallback={null}>
        <FloatingRefocusButton />
      </Suspense>
    </AppLayout>
  );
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
          <Suspense fallback={<PageLoader />}>
            <ErrorBoundary>
              <BackToComplianceHub />
              <Routes location={location}>
                {/* Smart home route */}
                <Route path="/" element={<SmartHome />} />
                <Route path="/directory" element={<SiteDirectoryPage />} />
                <Route path="/sitemap" element={<SiteDirectoryPage />} />
                <Route path="/evidence" element={<EvidenceLibraryPage />} />
                <Route path="/trust/:slug" element={<TrustCenterPublicPage />} />
                <Route path="/settings/trust-center" element={<TrustCenterEditorPage />} />
                <Route path="/dodd-compliance-training" element={<DODDComplianceTrainingPage />} />
                <Route path="/dodd-training/portal" element={<DODDTrainingPortalPage />} />
                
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
                <Route path="/poc-builder" element={<POCBuilderPage />} />
                <Route path="/mock-audit" element={<MockAuditPage />} />
                <Route path="/evv" element={<EVVPage />} />
                <Route path="/shift-notes" element={<ShiftNotesPage />} />
                <Route path="/billing" element={<BillingPage />} />
                <Route path="/billing/county-board-export" element={<CountyBoardExportPage />} />
                <Route path="/ehr/emar" element={<EMARPage />} />
                <Route path="/ehr" element={<EHRPage />} />
                <Route path="/staff-onboarding" element={<StaffOnboardingPage />} />
                <Route path="/onboarding" element={<Navigate to="/staff-onboarding" replace />} />
                <Route path="/welcome" element={<OnboardingPage />} />
                <Route path="/first-30-days" element={<First30DaysPage />} />
                <Route path="/first-client-roadmap" element={<FirstClientRoadmapPage />} />
                <Route path="/videos" element={<TrainingVideoLibraryPage />} />
                <Route path="/training-courses" element={<TrainingCoursesPage />} />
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
                <Route path="/team" element={<Navigate to="/teams" replace />} />
                <Route path="/teams/*" element={<TeamsPage />} />
                <Route path="/calendar" element={<ComplianceCalendarPage />} />
                <Route path="/demo-training" element={<DemoTrainingPage />} />
                <Route path="/demos" element={<DemosHubPage />} />
                <Route path="/learn" element={<LearnHubPage />} />
                <Route path="/coach" element={<CoachHubPage />} />
                <Route path="/credentials" element={<CredentialsHubPage />} />
                <Route path="/mvr-tracker" element={<MVRTrackerPage />} />
                <Route path="/nursing-billing" element={<NursingBillingPage />} />
                <Route path="/mco-credentialing" element={<MCOCredentialingTrackerPage />} />
                <Route path="/walkthroughs" element={<RoleWalkthroughsHubPage />} />
                <Route path="/walkthroughs/:roleId" element={<RoleWalkthroughPage />} />
                <Route path="/demo/day-in-the-life" element={<DayInTheLifeDemoPage />} />
                <Route path="/demo/how-to-use-focusos" element={<HowToUseFocusOSDemoPage />} />
                <Route path="/demo/hiring-lifecycle" element={<HiringLifecycleDemoPage />} />
                <Route path="/demo/nmt-driver" element={<NMTDriverDemoPage />} />
                <Route path="/demo/dsp" element={<DSPDemoPage />} />
                <Route path="/demo/qidp" element={<QIDPDemoPage />} />
                <Route path="/demo/qa-lead" element={<QADemoPage />} />
                <Route path="/demo/scheduler" element={<SchedulerDemoPage />} />
                <Route path="/demo/billing" element={<BillingDemoPage />} />
                <Route path="/dodd-changes" element={<DODDChangesPage />} />
                <Route path="/dodd-pause-prep" element={<DoddPausePrepPage />} />
                <Route path="/pause-prep" element={<PausePrepHubPage />} />
                <Route path="/webinars/dodd-pause-readiness" element={<WebinarPauseReadinessPage />} />
                <Route path="/webinars/dodd-pause-readinaess" element={<Navigate to="/webinars/dodd-pause-readiness" replace />} />
                <Route path="/webinars/dodd-pause-readiness/confirmation" element={<WebinarPauseConfirmationPage />} />
                <Route path="/webinars/dodd-pause-readiness/book-call" element={<WebinarPauseBookCallPage />} />
                <Route path="/webinars/dodd-pause-readiness/call-booked" element={<WebinarPauseCallBookedPage />} />
                <Route path="/webinars/thank-you" element={<WebinarThankYouPage />} />
                <Route path="/webinars/funded-and-ready" element={<FundedAndReadyPage />} />
                <Route path="/admin/funded-and-ready" element={<FundedAndReadyAdminPage />} />
                <Route path="/admin/funded-and-ready/reminders" element={<FundedAndReadyRemindersAdminPage />} />
                <Route path="/pause-readiness/checklist" element={<PauseReadinessChecklistPage />} />
                <Route path="/pause-readiness/vault" element={<PauseReadinessVaultPage />} />
                <Route path="/admin/webinar-leads" element={<WebinarLeadsAdminPage />} />
                <Route path="/admin/webinar-blast" element={<WebinarBlastPage />} />
                <Route path="/admin/webinar-insights" element={<WebinarInsightsPage />} />
                <Route path="/start-agency" element={<AgencyStartupPage />} />
                <Route path="/sustaining-agency" element={<SustainingAgencyPage />} />
                <Route path="/consultant-dashboard" element={<ConsultantDashboardPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/hr-hub" element={<HRHubPage />} />
                <Route path="/hr-tools" element={<HRToolsPage />} />
                <Route path="/hr-lifecycle" element={<HRLifecyclePage />} />
                <Route path="/pathway" element={<PathwayPage />} />
                <Route path="/my-access" element={<MyAccessPage />} />
                <Route path="/admin/role-audit-log" element={<RoleAuditLogPage />} />
                <Route path="/admin/content-editor" element={<ContentEditorPage />} />

                <Route path="/staffing-tools" element={<StaffingToolsPage />} />
                <Route path="/staffing-tools/applicant-sourcing" element={<ApplicantSourcingPage />} />
                <Route path="/paperwork-playbook" element={<PaperworkPlaybookPage />} />
                <Route path="/succession-planning" element={<SuccessionPlanningPage />} />
                <Route path="/billable-services" element={<BillableServicesPage />} />
                <Route path="/forms-walkthrough" element={<Navigate to="/walkthroughs?tab=forms" replace />} />
                <Route path="/operations/forms" element={<OperationsFormsHubPage />} />
                <Route path="/operations/forms/log" element={<OperationsFormsLogPage />} />
                <Route path="/mui-reporting" element={<MUIReportingPage />} />
                <Route path="/mui-reporting/annual-report" element={<CountyBoardAnnualReportPage />} />
                <Route path="/county-board-annual-report" element={<CountyBoardAnnualReportPage />} />
                <Route path="/reporting-calendar" element={<ReportingCalendarPage />} />
                <Route path="/payroll-integrations" element={<PayrollIntegrationsPage />} />
                <Route path="/county-board-portal" element={<CountyBoardPortalPage />} />
                <Route path="/compliance" element={<ComplianceHubPage />} />
                <Route path="/waiver-levels" element={<WaiverLevelsGuide />} />
                <Route path="/workspace" element={<WorkspaceHubPage />} />
                <Route path="/incident-reporting" element={<IncidentReportingPage />} />
                <Route path="/waiver-comparison" element={<WaiverComparisonPage />} />
                <Route path="/lifecourse" element={<LifeCoursePage />} />
                <Route path="/indiana" element={<IndianaRegulatoryPage />} />
                <Route path="/bulk-import" element={<BulkImportPage />} />
                <Route path="/email-marketing" element={<ProtectedAdminRoute><EmailMarketingPage /></ProtectedAdminRoute>} />
                <Route path="/community" element={<CommunityForumPage />} />
                <Route path="/compliance-pdf-report" element={<CompliancePDFReportPage />} />
                <Route path="/referral-program" element={<ReferralProgramPage />} />
                <Route path="/affiliate" element={<AffiliateDashboardPage />} />
                <Route path="/group-coaching" element={<GroupCoachingPage />} />
                <Route path="/white-label" element={<WhiteLabelPage />} />
                <Route path="/digital-labor" element={<DigitalLaborPage />} />
                <Route path="/scheduling" element={<SchedulingPage />} />
                <Route path="/match" element={<CaregiverMatcherPage />} />
                <Route path="/caregiver-matcher" element={<CaregiverMatcherPage />} />
                <Route path="/multi-location" element={<MultiLocationPage />} />
                <Route path="/report-builder" element={<ReportBuilderPage />} />
                <Route path="/referral-management" element={<ReferralManagementPage />} />
                <Route path="/route-optimization" element={<RouteOptimizationPage />} />
                <Route path="/security-compliance" element={<SecurityCompliancePage />} />
                <Route path="/trust" element={<SecurityTrustPage />} />
                <Route path="/security" element={<SecurityTrustPage />} />
                <Route path="/compliance-legal" element={<ComplianceLegalHubPage />} />
                <Route path="/legal" element={<ComplianceLegalHubPage />} />
                <Route path="/hipaa-acknowledgment" element={<HIPAAAcknowledgmentPage />} />
                <Route path="/integrations" element={<IntegrationsPage />} />
                <Route path="/api-docs" element={<APIDocumentationPage />} />
                <Route path="/offline-management" element={<OfflineManagementPage />} />
                <Route path="/multi-state" element={<MultiStateHubPage />} />
                <Route path="/oasis-clinical" element={<OASISClinicalPage />} />
                <Route path="/app-store-readiness" element={<AppStoreReadinessPage />} />
                <Route path="/executive-dashboard" element={<ExecutiveDashboardPage />} />
                <Route path="/agency-focus-mode" element={<AgencyFocusModePage />} />
                <Route path="/payroll-processing" element={<PayrollProcessingPage />} />
                <Route path="/employee-portal" element={<EmployeePortalPage />} />
                <Route path="/native-integrations" element={<NativeIntegrationsPage />} />
                <Route path="/e-signatures" element={<DocumentESignaturesPage />} />
                <Route path="/onboarding-workflows" element={<OnboardingWorkflowsPage />} />
                <Route path="/benefits-admin" element={<BenefitsAdminPage />} />
                <Route path="/native-mobile" element={<NativeMobilePage />} />
                <Route path="/marketplace" element={<MarketplacePage />} />
                <Route path="/employee-records" element={<EmployeeRecordsPage />} />
                <Route path="/pto-management" element={<PTOManagementPage />} />
                <Route path="/performance-reviews" element={<PerformanceReviewsPage />} />
                <Route path="/org-chart" element={<OrgChartPage />} />
                <Route path="/capital" element={<FocusOSCapitalPage />} />
                <Route path="/outreach" element={<OutreachPipelinePage />} />
                <Route path="/content-agent" element={<ContentAgentPage />} />
                <Route path="/marketing-agent" element={<MarketingAgentPage />} />
                <Route path="/our-team" element={<TeamPage />} />
                <Route path="/weekly-report" element={<WeeklyReportPage />} />
                <Route path="/customers" element={<CustomersPage />} />
                <Route path="/family-portal" element={<FamilyPortalPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogPage />} />
                <Route path="/video-worker" element={<VideoWorkerPage />} />
                <Route path="/youtube-callback" element={<YouTubeCallbackPage />} />
                {/* Consolidated pages */}
                <Route path="/dd-services" element={<DDServicesPage />} />
                <Route path="/dodd-resources" element={<Navigate to="/resources" replace />} />
                <Route path="/activity-log" element={<ActivityLogPage />} />
                <Route path="/leadership" element={<LeadershipPage />} />
                
                {/* User Profile */}
                <Route path="/profile" element={<ProfilePage />} />
                
                {/* Auth */}
                <Route path="/auth" element={<Navigate to="/" replace />} />
                
                {/* Certification Tracker */}
                <Route path="/agency-auth" element={<AgencyAuthPage />} />
                <Route path="/certifications" element={<CertificationTrackerPage />} />
                <Route path="/verify" element={<StaffVerificationPage />} />
                
                {/* Admin routes */}
                <Route path="/admin/auth" element={<AdminAuth />} />
                <Route path="/admin/reset-password" element={<ResetPassword />} />
                <Route path="/admin" element={<ProtectedAdminRoute><AdminCommandCenter /></ProtectedAdminRoute>} />
                <Route path="/admin/dashboard" element={<ProtectedAdminRoute><AdminPage /></ProtectedAdminRoute>} />
                <Route path="/admin/seo" element={<ProtectedAdminRoute><SeoCommandCenterPage /></ProtectedAdminRoute>} />
                <Route path="/admin/customer-billing" element={<ProtectedAdminRoute><CustomerBillingSummaryPage /></ProtectedAdminRoute>} />
                <Route path="/admin/analytics" element={<ProtectedAdminRoute><AdminAnalyticsPage /></ProtectedAdminRoute>} />
                <Route path="/admin/leads" element={<ProtectedAdminRoute><AdminLeadsPage /></ProtectedAdminRoute>} />
                <Route path="/admin/dodd-training-inquiries" element={<ProtectedAdminRoute><DODDTrainingInquiriesPage /></ProtectedAdminRoute>} />
                <Route path="/admin/ab-testing" element={<ProtectedAdminRoute><AdminABTestingPage /></ProtectedAdminRoute>} />
                <Route path="/admin/funnel" element={<ProtectedAdminRoute><AdminFunnelDashboard /></ProtectedAdminRoute>} />
                <Route path="/admin/email-analytics" element={<ProtectedAdminRoute><AdminEmailAnalyticsPage /></ProtectedAdminRoute>} />
                <Route path="/admin/email-delivery-log" element={<ProtectedAdminRoute><AdminEmailDeliveryLogPage /></ProtectedAdminRoute>} />
                <Route path="/admin/expansion" element={<ProtectedAdminRoute><AdminMultiStatePage /></ProtectedAdminRoute>} />
                <Route path="/admin/landing-pages" element={<ProtectedAdminRoute><AdminLandingPagesPage /></ProtectedAdminRoute>} />
                <Route path="/admin/onboarding-guide" element={<ProtectedAdminRoute><AdminOnboardingGuidePage /></ProtectedAdminRoute>} />
                <Route path="/admin/command-center" element={<Navigate to="/admin" replace />} />
                <Route path="/admin/coaching-email-log" element={<ProtectedAdminRoute><AdminCoachingEmailLogPage /></ProtectedAdminRoute>} />
                <Route path="/admin/financing" element={<ProtectedAdminRoute><AdminFinancingPage /></ProtectedAdminRoute>} />
                <Route path="/admin/test-trial-email" element={<ProtectedAdminRoute><AdminTestTrialEmailPage /></ProtectedAdminRoute>} />
                
                {/* Public pages */}
                {/* /welcome is handled as an authenticated route above */}
                <Route path="/snapshot" element={<SnapshotPage />} />
                <Route path="/compliance-dashboard" element={<ComplianceDashboardPage />} />
                <Route path="/scale-effect-blueprint" element={<ScaleEffectBlueprintPage />} />
                <Route path="/evaluate" element={<IdeaEvaluatorPage />} />
                <Route path="/idea-evaluator" element={<Navigate to="/evaluate" replace />} />
                <Route path="/saved-ideas" element={<SavedIdeasPage />} />
                <Route path="/get-started" element={<OnboardingPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/subscription-success" element={<SubscriptionSuccessPage />} />
                <Route path="/prepay-success" element={<PrepaySuccessPage />} />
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
                <Route path="/presentation-tools" element={<PresentationToolsPage />} />
                <Route path="/join-page-share" element={<JoinPageSharePage />} />
                <Route path="/join-page-share/:code" element={<JoinPageSharePage />} />
                
                {/* SEO Landing Pages */}
                <Route path="/ohio-dodd-audit-checklist" element={<OhioDODDAuditChecklistPage />} />
                <Route path="/dodd-compliance-software" element={<DODDComplianceSoftwarePage />} />
                <Route path="/dsp-wages-ohio" element={<DSPWageBenchmarksPage />} />
                <Route path="/plan-of-correction-template" element={<PlanOfCorrectionTemplatePage />} />
                <Route path="/ohio-dodd-billing-software" element={<OhioDODDBillingSoftwarePage />} />
                <Route path="/ohio-evv-compliance" element={<OhioEVVCompliancePage />} />
                <Route path="/ohio-idd-software" element={<OhioIDDSoftwarePage />} />
                <Route path="/ohio-home-health-compliance" element={<HomeHealthCompliancePage />} />
                <Route path="/academy" element={<TrainingAcademyPage />} />
                <Route path="/provider/:providerType" element={<ProviderTypeLandingPage />} />
                <Route path="/expenses" element={<ExpenseTrackerPage />} />
                <Route path="/client-acquisition" element={<ClientAcquisitionPage />} />
                <Route path="/receipt-scanning" element={<ReceiptScanningLandingPage />} />
                <Route path="/compare/primary-solutions" element={<ComparePrimarySolutionsPage />} />
                <Route path="/case-studies" element={<CaseStudiesPage />} />
                <Route path="/case-studies/:slug" element={<CaseStudyDetailPage />} />
                <Route path="/admin/case-studies" element={<CaseStudiesAdminPage />} />
                <Route path="/consulting" element={<ConsultingLandingPage />} />
                <Route path="/roadmap" element={<PlatformRoadmapPage />} />
                <Route path="/coaching-portal" element={<CoachingPortalPage />} />
                <Route path="/coaching-manager" element={<CoachingManagerPage />} />
                <Route path="/coaching-room/:enrollmentId/:sessionNum" element={<CoachingRoomPage />} />
                <Route path="/coaching-review/:enrollmentId" element={<CoachingReviewPage />} />
                
                {/* ODH/ODJFS Integration */}
                <Route path="/odh-licensure" element={<ODHLicensurePage />} />
                <Route path="/mco-credentialing" element={<MCOCredentialingPage />} />
                <Route path="/odjfs-compliance" element={<ODJFSCompliancePage />} />
                <Route path="/ots-tracking" element={<OTSTrackingPage />} />
                
                {/* Legal pages */}
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/disclaimer" element={<DisclaimerPage />} />
                <Route path="/cookies" element={<CookiePolicyPage />} />
                <Route path="/subprocessors" element={<SubprocessorsPage />} />
                <Route path="/ip-documentation" element={<IPDocumentationPage />} />
                <Route path="/trademark-tracking" element={<TrademarkTrackingPage />} />
                <Route path="/security-documentation" element={<SecurityDocumentationPage />} />
                <Route path="/unsubscribe" element={<UnsubscribePage />} />
                
                {/* Role Selector */}
                <Route path="/role" element={<RoleSelectorPage />} />
                <Route path="/thanks/:role" element={<RoleThanksPage />} />
                <Route path="/admin/role-config" element={<ProtectedAdminRoute><RoleAdminConfigPage /></ProtectedAdminRoute>} />
                <Route path="/resources/:slug" element={<ResourceLeadMagnetPage />} />
                
                {/* Legacy redirects */}
                <Route path="/dashboard" element={<Navigate to="/" replace />} />
                <Route path="/command-center" element={<CommandCenterRedirect />} />
                <Route path="/compliance-report" element={<Navigate to="/report" replace />} />
               <Route path="/install" element={<InstallPage />} />
               <Route path="/agency/zions-caregivers" element={<ZionsCaregiversPage />} />
               <Route path="/agency/zions-caregivers/portal" element={<ZionsEmployeePortalPage />} />
                <Route path="/scale" element={<Navigate to="/welcome" replace />} />
                <Route path="/legacy" element={<Navigate to="/" replace />} />
                <Route path="/assessment" element={<Navigate to="/snapshot" replace />} />
                <Route path="/results" element={<Navigate to="/snapshot" replace />} />
                <Route path="/care-plans" element={<Navigate to="/ehr" replace />} />
                <Route path="/incident-tracking" element={<Navigate to="/incident-reporting" replace />} />
                <Route path="/applicant-sourcing" element={<Navigate to="/staffing-tools/applicant-sourcing" replace />} />
                <Route path="/financial-reports" element={<Navigate to="/expenses" replace />} />
                <Route path="/staffing-intelligence" element={<Navigate to="/staffing-tools" replace />} />
                
                {/* Trial signup pages */}
                <Route path="/enterprise-trial" element={<EnterpriseTrialPage />} />
                <Route path="/agency-trial" element={<AgencyTrialPage />} />
                <Route path="/professional-trial" element={<ProfessionalTrialPage />} />
                <Route path="/trial/team" element={<TrialTeamPage />} />


                {/* Catch-all */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </ErrorBoundary>
          </Suspense>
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
        <BrowserRouter key={__APP_BUILD_ID__}>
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
                            <EditModeProvider>
                              <HIPAAComplianceGate>
                                <AnimatedRoutes />
                              </HIPAAComplianceGate>
                              <EditModeToggleGate />
                            </EditModeProvider>

                            <TrialExpiredScreen />
                            <Suspense fallback={null}>
                              <FloGlobalCoach />
                              <ExitIntentPopup />
                              <ReEngagementNudge />
                              <OnboardingTour />
                              <PushNotificationOptIn />
                              <RateReviewPrompt />
                              <DemoReturnBanner />
                            </Suspense>
                            <CommandPalette />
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

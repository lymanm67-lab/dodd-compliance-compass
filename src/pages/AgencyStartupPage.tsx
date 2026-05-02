import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Layout } from "@/components/Layout";
import { PageHeader } from "@/components/PageHeader";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { HowToSchema } from "@/components/seo/StructuredData";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AgencyFundingScenarios } from "@/components/AgencyFundingScenarios";
import { NetworkingResources } from "@/components/agency-lifecycle/NetworkingResources";
import { ClientAcquisitionSection } from "@/components/agency-lifecycle/ClientAcquisitionSection";
import { LoanProviderIntegration } from "@/components/agency-lifecycle/LoanProviderIntegration";
import { CountyBoardTracker } from "@/components/agency-lifecycle/CountyBoardTracker";
import { StartupToolsTTSInstructions } from "@/components/agency-lifecycle/StartupToolsTTSInstructions";
import { LifecycleReportPDF } from "@/components/agency-lifecycle/LifecycleReportPDF";
import { FinancialStewardshipStarting } from "@/components/agency-lifecycle/FinancialStewardshipStarting";
import { FinancialSavingsPlanCalculator } from "@/components/agency-lifecycle/FinancialSavingsPlanCalculator";
import { AlternativeFundingStrategies } from "@/components/agency-lifecycle/AlternativeFundingStrategies";
import { CollapsiblePageSection } from "@/components/CollapsiblePageSection";
import { MultiStateExpansion } from "@/components/MultiStateExpansion";
import { 
  BookOpen, 
  Building2, 
  CheckCircle2, 
  ChevronRight, 
  ClipboardList, 
  DollarSign, 
  FileText, 
  Lock,
  Rocket, 
  Scale, 
  Shield, 
  Users,
  Sparkles,
  HelpCircle,
  Calculator,
  Home,
  ArrowRight,
  Handshake,
  Volume2,
  VolumeX,
  Info,
  PiggyBank,
  Pause,
  Play,
  Square,
  Heart
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useTierAccess } from "@/components/FeatureGate";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useDemo, demoAgencyStartupProgress } from "@/contexts/DemoContext";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { ProviderSelector } from "@/components/agency-lifecycle/ProviderSelector";
import { HCBSEcosystemExplainer } from "@/components/agency-lifecycle/HCBSEcosystemExplainer";
import { useProviderSelection, PROVIDER_TYPES, type ProviderTypeId } from "@/contexts/ProviderSelectionContext";
import type { ServiceProviderTypeId } from "@/constants/providerTypes";

// Provider-specific guidance for Step 2 modules
const PROVIDER_SPECIFIC_GUIDANCE: Record<ServiceProviderTypeId, {
  foundationNote: string;
  legalNote: string;
  certificationNote: string;
  medicaidNote: string;
  operationsNote: string;
  staffingNote: string;
}> = {
  "icf": {
    foundationNote: "ICFs serve individuals with intensive medical and behavioral needs. Your vision should emphasize clinical care, active treatment, and medical oversight capabilities.",
    legalNote: "Consider incorporating as a healthcare entity. ICFs require specific liability coverage and may need additional medical malpractice insurance.",
    certificationNote: "ICF certification requires federal CMS approval in addition to state licensing. Expect a longer timeline (6-12 months) and prepare for Life Safety Code surveys.",
    medicaidNote: "ICF billing uses a per-diem rate structure. You'll need to understand cost reporting requirements and prepare for annual Medicaid cost settlements.",
    operationsNote: "ICFs require 24/7 nursing coverage, medical records systems, and active treatment documentation. Plan for higher staffing ratios.",
    staffingNote: "ICF staffing includes licensed nurses (RN/LPN), QIDPs, and direct support professionals. Plan for clinical supervision structures.",
  },
  "group-home": {
    foundationNote: "Group Homes focus on community integration and person-centered living. Research neighborhood zoning requirements and community acceptance strategies.",
    legalNote: "Residential licensing varies by county. Ensure your entity structure allows for property ownership or long-term leasing of residential facilities.",
    certificationNote: "Group Home certification through DODD focuses on person-centered planning and community integration. Residential licenses vary by county.",
    medicaidNote: "Bill through the Individual Options waiver. Understand shared living billing differences and ensure EVV compliance for all services.",
    operationsNote: "Group Homes serve up to 8 individuals. Plan for home-like environments, community activities, and person-centered documentation.",
    staffingNote: "DSPs are your core workforce. Focus on trauma-informed care training and building a stable team with competitive wages.",
  },
  "shared-living": {
    foundationNote: "Shared Living (formerly AFL) matches individuals with host families. Your vision should focus on family recruitment, matching processes, and ongoing caregiver support.",
    legalNote: "Structure your entity to manage multiple caregiver relationships. Consider liability for services delivered in caregiver homes you don't own.",
    certificationNote: "Shared Living (formerly AFL) certification requires caregiver home assessments and ongoing monitoring. Caregivers become an extension of your agency.",
    medicaidNote: "Shared Living uses daily rates. Understand the payment structure differences from hourly services and caregiver compensation models.",
    operationsNote: "Your role is recruiting, training, and supporting host families. Develop strong caregiver matching and monitoring processes.",
    staffingNote: "Focus on recruiting quality host families and providing ongoing support. Your administrative team oversees multiple placements.",
  },
  "independent": {
    foundationNote: "As an Independent Provider, you deliver services directly without agency infrastructure. Focus on your niche expertise and the populations you serve best.",
    legalNote: "Consider sole proprietorship vs LLC for liability protection. Understand self-employment tax obligations and personal asset protection.",
    certificationNote: "Independent Providers have streamlined certification but must self-manage all compliance. You're responsible for your own training and documentation.",
    medicaidNote: "Bill directly through Medicaid or through a Fiscal Intermediary (FI). Understand self-employment tax implications.",
    operationsNote: "You'll need systems for scheduling, documentation, and compliance tracking without agency support structure.",
    staffingNote: "As an independent provider, you ARE the staff. Focus on your own training, certifications, and professional development.",
  },
  "agency-nonmed": {
    foundationNote: "Non-medical agencies provide homemaker, personal care, and community integration services. Research local demand for specific waiver services.",
    legalNote: "Standard LLC or corporation structure works well. Ensure your entity can handle payroll, workers' comp, and employee benefits administration.",
    certificationNote: "Agency certification covers homemaker/personal care, supported employment, and community integration services. Each service type has specific requirements.",
    medicaidNote: "Enroll with MCOs for waiver services. Understand rate differences between Individual Options and Level One waivers.",
    operationsNote: "Build robust scheduling, EVV compliance, and quality assurance systems. Plan for community-based service delivery.",
    staffingNote: "Recruit, train, and retain DSPs. Competitive wages, good supervision, and career pathways reduce turnover.",
  },
  "home-health": {
    foundationNote: "Home Health combines clinical skilled nursing with personal care. Research ODH licensing requirements and decide which clinical services you'll offer.",
    legalNote: "Healthcare-specific entity requirements apply. Professional liability insurance for clinical staff is essential. Consider HIPAA compliance structures.",
    certificationNote: "Home Health requires Ohio Department of Health (ODH) licensure in addition to any DD certifications. Skilled nursing adds clinical oversight requirements.",
    medicaidNote: "Home Health billing differs from waiver services. Understand Medicare vs Medicaid requirements and prior authorization processes.",
    operationsNote: "Clinical documentation, physician orders, and care coordination are central. Plan for supervisory visit requirements.",
    staffingNote: "You'll need RNs, LPNs, and possibly therapists. Clinical supervision structures and on-call systems are essential.",
  },
  "youth-housing": {
    foundationNote: "QRTPs serve youth aging out of foster care with intensive therapeutic needs. Build relationships with PCSAs early and understand Title IV-E requirements.",
    legalNote: "Non-profit structure may be advantageous for youth services funding. Plan for multiple contract relationships with child welfare agencies.",
    certificationNote: "QRTP certification requires trauma-informed care, family integration services, and Joint Commission or CARF accreditation. This is one of the most complex certifications.",
    medicaidNote: "Youth services may bill through multiple funding streams including PCSA contracts, Medicaid, and Title IV-E. Understand each payer's requirements.",
    operationsNote: "24/7 therapeutic environments require robust crisis protocols, family engagement systems, and educational coordination.",
    staffingNote: "Licensed clinicians, trained youth specialists, and strong supervision. Expect higher staffing ratios and specialized training requirements.",
  },
  "money-manager": {
    foundationNote: "Money Managers help individuals manage finances and prevent exploitation. Your vision should emphasize fiduciary responsibility and financial literacy education.",
    legalNote: "Bonding requirements are essential. Structure your entity to demonstrate financial trustworthiness and maintain clear separation of client funds.",
    certificationNote: "Money Manager certification requires bonding, background checks, and specialized training in fiduciary responsibilities under OAC 5123.",
    medicaidNote: "Money Management bills through waiver services. Understand documentation requirements for financial transactions and representative payee rules.",
    operationsNote: "Financial record-keeping, budget development, and fraud prevention systems are your core operations. Plan for auditable processes.",
    staffingNote: "Staff need training in financial management, exploitation prevention, and working with individuals on budgeting skills.",
  },
  "medical-transport": {
    foundationNote: "NEMT providers transport Medicaid members to appointments and programs. Research MCO contract requirements and vehicle accessibility standards.",
    legalNote: "PUCO registration required. Commercial auto insurance with appropriate passenger liability limits. Consider fleet management entity structures.",
    certificationNote: "NEMT requires PUCO registration, vehicle inspections, and driver certifications. Each MCO may have additional credentialing requirements.",
    medicaidNote: "Contract with MCOs (CareSource, Molina, etc.) for transportation services. Understand trip verification, no-show policies, and rate structures.",
    operationsNote: "Dispatch systems, GPS tracking, vehicle maintenance, and driver scheduling are operational priorities. Plan for accessible vehicles.",
    staffingNote: "Drivers need background checks, defensive driving training, and possibly passenger assistance certifications. Build reliable backup systems.",
  },
  "adult-day": {
    foundationNote: "Adult Day Services provide structured daytime programming, socialization, and skill-building. Research facility requirements, zoning, and local demand.",
    legalNote: "Facility lease or ownership considerations are critical. Fire marshal approval, ADA compliance, and commercial liability insurance are required.",
    certificationNote: "Adult Day certification under OAC 5123-2-14 requires program space, activity plans, and staffing ratio compliance. Fire marshal approval is essential.",
    medicaidNote: "Bill through waiver services with daily or hourly rates. Understand attendance documentation and transportation billing if offered.",
    operationsNote: "Programming, activity documentation, health monitoring, and meal service are core operations. Plan for structured daily schedules.",
    staffingNote: "Activity coordinators, direct support staff, and possibly nursing support depending on participant needs. Plan for group facilitation skills.",
  },
  "vocational-hab": {
    foundationNote: "Vocational Habilitation focuses on pre-employment training, work readiness, and supported employment. Build employer partnerships and understand Employment First initiatives.",
    legalNote: "Standard LLC structure works well. Ensure your entity can handle community-based service delivery and employer partnership agreements.",
    certificationNote: "Vocational Hab certification through DODD requires documented curricula, employment outcomes tracking, and staff training in systematic instruction.",
    medicaidNote: "Bill through IO and Level One waivers using vocational habilitation service codes. Understand 15-minute unit billing and documentation requirements.",
    operationsNote: "Community-based job coaching, skills assessments, and employer relations are core operations. Track employment outcomes meticulously.",
    staffingNote: "Job coaches need training in task analysis, systematic instruction, and natural supports development. CRC certification is valuable.",
  },
};

const INSTRUCTIONS_TEXT = `Welcome to Ohio's most comprehensive guide for starting a DD or healthcare agency. This platform supports 10 distinct provider types including Group Homes, ICFs, Shared Living, Independent Providers, Agency Providers, Home Health, Youth Housing, Money Managers, Medical Transportation, and Adult Day Services.

Use the Provider Type Filter at the top to focus the entire guide on your specific agency type. All steps, resources, and requirements will adapt to show only what's relevant to you.

Step 1: Assess Your Options. Take the Provider Type Quiz, estimate startup costs with our calculator, and explore specialized programs.

Step 2: Understand the Journey. Six detailed modules cover Foundation and Planning, Legal Structure, DODD Certification, Medicaid Enrollment, Operations Setup, and Staffing. Check off steps and add notes as you progress.

Step 3: Plan Your Finances. Understand cash flow gaps, build emergency reserves, and learn about Medicaid payment cycles before launching.

Step 4: Secure Funding. Explore realistic funding scenarios, connect with mission-aligned lenders, and track County Board applications.

Step 5: Get Clients. Master client acquisition through open houses, referral networks, and satisfaction surveys.

Step 6: Build Your Network. Connect with professional organizations for ongoing support.

Your progress saves automatically. Generate PDF reports anytime to share with partners or lenders.`;

interface Module {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  steps: Step[];
  estimatedTime: string;
}

interface Step {
  id: string;
  title: string;
  description: string;
  content: string;
  resources?: { title: string; url: string }[];
  tips?: string[];
  cta?: { label: string; to: string; description?: string };
}

const AGENCY_MODULES: Module[] = [
  {
    id: "foundation",
    title: "Foundation & Planning",
    description: "Essential groundwork before you begin",
    icon: Building2,
    estimatedTime: "2-3 weeks",
    steps: [
      {
        id: "vision",
        title: "Define Your Vision",
        description: "Clarify your agency's mission and goals",
        content: "Before diving into paperwork, take time to define what kind of agency you want to create. Consider the populations you want to serve (developmental disabilities, mental health, aging, etc.), your service delivery model, and your long-term goals. Write a clear mission statement that will guide all your decisions.",
        tips: [
          "Visit existing agencies to understand different models",
          "Talk to individuals currently receiving services",
          "Consider your unique strengths and experience",
        ],
      },
      {
        id: "market",
        title: "Market Research",
        description: "Understand your local service landscape",
        content: "Research the current provider landscape in your target service area. Identify gaps in services, understand waitlist situations, and learn about the demographics you'll serve. Contact your local County Board of DD to understand current needs and opportunities.",
        tips: [
          "Request waitlist data from county boards",
          "Identify underserved populations or service types",
          "Research competitor strengths and weaknesses",
        ],
      },
      {
        id: "business-plan",
        title: "Business Plan Development",
        description: "Create a comprehensive business strategy",
        content: "Develop a detailed business plan including startup costs, revenue projections, staffing needs, and growth strategy. DD agencies typically have 60-90 day payment cycles, so plan for adequate working capital. Include contingency plans for common challenges.",
        resources: [
          { title: "SBA Business Plan Template", url: "https://www.sba.gov/business-guide/plan-your-business/write-your-business-plan" },
        ],
        tips: [
          "Plan for 6 months of operating expenses",
          "Factor in credentialing timelines",
          "Include technology and training costs",
        ],
      },
    ],
  },
  {
    id: "legal",
    title: "Legal & Business Structure",
    description: "Set up your legal entity properly",
    icon: Scale,
    estimatedTime: "2-4 weeks",
    steps: [
      {
        id: "entity",
        title: "Choose Business Entity",
        description: "Select the right legal structure",
        content: "Most DD agencies operate as LLCs or Corporations. Consider liability protection, tax implications, and future growth plans. Non-profit status may be advantageous for certain funding but adds complexity. Consult with an attorney and accountant familiar with healthcare businesses.",
        tips: [
          "LLC offers flexibility and liability protection",
          "S-Corp can provide tax advantages at scale",
          "Non-profit requires board governance",
        ],
      },
      {
        id: "registration",
        title: "Business Registration",
        description: "Register with state and federal agencies",
        content: "Register your business with the Ohio Secretary of State, obtain an EIN from the IRS, and register for state taxes. If planning to bill Medicaid, you'll also need an NPI number. Keep all registration documents organized and accessible.",
        tips: [
          "Use your registered agent address consistently",
          "Set calendar reminders for renewal dates",
          "Keep digital and physical copies of all documents",
        ],
      },
      {
        id: "insurance",
        title: "Insurance Requirements",
        description: "Secure necessary coverage",
        content: "DD agencies need several types of insurance: General Liability, Professional Liability (malpractice), Workers Compensation, and Vehicle Insurance if transporting individuals. Some counties require specific coverage minimums. Shop multiple carriers for best rates.",
        tips: [
          "Work with an agent experienced in healthcare",
          "Consider umbrella policies for additional protection",
          "Review coverage annually as you grow",
        ],
      },
    ],
  },
  {
    id: "certification",
    title: "DODD Certification",
    description: "Navigate the certification process",
    icon: Shield,
    estimatedTime: "3-6 months",
    steps: [
      {
        id: "pre-cert",
        title: "Pre-Certification Requirements",
        description: "Prepare for the certification process",
        content: "Before applying for DODD certification, ensure you have: a physical location meeting accessibility requirements, required policies and procedures, staff training plans, and quality assurance systems. Review the DODD Provider Certification manual thoroughly.",
        tips: [
          "Contact DODD early to understand current requirements",
          "Attend provider orientation sessions if available",
          "Connect with other new providers for peer support",
        ],
      },
      {
        id: "application",
        title: "Certification Application",
        description: "Complete and submit your application",
        content: "The certification application requires detailed information about your agency, services, staff, and policies. Be thorough and accurate—incomplete applications delay the process. Include all required attachments and fees. Expect follow-up questions from DODD.",
        tips: [
          "Double-check all forms before submission",
          "Keep copies of everything submitted",
          "Respond promptly to DODD requests",
        ],
      },
      {
        id: "site-review",
        title: "Site Review Preparation",
        description: "Prepare for your certification survey",
        content: "DODD will conduct a site review before granting certification. Prepare by ensuring your location is fully compliant, staff files are complete, policies are accessible, and you can demonstrate all required processes. Practice explaining your services and quality measures.",
        tips: [
          "Do a mock survey before the real one",
          "Ensure all staff know key policies",
          "Have documentation organized and accessible",
        ],
      },
    ],
  },
  {
    id: "medicaid",
    title: "Medicaid Enrollment",
    description: "Get set up to bill for services",
    icon: DollarSign,
    estimatedTime: "2-4 months",
    steps: [
      {
        id: "npi",
        title: "NPI Application",
        description: "Obtain your National Provider Identifier",
        content: "Apply for your Type 2 NPI through NPPES. This is required before Medicaid enrollment. The process is free but requires accurate information. Your NPI will be used for all billing and must match your other registrations exactly.",
        resources: [
          { title: "NPPES NPI Registry", url: "https://nppes.cms.hhs.gov/" },
        ],
        tips: [
          "Ensure business name matches exactly across all documents",
          "Keep your NPI information updated",
          "Individual providers also need Type 1 NPIs",
        ],
      },
      {
        id: "medicaid-enrollment",
        title: "Medicaid Provider Enrollment",
        description: "Complete Ohio Medicaid enrollment",
        content: "Enroll as a Medicaid provider through the Ohio Medicaid Provider Enrollment portal. You'll need your NPI, DODD certification, and business documents. The process involves background checks and can take 60-90 days. Plan your launch timeline accordingly.",
        tips: [
          "Start enrollment immediately after DODD certification",
          "Check application status regularly",
          "Have all documents ready before starting",
        ],
      },
      {
        id: "billing-setup",
        title: "Billing System Setup",
        description: "Establish your billing processes",
        content: "Set up systems for documentation, service verification, and claims submission. Consider billing software designed for DD services. Understand EVV requirements and ensure your processes are compliant. Train staff on proper documentation from day one.",
        tips: [
          "Invest in good billing software early",
          "Establish clear documentation procedures",
          "Consider outsourcing billing initially",
        ],
      },
    ],
  },
  {
    id: "operations",
    title: "Operations Setup",
    description: "Build your operational foundation",
    icon: ClipboardList,
    estimatedTime: "2-4 weeks",
    steps: [
      {
        id: "policies",
        title: "Policy Development",
        description: "Create required policies and procedures",
        content: "Develop comprehensive policies covering: rights protection, incident reporting, medication administration, behavior support, staff conduct, grievance procedures, and more. Policies must align with DODD requirements and be practically implementable.",
        tips: [
          "Use DODD guidance as your framework",
          "Make policies practical and readable",
          "Train staff on policies before they need them",
        ],
      },
      {
        id: "location",
        title: "Physical Location",
        description: "Secure and prepare your space",
        content: "If providing facility-based services, ensure your location meets all accessibility requirements, fire codes, and zoning regulations. Non-facility agencies still need an administrative office. Consider technology needs, file storage, and meeting spaces.",
        tips: [
          "Get fire marshal approval early",
          "Ensure ADA compliance",
          "Plan for future growth",
        ],
      },
      {
        id: "technology",
        title: "Technology Systems",
        description: "Set up essential technology",
        content: "Implement systems for: electronic documentation, scheduling, communication, training tracking, and compliance management. Consider HIPAA requirements for all technology choices. Establish data backup and security procedures.",
        tips: [
          "Choose systems designed for DD/healthcare",
          "Train staff thoroughly on all systems",
          "Have backup plans for technology failures",
        ],
        cta: {
          label: "Configure your agency in FocusOS",
          to: "/welcome",
          description: "Open the Agency Setup Wizard to enter your agency profile, locations, services, and team — the foundation for everything else in FocusOS.",
        },
      },
    ],
  },
  {
    id: "staffing",
    title: "Staffing & Training",
    description: "Build and develop your team",
    icon: Users,
    estimatedTime: "Ongoing",
    steps: [
      {
        id: "hiring",
        title: "Recruitment & Hiring",
        description: "Find and hire quality staff",
        content: "Develop job descriptions, posting strategies, and interview processes. All DD staff require background checks (BCI/FBI) and must meet specific training requirements. Build relationships with training programs and job placement services.",
        tips: [
          "Start recruiting before you need staff",
          "Develop strong onboarding processes",
          "Consider retention strategies from day one",
        ],
      },
      {
        id: "training",
        title: "Training Programs",
        description: "Ensure staff competency",
        content: "Establish training programs covering: DODD requirements, your specific policies, person-centered practices, rights and dignity, safety procedures, and service-specific skills. Track all training and maintain documentation.",
        tips: [
          "Create a training calendar and stick to it",
          "Use multiple training methods",
          "Make training engaging and practical",
        ],
      },
      {
        id: "culture",
        title: "Building Culture",
        description: "Create a positive workplace",
        content: "Your agency culture directly impacts service quality. Establish values, communication practices, and recognition systems that support staff. Happy, well-supported staff provide better services and stay longer.",
        tips: [
          "Live your values visibly",
          "Create feedback mechanisms",
          "Celebrate successes regularly",
        ],
      },
    ],
  },
];

export default function AgencyStartupPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const hasFullAccess = useTierAccess("agency");
  const [activeModule, setActiveModule] = useState<string>("foundation");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [isSpeakingInstructions, setIsSpeakingInstructions] = useState(false);
  const [isSpeakingOverview, setIsSpeakingOverview] = useState(false);
  const [isOverviewPaused, setIsOverviewPaused] = useState(false);
  const [speakingModule, setSpeakingModule] = useState<string | null>(null);
  const [isModulePaused, setIsModulePaused] = useState(false);
  const { isDemoMode, demoDataCleared, refreshDemoData } = useDemo();
  const { settings } = useDemoSettings();
  const { selectedProvider, getProviderInfo } = useProviderSelection();

  // Handle module TTS
  const handleModuleTTS = (moduleId: string, text: string) => {
    if (speakingModule === moduleId) {
      // Already speaking this module - stop it
      stopSpeaking();
      setSpeakingModule(null);
      setIsModulePaused(false);
    } else {
      // Start speaking new module
      stopSpeaking();
      speakText(text);
      setSpeakingModule(moduleId);
      setIsModulePaused(false);
      // Set up end handler
      if (window.speechSynthesis) {
        const checkEnd = setInterval(() => {
          if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
            setSpeakingModule(null);
            setIsModulePaused(false);
            clearInterval(checkEnd);
          }
        }, 100);
      }
    }
  };

  const handleModulePause = () => {
    if (isModulePaused) {
      window.speechSynthesis?.resume();
      setIsModulePaused(false);
    } else {
      window.speechSynthesis?.pause();
      setIsModulePaused(true);
    }
  };

  const handleModuleStop = () => {
    stopSpeaking();
    setSpeakingModule(null);
    setIsModulePaused(false);
  };
  
  // Get provider-specific guidance when a provider is selected
  const providerGuidance = selectedProvider ? PROVIDER_SPECIFIC_GUIDANCE[selectedProvider] : null;
  const selectedProviderInfo = selectedProvider ? getProviderInfo(selectedProvider) : null;

  const handleToggleInstructions = () => {
    if (isSpeakingInstructions) {
      stopSpeaking();
      setIsSpeakingInstructions(false);
    } else {
      speakText(INSTRUCTIONS_TEXT);
      setIsSpeakingInstructions(true);
      // Auto-stop after speech ends (approximate)
      setTimeout(() => setIsSpeakingInstructions(false), 45000);
    }
  };

  // Stop TTS on unmount
  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  // Fetch progress
  const { data: dbProgress = [] } = useQuery({
    queryKey: ["agency-startup-progress", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("agency_startup_progress")
        .select("*")
        .eq("user_id", user.id);
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  // Use demo data when in demo mode and data not cleared
  const showDemoData = isDemoMode && settings.showAgencyStartup && !demoDataCleared;
  const progress = showDemoData ? demoAgencyStartupProgress : dbProgress;

  // Save progress mutation
  const saveProgress = useMutation({
    mutationFn: async ({ moduleId, stepId, completed, notes }: {
      moduleId: string;
      stepId: string;
      completed: boolean;
      notes?: string;
    }) => {
      if (!user) throw new Error("Must be logged in");

      const { error } = await supabase
        .from("agency_startup_progress")
        .upsert({
          user_id: user.id,
          module_id: moduleId,
          step_id: stepId,
          completed,
          notes: notes || null,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: "user_id,module_id,step_id",
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agency-startup-progress"] });
    },
    onError: () => {
      toast.error("Failed to save progress");
    },
  });

  const isStepCompleted = (moduleId: string, stepId: string) => {
    return progress.some(p => p.module_id === moduleId && p.step_id === stepId && p.completed);
  };

  const getStepNotes = (moduleId: string, stepId: string) => {
    const item = progress.find(p => p.module_id === moduleId && p.step_id === stepId);
    return item?.notes || "";
  };

  const getModuleProgress = (moduleId: string) => {
    const module = AGENCY_MODULES.find(m => m.id === moduleId);
    if (!module) return 0;
    const completedSteps = module.steps.filter(s => isStepCompleted(moduleId, s.id)).length;
    return Math.round((completedSteps / module.steps.length) * 100);
  };

  const totalProgress = () => {
    const totalSteps = AGENCY_MODULES.reduce((acc, m) => acc + m.steps.length, 0);
    const completedSteps = progress.filter(p => p.completed).length;
    return Math.round((completedSteps / totalSteps) * 100);
  };

  const currentModule = AGENCY_MODULES.find(m => m.id === activeModule);

  // Preview mode for lower tiers
  const isPreviewMode = !hasFullAccess;

  // Gamification data
  const cycleProgress = useMemo(() => {
    const progressMap: Record<string, number> = {};
    AGENCY_MODULES.forEach(module => {
      const completed = module.steps.filter(s => isStepCompleted(module.id, s.id)).length;
      progressMap[module.id] = completed;
    });
    return progressMap;
  }, [progress]);

  // Report data
  const reportCycleData = useMemo(() => {
    return AGENCY_MODULES.map(module => ({
      id: module.id,
      title: module.title,
      completed: module.steps.filter(s => isStepCompleted(module.id, s.id)).length,
      total: module.steps.length,
      criticalCompleted: 0,
      criticalTotal: 0,
    }));
  }, [progress]);

  const totalSteps = AGENCY_MODULES.reduce((acc, m) => acc + m.steps.length, 0);
  const totalCompletedSteps = progress.filter(p => p.completed).length;

  const startupSteps = [
    { name: "Foundation & Planning", text: "Define your vision, conduct market research, and develop a comprehensive business plan." },
    { name: "Legal & Business Structure", text: "Choose your business entity, complete registration, and secure necessary insurance." },
    { name: "DODD Certification", text: "Complete pre-certification requirements, submit application, and prepare for site review." },
    { name: "Medicaid Enrollment", text: "Obtain NPI, enroll as Medicaid provider, and set up billing systems." },
    { name: "Operations Setup", text: "Develop policies, prepare physical location, and implement technology systems." },
    { name: "Staffing & Training", text: "Recruit quality staff, establish training programs, and build your agency culture." },
  ];

  return (
    <Layout>
      <PageSEOConfig page="agencyStartup" />
      <HowToSchema 
        name="How to Start an Ohio HCBS Provider Agency"
        description="Step-by-step guide to launching your DD, Home Health, or HCBS provider agency in Ohio"
        steps={startupSteps}
        totalTime="P6M"
      />
      <div className="container py-8 space-y-8">
        {/* Demo Data Indicator with Actions */}
        <DemoDataIndicator 
          show={isDemoMode && settings.showAgencyStartup} 
          label="Viewing sample agency startup progress"
          clearedLabel="Demo mode active — Load sample data to explore"
          className="mb-0"
        />
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
              <Rocket className="h-6 w-6 sm:h-8 sm:w-8 text-primary flex-shrink-0" />
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">Start Your Agency</h1>
            </div>
            <p className="text-xs sm:text-sm text-foreground">
              Guide to launching your HCBS provider agency
            </p>
          </div>
          <div className="flex items-center gap-4">
            {user && (
              <>
                <div className="text-right">
                  <div className="text-sm text-foreground">Overall Progress</div>
                  <div className="text-2xl font-bold">{totalProgress()}%</div>
                </div>
                <div className="w-24">
                  <Progress value={totalProgress()} className="h-3" />
                </div>
              </>
            )}
            <LifecycleReportPDF
              reportType="starting"
              cycleData={reportCycleData}
              totalPoints={Object.values(cycleProgress).reduce((sum, val) => sum + val * 25, 0)}
              currentMilestone="Startup Journey"
              streakDays={parseInt(localStorage.getItem("lifecycle-streak") || "0")}
            />
          </div>
        </div>

        {/* Instructions with TTS */}
        <Alert className="border-primary/30 bg-primary/5">
          <Info className="h-5 w-5 text-primary" />
          <AlertTitle className="flex items-center justify-between">
            <span>How to Use This Guide</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleToggleInstructions}
              className="ml-2"
            >
              {isSpeakingInstructions ? (
                <><VolumeX className="h-4 w-4 mr-1" /> Stop</>
              ) : (
                <><Volume2 className="h-4 w-4 mr-1" /> Listen</>
              )}
            </Button>
          </AlertTitle>
          <AlertDescription className="text-muted-foreground">
            This comprehensive guide covers <strong>10 provider types</strong> including Group Homes, ICFs, Shared Living, Home Health, Youth Housing, Money Managers, Medical Transportation, and Adult Day Services. Use the <strong>Provider Type Filter</strong> below to focus all content on your specific agency type. Work through six modules, check off steps, add notes, and generate PDF reports for lenders or partners.
          </AlertDescription>
        </Alert>

        {/* Provider Type Filter */}
        <ProviderSelector />
        
        {/* HCBS Ecosystem Explainer */}
        <HCBSEcosystemExplainer />

        {/* Preview Banner */}
        {isPreviewMode && (
          <Card className="border-primary/50 bg-primary/5">
            <CardContent className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Preview Mode</p>
                  <p className="text-sm text-foreground">
                    Upgrade to Agency tier to access full content, progress tracking, and resources
                  </p>
                </div>
              </div>
              <Button asChild>
                <Link to="/pricing">Upgrade Now</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {/* ===== PHASE 1: ASSESS - Choose Your Path ===== */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Step 1: Assess Your Options
            </CardTitle>
            <CardDescription>
              Determine which provider model aligns with your goals and estimate startup costs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              {/* Provider Type Quiz */}
              <Card className="border-2 border-dashed hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-purple-500/10">
                      <HelpCircle className="h-6 w-6 text-purple-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">Provider Type Quiz</h3>
                      <p className="text-sm text-foreground mb-3">
                        Discover which provider model is right for your goals
                      </p>
                      <Button asChild size="sm" variant="outline">
                        <Link to="/provider-types#quiz">
                          Take Quiz <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Startup Cost Calculator */}
              <Card className="border-2 border-dashed hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-emerald-500/10">
                      <Calculator className="h-6 w-6 text-emerald-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">Startup Cost Calculator</h3>
                      <p className="text-sm text-foreground mb-3">
                        Estimate initial investment for different provider models
                      </p>
                      <Button asChild size="sm" variant="outline">
                        <Link to="/provider-types#calculator">
                          Calculate Costs <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Explore Provider Types */}
              <Card className="border-2 border-dashed hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-blue-500/10">
                      <Building2 className="h-6 w-6 text-blue-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">Explore Provider Types</h3>
                      <p className="text-sm text-foreground mb-3">
                        Compare 10 HCBS provider models and their requirements
                      </p>
                      <Button asChild size="sm" variant="outline">
                        <Link to="/provider-types">
                          View All Types <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Specialized Programs Section */}
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Home className="h-5 w-5" />
              Specialized Programs
            </CardTitle>
            <CardDescription>
              Dedicated resources for specialized provider tracks with unique certification paths
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {/* Youth Housing Hub */}
              <Card className="border-2 border-slate-700 hover:border-slate-500 transition-colors bg-slate-800">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-teal-500/20">
                      <Home className="h-6 w-6 text-teal-400" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-white">Youth Housing Hub (QRTP)</h3>
                        <Badge variant="outline" className="text-xs border-teal-400 text-teal-400">Specialized</Badge>
                      </div>
                      <p className="text-sm text-slate-300 mb-3">
                        Comprehensive resources for serving aging-out youth (18-21) including Bridges, ILOH, OHTF, and PASSPORT pathways
                      </p>
                      <Button asChild size="sm" className="bg-teal-600 hover:bg-teal-500 text-white">
                        <Link to="/provider-types#youth-housing">
                          Explore Youth Housing <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Home Health Training Hub */}
              <Card className="border-2 border-slate-700 hover:border-slate-500 transition-colors bg-slate-800">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-red-500/20">
                      <Heart className="h-6 w-6 text-red-400" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-white">Home Health Training Hub</h3>
                        <Badge variant="outline" className="text-xs border-red-400 text-red-400">Clinical</Badge>
                      </div>
                      <p className="text-sm text-slate-300 mb-3">
                        ODH licensing, MCO credentialing, skilled nursing requirements, and Buckeye Health Plan training
                      </p>
                      <Button asChild size="sm" className="bg-red-600 hover:bg-red-500 text-white">
                        <Link to="/provider-types#home-health">
                          Explore Home Health <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* ===== PHASE 2: PLAN - Understand the Journey ===== */}
        <CollapsiblePageSection
          title="Step 2: Understand the Startup Journey"
          description="Step-by-step guides for launching your Ohio HCBS provider agency"
          icon={<ClipboardList className="w-5 h-5 text-primary" />}
          defaultOpen={true}
        >
          <div className="px-4 md:px-8 space-y-6">
            {/* Provider-Specific Guidance Banner */}
            {selectedProvider && providerGuidance && selectedProviderInfo && (
              <Alert 
                className={`border-2 ${selectedProviderInfo.borderColor} [&>svg]:!text-primary`}
                style={{ backgroundColor: '#bfdbfe' }}
              >
                <selectedProviderInfo.icon className="h-5 w-5" />
                <AlertTitle className="text-primary font-semibold">
                  {selectedProviderInfo.label} Startup Guide
                </AlertTitle>
                <AlertDescription className="mt-2 space-y-2">
                  <p className="text-sm text-slate-900">
                    These modules are tailored with {selectedProviderInfo.shortLabel}-specific guidance. 
                    Look for the highlighted tips in each module for requirements unique to your provider type.
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {!isSpeakingOverview ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const text = `${selectedProviderInfo.label} startup guidance. ${providerGuidance.certificationNote} ${providerGuidance.medicaidNote} ${providerGuidance.operationsNote} ${providerGuidance.staffingNote}`;
                          speakText(text);
                          setIsSpeakingOverview(true);
                          setIsOverviewPaused(false);
                          // Set up end handler
                          if (window.speechSynthesis) {
                            const checkEnd = setInterval(() => {
                              if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
                                setIsSpeakingOverview(false);
                                setIsOverviewPaused(false);
                                clearInterval(checkEnd);
                              }
                            }, 100);
                          }
                        }}
                        className="gap-1 bg-background/80 text-foreground hover:bg-background"
                      >
                        <Play className="h-4 w-4" />
                        Listen to {selectedProviderInfo.shortLabel} Overview
                      </Button>
                    ) : (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (isOverviewPaused) {
                              window.speechSynthesis?.resume();
                              setIsOverviewPaused(false);
                            } else {
                              window.speechSynthesis?.pause();
                              setIsOverviewPaused(true);
                            }
                          }}
                          className="gap-1 bg-background/80 text-foreground hover:bg-background"
                        >
                          {isOverviewPaused ? (
                            <>
                              <Play className="h-4 w-4" />
                              Resume
                            </>
                          ) : (
                            <>
                              <Pause className="h-4 w-4" />
                              Pause
                            </>
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            stopSpeaking();
                            setIsSpeakingOverview(false);
                            setIsOverviewPaused(false);
                          }}
                          className="gap-1 bg-background/80 text-foreground hover:bg-background"
                        >
                          <Square className="h-4 w-4" />
                          Stop
                        </Button>
                      </>
                    )}
                  </div>
                </AlertDescription>
              </Alert>
            )}

            <div className="grid lg:grid-cols-4 gap-8">
              {/* Module Navigation */}
              <div className="lg:col-span-1 space-y-2">
                <h2 className="text-sm font-semibold text-muted-foreground mb-4">MODULES</h2>
            {AGENCY_MODULES.map((module, index) => {
              const Icon = module.icon;
              const moduleProgress = getModuleProgress(module.id);
              const isLocked = isPreviewMode && index > 1;
              
              return (
                <button
                  key={module.id}
                  onClick={() => !isLocked && setActiveModule(module.id)}
                  disabled={isLocked}
                  className={`w-full text-left p-4 rounded-lg border transition-all ${
                    activeModule === module.id
                      ? "border-primary bg-primary/5"
                      : isLocked
                      ? "border-muted bg-muted/50 opacity-60 cursor-not-allowed"
                      : "border-border hover:border-primary/50 hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${
                      activeModule === module.id ? "bg-primary/10" : "bg-muted"
                    }`}>
                      {isLocked ? (
                        <Lock className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Icon className={`h-4 w-4 ${
                          activeModule === module.id ? "text-primary" : "text-muted-foreground"
                        }`} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">{module.title}</div>
                      <div className="text-xs text-muted-foreground">{module.estimatedTime}</div>
                      {!isLocked && user && (
                        <Progress value={moduleProgress} className="h-1 mt-2" />
                      )}
                    </div>
                    {!isLocked && moduleProgress === 100 && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Module Content */}
          <div className="lg:col-span-3">
            {currentModule && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-primary/10">
                      <currentModule.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle>{currentModule.title}</CardTitle>
                      <CardDescription>{currentModule.description}</CardDescription>
                    </div>
                  </div>
                  {user && !isPreviewMode && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-muted-foreground">Module Progress</span>
                        <span className="font-medium">{getModuleProgress(currentModule.id)}%</span>
                      </div>
                      <Progress value={getModuleProgress(currentModule.id)} className="h-2" />
                    </div>
                  )}
                </CardHeader>
                <CardContent>
                  {/* Provider Definition - shown in Foundation module before steps */}
                  {currentModule.id === "foundation" && selectedProvider && selectedProviderInfo && (
                    <div className="mb-6 p-5 rounded-lg border-2 border-blue-300" style={{ backgroundColor: '#bfdbfe' }}>
                      <div className="flex items-start gap-4">
                        <div className="p-3 rounded-xl border border-blue-300" style={{ backgroundColor: '#93c5fd' }}>
                          <selectedProviderInfo.icon className="h-6 w-6 text-slate-900" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg text-slate-900 mb-2">
                            What is {selectedProviderInfo.label}?
                          </h3>
                          <p className="text-sm text-slate-900 leading-relaxed">
                            {selectedProviderInfo.ttsDescription}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  <Accordion type="single" collapsible className="space-y-4">
                    {currentModule.steps.map((step, index) => {
                      const isCompleted = isStepCompleted(currentModule.id, step.id);
                      const stepNote = progress.find(
                        p => p.module_id === currentModule.id && p.step_id === step.id
                      )?.notes || "";

                      return (
                        <AccordionItem 
                          key={step.id} 
                          value={step.id}
                          className="border rounded-lg px-4"
                        >
                          <AccordionTrigger className="hover:no-underline py-4">
                            <div className="flex items-center gap-4 text-left">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                                isCompleted 
                                  ? "bg-emerald-500/10 text-emerald-600" 
                                  : "bg-muted text-muted-foreground"
                              }`}>
                                {isCompleted ? (
                                  <CheckCircle2 className="h-4 w-4" />
                                ) : (
                                  index + 1
                                )}
                              </div>
                              <div>
                                <div className="font-medium">{step.title}</div>
                                <div className="text-sm text-foreground">{step.description}</div>
                              </div>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="pt-2 pb-6">
                            <div className="space-y-6 pl-12">
                              <p className="text-muted-foreground leading-relaxed">
                                {step.content}
                              </p>

                              {step.tips && step.tips.length > 0 && (
                                <div className="space-y-2">
                                  <div className="text-sm font-medium flex items-center gap-2">
                                    <BookOpen className="h-4 w-4" />
                                    Pro Tips
                                  </div>
                                  <ul className="space-y-2">
                                    {step.tips.map((tip, i) => (
                                      <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                                        <ChevronRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                                        {tip}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {step.cta && (
                                <div className="p-4 rounded-lg border-2 border-emerald-300 bg-emerald-50">
                                  <div className="flex items-start gap-3">
                                    <Sparkles className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                                    <div className="flex-1 space-y-2">
                                      <div className="text-sm font-semibold text-slate-900">
                                        Do this in FocusOS
                                      </div>
                                      {step.cta.description && (
                                        <p className="text-sm text-slate-900">{step.cta.description}</p>
                                      )}
                                      <Button asChild size="sm" className="mt-1">
                                        <Link to={step.cta.to}>
                                          {step.cta.label}
                                          <ArrowRight className="ml-2 h-4 w-4" />
                                        </Link>
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* Provider-Specific Guidance */}
                              {selectedProvider && providerGuidance && selectedProviderInfo && (
                                <>
                                  {currentModule.id === "foundation" && (
                                    <div className="p-4 rounded-lg border-2 border-blue-300" style={{ backgroundColor: '#bfdbfe' }}>
                                      <div className="flex items-start gap-3">
                                        <selectedProviderInfo.icon className="h-5 w-5 text-slate-900 shrink-0 mt-0.5" />
                                        <div className="flex-1">
                                          <div className="flex items-center justify-between mb-1">
                                            <div className="text-sm font-semibold text-slate-900">
                                              {selectedProviderInfo.shortLabel} Foundation Note
                                            </div>
                                            <div className="flex items-center gap-1">
                                              {speakingModule !== "foundation" ? (
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={() => handleModuleTTS("foundation", `${selectedProviderInfo.shortLabel} Foundation Note. ${providerGuidance.foundationNote}`)}
                                                  className="h-7 w-7 p-0"
                                                >
                                                  <Play className="h-4 w-4" />
                                                </Button>
                                              ) : (
                                                <>
                                                  <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleModulePause}
                                                    className="h-7 w-7 p-0"
                                                  >
                                                    {isModulePaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                                                  </Button>
                                                  <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleModuleStop}
                                                    className="h-7 w-7 p-0"
                                                  >
                                                    <Square className="h-4 w-4" />
                                                  </Button>
                                                </>
                                              )}
                                            </div>
                                          </div>
                                          <p className="text-sm text-slate-900">{providerGuidance.foundationNote}</p>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  {currentModule.id === "legal" && (
                                    <div className="p-4 rounded-lg border-2 border-blue-300" style={{ backgroundColor: '#bfdbfe' }}>
                                      <div className="flex items-start gap-3">
                                        <selectedProviderInfo.icon className="h-5 w-5 text-slate-900 shrink-0 mt-0.5" />
                                        <div className="flex-1">
                                          <div className="flex items-center justify-between mb-1">
                                            <div className="text-sm font-semibold text-slate-900">
                                              {selectedProviderInfo.shortLabel} Legal Note
                                            </div>
                                            <div className="flex items-center gap-1">
                                              {speakingModule !== "legal" ? (
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={() => handleModuleTTS("legal", `${selectedProviderInfo.shortLabel} Legal Note. ${providerGuidance.legalNote}`)}
                                                  className="h-7 w-7 p-0"
                                                >
                                                  <Play className="h-4 w-4" />
                                                </Button>
                                              ) : (
                                                <>
                                                  <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleModulePause}
                                                    className="h-7 w-7 p-0"
                                                  >
                                                    {isModulePaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                                                  </Button>
                                                  <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleModuleStop}
                                                    className="h-7 w-7 p-0"
                                                  >
                                                    <Square className="h-4 w-4" />
                                                  </Button>
                                                </>
                                              )}
                                            </div>
                                          </div>
                                          <p className="text-sm text-slate-900">{providerGuidance.legalNote}</p>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  {currentModule.id === "certification" && (
                                    <div className="p-4 rounded-lg border-2 border-blue-300" style={{ backgroundColor: '#bfdbfe' }}>
                                      <div className="flex items-start gap-3">
                                        <selectedProviderInfo.icon className="h-5 w-5 text-slate-900 shrink-0 mt-0.5" />
                                        <div className="flex-1">
                                          <div className="flex items-center justify-between mb-1">
                                            <div className="text-sm font-semibold text-slate-900">
                                              {selectedProviderInfo.shortLabel} Certification Note
                                            </div>
                                            <div className="flex items-center gap-1">
                                              {speakingModule !== "certification" ? (
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={() => handleModuleTTS("certification", `${selectedProviderInfo.shortLabel} Certification Note. ${providerGuidance.certificationNote}`)}
                                                  className="h-7 w-7 p-0"
                                                >
                                                  <Play className="h-4 w-4" />
                                                </Button>
                                              ) : (
                                                <>
                                                  <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleModulePause}
                                                    className="h-7 w-7 p-0"
                                                  >
                                                    {isModulePaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                                                  </Button>
                                                  <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleModuleStop}
                                                    className="h-7 w-7 p-0"
                                                  >
                                                    <Square className="h-4 w-4" />
                                                  </Button>
                                                </>
                                              )}
                                            </div>
                                          </div>
                                          <p className="text-sm text-slate-900">{providerGuidance.certificationNote}</p>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  {currentModule.id === "medicaid" && (
                                    <div className="p-4 rounded-lg border-2 border-blue-300" style={{ backgroundColor: '#bfdbfe' }}>
                                      <div className="flex items-start gap-3">
                                        <selectedProviderInfo.icon className="h-5 w-5 text-slate-900 shrink-0 mt-0.5" />
                                        <div className="flex-1">
                                          <div className="flex items-center justify-between mb-1">
                                            <div className="text-sm font-semibold text-slate-900">
                                              {selectedProviderInfo.shortLabel} Billing Note
                                            </div>
                                            <div className="flex items-center gap-1">
                                              {speakingModule !== "medicaid" ? (
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={() => handleModuleTTS("medicaid", `${selectedProviderInfo.shortLabel} Billing Note. ${providerGuidance.medicaidNote}`)}
                                                  className="h-7 w-7 p-0"
                                                >
                                                  <Play className="h-4 w-4" />
                                                </Button>
                                              ) : (
                                                <>
                                                  <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleModulePause}
                                                    className="h-7 w-7 p-0"
                                                  >
                                                    {isModulePaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                                                  </Button>
                                                  <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleModuleStop}
                                                    className="h-7 w-7 p-0"
                                                  >
                                                    <Square className="h-4 w-4" />
                                                  </Button>
                                                </>
                                              )}
                                            </div>
                                          </div>
                                          <p className="text-sm text-slate-900">{providerGuidance.medicaidNote}</p>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  {currentModule.id === "operations" && (
                                    <div className="p-4 rounded-lg border-2 border-blue-300" style={{ backgroundColor: '#bfdbfe' }}>
                                      <div className="flex items-start gap-3">
                                        <selectedProviderInfo.icon className="h-5 w-5 text-slate-900 shrink-0 mt-0.5" />
                                        <div className="flex-1">
                                          <div className="flex items-center justify-between mb-1">
                                            <div className="text-sm font-semibold text-slate-900">
                                              {selectedProviderInfo.shortLabel} Operations Note
                                            </div>
                                            <div className="flex items-center gap-1">
                                              {speakingModule !== "operations" ? (
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={() => handleModuleTTS("operations", `${selectedProviderInfo.shortLabel} Operations Note. ${providerGuidance.operationsNote}`)}
                                                  className="h-7 w-7 p-0"
                                                >
                                                  <Play className="h-4 w-4" />
                                                </Button>
                                              ) : (
                                                <>
                                                  <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleModulePause}
                                                    className="h-7 w-7 p-0"
                                                  >
                                                    {isModulePaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                                                  </Button>
                                                  <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleModuleStop}
                                                    className="h-7 w-7 p-0"
                                                  >
                                                    <Square className="h-4 w-4" />
                                                  </Button>
                                                </>
                                              )}
                                            </div>
                                          </div>
                                          <p className="text-sm text-slate-900">{providerGuidance.operationsNote}</p>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  {currentModule.id === "staffing" && (
                                    <div className="p-4 rounded-lg border-2 border-blue-300" style={{ backgroundColor: '#bfdbfe' }}>
                                      <div className="flex items-start gap-3">
                                        <selectedProviderInfo.icon className="h-5 w-5 text-slate-900 shrink-0 mt-0.5" />
                                        <div className="flex-1">
                                          <div className="flex items-center justify-between mb-1">
                                            <div className="text-sm font-semibold text-slate-900">
                                              {selectedProviderInfo.shortLabel} Staffing Note
                                            </div>
                                            <div className="flex items-center gap-1">
                                              {speakingModule !== "staffing" ? (
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={() => handleModuleTTS("staffing", `${selectedProviderInfo.shortLabel} Staffing Note. ${providerGuidance.staffingNote}`)}
                                                  className="h-7 w-7 p-0"
                                                >
                                                  <Play className="h-4 w-4" />
                                                </Button>
                                              ) : (
                                                <>
                                                  <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleModulePause}
                                                    className="h-7 w-7 p-0"
                                                  >
                                                    {isModulePaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                                                  </Button>
                                                  <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleModuleStop}
                                                    className="h-7 w-7 p-0"
                                                  >
                                                    <Square className="h-4 w-4" />
                                                  </Button>
                                                </>
                                              )}
                                            </div>
                                          </div>
                                          <p className="text-sm text-slate-900">{providerGuidance.staffingNote}</p>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </>
                              )}

                              {step.resources && step.resources.length > 0 && !isPreviewMode && (
                                <div className="space-y-2">
                                  <div className="text-sm font-medium flex items-center gap-2">
                                    <FileText className="h-4 w-4" />
                                    Resources
                                  </div>
                                  <div className="flex gap-2 flex-wrap">
                                    {step.resources.map((resource, i) => (
                                      <Button key={i} variant="outline" size="sm" asChild>
                                        <a href={resource.url} target="_blank" rel="noopener noreferrer">
                                          {resource.title}
                                        </a>
                                      </Button>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {user && !isPreviewMode && (
                                <>
                                  <div className="space-y-2">
                                    <div className="text-sm font-medium">Your Notes</div>
                                    <Textarea
                                      placeholder="Add notes about this step..."
                                      value={notes[`${currentModule.id}-${step.id}`] ?? stepNote}
                                      onChange={(e) => setNotes(prev => ({
                                        ...prev,
                                        [`${currentModule.id}-${step.id}`]: e.target.value
                                      }))}
                                      onBlur={() => {
                                        const noteValue = notes[`${currentModule.id}-${step.id}`];
                                        if (noteValue !== undefined && noteValue !== stepNote) {
                                          saveProgress.mutate({
                                            moduleId: currentModule.id,
                                            stepId: step.id,
                                            completed: isCompleted,
                                            notes: noteValue,
                                          });
                                        }
                                      }}
                                      className="min-h-[80px]"
                                    />
                                  </div>

                                  <div className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`complete-${step.id}`}
                                      checked={isCompleted}
                                      onCheckedChange={(checked) => {
                                        saveProgress.mutate({
                                          moduleId: currentModule.id,
                                          stepId: step.id,
                                          completed: !!checked,
                                          notes: notes[`${currentModule.id}-${step.id}`] ?? stepNote,
                                        });
                                        if (checked) {
                                          toast.success("Step completed!");
                                        }
                                      }}
                                    />
                                    <label
                                      htmlFor={`complete-${step.id}`}
                                      className="text-sm font-medium leading-none cursor-pointer"
                                    >
                                      Mark as completed
                                    </label>
                                  </div>
                                </>
                              )}

                              {isPreviewMode && (
                                <div className="p-4 rounded-lg bg-muted/50 border border-dashed flex items-center gap-3">
                                  <Lock className="h-5 w-5 text-muted-foreground" />
                                  <div className="text-sm">
                                    <span className="font-medium">Premium Feature:</span>
                                    <span className="text-muted-foreground ml-1">
                                      Progress tracking and notes available with Agency tier
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      );
                    })}
                  </Accordion>
                </CardContent>
              </Card>
            )}
          </div>
            </div>
          </div>
        </CollapsiblePageSection>

        {/* ===== PHASE 3: FUND - Secure Your Capital ===== */}
        <CollapsiblePageSection
          title="Step 3: Plan Your Finances"
          description="Understand cash flow and plan your capital needs before launching"
          icon={<PiggyBank className="w-5 h-5 text-emerald-500" />}
          defaultOpen={false}
        >
          <div className="px-4 md:px-8 space-y-6">
            <FinancialStewardshipStarting />
            <FinancialSavingsPlanCalculator />
            <AlternativeFundingStrategies />
          </div>
        </CollapsiblePageSection>

        {/* Funding Scenarios */}
        <AgencyFundingScenarios />

        {/* Startup Tools - Loan Providers & County Board */}
        <CollapsiblePageSection
          title="Step 4: Secure Funding & Apply"
          description="Connect with loan providers and track your County Board application"
          icon={<Calculator className="w-5 h-5 text-primary" />}
          defaultOpen={false}
        >
          <div className="px-4 md:px-8 space-y-6">
            <StartupToolsTTSInstructions />
            <div className="grid md:grid-cols-2 gap-6">
              <LoanProviderIntegration />
              <CountyBoardTracker />
            </div>
          </div>
        </CollapsiblePageSection>

        {/* ===== PHASE 4: GROW - Build Your Business ===== */}
        <ClientAcquisitionSection mode="starting" />

        {/* Professional Networking & Memberships */}
        <CollapsiblePageSection
          title="Step 6: Build Professional Network"
          description="Build relationships with key organizations for agency success"
          icon={<Handshake className="w-5 h-5 text-primary" />}
          defaultOpen={false}
        >
          <div className="px-4 md:px-8">
            <NetworkingResources />
          </div>
        </CollapsiblePageSection>

        {/* Multi-State Expansion */}
        <div className="mt-8">
          <MultiStateExpansion />
        </div>
      </div>
    </Layout>
  );
}
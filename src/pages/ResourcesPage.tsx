import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import DOMPurify from "dompurify";
import { Button } from "@/components/ui/button";
import { PageSEOConfig, FAQSchema } from "@/components/seo/PageSEO";
import { ServiceSchema } from "@/components/seo/StructuredData";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { SurveyResultsSection } from "@/components/SurveyResultsSection";
import { DODDTrainingCalendar } from "@/components/DODDTrainingCalendar";
import { TrainingCompletionTracker } from "@/components/TrainingCompletionTracker";
import CountyBoardsDirectory from "@/components/CountyBoardsDirectory";
import { IframeLinkViewer } from "@/components/IframeLinkViewer";
import { DSPToolkitResources } from "@/components/DSPToolkitResources";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { 
  FileText, 
  ClipboardList, 
  GraduationCap,
  AlertCircle,
  ExternalLink,
  ArrowRight,
  BarChart3,
  Shield,
  Users,
  BookOpen,
  Scale,
  RefreshCw,
  Clock,
  CheckCircle2,
  Loader2,
  Heart,
  Building2,
  HandHeart,
  Home,
  Bell,
  FileCheck,
  Calendar,
  Download
} from "lucide-react";
import { motion } from "framer-motion";

interface DODDContent {
  id: string;
  url: string;
  title: string;
  content: string;
  category: string;
  last_scraped: string;
}

// Static DODD Resources (always available)
const oacRules = [
  {
    id: "5123-2-02",
    title: "OAC 5123-2-02: Provider Certification",
    description: "Requirements for initial and ongoing provider certification including organizational structure, policies, and documentation.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-02",
    category: "certification",
    keyPoints: [
      "Policies and procedures must be documented and accessible",
      "Organizational chart required with clear reporting structure",
      "Job descriptions for all positions",
      "Annual policy review required"
    ]
  },
  {
    id: "5123-2-03",
    title: "OAC 5123-2-03: Individual Service Plans",
    description: "Requirements for developing, implementing, and reviewing Individual Service Plans (ISPs).",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-03",
    category: "services",
    keyPoints: [
      "ISPs must be person-centered",
      "Annual review required at minimum",
      "Individual and team input required",
      "Outcomes must be measurable and tracked"
    ]
  },
  {
    id: "5123-2-06",
    title: "OAC 5123-2-06: Rights of Individuals",
    description: "Protections for individuals' rights and requirements for any restrictions.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-06",
    category: "rights",
    keyPoints: [
      "Rights restrictions require Human Rights Committee approval",
      "Behavior support plans must document necessity",
      "Least restrictive interventions required",
      "Regular review of any restrictions"
    ]
  },
  {
    id: "5123-2-08",
    title: "OAC 5123-2-08: Staff Training Requirements",
    description: "Required training, certifications, and supervision for direct support professionals.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-08",
    category: "training",
    keyPoints: [
      "CPR/First Aid certification required",
      "Medication administration training required",
      "Supervision documentation at required frequency",
      "Annual training compliance tracking"
    ]
  },
  {
    id: "5123-9-33",
    title: "OAC 5123-9-33: Service Documentation",
    description: "Documentation requirements for Medicaid billable services.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-9-33",
    category: "billing",
    keyPoints: [
      "Service notes must be contemporaneous",
      "Documentation must support billing",
      "ISP goals must align with services",
      "Signatures and dates required"
    ]
  },
  {
    id: "5123-17-02",
    title: "OAC 5123-17-02: Major Unusual Incidents",
    description: "Reporting requirements and timeframes for MUIs and UIs.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-17-02",
    category: "incidents",
    keyPoints: [
      "Immediate reporting for certain incidents",
      "24-hour reporting requirement for MUIs",
      "Investigation procedures required",
      "Trending and prevention planning"
    ]
  }
];

const trainingResources = [
  {
    title: "DODD Learning Management System",
    description: "Access required online trainings through the official DODD LMS portal.",
    url: "https://doddportal.dodd.ohio.gov/",
    type: "Training Portal"
  },
  {
    title: "Person-Centered Thinking Training",
    description: "Resources for implementing person-centered practices in service delivery.",
    url: "https://dodd.ohio.gov/providers-and-agencies/training-development",
    type: "Training"
  },
  {
    title: "Medication Administration Training",
    description: "Requirements and resources for medication administration certification.",
    url: "https://dodd.ohio.gov/providers-and-agencies/training-development",
    type: "Certification"
  },
  {
    title: "Rights and Dignity Training",
    description: "Understanding and protecting the rights of individuals served.",
    url: "https://dodd.ohio.gov/about-us/resources",
    type: "Training"
  }
];

const quickLinks = [
  { title: "DODD Provider Portal", url: "https://dodd.ohio.gov/providers-and-agencies", icon: Users },
  { title: "Rules in Effect", url: "https://dodd.ohio.gov/about-us/resources/rules-in-effect", icon: Scale },
  { title: "Provider Certification", url: "https://dodd.ohio.gov/providers-and-agencies/provider-certification", icon: Shield },
  { title: "Training & Development", url: "https://dodd.ohio.gov/providers-and-agencies/training-development", icon: GraduationCap },
  { title: "Ohio Administrative Code 5123", url: "https://codes.ohio.gov/ohio-administrative-code/chapter-5123", icon: BookOpen },
  { title: "MUI/UI Information", url: "https://dodd.ohio.gov/providers-and-agencies/major-unusual-incidents", icon: AlertCircle },
];

// DODD Portal Quick Links (from consolidated page)
const doddPortalLinks = [
  { name: "DODD Forms Portal", url: "https://dodd.ohio.gov/forms-and-rules", icon: FileCheck },
  { name: "Provider Certification", url: "https://dodd.ohio.gov/providers/provider-certification", icon: Download },
  { name: "Incident Tracking", url: "https://dodd.ohio.gov/about-us/incident-tracking", icon: AlertCircle },
  { name: "Training Calendar", url: "https://dodd.ohio.gov/providers/training", icon: Calendar },
];

// Form categories for Forms tab
const formCategories = [
  { name: "Certification", count: 3, color: "bg-blue-500" },
  { name: "Incidents", count: 3, color: "bg-red-500" },
  { name: "ISP", count: 3, color: "bg-green-500" },
  { name: "Staffing", count: 3, color: "bg-purple-500" },
  { name: "Rights", count: 3, color: "bg-amber-500" },
  { name: "Billing", count: 2, color: "bg-emerald-500" },
];

// Parents As Caregivers Resources
const parentsAsCaregiverResources = [
  {
    title: "Parents as Caregivers Overview",
    description: "Learn how parents can become paid caregivers for their adult children with developmental disabilities.",
    url: "https://dodd.ohio.gov/individuals-families/parents-caregivers",
    icon: HandHeart,
  },
  {
    title: "Self-Empowered Life Funding (SELF) Waiver",
    description: "Information about the SELF waiver which allows more flexibility for family caregivers.",
    url: "https://dodd.ohio.gov/individuals-families/for-individuals/waivers/self-waiver",
    icon: Home,
  },
  {
    title: "Individual Options (IO) Waiver",
    description: "Details on the IO waiver and how parents can provide paid support services.",
    url: "https://dodd.ohio.gov/individuals-families/for-individuals/waivers/individual-options-waiver",
    icon: Users,
  },
  {
    title: "Family Caregiver Training Requirements",
    description: "Required training and certifications for family members providing paid services.",
    url: "https://dodd.ohio.gov/providers-and-agencies/training-development",
    icon: GraduationCap,
  },
];

// Programs and Initiatives
const programsAndInitiatives = [
  {
    title: "Technology First Initiative",
    description: "Promoting technology solutions to increase independence for individuals with developmental disabilities.",
    url: "https://dodd.ohio.gov/about-us/our-programs/technology-first",
    icon: Shield,
    examples: [
      "Smart home devices for independent living",
      "GPS tracking for safety and independence",
      "Medication reminder systems",
      "Video monitoring for remote support"
    ]
  },
  {
    title: "Employment First Initiative",
    description: "Promoting competitive integrated employment as the preferred outcome for individuals with DD.",
    url: "https://dodd.ohio.gov/about-us/our-programs/employment-first",
    icon: Users,
    examples: [
      "Job coaching and placement services",
      "Employer partnerships and incentives",
      "Career exploration and skill building",
      "Customized employment solutions"
    ]
  },
  {
    title: "Community Integration",
    description: "Supporting individuals to live, work, and participate in their communities.",
    url: "https://dodd.ohio.gov/about-us/our-programs/programs-and-initiatives",
    icon: Building2,
    examples: [
      "Community-based day services",
      "Integrated recreation programs",
      "Volunteer and civic engagement",
      "Social skills development groups"
    ]
  },
  {
    title: "Person-Centered Planning",
    description: "Ensuring services are tailored to individual needs, preferences, and goals.",
    url: "https://dodd.ohio.gov/about-us/our-programs/programs-and-initiatives",
    icon: Heart,
    examples: [
      "Individual-led ISP meetings",
      "Discovery process for goal setting",
      "One-page profile development",
      "Person-centered thinking training"
    ]
  },
  {
    title: "Direct Support Professional Recognition",
    description: "Initiatives to recruit, retain, and recognize the DSP workforce.",
    url: "https://dodd.ohio.gov/about-us/our-programs/programs-and-initiatives",
    icon: GraduationCap,
    examples: [
      "DSP Week celebrations",
      "Career ladder programs",
      "Credentialing and certification pathways",
      "Retention bonus programs"
    ]
  },
  {
    title: "Quality Improvement Initiatives",
    description: "Programs focused on enhancing service quality and outcomes.",
    url: "https://dodd.ohio.gov/about-us/our-programs/programs-and-initiatives",
    icon: BarChart3,
    examples: [
      "National Core Indicators surveys",
      "Provider scorecards and benchmarking",
      "Best practice sharing networks",
      "Continuous quality improvement training"
    ]
  },
];

export default function ResourcesPage() {
  const [scrapedContent, setScrapedContent] = useState<DODDContent[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);

  useEffect(() => {
    fetchScrapedContent();
  }, []);

  const fetchScrapedContent = async () => {
    setLoading(true);
    try {
      // Using any to avoid type issues since dodd_content is newly created
      const { data, error } = await (supabase as any)
        .from("dodd_content")
        .select("*")
        .order("last_scraped", { ascending: false });

      if (error) {
        // Table might not exist yet, that's okay
        console.log("No scraped content available yet:", error.message);
      } else if (data && data.length > 0) {
        setScrapedContent(data as DODDContent[]);
        setLastSync(data[0].last_scraped);
      }
    } catch (err) {
      console.error("Error fetching content:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSyncContent = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke("scrape-dodd");
      
      if (error) throw error;
      
      toast.success(data.message || "Content synced successfully");
      await fetchScrapedContent();
    } catch (err) {
      console.error("Error syncing content:", err);
      toast.error("Failed to sync content. Try again later.");
    } finally {
      setSyncing(false);
    }
  };

  const resourceFaqs = [
    { question: "What are the key OAC rules for DODD compliance?", answer: "Key rules include OAC 5123-2-02 (Provider Certification), 5123-2-03 (ISPs), 5123-2-06 (Rights), 5123-2-08 (Staff Training), and 5123-17-02 (MUIs)." },
    { question: "How often should I review training compliance?", answer: "Staff training should be tracked continuously with certifications reviewed before expiration. Annual reviews of all training requirements are recommended." },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PageSEOConfig page="resources" />
      <ServiceSchema 
        name="DODD Resources Hub" 
        description="Ohio DODD regulatory updates, official forms, OAC rules, training resources, and compliance tools for provider agencies."
        serviceType="Compliance Resources"
      />
      <FAQSchema faqs={resourceFaqs} />
      
      <main className="flex-grow">
        {/* Hero Header with Gradient */}
        <div className="relative overflow-hidden bg-gradient-to-br from-primary/20 via-accent/10 to-emerald-500/10 border-b border-border">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
          <div className="container mx-auto max-w-6xl px-4 py-12 relative">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
                <BookOpen className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">Official Compliance Library</span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                DODD Resources Hub
              </h1>
              <p className="text-muted-foreground max-w-2xl mx-auto mb-6">
                Your central hub for Ohio DODD regulatory updates, official forms, OAC rules, 
                training resources, and compliance tools.
              </p>
              <div className="flex items-center justify-center gap-4 flex-wrap">
                <Button
                  onClick={handleSyncContent}
                  disabled={syncing}
                  className="gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
                >
                  {syncing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  Sync Latest from DODD
                </Button>
                {lastSync && (
                  <Badge variant="secondary" className="gap-1 bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                    <Clock className="h-3 w-3" />
                    Last synced: {new Date(lastSync).toLocaleDateString()}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-6xl px-4 py-8">

          {/* Quick Links - Colorful Grid */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <ExternalLink className="h-5 w-5 text-primary" />
              Quick Links to Official Resources
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {quickLinks.map((link, idx) => {
                const Icon = link.icon;
                const colors = [
                  { bg: "from-blue-500/20 to-blue-600/10", border: "border-blue-500/30", icon: "bg-blue-500/20 text-blue-400" },
                  { bg: "from-emerald-500/20 to-emerald-600/10", border: "border-emerald-500/30", icon: "bg-emerald-500/20 text-emerald-400" },
                  { bg: "from-purple-500/20 to-purple-600/10", border: "border-purple-500/30", icon: "bg-purple-500/20 text-purple-400" },
                  { bg: "from-amber-500/20 to-amber-600/10", border: "border-amber-500/30", icon: "bg-amber-500/20 text-amber-400" },
                  { bg: "from-rose-500/20 to-rose-600/10", border: "border-rose-500/30", icon: "bg-rose-500/20 text-rose-400" },
                  { bg: "from-cyan-500/20 to-cyan-600/10", border: "border-cyan-500/30", icon: "bg-cyan-500/20 text-cyan-400" },
                ];
                const color = colors[idx % colors.length];
                return (
                  <IframeLinkViewer
                    key={link.url}
                    url={link.url}
                    title={link.title}
                    description="Official DODD Resource"
                    showExternalLink={false}
                  >
                    <div
                      className={`flex items-center gap-3 p-4 rounded-xl border ${color.border} bg-gradient-to-br ${color.bg} hover:scale-[1.02] transition-all duration-200 group cursor-pointer`}
                    >
                      <div className={`w-10 h-10 rounded-lg ${color.icon} flex items-center justify-center`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-medium text-foreground block truncate">
                          {link.title}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Official Resource
                        </span>
                      </div>
                      <BookOpen className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </IframeLinkViewer>
                );
              })}
            </div>
          </div>

          {/* Main Content Tabs */}
          <Tabs defaultValue="updates" className="mb-10">
            <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-4 lg:grid-cols-8 bg-muted/50 p-1">
              <TabsTrigger value="updates" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[50px] gap-1 data-[state=active]:bg-teal-500/20 data-[state=active]:text-teal-400">
                <Bell className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Updates</span>
              </TabsTrigger>
              <TabsTrigger value="forms" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[50px] gap-1 data-[state=active]:bg-orange-500/20 data-[state=active]:text-orange-400">
                <FileCheck className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Forms</span>
              </TabsTrigger>
              <TabsTrigger value="county-boards" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[50px] gap-1 data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-400">
                <Building2 className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Boards</span>
              </TabsTrigger>
              <TabsTrigger value="programs" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[50px] gap-1 data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
                <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Programs</span>
              </TabsTrigger>
              <TabsTrigger value="rules" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[50px] gap-1 data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
                <Scale className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Rules</span>
              </TabsTrigger>
              <TabsTrigger value="training" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[50px] gap-1 data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400">
                <GraduationCap className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Training</span>
              </TabsTrigger>
              <TabsTrigger value="parents" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[50px] gap-1 data-[state=active]:bg-rose-500/20 data-[state=active]:text-rose-400">
                <HandHeart className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Parents</span>
              </TabsTrigger>
              <TabsTrigger value="checklists" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[50px] gap-1 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
                <ClipboardList className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Lists</span>
              </TabsTrigger>
            </TabsList>

          {/* Updates Tab - Regulatory Dashboard */}
          <TabsContent value="updates" className="mt-6">
            <Card className="mb-6 border-teal-500/30 bg-gradient-to-br from-teal-500/10 to-teal-600/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-teal-400">
                  <Bell className="h-5 w-5" />
                  Regulatory Updates Dashboard
                </CardTitle>
                <CardDescription>
                  Track DODD rule changes, amendments, and compliance deadlines
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 rounded-lg bg-blue-500/10">
                    <div className="text-2xl font-bold text-blue-600">0</div>
                    <div className="text-sm text-muted-foreground">Upcoming</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-green-500/10">
                    <div className="text-2xl font-bold text-green-600">0</div>
                    <div className="text-sm text-muted-foreground">Effective</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-amber-500/10">
                    <div className="text-2xl font-bold text-amber-600">0</div>
                    <div className="text-sm text-muted-foreground">High Priority</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted">
                    <div className="text-2xl font-bold">0</div>
                    <div className="text-sm text-muted-foreground">Total</div>
                  </div>
                </div>

                <Button asChild className="w-full">
                  <Link to="/dodd-changes">
                    View All Updates <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* DODD Portal Quick Links */}
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <ExternalLink className="h-5 w-5 text-teal-400" />
              DODD Portal Quick Links
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {doddPortalLinks.map((link, idx) => {
                const Icon = link.icon;
                return (
                  <motion.a
                    key={link.name}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="block"
                  >
                    <Card className="hover:shadow-lg hover:border-teal-500/30 transition-all cursor-pointer h-full">
                      <CardContent className="pt-4 pb-4 flex items-center gap-3">
                        <Icon className="h-5 w-5 text-teal-400 flex-shrink-0" />
                        <span className="text-sm font-medium">{link.name}</span>
                        <ExternalLink className="h-3 w-3 text-muted-foreground ml-auto" />
                      </CardContent>
                    </Card>
                  </motion.a>
                );
              })}
            </div>
          </TabsContent>

          {/* Forms Tab */}
          <TabsContent value="forms" className="mt-6">
            <Card className="mb-6 border-orange-500/30 bg-gradient-to-br from-orange-500/10 to-orange-600/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-400">
                  <FileCheck className="h-5 w-5" />
                  Forms & Templates Library
                </CardTitle>
                <CardDescription>
                  Official DODD forms and compliance checklists organized by category
                </CardDescription>
              </CardHeader>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-6">
              {formCategories.map((category, idx) => (
                <motion.div
                  key={category.name}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card className="hover:shadow-lg transition-all cursor-pointer">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-4">
                        <div className={`w-3 h-12 rounded-full ${category.color}`} />
                        <div>
                          <h3 className="font-semibold">{category.name}</h3>
                          <p className="text-sm text-muted-foreground">{category.count} forms</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <FileCheck className="h-5 w-5 text-primary" />
                    <span className="font-medium">Access all forms & checklists</span>
                  </div>
                  <Button asChild variant="outline">
                    <Link to="/dodd-forms">
                      Full Forms Library <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* County Boards Directory Tab */}
          <TabsContent value="county-boards" className="mt-6">
            <Card className="mb-6 border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-blue-600/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-400">
                  <Building2 className="h-5 w-5" />
                  County Boards Directory
                </CardTitle>
                <CardDescription>
                  Find contact information and resources for your local County Board of Developmental Disabilities.
                </CardDescription>
              </CardHeader>
            </Card>
            <CountyBoardsDirectory />
          </TabsContent>

          {/* Parents As Caregivers Tab */}
          <TabsContent value="parents" className="mt-6">
            <Card className="mb-6 border-rose-500/30 bg-gradient-to-br from-rose-500/10 to-rose-600/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-rose-400">
                  <HandHeart className="h-5 w-5" />
                  Parents As Caregivers Resources
                </CardTitle>
                <CardDescription>
                  Information and resources for parents who provide paid care services for their adult children with developmental disabilities.
                </CardDescription>
              </CardHeader>
            </Card>
            
            <div className="grid md:grid-cols-2 gap-4">
              {parentsAsCaregiverResources.map((resource, idx) => {
                const Icon = resource.icon;
                return (
                  <Card key={idx} className="hover:border-rose-500/30 transition-all hover:shadow-lg hover:shadow-rose-500/5">
                    <CardHeader className="pb-2">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-rose-500/10">
                          <Icon className="h-5 w-5 text-rose-400" />
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-lg">{resource.title}</CardTitle>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">{resource.description}</p>
                      <IframeLinkViewer
                        url={resource.url}
                        title={resource.title}
                        description={resource.description}
                        buttonVariant="outline"
                        buttonSize="sm"
                        triggerLabel="View Resource"
                      />
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Programs and Initiatives Tab */}
          <TabsContent value="programs" className="mt-6">
            <Card className="mb-6 border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-emerald-600/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-emerald-400">
                  <BarChart3 className="h-5 w-5" />
                  DODD Programs & Initiatives
                </CardTitle>
                <CardDescription>
                  Ohio DODD promotes innovative programs to enhance quality of life, employment, 
                  independence, and community integration for individuals with developmental disabilities.
                </CardDescription>
              </CardHeader>
            </Card>
            
            <div className="grid md:grid-cols-2 gap-4">
              {programsAndInitiatives.map((program, idx) => {
                const Icon = program.icon;
                return (
                  <Card key={idx} className="hover:border-emerald-500/30 transition-all hover:shadow-lg hover:shadow-emerald-500/5">
                    <CardHeader className="pb-2">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-emerald-500/10">
                          <Icon className="h-5 w-5 text-emerald-400" />
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-lg">{program.title}</CardTitle>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">{program.description}</p>
                      
                      {program.examples && program.examples.length > 0 && (
                        <div className="mb-4">
                          <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                            Examples & Scenarios:
                          </h4>
                          <ul className="space-y-1">
                            {program.examples.map((example, exIdx) => (
                              <li key={exIdx} className="text-xs text-muted-foreground flex items-start gap-2">
                                <span className="text-emerald-400">•</span>
                                {example}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      <IframeLinkViewer
                        url={program.url}
                        title={program.title}
                        description={program.description}
                        buttonVariant="outline"
                        buttonSize="sm"
                        triggerLabel="View Program Details"
                      />
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            
            {/* CTA to main programs page */}
            <Card className="mt-6 border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-emerald-600/5">
              <CardContent className="py-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">
                      Explore All DODD Programs
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Visit the official DODD Programs & Initiatives page for the complete list
                    </p>
                  </div>
                  <IframeLinkViewer
                    url="https://dodd.ohio.gov/about-us/our-programs/programs-and-initiatives"
                    title="DODD Programs and Initiatives"
                    description="Complete list of Ohio DODD programs and initiatives"
                    buttonVariant="default"
                    triggerLabel="View All Programs"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

            {/* OAC Rules Tab */}
            <TabsContent value="rules" className="mt-6">
              <Card className="mb-6 border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-amber-600/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-amber-400">
                    <Scale className="h-5 w-5" />
                    Ohio Administrative Code (OAC) Rules
                  </CardTitle>
                  <CardDescription>
                    Key regulatory requirements for DODD provider compliance. Click each rule to view key requirements.
                  </CardDescription>
                </CardHeader>
              </Card>
              <div className="space-y-4">
                <Accordion type="single" collapsible className="space-y-4">
                  {oacRules.map((rule) => (
                    <AccordionItem key={rule.id} value={rule.id} className="border border-amber-500/20 rounded-lg px-4 hover:border-amber-500/40 transition-colors">
                      <AccordionTrigger className="hover:no-underline py-4">
                        <div className="flex items-start gap-4 text-left">
                          <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center flex-shrink-0">
                            <FileText className="h-5 w-5 text-amber-400" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground">{rule.title}</h3>
                            <p className="text-sm text-muted-foreground mt-1">{rule.description}</p>
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pb-4">
                        <div className="pl-14 space-y-4">
                          <div>
                            <h4 className="font-medium text-sm text-foreground mb-2">Key Requirements:</h4>
                            <ul className="space-y-2">
                              {rule.keyPoints.map((point, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                                  {point}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <IframeLinkViewer
                            url={rule.url}
                            title={rule.title}
                            description={rule.description}
                            buttonVariant="outline"
                            buttonSize="sm"
                            triggerLabel="View Full Rule"
                          />
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </TabsContent>

            <TabsContent value="training" className="mt-6">
              <Card className="mb-6 border-purple-500/30 bg-gradient-to-br from-purple-500/10 to-purple-600/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-purple-400">
                    <GraduationCap className="h-5 w-5" />
                    Training & Professional Development
                  </CardTitle>
                  <CardDescription>
                    Required trainings, certifications, and professional development resources for Ohio DODD providers.
                  </CardDescription>
                </CardHeader>
              </Card>
              
              {/* Training Completion Tracker */}
              <div className="mb-6">
                <TrainingCompletionTracker />
              </div>

              {/* DODD Training Calendar */}
              <div className="mb-6">
                <DODDTrainingCalendar />
              </div>

              {/* Empathy Training Highlight */}
              <Card className="mb-6 border-pink-500/30 bg-gradient-to-br from-pink-500/10 to-pink-600/5">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-pink-400">
                    <Heart className="h-5 w-5" />
                    DODD Empathy Initiative
                  </CardTitle>
                  <CardDescription>
                    The Ohio DODD Empathy Initiative promotes trauma-informed, person-centered care through specialized training programs.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Empathy training helps staff understand the experiences of individuals with developmental disabilities, 
                    improving care quality and reducing incidents. Look for training events marked with the 💗 Empathy badge above.
                  </p>
                  <IframeLinkViewer
                    url="https://dodd.ohio.gov/training/empathy-initiative"
                    title="DODD Empathy Initiative"
                    description="Trauma-informed, person-centered care training programs"
                    buttonVariant="outline"
                    buttonSize="sm"
                    triggerLabel="Learn About Empathy Initiative"
                  />
                </CardContent>
              </Card>

              <div className="grid md:grid-cols-2 gap-4">
                {trainingResources.map((resource, idx) => (
                  <Card key={idx} className="hover:border-purple-500/30 transition-all hover:shadow-lg hover:shadow-purple-500/5">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-lg">{resource.title}</CardTitle>
                        <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20">{resource.type}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">{resource.description}</p>
                      <IframeLinkViewer
                        url={resource.url}
                        title={resource.title}
                        description={resource.description}
                        buttonVariant="outline"
                        buttonSize="sm"
                        triggerLabel="Access Resource"
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Training Matrix CTA */}
              <Card className="mt-6 border-purple-500/30 bg-gradient-to-br from-purple-500/10 to-purple-600/5">
                <CardContent className="py-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                      <Shield className="h-6 w-6 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">
                        Training Requirements Matrix
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        View position-based training requirements, identify compliance gaps, 
                        and generate training reports for surveyors.
                      </p>
                      <Button asChild>
                        <Link to="/training-matrix">
                          Open Training Matrix
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="mt-6 border-purple-500/30 bg-gradient-to-br from-purple-500/10 to-purple-600/5">
                <CardContent className="py-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                      <GraduationCap className="h-6 w-6 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">
                        Track Staff Training with FDC SCALE
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Use our Certification Tracker to monitor staff training compliance, 
                        set up expiration alerts, and ensure your team stays certified.
                      </p>
                      <Button asChild>
                        <Link to="/certifications">
                          Open Certification Tracker
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Compliance Video Playlist */}
              <Card className="mt-6 border-purple-500/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-purple-400">
                    <GraduationCap className="h-5 w-5" />
                    DODD Compliance Training Playlist
                  </CardTitle>
                  <CardDescription>
                    Quick training videos covering key compliance topics
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                    <iframe
                      src="https://www.youtube.com/embed/videoseries?list=PLLJ-NqFs_FU5ZVIxLxcS5yo5YNNI9oFQU"
                      title="DODD Compliance Training Playlist"
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      A curated collection of compliance training videos
                    </p>
                    <IframeLinkViewer
                      url="https://www.youtube.com/watch?v=LZ4v_iL-MT8&list=PLLJ-NqFs_FU5ZVIxLxcS5yo5YNNI9oFQU"
                      title="DODD Compliance Training Playlist"
                      description="Full YouTube playlist of compliance training videos"
                      buttonVariant="outline"
                      buttonSize="sm"
                      triggerLabel="View Full Playlist"
                    />
                  </div>
                </CardContent>
              </Card>
              {/* DSP Toolkit Resources */}
              <div className="mt-6">
                <DSPToolkitResources />
              </div>
            </TabsContent>

            {/* Checklists Tab */}
            <TabsContent value="checklists" className="mt-6">
              <Card className="mb-6 border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 to-cyan-600/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-cyan-400">
                    <ClipboardList className="h-5 w-5" />
                    Compliance Checklists & Tools
                  </CardTitle>
                  <CardDescription>
                    Ready-to-use checklists for survey prep, audits, and ongoing compliance monitoring.
                  </CardDescription>
                </CardHeader>
              </Card>
              
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="border-cyan-500/20 hover:border-cyan-500/40 transition-colors">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-cyan-400">
                      <Shield className="h-5 w-5" />
                      Survey Preparation Checklist
                    </CardTitle>
                    <CardDescription>
                      Essential items to review before your DODD survey
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {[
                        "All staff certifications current and accessible",
                        "Policy manual updated within 12 months",
                        "Background checks complete for all staff",
                        "ISPs current with documented reviews",
                        "MUI reports filed within required timeframes",
                        "Training records organized and accessible",
                        "Service documentation complete and billable"
                      ].map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="h-4 w-4 text-cyan-400 mt-0.5" />
                          <span className="text-muted-foreground">{item}</span>
                        </li>
                      ))}
                    </ul>
                    <Button asChild className="w-full mt-4" variant="outline">
                      <Link to="/site-prep">
                        Use Interactive Site Prep Checklist
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-red-500/20 hover:border-red-500/40 transition-colors">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-red-400">
                      <AlertCircle className="h-5 w-5" />
                      Common Citation Areas
                    </CardTitle>
                    <CardDescription>
                      Top areas where providers receive citations
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {[
                        "Staff training and certification gaps",
                        "ISP implementation documentation",
                        "Rights restriction procedures",
                        "MUI reporting timeliness",
                        "Medication administration records",
                        "Service note documentation",
                        "Supervision documentation frequency"
                      ].map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <AlertCircle className="h-4 w-4 text-red-400/70 mt-0.5" />
                          <span className="text-muted-foreground">{item}</span>
                        </li>
                      ))}
                    </ul>
                    <Button asChild className="w-full mt-4" variant="outline">
                      <Link to="/snapshot">
                        Take Compliance Snapshot
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Synced Content Tab */}
            <TabsContent value="synced" className="mt-6">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : scrapedContent.length > 0 ? (
                <div className="space-y-4">
                  <Card className="bg-accent/5 border-accent/30">
                    <CardContent className="py-4">
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-accent" />
                        Live data synced from official DODD and ORC sources. 
                        Click "Sync Latest" to update.
                      </p>
                    </CardContent>
                  </Card>
                  
                  <Accordion type="single" collapsible className="space-y-2">
                    {scrapedContent.map((content) => (
                      <AccordionItem 
                        key={content.id} 
                        value={content.id}
                        className="border rounded-lg px-4"
                      >
                        <AccordionTrigger className="hover:no-underline py-3">
                          <div className="flex items-center gap-3 text-left">
                            <Badge variant="outline" className="capitalize">
                              {content.category}
                            </Badge>
                            <span className="font-medium">{content.title}</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pb-4">
                          <div className="prose prose-sm max-w-none text-muted-foreground">
                            <div 
                              className="whitespace-pre-wrap text-sm max-h-96 overflow-y-auto"
                              dangerouslySetInnerHTML={{ 
                                __html: DOMPurify.sanitize(
                                  content.content.substring(0, 2000) + 
                                  (content.content.length > 2000 ? '...' : '')
                                )
                              }}
                            />
                          </div>
                          <div className="mt-4 flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">
                              Last updated: {new Date(content.last_scraped).toLocaleString()}
                            </span>
                            <Button asChild variant="outline" size="sm">
                              <a href={content.url} target="_blank" rel="noopener noreferrer">
                                View Source
                                <ExternalLink className="h-3 w-3 ml-2" />
                              </a>
                            </Button>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              ) : (
                <Card className="py-12">
                  <CardContent className="text-center">
                    <RefreshCw className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold text-lg mb-2">No Synced Content Yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Click "Sync Latest from DODD" to fetch the latest rules and guidance 
                      directly from official sources.
                    </p>
                    <Button onClick={handleSyncContent} disabled={syncing}>
                      {syncing ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <RefreshCw className="h-4 w-4 mr-2" />
                      )}
                      Sync Now
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>

          {/* Industry Insights Section */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-foreground">Industry Insights</h2>
                <p className="text-sm text-muted-foreground">Data from Ohio DODD provider surveys</p>
              </div>
            </div>
            <SurveyResultsSection />
          </div>

          {/* Bottom CTA */}
          <Card className="bg-gradient-hero text-primary-foreground">
            <CardContent className="py-10 text-center">
              <h3 className="font-display text-2xl font-bold mb-3">
                Need Help With Compliance?
              </h3>
              <p className="text-primary-foreground/80 mb-6 max-w-xl mx-auto">
                Focused Driven Compliance Advisors can help you navigate Ohio DODD requirements, 
                prepare for surveys, and build sustainable compliance systems.
              </p>
              <Button 
                asChild 
                className="bg-accent text-accent-foreground hover:bg-accent/90"
              >
                <a 
                  href="https://focuseddrivencompliance.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  Schedule A Consultation
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

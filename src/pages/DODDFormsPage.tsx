import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { ServiceSchema, FAQSchema } from "@/components/seo/StructuredData";
import { 
  FileText, 
  Download, 
  ExternalLink, 
  ClipboardCheck, 
  Building2, 
  Shield, 
  Users, 
  Compass, 
  Award,
  AlertTriangle,
  FileCheck,
  UserCheck,
  Heart,
  BookOpen,
  Printer,
  Scale,
  DollarSign,
  Globe
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { DODDChecklistPDFExport } from "@/components/DODDChecklistPDFExport";
import { AdminRulesSection } from "@/components/AdminRulesSection";
import { BillingResourcesSection } from "@/components/BillingResourcesSection";
import { FAQSectionWithToggle } from "@/components/FAQSectionWithToggle";
import { ScrapedDODDForms } from "@/components/ScrapedDODDForms";

// Official DODD Forms organized by category
const doddForms = {
  certification: [
    {
      id: "form-004",
      name: "Compliance Review Tool (Form 004)",
      description: "Comprehensive certification compliance checklist used by DODD surveyors",
      url: "https://dodd.ohio.gov/forms-and-rules",
      category: "Provider Certification",
      critical: true,
    },
    {
      id: "provider-app",
      name: "Provider Application",
      description: "Initial application for becoming a certified DODD provider",
      url: "https://dodd.ohio.gov/providers/provider-certification",
      category: "Provider Certification",
      critical: true,
    },
    {
      id: "cert-renewal",
      name: "Certification Renewal Application",
      description: "Annual certification renewal documentation",
      url: "https://dodd.ohio.gov/providers/provider-certification",
      category: "Provider Certification",
      critical: true,
    },
  ],
  incidents: [
    {
      id: "mui-report",
      name: "Major Unusual Incident Report",
      description: "MUI notification and investigation documentation form",
      url: "https://dodd.ohio.gov/wps/portal/gov/dodd/about-us/incident-tracking/incident-tracking",
      category: "Incident Reporting",
      critical: true,
    },
    {
      id: "ui-report",
      name: "Unusual Incident Report",
      description: "UI documentation and tracking form",
      url: "https://dodd.ohio.gov/wps/portal/gov/dodd/about-us/incident-tracking/incident-tracking",
      category: "Incident Reporting",
      critical: false,
    },
    {
      id: "incident-tracking",
      name: "Incident Tracking System Access",
      description: "Access the online incident reporting and tracking system",
      url: "https://dodd.ohio.gov/about-us/incident-tracking",
      category: "Incident Reporting",
      critical: true,
    },
  ],
  isp: [
    {
      id: "isp-template",
      name: "Individual Service Plan Template",
      description: "Person-centered ISP development template",
      url: "https://dodd.ohio.gov/wps/portal/gov/dodd/about-us/resources/individual-service-plan",
      category: "ISP Documentation",
      critical: true,
    },
    {
      id: "isp-review",
      name: "ISP Review Checklist",
      description: "Ensure ISP completeness and compliance",
      url: "https://dodd.ohio.gov/about-us/resources",
      category: "ISP Documentation",
      critical: false,
    },
    {
      id: "outcomes-tracking",
      name: "ISP Outcomes Tracking Form",
      description: "Document progress toward ISP goals",
      url: "https://dodd.ohio.gov/about-us/resources",
      category: "ISP Documentation",
      critical: false,
    },
  ],
  staffing: [
    {
      id: "bci-fbi",
      name: "BCI/FBI Background Check Request",
      description: "Criminal background check documentation",
      url: "https://www.ohioattorneygeneral.gov/Business/Services-for-Business/WebCheck",
      category: "Staff Compliance",
      critical: true,
    },
    {
      id: "abuser-registry",
      name: "DODD Abuser Registry Check",
      description: "Required registry check before hire",
      url: "https://dodd.ohio.gov/wps/portal/gov/dodd/about-us/resources/abuser-registry",
      category: "Staff Compliance",
      critical: true,
    },
    {
      id: "training-log",
      name: "Staff Training Documentation Log",
      description: "Track required training completions",
      url: "https://dodd.ohio.gov/providers/provider-certification",
      category: "Staff Compliance",
      critical: false,
    },
  ],
  rights: [
    {
      id: "hrc-request",
      name: "Human Rights Committee Request Form",
      description: "Submit rights restriction requests to HRC",
      url: "https://dodd.ohio.gov/about-us/resources",
      category: "Rights Protection",
      critical: true,
    },
    {
      id: "rights-restriction",
      name: "Rights Restriction Documentation",
      description: "Document and justify any individual rights limitations",
      url: "https://dodd.ohio.gov/about-us/resources",
      category: "Rights Protection",
      critical: true,
    },
    {
      id: "bsp-template",
      name: "Behavior Support Plan Template",
      description: "Person-centered behavior support documentation",
      url: "https://dodd.ohio.gov/about-us/resources",
      category: "Rights Protection",
      critical: false,
    },
  ],
  billing: [
    {
      id: "service-doc",
      name: "Service Documentation Template",
      description: "Billable service documentation requirements",
      url: "https://dodd.ohio.gov/providers/waiver-reimbursement",
      category: "Billing & Reimbursement",
      critical: true,
    },
    {
      id: "waiver-enrollment",
      name: "Waiver Enrollment Forms",
      description: "IO, Level One, and SELF waiver enrollment",
      url: "https://dodd.ohio.gov/individuals-families/for-individuals",
      category: "Billing & Reimbursement",
      critical: false,
    },
  ],
};

interface ChecklistItemType {
  id: string;
  text: string;
  priority: "critical" | "high" | "medium";
  oacReference?: string;
}

interface ChecklistCategory {
  title: string;
  icon: typeof Building2;
  description: string;
  items: ChecklistItemType[];
}

// Categorized checklists based on Form 004 structure
const categorizedChecklists: Record<string, ChecklistCategory> = {
  governance: {
    title: "Governance & Administration",
    icon: Building2,
    description: "Organizational structure, policies, and administrative requirements",
    items: [
      { id: "gov1", text: "Articles of incorporation or formation documents on file", priority: "high" as const, oacReference: "OAC 5123-2-02" },
      { id: "gov2", text: "Current organizational chart reflects all positions and reporting", priority: "critical" as const, oacReference: "OAC 5123-2-02(A)(1)" },
      { id: "gov3", text: "Board of directors meeting minutes documented (if applicable)", priority: "medium" as const },
      { id: "gov4", text: "Certificate of Good Standing current with Secretary of State", priority: "high" as const },
      { id: "gov5", text: "Business license and tax registration current", priority: "high" as const },
      { id: "gov6", text: "Liability insurance coverage adequate and current", priority: "critical" as const },
      { id: "gov7", text: "Conflict of interest policy documented", priority: "medium" as const },
      { id: "gov8", text: "Whistleblower protection policy in place", priority: "medium" as const },
    ],
  },
  policies: {
    title: "Policies & Procedures",
    icon: FileCheck,
    description: "Required written policies and annual review documentation",
    items: [
      { id: "pol1", text: "Policy manual complete and accessible to all staff", priority: "critical" as const, oacReference: "OAC 5123-2-02" },
      { id: "pol2", text: "Annual policy review completed and documented", priority: "critical" as const, oacReference: "OAC 5123-2-02(D)" },
      { id: "pol3", text: "Staff signature pages confirming policy receipt", priority: "high" as const },
      { id: "pol4", text: "Emergency procedures and evacuation plans documented", priority: "critical" as const, oacReference: "OAC 5123-17-02(I)" },
      { id: "pol5", text: "Fire drill documentation current (quarterly)", priority: "critical" as const },
      { id: "pol6", text: "Severe weather/tornado drill documentation", priority: "high" as const },
      { id: "pol7", text: "Vehicle safety and transportation policy", priority: "high" as const },
      { id: "pol8", text: "Confidentiality and HIPAA compliance policy", priority: "critical" as const },
      { id: "pol9", text: "Social media and technology use policy", priority: "medium" as const },
      { id: "pol10", text: "Grievance and complaint procedure documented", priority: "high" as const },
    ],
  },
  staffing: {
    title: "Staffing & Personnel",
    icon: UserCheck,
    description: "Employee files, credentials, and supervision requirements",
    items: [
      { id: "stf1", text: "Job descriptions current for all positions", priority: "high" as const, oacReference: "OAC 5123-2-02(A)(2)" },
      { id: "stf2", text: "Personnel files complete with all required documents", priority: "critical" as const },
      { id: "stf3", text: "BCI/FBI background checks on file (before work with individuals)", priority: "critical" as const, oacReference: "OAC 5123-2-02(C)" },
      { id: "stf4", text: "DODD Abuser Registry check documentation on file", priority: "critical" as const },
      { id: "stf5", text: "Driver license copies current for transportation staff", priority: "high" as const },
      { id: "stf6", text: "Auto insurance verification for staff using personal vehicles", priority: "high" as const },
      { id: "stf7", text: "I-9 employment eligibility verification complete", priority: "critical" as const },
      { id: "stf8", text: "W-4 and payroll documentation current", priority: "medium" as const },
      { id: "stf9", text: "Annual performance evaluations completed timely", priority: "high" as const, oacReference: "OAC 5123-2-02(A)" },
      { id: "stf10", text: "DSP supervision documented at required frequency", priority: "critical" as const, oacReference: "OAC 5123-2-08(D)" },
      { id: "stf11", text: "Corrective action documentation maintained", priority: "medium" as const },
      { id: "stf12", text: "Staff scheduling ensures required coverage ratios", priority: "critical" as const },
    ],
  },
  training: {
    title: "Training & Certifications",
    icon: Award,
    description: "Required training completion and certification tracking",
    items: [
      { id: "trn1", text: "CPR certification current for all DSPs", priority: "critical" as const, oacReference: "OAC 5123-2-08" },
      { id: "trn2", text: "First Aid certification current for all DSPs", priority: "critical" as const, oacReference: "OAC 5123-2-08" },
      { id: "trn3", text: "Medication administration training completed", priority: "critical" as const, oacReference: "OAC 5123-2-08" },
      { id: "trn4", text: "Rights and dignity training documented", priority: "high" as const },
      { id: "trn5", text: "Abuse, neglect, exploitation training completed", priority: "critical" as const },
      { id: "trn6", text: "MUI/UI reporting training documented", priority: "critical" as const, oacReference: "OAC 5123-17-02" },
      { id: "trn7", text: "Person-centered planning training completed", priority: "high" as const },
      { id: "trn8", text: "Individual-specific training documented for each person served", priority: "critical" as const },
      { id: "trn9", text: "Behavior support plan training for assigned staff", priority: "critical" as const },
      { id: "trn10", text: "OSHA safety training documented", priority: "high" as const },
      { id: "trn11", text: "Bloodborne pathogen training current", priority: "high" as const },
      { id: "trn12", text: "Cultural competency training documented", priority: "medium" as const },
    ],
  },
  rights: {
    title: "Rights & Protections",
    icon: Heart,
    description: "Individual rights documentation and restriction protocols",
    items: [
      { id: "rts1", text: "Individual rights posted in accessible locations", priority: "critical" as const, oacReference: "OAC 5123-2-06" },
      { id: "rts2", text: "Rights acknowledgment signed annually by each individual", priority: "critical" as const },
      { id: "rts3", text: "Rights restrictions documented with HRC approval", priority: "critical" as const, oacReference: "OAC 5123-2-06" },
      { id: "rts4", text: "Behavior support plans use least restrictive interventions", priority: "critical" as const },
      { id: "rts5", text: "Physical intervention data tracked and reviewed", priority: "high" as const },
      { id: "rts6", text: "Grievance process explained and accessible to individuals", priority: "high" as const },
      { id: "rts7", text: "Privacy and confidentiality maintained in all settings", priority: "critical" as const },
      { id: "rts8", text: "Personal funds properly managed and documented", priority: "critical" as const },
    ],
  },
  isp: {
    title: "ISP & Service Documentation",
    icon: ClipboardCheck,
    description: "Individual Service Plan development and outcome tracking",
    items: [
      { id: "isp1", text: "ISP current (annual review within 365 days)", priority: "critical" as const, oacReference: "OAC 5123-2-03" },
      { id: "isp2", text: "ISP is person-centered with individual input documented", priority: "critical" as const, oacReference: "OAC 5123-2-03(A)" },
      { id: "isp3", text: "ISP outcomes are measurable and tracked", priority: "critical" as const, oacReference: "OAC 5123-2-03" },
      { id: "isp4", text: "ISP team meetings documented with attendance", priority: "high" as const },
      { id: "isp5", text: "Service notes completed contemporaneously", priority: "critical" as const, oacReference: "OAC 5123-9-33" },
      { id: "isp6", text: "Service documentation supports billing claims", priority: "critical" as const, oacReference: "OAC 5123-9-33" },
      { id: "isp7", text: "Progress notes show ISP goal progress", priority: "high" as const },
      { id: "isp8", text: "Significant events documented and addressed in ISP", priority: "high" as const },
      { id: "isp9", text: "Individual and family satisfaction feedback gathered", priority: "medium" as const, oacReference: "OAC 5123-2-03" },
    ],
  },
  incidents: {
    title: "Incident Management",
    icon: AlertTriangle,
    description: "MUI/UI reporting, investigation, and prevention",
    items: [
      { id: "inc1", text: "Immediate MUI notification completed within timeframes", priority: "critical" as const, oacReference: "OAC 5123-17-02" },
      { id: "inc2", text: "24-hour MUI reports submitted timely", priority: "critical" as const, oacReference: "OAC 5123-17-02" },
      { id: "inc3", text: "Investigation documentation complete and thorough", priority: "critical" as const },
      { id: "inc4", text: "Corrective actions documented and implemented", priority: "critical" as const },
      { id: "inc5", text: "Incident trending and analysis conducted quarterly", priority: "high" as const, oacReference: "OAC 5123-17-02(K)" },
      { id: "inc6", text: "Prevention plans developed from incident patterns", priority: "high" as const },
      { id: "inc7", text: "Staff debriefing after significant incidents", priority: "medium" as const },
      { id: "inc8", text: "Incident data reviewed with leadership team", priority: "high" as const },
    ],
  },
  health: {
    title: "Health & Safety",
    icon: Shield,
    description: "Medical, medication, and environmental safety requirements",
    items: [
      { id: "hlt1", text: "Medication administration records (MARs) current and accurate", priority: "critical" as const, oacReference: "OAC 5123-2-08(G)" },
      { id: "hlt2", text: "MAR audits conducted and documented regularly", priority: "high" as const, oacReference: "OAC 5123-2-08(G)" },
      { id: "hlt3", text: "Medication errors tracked and addressed", priority: "critical" as const },
      { id: "hlt4", text: "PRN medication protocols and documentation current", priority: "high" as const },
      { id: "hlt5", text: "Medical appointments documented and followed up", priority: "high" as const },
      { id: "hlt6", text: "Health care plans current for individuals with complex needs", priority: "critical" as const },
      { id: "hlt7", text: "Infection control procedures documented and followed", priority: "high" as const },
      { id: "hlt8", text: "Physical environment safe and accessible", priority: "critical" as const },
      { id: "hlt9", text: "Fire extinguishers inspected and documented", priority: "critical" as const },
      { id: "hlt10", text: "Smoke detectors and CO detectors functional", priority: "critical" as const },
    ],
  },
  quality: {
    title: "Quality Improvement",
    icon: Compass,
    description: "Continuous improvement processes and outcome measurement",
    items: [
      { id: "qlt1", text: "Quality improvement plan documented and current", priority: "high" as const, oacReference: "OAC 5123-2-02(D)" },
      { id: "qlt2", text: "Quality metrics defined and tracked", priority: "high" as const },
      { id: "qlt3", text: "Improvement actions documented with responsible parties", priority: "medium" as const },
      { id: "qlt4", text: "Satisfaction surveys conducted and analyzed", priority: "medium" as const },
      { id: "qlt5", text: "Leadership reviews quality data regularly", priority: "high" as const },
      { id: "qlt6", text: "Staff input gathered on process improvements", priority: "medium" as const },
      { id: "qlt7", text: "Best practices shared across programs", priority: "medium" as const },
    ],
  },
};

const priorityColors: Record<"critical" | "high" | "medium", string> = {
  critical: "bg-destructive/10 text-destructive border-destructive/30",
  high: "bg-warning/10 text-warning border-warning/30",
  medium: "bg-muted text-muted-foreground border-border",
};

const formsFaqs = [
  {
    question: "Where can I find the official DODD Compliance Review Tool (Form 004)?",
    answer: "Form 004 is available on the DODD Forms and Rules page at dodd.ohio.gov/forms-and-rules. This comprehensive tool is used by surveyors during certification reviews."
  },
  {
    question: "How often should I update my policy manual?",
    answer: "Per OAC 5123-2-02, policies must be reviewed at least annually. Document your review date and any updates made. Staff should sign acknowledgment forms after each update."
  },
  {
    question: "What background checks are required before hiring staff?",
    answer: "Before working with individuals, staff must have completed BCI/FBI criminal background checks and DODD Abuser Registry checks. Documentation must be on file before the staff member has any contact with individuals served."
  },
  {
    question: "What are the MUI reporting timeframes?",
    answer: "Immediate notification for Major Unusual Incidents must be made within 4 hours of discovery (2 hours for Category A incidents per 2025 updates). The 24-hour report must be submitted within 24 hours of the immediate notification."
  },
  {
    question: "How often must ISPs be reviewed?",
    answer: "Individual Service Plans must be reviewed and updated at least annually (within 365 days). However, ISPs should be updated sooner when there are significant changes in the individual's needs, preferences, or circumstances."
  },
  {
    question: "What training is required for medication administration?",
    answer: "Staff administering medications must complete DODD-approved medication administration training before providing this service. Competency must be demonstrated and documented, with ongoing supervision of medication practices."
  },
  {
    question: "How do I document rights restrictions properly?",
    answer: "Rights restrictions require Human Rights Committee (HRC) review and approval. Documentation must include the specific right being restricted, justification, less restrictive alternatives attempted, and a plan to restore the right. Per 2026 updates, quarterly reviews are now required."
  },
  {
    question: "What are the fire drill requirements?",
    answer: "Fire drills must be conducted and documented quarterly at minimum. Documentation should include the date, time, participants, evacuation time, and any issues identified. Staff should be trained on emergency evacuation procedures."
  },
  {
    question: "How should I prepare for a certification site visit?",
    answer: "Use the categorized checklists on this page to ensure all documentation is current and accessible. Review the Compliance Review Tool (Form 004), verify all staff training is current, and ensure policies have been reviewed within the past year."
  },
  {
    question: "What are the 2026 rule changes I should prepare for?",
    answer: "Key 2026 changes include: quarterly quality metrics reporting, mandatory EVV for real-time service documentation, annual MUI investigation training for investigators, standardized DSP competency assessments, and quarterly rights restriction reviews. Review the Administrative Rules tab for full details."
  }
];

export default function DODDFormsPage() {
  const [checkedItems, setCheckedItems] = useLocalStorage<Record<string, boolean>>("dodd-forms-checklist", {});
  const [activeCategory, setActiveCategory] = useState("governance");

  const toggleItem = (id: string) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const getCategory = (key: string): ChecklistCategory => {
    return categorizedChecklists[key];
  };

  const getCategoryProgress = (categoryKey: string) => {
    const items = categorizedChecklists[categoryKey]?.items || [];
    const completed = items.filter((item: ChecklistItemType) => checkedItems[item.id]).length;
    return { completed, total: items.length, percentage: items.length ? Math.round((completed / items.length) * 100) : 0 };
  };

  const getTotalProgress = () => {
    const allItems = Object.values(categorizedChecklists).flatMap(cat => cat.items) as ChecklistItemType[];
    const completed = allItems.filter((item: ChecklistItemType) => checkedItems[item.id]).length;
    return { completed, total: allItems.length, percentage: Math.round((completed / allItems.length) * 100) };
  };

  const printChecklist = (categoryKey: string) => {
    const category = categorizedChecklists[categoryKey as keyof typeof categorizedChecklists];
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${category.title} - Compliance Checklist</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; }
          h1 { color: #1a365d; border-bottom: 2px solid #1a365d; padding-bottom: 10px; }
          .item { display: flex; gap: 12px; padding: 8px 0; border-bottom: 1px solid #e2e8f0; }
          .checkbox { width: 18px; height: 18px; border: 2px solid #333; flex-shrink: 0; margin-top: 2px; }
          .text { flex: 1; }
          .oac { font-size: 11px; color: #667; margin-top: 2px; }
          .priority { font-size: 10px; padding: 2px 6px; border-radius: 3px; }
          .critical { background: #fee2e2; color: #991b1b; }
          .high { background: #fef3c7; color: #92400e; }
          .medium { background: #e5e7eb; color: #374151; }
          .header { display: flex; justify-content: space-between; margin-bottom: 20px; }
          .date { color: #667; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${category.title}</h1>
          <p class="date">Generated: ${new Date().toLocaleDateString()}</p>
        </div>
        <p>${category.description}</p>
        ${category.items.map(item => `
          <div class="item">
            <div class="checkbox"></div>
            <div class="text">
              ${item.text}
              ${item.oacReference ? `<div class="oac">${item.oacReference}</div>` : ""}
            </div>
            <span class="priority ${item.priority}">${item.priority}</span>
          </div>
        `).join("")}
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
  };

  const totalProgress = getTotalProgress();

  return (
    <Layout>
      <PageSEOConfig page="resources" />
      <ServiceSchema 
        name="DODD Forms & Compliance Resources" 
        description="Official Ohio DODD forms, compliance checklists, and certification resources for developmental disabilities providers"
        serviceType="Compliance Documentation"
      />
      <FAQSchema faqs={formsFaqs} />

      <div className="container max-w-6xl py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
            <FileText className="w-4 h-4" />
            Official Resources
          </div>
          <h1 className="text-xl sm:text-2xl md:text-4xl font-display font-bold text-foreground mb-3 whitespace-nowrap">
            DODD Forms & Resources
          </h1>
          <p className="text-xs sm:text-sm md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Access official Ohio DODD forms, use our categorized checklists based on Form 004, 
            and prepare for your certification review.
          </p>
        </div>

        {/* Overall Progress */}
        <Card className="mb-8 border-primary/20 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h3 className="font-semibold text-lg">Overall Compliance Progress</h3>
                <p className="text-muted-foreground text-sm">
                  {totalProgress.completed} of {totalProgress.total} items completed across all categories
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Progress value={totalProgress.percentage} className="w-48" />
                <span className="font-bold text-xl text-primary">{totalProgress.percentage}%</span>
                <DODDChecklistPDFExport 
                  categories={categorizedChecklists}
                  checkedItems={checkedItems}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="live-forms" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="live-forms" className="gap-2">
              <Globe className="w-4 h-4" />
              <span className="hidden sm:inline">Live</span> Forms
            </TabsTrigger>
            <TabsTrigger value="forms" className="gap-2">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Quick</span> Links
            </TabsTrigger>
            <TabsTrigger value="checklists" className="gap-2">
              <ClipboardCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Categorized</span> Checklists
            </TabsTrigger>
            <TabsTrigger value="billing" className="gap-2">
              <DollarSign className="w-4 h-4" />
              Billing
            </TabsTrigger>
            <TabsTrigger value="rules" className="gap-2">
              <Scale className="w-4 h-4" />
              <span className="hidden sm:inline">Admin</span> Rules
            </TabsTrigger>
          </TabsList>

          {/* Live Scraped Forms Tab */}
          <TabsContent value="live-forms">
            <ScrapedDODDForms />
          </TabsContent>

          {/* Official Forms Tab */}
          <TabsContent value="forms" className="space-y-6">
            <div className="grid gap-6">
              {Object.entries(doddForms).map(([category, forms]) => (
                <Card key={category}>
                  <CardHeader>
                    <CardTitle className="text-lg capitalize">{category.replace(/([A-Z])/g, " $1").trim()}</CardTitle>
                    <CardDescription>
                      {forms.length} forms available
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {forms.map((form) => (
                        <a
                          key={form.id}
                          href={form.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors group"
                        >
                          <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium text-foreground">{form.name}</h4>
                              {form.critical && (
                                <Badge variant="destructive" className="text-xs">Critical</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{form.description}</p>
                            <span className="text-xs text-accent">{form.category}</span>
                          </div>
                          <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary flex-shrink-0 mt-1" />
                        </a>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Quick Access */}
            <Card className="bg-accent/5 border-accent/20">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <BookOpen className="w-8 h-8 text-accent flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="font-semibold">Access All DODD Forms</h3>
                    <p className="text-sm text-muted-foreground">
                      Visit the official DODD website for the complete forms library
                    </p>
                  </div>
                  <Button asChild>
                    <a href="https://dodd.ohio.gov/forms-and-rules" target="_blank" rel="noopener noreferrer">
                      Visit DODD Forms Page
                      <ExternalLink className="w-4 h-4 ml-2" />
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Categorized Checklists Tab */}
          <TabsContent value="checklists" className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              {/* Category Navigation */}
              <div className="space-y-2">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-3">
                  Categories
                </h3>
                {Object.keys(categorizedChecklists).map((key) => {
                  const category = categorizedChecklists[key];
                  const Icon = category.icon;
                  const progress = getCategoryProgress(key);
                  const isActive = activeCategory === key;
                  
                  return (
                    <button
                      key={key}
                      onClick={() => setActiveCategory(key)}
                      className={cn(
                        "w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors",
                        isActive 
                          ? "bg-primary text-primary-foreground" 
                          : "bg-card border hover:bg-muted/50"
                      )}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate" title={category.title}>{category.title}</div>
                        <div className={cn(
                          "text-xs",
                          isActive ? "text-primary-foreground/70" : "text-muted-foreground"
                        )}>
                          {progress.completed}/{progress.total} complete
                        </div>
                      </div>
                      <div className={cn(
                        "text-xs font-bold",
                        isActive ? "text-primary-foreground" : "text-primary"
                      )}>
                        {progress.percentage}%
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Checklist Content */}
              <div className="md:col-span-2">
                {Object.entries(categorizedChecklists).map(([key, category]) => {
                  if (key !== activeCategory) return null;
                  const Icon = category.icon;
                  const progress = getCategoryProgress(key);

                  return (
                    <Card key={key}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10 text-primary">
                              <Icon className="w-6 h-6" />
                            </div>
                            <div>
                              <CardTitle>{category.title}</CardTitle>
                              <CardDescription>{category.description}</CardDescription>
                            </div>
                          </div>
                          <Button variant="outline" size="sm" onClick={() => printChecklist(key)}>
                            <Printer className="w-4 h-4 mr-2" />
                            Print
                          </Button>
                        </div>
                        <div className="flex items-center gap-3 mt-4">
                          <Progress value={progress.percentage} className="flex-1" />
                          <span className="text-sm font-medium">{progress.percentage}%</span>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {category.items.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => toggleItem(item.id)}
                            className={cn(
                              "flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors",
                              checkedItems[item.id] 
                                ? "bg-primary/5 border-primary/20" 
                                : "bg-card hover:bg-muted/50"
                            )}
                          >
                            <Checkbox
                              checked={checkedItems[item.id] || false}
                              onCheckedChange={() => toggleItem(item.id)}
                              className="mt-0.5"
                            />
                            <div className="flex-1 min-w-0">
                              <p className={cn(
                                "text-sm font-medium",
                                checkedItems[item.id] && "line-through text-muted-foreground"
                              )}>
                                {item.text}
                              </p>
                              {item.oacReference && (
                                <a
                                  href={`https://codes.ohio.gov/ohio-administrative-code/rule-${item.oacReference.replace("OAC ", "").replace(/\(.*\)/, "")}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs text-accent hover:underline mt-1"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {item.oacReference}
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                            <Badge
                              variant="outline"
                              className={cn("text-xs capitalize flex-shrink-0", priorityColors[item.priority])}
                            >
                              {item.priority}
                            </Badge>
                          </div>
                        ))}
                        
                        {/* Example Section for this category */}
                        <div className="mt-6 pt-4 border-t">
                          <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-accent" />
                            Real-World Examples
                          </h4>
                          <div className="bg-accent/5 rounded-lg p-4 text-sm text-muted-foreground">
                            <p className="mb-2">
                              <strong>Tip:</strong> Visit the <span className="text-primary font-medium">Live Forms</span> tab to see completed form examples with realistic scenarios and pro tips for each category.
                            </p>
                            <p>
                              These examples show how to properly complete documentation for audit readiness.
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </TabsContent>

          {/* Billing Tab */}
          <TabsContent value="billing">
            <BillingResourcesSection />
          </TabsContent>

          {/* Administrative Rules Tab */}
          <TabsContent value="rules">
            <AdminRulesSection />
          </TabsContent>
        </Tabs>

        {/* FAQ Section */}
        <FAQSectionWithToggle faqs={formsFaqs} />
      </div>
    </Layout>
  );
}

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IframeLinkViewer } from "@/components/IframeLinkViewer";
import { 
  FileText, 
  ExternalLink, 
  RefreshCw, 
  Search,
  AlertTriangle,
  Shield,
  Users,
  DollarSign,
  ClipboardCheck,
  Heart,
  Truck,
  Award,
  Building2,
  Filter,
  Eye,
  ChevronDown,
  CheckCircle2,
  Lightbulb,
  FileDown,
  X,
  Maximize2,
  Bookmark,
  BookmarkCheck,
  Download
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { FormExamplesPDFExport } from "@/components/FormExamplesPDFExport";
import { useFormBookmarks } from "@/hooks/useFormBookmarks";
import { FormBookmarksPanel } from "@/components/FormBookmarksPanel";

interface ScrapedForm {
  id: string;
  name: string;
  description: string;
  url: string;
  category: string;
  form_number: string | null;
  critical: boolean;
}

interface ScrapedData {
  forms: ScrapedForm[];
  rawMarkdown?: string;
  links?: string[];
}

interface FormExample {
  title: string;
  scenario: string;
  keyFields: { field: string; value: string }[];
  tips: string[];
}

// Example completed forms for each category
const categoryExamples: Record<string, FormExample[]> = {
  "Provider Certification": [
    {
      title: "Form 004 - Agency Compliance Review",
      scenario: "Annual certification review for Sunshine Care Services, a residential provider serving 12 individuals.",
      keyFields: [
        { field: "Agency Name", value: "Sunshine Care Services, LLC" },
        { field: "Provider Number", value: "88-12345" },
        { field: "Review Date", value: "03/15/2024" },
        { field: "Services Certified", value: "Homemaker Personal Care, Adult Day Support" },
        { field: "Individuals Served", value: "12" },
        { field: "Total Staff", value: "8 DSPs, 2 Supervisors" },
      ],
      tips: [
        "Ensure all policies are reviewed and signed within 12 months",
        "Have organizational chart ready showing all positions",
        "Prepare personnel files with current background checks",
      ],
    },
    {
      title: "New Provider Application",
      scenario: "Maria Rodriguez applying as an Independent Provider for Homemaker Personal Care.",
      keyFields: [
        { field: "Applicant Name", value: "Maria Rodriguez" },
        { field: "Provider Type", value: "Independent Provider" },
        { field: "Service Requested", value: "Homemaker Personal Care" },
        { field: "County", value: "Franklin" },
        { field: "NPI Number", value: "1234567890" },
        { field: "Start Date Requested", value: "04/01/2024" },
      ],
      tips: [
        "Complete BCI/FBI background check before submitting",
        "Attach proof of liability insurance ($1M minimum)",
        "Include CPR/First Aid certification copies",
      ],
    },
  ],
  "Incident Reporting": [
    {
      title: "MUI Immediate Notification - Fall with Injury",
      scenario: "John Smith, age 45, fell while transferring from wheelchair, resulting in a laceration requiring stitches.",
      keyFields: [
        { field: "Individual Name", value: "John Smith" },
        { field: "Date/Time of Incident", value: "02/20/2024 at 3:45 PM" },
        { field: "MUI Category", value: "Significant Injury" },
        { field: "Location", value: "Residential home - bathroom" },
        { field: "Immediate Actions", value: "First aid applied, 911 called, transported to ER" },
        { field: "Notification Time", value: "4:15 PM (within 30 minutes)" },
      ],
      tips: [
        "Notify within 4 hours for most MUIs, immediately for deaths",
        "Preserve the scene for investigation if needed",
        "Document exact words of individual if able to communicate",
      ],
    },
    {
      title: "UI Documentation - Medication Refusal",
      scenario: "Sarah Johnson refused morning medications for 3 consecutive days, requiring documentation and follow-up.",
      keyFields: [
        { field: "Individual Name", value: "Sarah Johnson" },
        { field: "Incident Type", value: "Unusual Incident - Medication Refusal" },
        { field: "Dates of Refusal", value: "02/18, 02/19, 02/20/2024" },
        { field: "Medications Refused", value: "Metformin 500mg, Lisinopril 10mg" },
        { field: "Follow-up Action", value: "Physician notified, ISP team meeting scheduled" },
        { field: "Individual's Reason", value: "States medications make her feel nauseous" },
      ],
      tips: [
        "Document individual's stated reason for refusal",
        "Notify healthcare provider after pattern emerges",
        "Consider ISP amendment for medication administration approach",
      ],
    },
  ],
  "Staff Compliance": [
    {
      title: "New Hire Background Check Submission",
      scenario: "Processing background check for new DSP hire before start date.",
      keyFields: [
        { field: "Employee Name", value: "David Thompson" },
        { field: "Position", value: "Direct Support Professional" },
        { field: "SSN (Last 4)", value: "XXXX-XX-5678" },
        { field: "BCI Request Date", value: "02/01/2024" },
        { field: "FBI Request Date", value: "02/01/2024" },
        { field: "Results Received", value: "02/08/2024 - No disqualifying offenses" },
      ],
      tips: [
        "Submit BCI/FBI requests at least 2 weeks before start date",
        "Staff cannot work with individuals until results received",
        "Document in personnel file immediately upon receipt",
      ],
    },
    {
      title: "Staff Training Log - Annual Requirements",
      scenario: "Tracking annual training completions for DSP to maintain compliance.",
      keyFields: [
        { field: "Staff Name", value: "Jennifer Williams" },
        { field: "CPR Certification", value: "Completed 01/15/2024 - Expires 01/15/2026" },
        { field: "First Aid", value: "Completed 01/15/2024 - Expires 01/15/2026" },
        { field: "Medication Admin", value: "Completed 12/10/2023 - Annual" },
        { field: "Rights & Dignity", value: "Completed 02/05/2024 - Annual" },
        { field: "MUI Reporting", value: "Completed 02/05/2024 - Annual" },
      ],
      tips: [
        "Track expiration dates 60 days in advance",
        "CPR/First Aid must be from approved providers",
        "Individual-specific training required for each person served",
      ],
    },
  ],
  "ISP Documentation": [
    {
      title: "ISP Goal - Community Integration",
      scenario: "Developing a measurable goal for Robert Chen to increase community participation.",
      keyFields: [
        { field: "Individual", value: "Robert Chen" },
        { field: "Life Area", value: "Community Integration" },
        { field: "Goal Statement", value: "Robert will participate in 2 community activities of his choice per week" },
        { field: "Baseline", value: "Currently participates in 1 activity every 2 weeks" },
        { field: "Target Date", value: "6 months from ISP date" },
        { field: "Measurement", value: "Activity log documenting date, activity, and Robert's satisfaction" },
      ],
      tips: [
        "Goals must be person-centered with individual input",
        "Include specific, measurable outcomes",
        "Document progress notes at least monthly",
      ],
    },
    {
      title: "ISP Team Meeting Documentation",
      scenario: "Annual ISP meeting for Emily Davis with all team members present.",
      keyFields: [
        { field: "Individual", value: "Emily Davis" },
        { field: "Meeting Date", value: "02/28/2024" },
        { field: "Attendees", value: "Emily, mother Carol, SSA Jane, DSP Mark, Provider Rep Sarah" },
        { field: "Topics Discussed", value: "Goal progress, new employment interest, medication change" },
        { field: "Decisions Made", value: "Add vocational goal, update health care plan" },
        { field: "Next Review", value: "08/28/2024 (6-month check-in)" },
      ],
      tips: [
        "Individual must be present and actively involved",
        "Document all attendees with signatures",
        "Send meeting summary to all team members within 7 days",
      ],
    },
  ],
  "Rights Protection": [
    {
      title: "HRC Request - Diet Restriction",
      scenario: "Requesting HRC approval for modified diet due to choking risk.",
      keyFields: [
        { field: "Individual", value: "Michael Brown" },
        { field: "Right Being Modified", value: "Freedom to choose foods" },
        { field: "Restriction Requested", value: "Mechanical soft diet with thickened liquids" },
        { field: "Medical Justification", value: "Speech pathology swallow study dated 01/15/2024" },
        { field: "Least Restrictive Alternatives Tried", value: "Verbal cues, eating slowly - choking episodes continued" },
        { field: "Review Date", value: "Every 6 months per HRC" },
      ],
      tips: [
        "Always include medical documentation",
        "Document alternatives tried before restriction",
        "Set automatic review dates - restrictions are not permanent",
      ],
    },
    {
      title: "Rights Acknowledgment Form",
      scenario: "Annual review of rights with individual and documentation of understanding.",
      keyFields: [
        { field: "Individual", value: "Lisa Anderson" },
        { field: "Review Date", value: "02/15/2024" },
        { field: "Rights Reviewed", value: "Privacy, dignity, choice, freedom from abuse, participation in ISP" },
        { field: "Format Used", value: "Plain language document with pictures" },
        { field: "Individual's Questions", value: "Asked about overnight visitors - explained policy" },
        { field: "Signature", value: "Lisa signed; guardian co-signed" },
      ],
      tips: [
        "Use accessible formats based on individual needs",
        "Answer all questions before obtaining signature",
        "Complete annually and when significant changes occur",
      ],
    },
  ],
  "Billing & Reimbursement": [
    {
      title: "Service Documentation - Homemaker Personal Care",
      scenario: "Daily documentation for 4 hours of HPC services provided.",
      keyFields: [
        { field: "Individual", value: "Patricia Moore" },
        { field: "Service Date", value: "02/20/2024" },
        { field: "Service Code", value: "T2021 - Homemaker Personal Care" },
        { field: "Units", value: "16 (4 hours x 4 units/hour)" },
        { field: "Activities", value: "Meal prep, bathing assistance, medication reminders" },
        { field: "ISP Goal Addressed", value: "Maintain independence in daily living activities" },
      ],
      tips: [
        "Document services on same day they're provided",
        "Link activities to specific ISP goals",
        "EVV check-in/out times must match documented hours",
      ],
    },
    {
      title: "EVV Documentation Example",
      scenario: "Proper EVV entry for a community-based service visit.",
      keyFields: [
        { field: "Individual", value: "James Wilson" },
        { field: "Service", value: "Adult Day Support" },
        { field: "EVV Clock In", value: "9:02 AM - GPS verified at community center" },
        { field: "EVV Clock Out", value: "3:05 PM - GPS verified" },
        { field: "Total Time", value: "6 hours 3 minutes (billed for 6 hours)" },
        { field: "Exception Note", value: "3 minutes late due to traffic - no adjustment needed" },
      ],
      tips: [
        "Use mobile EVV app at actual service location",
        "Document reason for any manual time entries",
        "Check GPS is enabled on device before visits",
      ],
    },
  ],
  "Health & Safety": [
    {
      title: "Medication Administration Record (MAR)",
      scenario: "Weekly MAR for individual with multiple daily medications.",
      keyFields: [
        { field: "Individual", value: "Dorothy Taylor" },
        { field: "Week of", value: "February 19-25, 2024" },
        { field: "Morning Meds", value: "Metformin 500mg, Lisinopril 10mg, Aspirin 81mg - 8:00 AM" },
        { field: "Evening Meds", value: "Metformin 500mg, Atorvastatin 20mg - 6:00 PM" },
        { field: "PRN Given", value: "Tylenol 650mg on 02/21 for headache - effective" },
        { field: "Staff Initials", value: "JW (morning), MT (evening)" },
      ],
      tips: [
        "Initial each medication at time of administration",
        "Document PRN medications with reason and outcome",
        "Report patterns of PRN use to healthcare provider",
      ],
    },
    {
      title: "Fire Drill Log",
      scenario: "Quarterly fire drill documentation for residential setting.",
      keyFields: [
        { field: "Location", value: "123 Main Street Group Home" },
        { field: "Drill Date/Time", value: "02/15/2024 at 2:30 PM" },
        { field: "Individuals Present", value: "4 of 4 residents" },
        { field: "Evacuation Time", value: "2 minutes 45 seconds" },
        { field: "Issues Identified", value: "Bedroom door stuck briefly - maintenance notified" },
        { field: "Staff Conducting", value: "Supervisor Jane Smith" },
      ],
      tips: [
        "Conduct drills at varying times (day, evening, overnight)",
        "Document actual evacuation time for each drill",
        "Address any issues immediately and document resolution",
      ],
    },
  ],
  "Quality Improvement": [
    {
      title: "QI Plan - Reducing Medication Errors",
      scenario: "Quarterly QI initiative targeting medication administration accuracy.",
      keyFields: [
        { field: "Focus Area", value: "Medication Administration" },
        { field: "Baseline", value: "3 medication errors per month (Q4 2023)" },
        { field: "Goal", value: "Reduce to 1 or fewer errors per month" },
        { field: "Interventions", value: "Enhanced training, double-check system, MAR audits" },
        { field: "Responsible Party", value: "Nursing Supervisor" },
        { field: "Review Date", value: "Quarterly - next review 03/31/2024" },
      ],
      tips: [
        "Use data to identify patterns and root causes",
        "Assign specific person responsible for each action",
        "Review progress at regular intervals",
      ],
    },
  ],
};

const categoryIcons: Record<string, typeof FileText> = {
  "Provider Certification": Building2,
  "Incident Reporting": AlertTriangle,
  "Staff Compliance": Users,
  "ISP Documentation": ClipboardCheck,
  "Rights Protection": Heart,
  "Billing & Reimbursement": DollarSign,
  "Health & Safety": Shield,
  "Transportation": Truck,
  "Quality Improvement": Award,
  "General": FileText,
};

const categoryColors: Record<string, string> = {
  "Provider Certification": "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30",
  "Incident Reporting": "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30",
  "Staff Compliance": "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30",
  "ISP Documentation": "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/30",
  "Rights Protection": "bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/30",
  "Billing & Reimbursement": "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
  "Health & Safety": "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/30",
  "Transportation": "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
  "Quality Improvement": "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/30",
  "General": "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/30",
};

// Curated list of official DODD forms for providers - always available as baseline
const curatedForms: ScrapedForm[] = [
  // Provider Certification
  { id: "f-001", name: "Agency Provider Compliance Review Tool (Form 004)", description: "Comprehensive certification compliance checklist used by DODD surveyors during provider reviews", url: "https://dodd.ohio.gov/compliance/Office+of+Compliance/Provider-Resources", category: "Provider Certification", form_number: "004", critical: true },
  { id: "f-002", name: "Independent Provider Compliance Review Tool", description: "Compliance checklist for independent providers during certification reviews", url: "https://dodd.ohio.gov/compliance/Office+of+Compliance/Provider-Resources", category: "Provider Certification", form_number: null, critical: true },
  { id: "f-003", name: "Provider Application - Agency", description: "Initial application for becoming a certified DODD agency provider", url: "https://dodd.ohio.gov/providers/provider-certification", category: "Provider Certification", form_number: null, critical: true },
  { id: "f-004", name: "Provider Application - Independent", description: "Initial application for becoming a certified DODD independent provider", url: "https://dodd.ohio.gov/providers/provider-certification", category: "Provider Certification", form_number: null, critical: true },
  { id: "f-005", name: "Provider Certification Renewal", description: "Annual certification renewal application and documentation", url: "https://dodd.ohio.gov/providers/provider-certification", category: "Provider Certification", form_number: null, critical: true },
  { id: "f-006", name: "Required Documents Checklist", description: "Complete list of documents required for provider certification", url: "https://dodd.ohio.gov/compliance/Office+of+Compliance/Provider-Resources", category: "Provider Certification", form_number: null, critical: true },
  
  // Incident Reporting
  { id: "f-010", name: "MUI Immediate Notification Form", description: "Form for immediate notification of Major Unusual Incidents within required timeframes", url: "https://dodd.ohio.gov/about-us/incident-tracking", category: "Incident Reporting", form_number: null, critical: true },
  { id: "f-011", name: "MUI 24-Hour Report Form", description: "Detailed report form due within 24 hours of MUI notification", url: "https://dodd.ohio.gov/about-us/incident-tracking", category: "Incident Reporting", form_number: null, critical: true },
  { id: "f-012", name: "UI Documentation Form", description: "Documentation form for Unusual Incidents requiring tracking", url: "https://dodd.ohio.gov/about-us/incident-tracking", category: "Incident Reporting", form_number: null, critical: false },
  { id: "f-013", name: "Incident Investigation Template", description: "Template for conducting and documenting MUI/UI investigations", url: "https://dodd.ohio.gov/about-us/incident-tracking", category: "Incident Reporting", form_number: null, critical: true },
  { id: "f-014", name: "MUI Quarterly Trend Analysis Template", description: "Template for analyzing incident trends and patterns", url: "https://dodd.ohio.gov/about-us/incident-tracking", category: "Incident Reporting", form_number: null, critical: false },
  
  // Staff Compliance
  { id: "f-020", name: "BCI/FBI Background Check Request", description: "Criminal background check request form - required before hire", url: "https://www.ohioattorneygeneral.gov/Business/Services-for-Business/WebCheck", category: "Staff Compliance", form_number: null, critical: true },
  { id: "f-021", name: "DODD Abuser Registry Check Request", description: "Registry check form - must be completed before staff work with individuals", url: "https://dodd.ohio.gov/about-us/resources/abuser-registry", category: "Staff Compliance", form_number: null, critical: true },
  { id: "f-022", name: "Staff Training Documentation Log", description: "Log template for tracking required training completions by staff", url: "https://dodd.ohio.gov/providers/provider-certification", category: "Staff Compliance", form_number: null, critical: false },
  { id: "f-023", name: "New Employee Orientation Checklist", description: "Checklist ensuring all orientation requirements are completed", url: "https://dodd.ohio.gov/providers/provider-certification", category: "Staff Compliance", form_number: null, critical: true },
  { id: "f-024", name: "Individual-Specific Training Documentation", description: "Form documenting staff training on individual-specific needs and plans", url: "https://dodd.ohio.gov/providers/provider-certification", category: "Staff Compliance", form_number: null, critical: true },
  
  // ISP Documentation
  { id: "f-030", name: "Individual Service Plan (ISP) Template", description: "Person-centered ISP development template per OAC 5123-2-03", url: "https://dodd.ohio.gov/about-us/resources/individual-service-plan", category: "ISP Documentation", form_number: null, critical: true },
  { id: "f-031", name: "ISP Review Checklist", description: "Checklist to ensure ISP completeness and compliance before team meetings", url: "https://dodd.ohio.gov/about-us/resources", category: "ISP Documentation", form_number: null, critical: false },
  { id: "f-032", name: "ISP Outcomes Tracking Form", description: "Form for documenting progress toward ISP goals and outcomes", url: "https://dodd.ohio.gov/about-us/resources", category: "ISP Documentation", form_number: null, critical: false },
  { id: "f-033", name: "ISP Team Meeting Agenda Template", description: "Agenda template for person-centered ISP team meetings", url: "https://dodd.ohio.gov/about-us/resources", category: "ISP Documentation", form_number: null, critical: false },
  
  // Rights Protection
  { id: "f-040", name: "Human Rights Committee Request Form", description: "Form to submit rights restriction requests to HRC for review", url: "https://dodd.ohio.gov/about-us/resources", category: "Rights Protection", form_number: null, critical: true },
  { id: "f-041", name: "Rights Restriction Documentation Form", description: "Documentation form for any individual rights limitations with justification", url: "https://dodd.ohio.gov/about-us/resources", category: "Rights Protection", form_number: null, critical: true },
  { id: "f-042", name: "Behavior Support Plan (BSP) Template", description: "Person-centered behavior support documentation using least restrictive interventions", url: "https://dodd.ohio.gov/about-us/resources", category: "Rights Protection", form_number: null, critical: true },
  { id: "f-043", name: "Individual Rights Acknowledgment Form", description: "Annual form for individuals to acknowledge understanding of their rights", url: "https://dodd.ohio.gov/about-us/resources", category: "Rights Protection", form_number: null, critical: true },
  
  // Billing & Reimbursement  
  { id: "f-050", name: "Service Documentation Template", description: "Template for documenting billable services meeting OAC 5123-9-33 requirements", url: "https://dodd.ohio.gov/providers/waiver-reimbursement", category: "Billing & Reimbursement", form_number: null, critical: true },
  { id: "f-051", name: "EVV Documentation Guide", description: "Electronic Visit Verification requirements and documentation guide", url: "https://dodd.ohio.gov/providers/waiver-reimbursement", category: "Billing & Reimbursement", form_number: null, critical: true },
  { id: "f-052", name: "Waiver Enrollment Forms", description: "Enrollment forms for IO, Level One, and SELF waivers", url: "https://dodd.ohio.gov/individuals-families/for-individuals", category: "Billing & Reimbursement", form_number: null, critical: false },
  { id: "f-053", name: "Prior Authorization Request Form", description: "Form for requesting prior authorization for waiver services", url: "https://dodd.ohio.gov/providers/waiver-reimbursement", category: "Billing & Reimbursement", form_number: null, critical: false },
  
  // Health & Safety
  { id: "f-060", name: "Medication Administration Record (MAR) Template", description: "Template for accurate medication administration documentation per OAC 5123-2-08", url: "https://dodd.ohio.gov/about-us/resources", category: "Health & Safety", form_number: null, critical: true },
  { id: "f-061", name: "Health Care Plan Template", description: "Template for documenting health care needs and protocols", url: "https://dodd.ohio.gov/about-us/resources", category: "Health & Safety", form_number: null, critical: true },
  { id: "f-062", name: "Emergency Evacuation Drill Log", description: "Log for documenting quarterly fire drills and evacuation procedures", url: "https://dodd.ohio.gov/about-us/resources", category: "Health & Safety", form_number: null, critical: true },
  { id: "f-063", name: "Medication Error Report Form", description: "Form for documenting and analyzing medication errors", url: "https://dodd.ohio.gov/about-us/resources", category: "Health & Safety", form_number: null, critical: true },
  { id: "f-064", name: "PRN Medication Protocol Form", description: "Documentation form for PRN medication administration and outcomes", url: "https://dodd.ohio.gov/about-us/resources", category: "Health & Safety", form_number: null, critical: false },
  
  // Quality Improvement
  { id: "f-070", name: "Quality Improvement Plan Template", description: "Template for documenting QI plan per OAC 5123-2-02(D)", url: "https://dodd.ohio.gov/about-us/resources", category: "Quality Improvement", form_number: null, critical: false },
  { id: "f-071", name: "Satisfaction Survey Template", description: "Survey template for gathering individual and family feedback", url: "https://dodd.ohio.gov/about-us/resources", category: "Quality Improvement", form_number: null, critical: false },
  { id: "f-072", name: "Rule Waiver Request Form", description: "Form for requesting waivers from specific DODD rules", url: "https://dodd.ohio.gov/compliance/Office+of+Compliance/compliance-resources/all-compliance-resources/Rule-Waiver-Request-Form", category: "Quality Improvement", form_number: null, critical: false },
];

// Form Example Card Component
function FormExampleCard({ example }: { example: FormExample }) {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="border rounded-lg bg-accent/5 border-accent/20">
      <CollapsibleTrigger className="flex items-center justify-between w-full p-4 text-left hover:bg-accent/10 transition-colors">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-accent/20 text-accent">
            <Eye className="w-4 h-4" />
          </div>
          <div>
            <h5 className="font-medium text-sm">{example.title}</h5>
            <p className="text-xs text-muted-foreground line-clamp-1">{example.scenario}</p>
          </div>
        </div>
        <ChevronDown className={cn("w-4 h-4 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
      </CollapsibleTrigger>
      <CollapsibleContent className="px-4 pb-4">
        <div className="space-y-4 pt-2 border-t">
          {/* Scenario */}
          <div className="mt-3">
            <p className="text-sm text-muted-foreground italic">{example.scenario}</p>
          </div>
          
          {/* Key Fields */}
          <div>
            <h6 className="text-xs font-semibold uppercase text-muted-foreground mb-2 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Sample Field Entries
            </h6>
            <div className="grid gap-1.5">
              {example.keyFields.map((field, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm">
                  <span className="font-medium text-muted-foreground min-w-[140px]">{field.field}:</span>
                  <span className="text-foreground">{field.value}</span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Tips */}
          <div className="bg-primary/5 rounded-lg p-3 border border-primary/10">
            <h6 className="text-xs font-semibold uppercase text-primary mb-2 flex items-center gap-1">
              <Lightbulb className="w-3 h-3" />
              Pro Tips
            </h6>
            <ul className="space-y-1">
              {example.tips.map((tip, idx) => (
                <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function ScrapedDODDForms() {
  const [forms, setForms] = useState<ScrapedForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastScraped, setLastScraped] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showCriticalOnly, setShowCriticalOnly] = useState(false);
  const [selectedForm, setSelectedForm] = useState<ScrapedForm | null>(null);
  const [iframeDialogOpen, setIframeDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("library");
  
  const { bookmarks, isBookmarked, toggleBookmark, removeBookmark } = useFormBookmarks();

  const handleViewForm = (form: ScrapedForm) => {
    setSelectedForm(form);
    setIframeDialogOpen(true);
  };

  const handleDownload = (form: ScrapedForm) => {
    const link = document.createElement("a");
    link.href = form.url;
    link.download = form.name.replace(/[^a-zA-Z0-9]/g, "_") + ".pdf";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Download started", { description: form.name });
  };

  const handleBookmarkToggle = (form: ScrapedForm) => {
    toggleBookmark({
      id: form.id,
      name: form.name,
      url: form.url,
      category: form.category,
    });
    if (isBookmarked(form.id)) {
      toast.info("Bookmark removed");
    } else {
      toast.success("Form bookmarked", { description: "Access it quickly from the Bookmarks tab" });
    }
  };

  // Fetch scraped forms from database, fall back to curated forms
  const fetchForms = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("dodd_content")
        .select("*")
        .eq("category", "provider_forms")
        .single();

      if (error && error.code !== "PGRST116") {
        console.error("Error fetching forms:", error);
        // Use curated forms as fallback
        setForms(curatedForms);
        return;
      }

      if (data) {
        const content = JSON.parse(data.content) as ScrapedData;
        const scrapedForms = content.forms || [];
        // If scraped forms exist, merge with curated; otherwise use curated
        setForms(scrapedForms.length > 0 ? scrapedForms : curatedForms);
        setLastScraped(data.last_scraped);
      } else {
        // No data in database, use curated forms
        setForms(curatedForms);
      }
    } catch (err) {
      console.error("Error parsing forms data:", err);
      setForms(curatedForms);
    } finally {
      setLoading(false);
    }
  };

  // Sync forms from DODD website
  const handleSync = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke("scrape-dodd-forms");

      if (error) {
        toast.error("Failed to sync forms", {
          description: error.message,
        });
        return;
      }

      if (data?.success) {
        toast.success("Forms synced successfully", {
          description: `Found ${data.formsFound} forms from DODD website`,
        });
        setForms(data.forms || []);
        setLastScraped(data.lastScraped);
      } else {
        toast.error("Sync failed", {
          description: data?.error || "Unknown error occurred",
        });
      }
    } catch (err) {
      console.error("Error syncing forms:", err);
      toast.error("Failed to sync forms");
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    fetchForms();
  }, []);

  // Filter forms
  const filteredForms = forms.filter((form) => {
    const matchesSearch = 
      form.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      form.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (form.form_number && form.form_number.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = !selectedCategory || form.category === selectedCategory;
    const matchesCritical = !showCriticalOnly || form.critical;

    return matchesSearch && matchesCategory && matchesCritical;
  });

  // Group forms by category
  const groupedForms = filteredForms.reduce((acc, form) => {
    const category = form.category || "General";
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(form);
    return acc;
  }, {} as Record<string, ScrapedForm[]>);

  const categories = [...new Set(forms.map(f => f.category))].sort();
  const criticalCount = forms.filter(f => f.critical).length;

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Sync */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Live DODD Forms Library
              </h3>
              <p className="text-muted-foreground text-sm">
                {forms.length} forms scraped from official DODD website
                {lastScraped && (
                  <span className="ml-2 text-xs">
                    • Last synced: {new Date(lastScraped).toLocaleDateString()}
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="bg-destructive/10 text-destructive">
                {criticalCount} Critical
              </Badge>
              <FormExamplesPDFExport examples={categoryExamples} />
              <Button 
                onClick={handleSync} 
                disabled={syncing}
                size="sm"
                className="gap-2"
              >
                <RefreshCw className={cn("w-4 h-4", syncing && "animate-spin")} />
                {syncing ? "Syncing..." : "Sync from DODD"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs for Library vs Bookmarks */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="library" className="gap-2">
            <FileText className="w-4 h-4" />
            Forms Library
          </TabsTrigger>
          <TabsTrigger value="bookmarks" className="gap-2">
            <Bookmark className="w-4 h-4" />
            My Bookmarks
            {bookmarks.length > 0 && (
              <Badge variant="secondary" className="ml-1">{bookmarks.length}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bookmarks" className="mt-6">
          <FormBookmarksPanel bookmarks={bookmarks} onRemove={removeBookmark} />
        </TabsContent>

        <TabsContent value="library" className="mt-6 space-y-6">
          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search forms by name, number, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={showCriticalOnly ? "default" : "outline"}
                size="sm"
                onClick={() => setShowCriticalOnly(!showCriticalOnly)}
                className="gap-2"
              >
                <AlertTriangle className="w-4 h-4" />
                Critical Only
              </Button>
              <Button
                variant={selectedCategory === null ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(null)}
              >
                <Filter className="w-4 h-4 mr-2" />
                All Categories
              </Button>
            </div>
          </div>

          {/* Category Filter Pills */}
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const Icon = categoryIcons[cat] || FileText;
                const count = forms.filter(f => f.category === cat).length;
                return (
                  <Button
                    key={cat}
                    variant={selectedCategory === cat ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                    className="gap-2"
                  >
                    <Icon className="w-4 h-4" />
                    {cat} ({count})
                  </Button>
                );
              })}
            </div>
          )}

      {/* Forms Grid by Category */}
      {Object.keys(groupedForms).length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">No Forms Found</h3>
            <p className="text-muted-foreground mb-4">
              {forms.length === 0 
                ? "Click 'Sync from DODD' to fetch the latest forms from the official website."
                : "No forms match your current filters."}
            </p>
            {forms.length === 0 && (
              <Button onClick={handleSync} disabled={syncing}>
                <RefreshCw className={cn("w-4 h-4 mr-2", syncing && "animate-spin")} />
                Sync Forms Now
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Accordion type="multiple" defaultValue={[]} className="space-y-4">
          {Object.entries(groupedForms).map(([category, categoryForms]) => {
            const Icon = categoryIcons[category] || FileText;
            const colorClass = categoryColors[category] || categoryColors.General;
            const criticalInCategory = categoryForms.filter(f => f.critical).length;

            return (
              <AccordionItem 
                key={category} 
                value={category}
                className="border rounded-lg overflow-hidden"
              >
                <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-muted/50">
                  <div className="flex items-center gap-4 w-full">
                    <div className={cn("p-2 rounded-lg", colorClass)}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold">{category}</h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>{categoryForms.length} forms</span>
                        {criticalInCategory > 0 && (
                          <Badge variant="destructive" className="text-xs">
                            {criticalInCategory} Critical
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-4">
                  <div className="space-y-6 mt-2">
                    {/* Forms List */}
                    <div className="grid gap-3">
                      {categoryForms.map((form) => (
                        <div
                          key={form.id}
                          className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors group"
                        >
                          <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h4 className="font-medium text-foreground">{form.name}</h4>
                              {form.form_number && (
                                <Badge variant="outline" className="text-xs">
                                  {form.form_number}
                                </Badge>
                              )}
                              {form.critical && (
                                <Badge variant="destructive" className="text-xs">
                                  Critical
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {form.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleBookmarkToggle(form)}
                              title={isBookmarked(form.id) ? "Remove bookmark" : "Add bookmark"}
                            >
                              {isBookmarked(form.id) ? (
                                <BookmarkCheck className="w-4 h-4 text-primary fill-primary" />
                              ) : (
                                <Bookmark className="w-4 h-4" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleDownload(form)}
                              title="Download form"
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewForm(form)}
                              className="gap-1.5"
                            >
                              <Eye className="w-4 h-4" />
                              View
                            </Button>
                            <IframeLinkViewer
                              url={form.url}
                              title={form.name}
                              description={form.description}
                              showDownload
                              showExternalLink={false}
                            >
                              <span
                                className="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-accent text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                                title="Open in viewer"
                              >
                                <FileText className="w-4 h-4" />
                              </span>
                            </IframeLinkViewer>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Examples Section */}
                    {categoryExamples[category] && categoryExamples[category].length > 0 && (
                      <div className="border-t pt-4">
                        <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                          <Eye className="w-4 h-4 text-accent" />
                          Completed Form Examples
                          <Badge variant="secondary" className="text-xs">
                            {categoryExamples[category].length} Example{categoryExamples[category].length > 1 ? 's' : ''}
                          </Badge>
                        </h4>
                        <p className="text-sm text-muted-foreground mb-4">
                          See how these forms should be completed with realistic scenarios and pro tips.
                        </p>
                        <div className="grid gap-3 md:grid-cols-2">
                          {categoryExamples[category].map((example, idx) => (
                            <FormExampleCard key={idx} example={example} />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      )}

      {/* Footer CTA */}
      <Card className="bg-accent/5 border-accent/20">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <FileText className="w-8 h-8 text-accent flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold">Browse All DODD Forms</h3>
              <p className="text-sm text-muted-foreground">
                Visit the official DODD website for additional forms and resources
              </p>
            </div>
            <IframeLinkViewer
              url="https://dodd.ohio.gov/forms-and-rules/forms/forms"
              title="DODD Forms & Rules"
              description="Visit the official DODD website for additional forms and resources"
              buttonVariant="outline"
              triggerLabel="Visit Official Site"
            />
          </div>
        </CardContent>
      </Card>
        </TabsContent>
      </Tabs>

      {/* Form Viewer Dialog */}
      <Dialog open={iframeDialogOpen} onOpenChange={setIframeDialogOpen}>
        <DialogContent className="max-w-6xl w-[95vw] h-[90vh] p-0 gap-0">
          <DialogHeader className="p-4 pb-2 border-b">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <DialogTitle className="text-lg font-semibold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  <span className="truncate" title={selectedForm?.name}>{selectedForm?.name}</span>
                  {selectedForm?.critical && (
                    <Badge variant="destructive" className="text-xs ml-2">Critical</Badge>
                  )}
                </DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground mt-1">
                  {selectedForm?.description}
                </DialogDescription>
              </div>
              <div className="flex items-center gap-2 ml-4">
                {selectedForm && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(selectedForm)}
                      className="gap-1.5"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleBookmarkToggle(selectedForm)}
                      className="gap-1.5"
                    >
                      {isBookmarked(selectedForm.id) ? (
                        <BookmarkCheck className="w-4 h-4 fill-primary" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </Button>
                  </>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="gap-1.5"
                >
                  <a
                    href={selectedForm?.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Maximize2 className="w-4 h-4" />
                    Open Full Page
                  </a>
                </Button>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-hidden bg-muted/30">
            {selectedForm && (
              <iframe
                src={selectedForm.url}
                className="w-full h-full border-0"
                title={selectedForm.name}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

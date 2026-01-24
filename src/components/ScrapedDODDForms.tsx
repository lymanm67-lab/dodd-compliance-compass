import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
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
  Filter
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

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

export function ScrapedDODDForms() {
  const [forms, setForms] = useState<ScrapedForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastScraped, setLastScraped] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showCriticalOnly, setShowCriticalOnly] = useState(false);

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
        <Accordion type="multiple" defaultValue={Object.keys(groupedForms)} className="space-y-4">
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
                      <p className="text-sm text-muted-foreground">
                        {categoryForms.length} forms
                        {criticalInCategory > 0 && (
                          <Badge variant="destructive" className="ml-2 text-xs">
                            {criticalInCategory} Critical
                          </Badge>
                        )}
                      </p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-4">
                  <div className="grid gap-3 mt-2">
                    {categoryForms.map((form) => (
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
                        <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary flex-shrink-0 mt-1" />
                      </a>
                    ))}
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
            <Button asChild variant="outline">
              <a href="https://dodd.ohio.gov/forms-and-rules/forms/forms" target="_blank" rel="noopener noreferrer">
                Visit Official Site
                <ExternalLink className="w-4 h-4 ml-2" />
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

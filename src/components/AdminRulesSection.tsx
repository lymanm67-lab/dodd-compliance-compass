import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Scale, 
  ExternalLink, 
  RefreshCw, 
  Search, 
  Calendar, 
  Gavel,
  AlertTriangle,
  Sparkles
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { RuleComparisonTool } from "./RuleComparisonTool";
import { RuleChangeNotifications } from "./RuleChangeNotifications";
import { RuleChangesPDFExport } from "./RuleChangesPDFExport";

// Export rule changes for PDF
export const allRuleChanges = [
  // 2025
  { rule_number: "5123-2-02", title: "Provider Certification - Documentation Requirements", effective_date: "2025-07-01", category: "Provider Certification", old_text: "Providers shall maintain documentation of all required policies and procedures.", new_text: "Providers shall maintain documentation of all required policies and procedures, including electronic records with audit trails showing date/time of creation and modification.", change_type: "modified" as const, impact: "high" as const, summary: "Added requirement for electronic audit trails on all documentation." },
  { rule_number: "5123-2-08", title: "Staff Training - Cultural Competency", effective_date: "2025-01-01", category: "Provider Certification", old_text: "Staff shall complete required training as specified in the ISP.", new_text: "Staff shall complete required training as specified in the ISP, including annual cultural competency training of not less than two hours.", change_type: "modified" as const, impact: "medium" as const, summary: "Added 2-hour annual cultural competency training requirement." },
  { rule_number: "5123-9-33", title: "Service Documentation - Electronic Signatures", effective_date: "2025-03-01", category: "Waiver Services", old_text: "Documentation shall be signed by the person providing the service.", new_text: "Documentation shall be signed by the person providing the service. Electronic signatures are acceptable when authentication measures verify the identity of the signer.", change_type: "modified" as const, impact: "low" as const, summary: "Clarified acceptance of electronic signatures with authentication." },
  { rule_number: "5123-17-02", title: "MUI - Immediate Notification Timeframe", effective_date: "2025-04-01", category: "MUI/UI", old_text: "Immediate notification shall be made within four hours of discovery.", new_text: "Immediate notification shall be made within two hours of discovery for Category A incidents and within four hours for Category B incidents.", change_type: "modified" as const, impact: "high" as const, summary: "Reduced notification timeframe to 2 hours for Category A MUIs." },
  { rule_number: "5123-6-02", title: "Individual Rights - Technology Use", effective_date: "2025-06-01", category: "Individual Rights", old_text: "Not previously addressed.", new_text: "Individuals shall have the right to access and use personal electronic devices and technology, including internet access, unless a specific rights restriction has been approved.", change_type: "added" as const, impact: "medium" as const, summary: "New provision protecting individual technology access rights." },
  // 2026
  { rule_number: "5123-2-02", title: "Provider Certification - Quality Metrics", effective_date: "2026-01-01", category: "Provider Certification", old_text: "Providers shall implement a quality improvement program.", new_text: "Providers shall implement a quality improvement program with documented metrics including incident rates, staff turnover, individual satisfaction scores, and ISP outcome achievement rates reported quarterly.", change_type: "modified" as const, impact: "high" as const, summary: "Required quarterly reporting of specific quality metrics." },
  { rule_number: "5123-9-33", title: "Service Documentation - Real-Time Entry", effective_date: "2026-01-15", category: "Waiver Services", old_text: "Documentation shall be completed contemporaneously with service delivery.", new_text: "Documentation shall be completed in real-time using electronic visit verification (EVV) for all applicable services, with manual documentation permitted only when EVV is unavailable.", change_type: "modified" as const, impact: "high" as const, summary: "Mandated EVV for real-time service documentation." },
  { rule_number: "5123-17-02", title: "MUI Reporting - Investigation Training", effective_date: "2026-02-01", category: "MUI/UI", old_text: "Investigations shall be conducted by qualified personnel.", new_text: "Investigations shall be conducted by personnel who have completed DODD-approved MUI investigation training within the preceding twelve months.", change_type: "modified" as const, impact: "medium" as const, summary: "Annual MUI investigation training now required for investigators." },
  { rule_number: "5123-2-08", title: "Staff Training - Competency Assessment", effective_date: "2026-03-01", category: "Provider Certification", old_text: "Staff shall demonstrate competency in required areas.", new_text: "Staff shall demonstrate competency through standardized assessments in CPR/First Aid, medication administration, and individual-specific support needs. Assessment results shall be documented and maintained.", change_type: "modified" as const, impact: "high" as const, summary: "Standardized competency assessments required for DSPs." },
  { rule_number: "5123-6-02", title: "Rights Restriction - Review Frequency", effective_date: "2026-01-01", category: "Individual Rights", old_text: "Rights restrictions shall be reviewed as part of the annual ISP.", new_text: "Rights restrictions shall be reviewed quarterly by the team and documented, with formal HRC review required at least annually or when circumstances change.", change_type: "modified" as const, impact: "medium" as const, summary: "Quarterly rights restriction reviews now required." },
];

interface AdminRule {
  rule_number: string;
  title: string;
  effective_date: string;
  category: string;
  description: string;
  url: string;
}

// 2025 Rule Changes
const ruleChanges2025: AdminRule[] = [
  {
    rule_number: "5123-2-02",
    title: "Provider Certification - Documentation Requirements",
    effective_date: "2025-07-01",
    category: "Provider Certification",
    description: "Added requirement for electronic audit trails on all documentation.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-02",
  },
  {
    rule_number: "5123-2-08",
    title: "Staff Training - Cultural Competency",
    effective_date: "2025-01-01",
    category: "Provider Certification",
    description: "Added 2-hour annual cultural competency training requirement for all staff.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-08",
  },
  {
    rule_number: "5123-9-33",
    title: "Service Documentation - Electronic Signatures",
    effective_date: "2025-03-01",
    category: "Waiver Services",
    description: "Clarified acceptance of electronic signatures with authentication measures.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-9-33",
  },
  {
    rule_number: "5123-17-02",
    title: "MUI - Immediate Notification Timeframe",
    effective_date: "2025-04-01",
    category: "MUI/UI",
    description: "Reduced notification timeframe to 2 hours for Category A MUIs.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-17-02",
  },
  {
    rule_number: "5123-6-02",
    title: "Individual Rights - Technology Use",
    effective_date: "2025-06-01",
    category: "Individual Rights",
    description: "New provision protecting individual technology access rights.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-6-02",
  },
];

// 2026 Rule Changes
const ruleChanges2026: AdminRule[] = [
  {
    rule_number: "5123-2-02",
    title: "Provider Certification - Quality Metrics",
    effective_date: "2026-01-01",
    category: "Provider Certification",
    description: "Required quarterly reporting of specific quality metrics including incident rates and satisfaction scores.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-02",
  },
  {
    rule_number: "5123-9-33",
    title: "Service Documentation - Real-Time Entry",
    effective_date: "2026-01-15",
    category: "Waiver Services",
    description: "Mandated EVV for real-time service documentation for all applicable services.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-9-33",
  },
  {
    rule_number: "5123-17-02",
    title: "MUI Reporting - Investigation Training",
    effective_date: "2026-02-01",
    category: "MUI/UI",
    description: "Annual MUI investigation training now required for all investigators.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-17-02",
  },
  {
    rule_number: "5123-2-08",
    title: "Staff Training - Competency Assessment",
    effective_date: "2026-03-01",
    category: "Provider Certification",
    description: "Standardized competency assessments required for DSPs in CPR, First Aid, and medication administration.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-08",
  },
  {
    rule_number: "5123-6-02",
    title: "Rights Restriction - Review Frequency",
    effective_date: "2026-01-01",
    category: "Individual Rights",
    description: "Quarterly rights restriction reviews now required with annual HRC review.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-6-02",
  },
];

const categoryColors: Record<string, string> = {
  "Provider Certification": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  "County Boards": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  "ICFs": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  "Home Services": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  "Individual Rights": "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
  "Supported Living": "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200",
  "Waiver Services": "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
  "Early Intervention": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  "MUI/UI": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  "Employment": "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200",
  "General": "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

export function AdminRulesSection() {
  const [rules, setRules] = useState<AdminRule[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncingProposed, setSyncingProposed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [lastSynced, setLastSynced] = useState<string | null>(null);

  useEffect(() => {
    fetchCachedRules();
  }, []);

  const fetchCachedRules = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("dodd_content")
        .select("*")
        .eq("category", "admin_rules")
        .single();

      if (data && !error) {
        setLastSynced(data.last_scraped);
      }
    } catch (error) {
      console.error("Error fetching cached rules:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke("scrape-admin-rules");
      
      if (error) throw error;
      
      if (data?.success) {
        setRules(data.rules || []);
        setLastSynced(data.lastScraped);
        toast.success(`Synced ${data.rulesFound} administrative rules from DODD`);
      } else {
        throw new Error(data?.error || "Sync failed");
      }
    } catch (error) {
      console.error("Error syncing rules:", error);
      toast.error("Failed to sync administrative rules");
    } finally {
      setSyncing(false);
    }
  };

  const handleSyncProposed = async () => {
    setSyncingProposed(true);
    try {
      const { data, error } = await supabase.functions.invoke("scrape-proposed-rules");
      if (error) throw error;
      if (data?.success) {
        toast.success(
          `Found ${data.extracted} proposed rule change${data.extracted === 1 ? "" : "s"}, inserted ${data.inserted} new`,
        );
      } else {
        throw new Error(data?.error || "Sync failed");
      }
    } catch (error) {
      console.error("Error syncing proposed rules:", error);
      toast.error("Failed to sync proposed rules");
    } finally {
      setSyncingProposed(false);
    }
  };

  const filteredRules = rules.filter(
    (rule) =>
      rule.rule_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rule.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rule.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedRules = filteredRules.reduce((acc, rule) => {
    if (!acc[rule.category]) acc[rule.category] = [];
    acc[rule.category].push(rule);
    return acc;
  }, {} as Record<string, AdminRule[]>);

  const RuleCard = ({ rule, yearPrefix }: { rule: AdminRule; yearPrefix: string }) => (
    <a
      key={`${yearPrefix}-${rule.rule_number}`}
      href={rule.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors group"
    >
      <div className={`p-2 rounded-lg ${yearPrefix === "2025" ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive"}`}>
        <AlertTriangle className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="font-mono text-sm font-medium text-primary">
            {rule.rule_number}
          </span>
          <Badge className={categoryColors[rule.category] || categoryColors["General"]}>
            {rule.category}
          </Badge>
          <Badge variant="outline" className="text-xs">
            Effective: {new Date(rule.effective_date).toLocaleDateString()}
          </Badge>
        </div>
        <h4 className="font-medium text-foreground">{rule.title}</h4>
        <p className="text-sm text-foreground mt-1">{rule.description}</p>
      </div>
      <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary flex-shrink-0 mt-2" />
    </a>
  );

  return (
    <div className="space-y-6">
      <Alert className="border-primary/50 bg-primary/5">
        <Sparkles className="h-4 w-4 text-primary" />
        <AlertTitle className="text-primary">2025 & 2026 Rule Changes</AlertTitle>
        <AlertDescription>
          {ruleChanges2025.length + ruleChanges2026.length} administrative rule updates are scheduled. 
          Review these changes to ensure continued compliance.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="changes" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="changes">Rule Changes</TabsTrigger>
          <TabsTrigger value="comparison">Comparison</TabsTrigger>
          <TabsTrigger value="all-rules">All Rules</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="changes" className="space-y-6">
          {/* PDF Export Button */}
          <div className="flex justify-end">
            <RuleChangesPDFExport changes={allRuleChanges} year="2025-2026" />
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-warning/10 text-warning">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle>2025 Rule Changes</CardTitle>
                  <CardDescription>Rules effective in 2025 - some already in effect</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {ruleChanges2025.map((rule) => (
                  <RuleCard key={`2025-${rule.rule_number}`} rule={rule} yearPrefix="2025" />
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle>2026 Rule Changes</CardTitle>
                  <CardDescription>Upcoming rule changes effective in 2026</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {ruleChanges2026.map((rule) => (
                  <RuleCard key={`2026-${rule.rule_number}`} rule={rule} yearPrefix="2026" />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparison">
          <RuleComparisonTool />
        </TabsContent>

        <TabsContent value="all-rules">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-accent/10 text-accent">
                    <Gavel className="w-5 h-5" />
                  </div>
                  <div>
                    <CardTitle>Administrative Rules (OAC 5123)</CardTitle>
                    <CardDescription>
                      {lastSynced 
                        ? `Last synced: ${new Date(lastSynced).toLocaleDateString()}`
                        : "Sync to load current administrative rules from DODD"
                      }
                    </CardDescription>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleSyncProposed}
                    disabled={syncingProposed}
                    variant="default"
                    className="gap-2"
                  >
                    <RefreshCw className={`w-4 h-4 ${syncingProposed ? "animate-spin" : ""}`} />
                    {syncingProposed ? "Scanning..." : "Sync Proposed Rules"}
                  </Button>
                  <Button
                    onClick={handleSync}
                    disabled={syncing}
                    variant="outline"
                    className="gap-2"
                  >
                    <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
                    {syncing ? "Syncing..." : "Sync Rules"}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search rules by number, title, or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : rules.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Scale className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="font-medium">No rules loaded</p>
                  <p className="text-sm">Click "Sync Rules" to fetch the latest administrative rules from DODD</p>
                </div>
              ) : (
                <Accordion type="multiple" className="w-full">
                  {Object.entries(groupedRules).map(([category, categoryRules]) => (
                    <AccordionItem key={category} value={category}>
                      <AccordionTrigger className="hover:no-underline">
                        <div className="flex items-center gap-3">
                          <Badge className={categoryColors[category] || categoryColors["General"]}>
                            {category}
                          </Badge>
                          <span className="text-muted-foreground text-sm">
                            {categoryRules.length} rules
                          </span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-2 pt-2">
                          {categoryRules.map((rule) => (
                            <a
                              key={rule.rule_number}
                              href={rule.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors group"
                            >
                              <div className="flex items-center gap-3">
                                <span className="font-mono text-sm font-medium text-primary">
                                  {rule.rule_number}
                                </span>
                                <span className="text-sm">{rule.title}</span>
                              </div>
                              <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                            </a>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )}

              <div className="mt-6 p-4 rounded-lg bg-muted/50 border">
                <div className="flex items-center gap-3">
                  <Scale className="w-5 h-5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">View All Rules on Ohio Codes</p>
                    <p className="text-xs text-muted-foreground">
                      Access the complete Ohio Administrative Code Chapter 5123
                    </p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href="https://codes.ohio.gov/ohio-administrative-code/chapter-5123"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View OAC 5123
                      <ExternalLink className="w-3 h-3 ml-2" />
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <RuleChangeNotifications />
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowRight, 
  ChevronDown, 
  ChevronUp, 
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  MinusCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

interface RuleChange {
  rule_number: string;
  title: string;
  effective_date: string;
  category: string;
  old_text: string;
  new_text: string;
  change_type: "added" | "modified" | "removed";
  impact: "high" | "medium" | "low";
  summary: string;
}

const ruleChanges: RuleChange[] = [
  // 2025 Changes
  {
    rule_number: "5123-2-02",
    title: "Provider Certification - Documentation Requirements",
    effective_date: "2025-07-01",
    category: "Provider Certification",
    old_text: "Providers shall maintain documentation of all required policies and procedures.",
    new_text: "Providers shall maintain documentation of all required policies and procedures, including electronic records with audit trails showing date/time of creation and modification.",
    change_type: "modified",
    impact: "high",
    summary: "Added requirement for electronic audit trails on all documentation.",
  },
  {
    rule_number: "5123-2-08",
    title: "Staff Training - Cultural Competency",
    effective_date: "2025-01-01",
    category: "Provider Certification",
    old_text: "Staff shall complete required training as specified in the ISP.",
    new_text: "Staff shall complete required training as specified in the ISP, including annual cultural competency training of not less than two hours.",
    change_type: "modified",
    impact: "medium",
    summary: "Added 2-hour annual cultural competency training requirement.",
  },
  {
    rule_number: "5123-9-33",
    title: "Service Documentation - Electronic Signatures",
    effective_date: "2025-03-01",
    category: "Waiver Services",
    old_text: "Documentation shall be signed by the person providing the service.",
    new_text: "Documentation shall be signed by the person providing the service. Electronic signatures are acceptable when authentication measures verify the identity of the signer.",
    change_type: "modified",
    impact: "low",
    summary: "Clarified acceptance of electronic signatures with authentication.",
  },
  {
    rule_number: "5123-17-02",
    title: "MUI - Immediate Notification Timeframe",
    effective_date: "2025-04-01",
    category: "MUI/UI",
    old_text: "Immediate notification shall be made within four hours of discovery.",
    new_text: "Immediate notification shall be made within two hours of discovery for Category A incidents and within four hours for Category B incidents.",
    change_type: "modified",
    impact: "high",
    summary: "Reduced notification timeframe to 2 hours for Category A MUIs.",
  },
  {
    rule_number: "5123-6-02",
    title: "Individual Rights - Technology Use",
    effective_date: "2025-06-01",
    category: "Individual Rights",
    old_text: "Not previously addressed.",
    new_text: "Individuals shall have the right to access and use personal electronic devices and technology, including internet access, unless a specific rights restriction has been approved.",
    change_type: "added",
    impact: "medium",
    summary: "New provision protecting individual technology access rights.",
  },
  // 2026 Changes
  {
    rule_number: "5123-2-02",
    title: "Provider Certification - Quality Metrics",
    effective_date: "2026-01-01",
    category: "Provider Certification",
    old_text: "Providers shall implement a quality improvement program.",
    new_text: "Providers shall implement a quality improvement program with documented metrics including incident rates, staff turnover, individual satisfaction scores, and ISP outcome achievement rates reported quarterly.",
    change_type: "modified",
    impact: "high",
    summary: "Required quarterly reporting of specific quality metrics.",
  },
  {
    rule_number: "5123-9-33",
    title: "Service Documentation - Real-Time Entry",
    effective_date: "2026-01-15",
    category: "Waiver Services",
    old_text: "Documentation shall be completed contemporaneously with service delivery.",
    new_text: "Documentation shall be completed in real-time using electronic visit verification (EVV) for all applicable services, with manual documentation permitted only when EVV is unavailable.",
    change_type: "modified",
    impact: "high",
    summary: "Mandated EVV for real-time service documentation.",
  },
  {
    rule_number: "5123-17-02",
    title: "MUI Reporting - Investigation Training",
    effective_date: "2026-02-01",
    category: "MUI/UI",
    old_text: "Investigations shall be conducted by qualified personnel.",
    new_text: "Investigations shall be conducted by personnel who have completed DODD-approved MUI investigation training within the preceding twelve months.",
    change_type: "modified",
    impact: "medium",
    summary: "Annual MUI investigation training now required for investigators.",
  },
  {
    rule_number: "5123-2-08",
    title: "Staff Training - Competency Assessment",
    effective_date: "2026-03-01",
    category: "Provider Certification",
    old_text: "Staff shall demonstrate competency in required areas.",
    new_text: "Staff shall demonstrate competency through standardized assessments in CPR/First Aid, medication administration, and individual-specific support needs. Assessment results shall be documented and maintained.",
    change_type: "modified",
    impact: "high",
    summary: "Standardized competency assessments required for DSPs.",
  },
  {
    rule_number: "5123-6-02",
    title: "Rights Restriction - Review Frequency",
    effective_date: "2026-01-01",
    category: "Individual Rights",
    old_text: "Rights restrictions shall be reviewed as part of the annual ISP.",
    new_text: "Rights restrictions shall be reviewed quarterly by the team and documented, with formal HRC review required at least annually or when circumstances change.",
    change_type: "modified",
    impact: "medium",
    summary: "Quarterly rights restriction reviews now required.",
  },
];

const changeTypeConfig = {
  added: { icon: CheckCircle2, color: "text-green-600", bg: "bg-green-100 dark:bg-green-900/30", label: "New Rule" },
  modified: { icon: AlertCircle, color: "text-amber-600", bg: "bg-amber-100 dark:bg-amber-900/30", label: "Modified" },
  removed: { icon: MinusCircle, color: "text-red-600", bg: "bg-red-100 dark:bg-red-900/30", label: "Removed" },
};

const impactColors = {
  high: "bg-destructive/10 text-destructive border-destructive/30",
  medium: "bg-warning/10 text-warning border-warning/30",
  low: "bg-muted text-muted-foreground border-border",
};

export function RuleComparisonTool() {
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [expandedRules, setExpandedRules] = useState<Set<string>>(new Set());

  const toggleExpanded = (ruleNumber: string) => {
    const newExpanded = new Set(expandedRules);
    if (newExpanded.has(ruleNumber)) {
      newExpanded.delete(ruleNumber);
    } else {
      newExpanded.add(ruleNumber);
    }
    setExpandedRules(newExpanded);
  };

  const filteredChanges = ruleChanges.filter((change) => {
    if (selectedYear === "all") return true;
    return change.effective_date.startsWith(selectedYear);
  });

  const groupedByCategory = filteredChanges.reduce((acc, change) => {
    if (!acc[change.category]) acc[change.category] = [];
    acc[change.category].push(change);
    return acc;
  }, {} as Record<string, RuleChange[]>);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ArrowRight className="w-5 h-5" />
              Rule Comparison Tool
            </CardTitle>
            <CardDescription>
              Compare before and after text for administrative rule changes
            </CardDescription>
          </div>
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Filter year" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Years</SelectItem>
              <SelectItem value="2025">2025</SelectItem>
              <SelectItem value="2026">2026</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {Object.entries(groupedByCategory).map(([category, changes]) => (
          <div key={category} className="space-y-3">
            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
              {category} ({changes.length})
            </h4>
            {changes.map((change) => {
              const isExpanded = expandedRules.has(change.rule_number + change.effective_date);
              const ChangeIcon = changeTypeConfig[change.change_type].icon;

              return (
                <div
                  key={change.rule_number + change.effective_date}
                  className="border rounded-lg overflow-hidden"
                >
                  <button
                    onClick={() => toggleExpanded(change.rule_number + change.effective_date)}
                    className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className={cn("p-1.5 rounded-full", changeTypeConfig[change.change_type].bg)}>
                        <ChangeIcon className={cn("w-4 h-4", changeTypeConfig[change.change_type].color)} />
                      </div>
                      <span className="font-mono text-sm font-medium text-primary">
                        {change.rule_number}
                      </span>
                      <span className="font-medium">{change.title}</span>
                      <Badge variant="outline" className={impactColors[change.impact]}>
                        {change.impact} impact
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        Effective: {new Date(change.effective_date).toLocaleDateString()}
                      </Badge>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="border-t p-4 space-y-4 bg-muted/20">
                      <div className="p-3 rounded-lg bg-card border">
                        <p className="text-sm font-medium text-muted-foreground mb-2">Summary</p>
                        <p className="text-sm">{change.summary}</p>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                          <p className="text-sm font-medium text-destructive mb-2 flex items-center gap-2">
                            <MinusCircle className="w-4 h-4" />
                            Previous Language
                          </p>
                          <p className="text-sm text-muted-foreground italic">{change.old_text}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-accent/10 border border-accent/30">
                          <p className="text-sm font-medium text-accent mb-2 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4" />
                            New Language
                          </p>
                          <p className="text-sm">{change.new_text}</p>
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <Button variant="outline" size="sm" asChild>
                          <a
                            href={`https://codes.ohio.gov/ohio-administrative-code/rule-${change.rule_number}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View Full Rule
                            <ExternalLink className="w-3 h-3 ml-2" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}

        {filteredChanges.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No rule changes found for the selected year.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

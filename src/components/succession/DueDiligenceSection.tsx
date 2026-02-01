import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, Briefcase, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

interface ChecklistItem {
  id: string;
  label: string;
  description: string;
}

const SELLING_CHECKLIST: ChecklistItem[] = [
  { id: "sell-1", label: "Confidential Information Memorandum (CIM)", description: "Professional summary for potential buyers" },
  { id: "sell-2", label: "Financial statements (3 years)", description: "Audited or reviewed preferred" },
  { id: "sell-3", label: "Provider certification documentation", description: "Current certification and history" },
  { id: "sell-4", label: "Staff roster with credentials", description: "Tenure, certifications, roles" },
  { id: "sell-5", label: "Individual census and services", description: "Revenue by individual/service" },
  { id: "sell-6", label: "Contract summaries", description: "County Board, MCO, leases, vendors" },
  { id: "sell-7", label: "Compliance history", description: "Survey results, POCs, MUI summary" },
  { id: "sell-8", label: "Quality metrics", description: "Outcomes, satisfaction, retention" },
];

const DUE_DILIGENCE_EXAMPLES = {
  good: [
    "Organized digital records with clear folder structure by year and category",
    "All staff credentials current with 90+ days before expiration",
    "Clean survey history with no citations in past 3 years",
    "Consistent EBITDA margins above 15% year-over-year",
  ],
  bad: [
    "Scattered paper files mixed with digital documents across multiple locations",
    "Multiple staff with expired or expiring credentials within 30 days",
    "Recent citations or open Plans of Correction (POCs)",
    "Inconsistent financial records or commingled personal/business expenses",
  ],
};

const DUE_DILIGENCE_PITFALLS = [
  { title: "Incomplete Records", description: "Missing ISPs, incident reports, or training records create red flags and reduce value" },
  { title: "Unresolved Compliance Issues", description: "Open MUIs, citations, or POCs must be resolved before closing" },
  { title: "Verbal Agreements", description: "Undocumented arrangements with County Boards, landlords, or staff won't transfer" },
  { title: "Hidden Liabilities", description: "Undisclosed lawsuits, wage claims, or tax issues can derail deals" },
  { title: "Key Person Dependency", description: "If the business can't operate without you, buyers see increased risk" },
  { title: "Deferred Maintenance", description: "Neglected facility repairs or vehicle maintenance reduce value" },
];

interface Props {
  completedItems: Set<string>;
  toggleItem: (id: string) => void;
}

export function DueDiligenceSection({ completedItems, toggleItem }: Props) {
  const [checklistExpanded, setChecklistExpanded] = useState(true);
  const [examplesExpanded, setExamplesExpanded] = useState(true);
  const [pitfallsExpanded, setPitfallsExpanded] = useState(true);

  const collapseAll = () => {
    setChecklistExpanded(false);
    setExamplesExpanded(false);
    setPitfallsExpanded(false);
  };

  const expandAll = () => {
    setChecklistExpanded(true);
    setExamplesExpanded(true);
    setPitfallsExpanded(true);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary" />
              Due Diligence Preparation
            </CardTitle>
            <CardDescription>
              Documents and information buyers will request
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={collapseAll}
              className="gap-1"
            >
              <ChevronUp className="w-4 h-4" />
              Collapse
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={expandAll}
              className="gap-1"
            >
              <ChevronDown className="w-4 h-4" />
              Expand
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Checklist */}
        <Collapsible open={checklistExpanded} onOpenChange={setChecklistExpanded}>
          <CollapsibleTrigger asChild>
            <div className="flex items-center justify-between cursor-pointer p-2 rounded-lg hover:bg-muted/50">
              <h4 className="font-medium">Document Checklist</h4>
              <ChevronDown className={cn("w-5 h-5 transition-transform", checklistExpanded && "rotate-180")} />
            </div>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-3 mt-2"
              >
                {SELLING_CHECKLIST.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      "flex items-start gap-3 p-3 rounded-lg border transition-colors",
                      completedItems.has(item.id)
                        ? "bg-emerald-500/10 border-emerald-500/30"
                        : "bg-card border-border"
                    )}
                  >
                    <Checkbox
                      id={item.id}
                      checked={completedItems.has(item.id)}
                      onCheckedChange={() => toggleItem(item.id)}
                      className="mt-0.5"
                    />
                    <div className="flex-1">
                      <label
                        htmlFor={item.id}
                        className={cn(
                          "font-medium cursor-pointer",
                          completedItems.has(item.id) && "line-through text-muted-foreground"
                        )}
                      >
                        {item.label}
                      </label>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          </CollapsibleContent>
        </Collapsible>

        {/* Examples: Good vs Bad */}
        <Collapsible open={examplesExpanded} onOpenChange={setExamplesExpanded}>
          <CollapsibleTrigger asChild>
            <div className="flex items-center justify-between cursor-pointer p-2 rounded-lg hover:bg-muted/50">
              <h4 className="font-medium">Best Practices & Red Flags</h4>
              <ChevronDown className={cn("w-5 h-5 transition-transform", examplesExpanded && "rotate-180")} />
            </div>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="grid gap-4 md:grid-cols-2 mt-2"
              >
                <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                  <h4 className="font-medium text-emerald-600 flex items-center gap-2 mb-3">
                    <CheckCircle className="w-4 h-4" />
                    Best Practices
                  </h4>
                  <ul className="space-y-2">
                    {DUE_DILIGENCE_EXAMPLES.good.map((example, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <span className="text-emerald-500 mt-1">✓</span>
                        {example}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30">
                  <h4 className="font-medium text-destructive flex items-center gap-2 mb-3">
                    <XCircle className="w-4 h-4" />
                    Red Flags to Avoid
                  </h4>
                  <ul className="space-y-2">
                    {DUE_DILIGENCE_EXAMPLES.bad.map((example, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <span className="text-destructive mt-1">✗</span>
                        {example}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </AnimatePresence>
          </CollapsibleContent>
        </Collapsible>

        {/* Pitfalls to Avoid */}
        <Collapsible open={pitfallsExpanded} onOpenChange={setPitfallsExpanded}>
          <CollapsibleTrigger asChild>
            <div className="flex items-center justify-between cursor-pointer p-2 rounded-lg hover:bg-muted/50">
              <h4 className="font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Common Pitfalls to Avoid
              </h4>
              <ChevronDown className={cn("w-5 h-5 transition-transform", pitfallsExpanded && "rotate-180")} />
            </div>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="grid gap-3 md:grid-cols-2 mt-2"
              >
                {DUE_DILIGENCE_PITFALLS.map((pitfall, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
                    <p className="font-medium text-sm">{pitfall.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{pitfall.description}</p>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}

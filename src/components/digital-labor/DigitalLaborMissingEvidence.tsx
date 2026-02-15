import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileSearch, AlertCircle, GraduationCap, FileText, Receipt, CalendarCheck, HeartPulse } from "lucide-react";
import { useDigitalLaborDigests } from "@/hooks/useDigitalLaborDigests";
import { useDemo } from "@/contexts/DemoContext";
import { DEMO_DIGEST } from "@/data/demoDigitalLaborData";
import { cn } from "@/lib/utils";
import { useMemo } from "react";

const priorityColors: Record<string, string> = {
  high: "bg-red-500/10 text-red-600 border-red-200",
  medium: "bg-yellow-500/10 text-yellow-600 border-yellow-200",
  low: "bg-blue-500/10 text-blue-600 border-blue-200",
};

const sourceIcons: Record<string, typeof FileText> = {
  certifications: GraduationCap,
  training: GraduationCap,
  documents: FileText,
  billing: Receipt,
  incidents: CalendarCheck,
  events: CalendarCheck,
  ehr: HeartPulse,
};

const sourceLabels: Record<string, string> = {
  certifications: "Staff Certifications",
  training: "Training Records",
  documents: "Documents & Policies",
  billing: "Billing & Claims",
  incidents: "Compliance Events",
  events: "Compliance Events",
  ehr: "EHR / Individuals",
};

export function DigitalLaborMissingEvidence() {
  const { isDemoMode } = useDemo();
  const { latestDigest } = useDigitalLaborDigests();

  const missingEvidence = isDemoMode
    ? (DEMO_DIGEST.missing_evidence || [])
    : (latestDigest?.missing_evidence || []);

  // Group by source
  const grouped = useMemo(() => {
    const groups: Record<string, any[]> = {};
    for (const item of missingEvidence) {
      const key = item.source || "other";
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    }
    return Object.entries(groups).sort(([, a], [, b]) => {
      const highA = a.filter((i: any) => i.priority === "high").length;
      const highB = b.filter((i: any) => i.priority === "high").length;
      return highB - highA;
    });
  }, [missingEvidence]);

  if (missingEvidence.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <FileSearch className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">No missing evidence identified. Run a scan to check.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <Card>
        <CardContent className="py-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-medium">{missingEvidence.length} Missing Evidence Items</span>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className={cn("text-xs", priorityColors.high)}>
                {missingEvidence.filter((i: any) => i.priority === "high").length} High
              </Badge>
              <Badge variant="outline" className={cn("text-xs", priorityColors.medium)}>
                {missingEvidence.filter((i: any) => i.priority === "medium").length} Medium
              </Badge>
              <Badge variant="outline" className={cn("text-xs", priorityColors.low)}>
                {missingEvidence.filter((i: any) => i.priority === "low" || !i.priority).length} Low
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Grouped by source */}
      {grouped.map(([source, items]) => {
        const Icon = sourceIcons[source] || FileText;
        const label = sourceLabels[source] || source;
        return (
          <Card key={source}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Icon className="h-4 w-4 text-primary" />
                {label} ({items.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                {items.map((item: any, idx: number) => (
                  <div key={idx} className="flex items-start gap-3 p-3 rounded-lg border">
                    <Badge variant="outline" className={cn("shrink-0 text-xs", priorityColors[item.priority] || priorityColors.medium)}>
                      {item.priority || "medium"}
                    </Badge>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.item}</p>
                      {item.ruleReference && (
                        <p className="text-xs text-muted-foreground mt-1">{item.ruleReference}</p>
                      )}
                      {item.suggestedAction && (
                        <p className="text-xs text-primary/80 mt-1 italic">→ {item.suggestedAction}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

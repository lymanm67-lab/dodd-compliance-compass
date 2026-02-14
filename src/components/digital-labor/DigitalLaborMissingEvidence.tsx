import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileSearch, AlertCircle } from "lucide-react";
import { useDigitalLaborDigests } from "@/hooks/useDigitalLaborDigests";
import { cn } from "@/lib/utils";

const priorityColors: Record<string, string> = {
  high: "bg-red-500/10 text-red-600 border-red-200",
  medium: "bg-yellow-500/10 text-yellow-600 border-yellow-200",
  low: "bg-blue-500/10 text-blue-600 border-blue-200",
};

export function DigitalLaborMissingEvidence() {
  const { latestDigest } = useDigitalLaborDigests();
  const missingEvidence = latestDigest?.missing_evidence || [];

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
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-orange-500" />
            Missing Evidence ({missingEvidence.length} items)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {missingEvidence.map((item: any, idx: number) => (
              <div key={idx} className="flex items-start gap-3 p-3 rounded-lg border">
                <Badge variant="outline" className={cn("shrink-0 text-xs", priorityColors[item.priority] || priorityColors.medium)}>
                  {item.priority || "medium"}
                </Badge>
                <div className="flex-1">
                  <p className="text-sm font-medium">{item.item}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className="text-xs">{item.source}</Badge>
                    {item.ruleReference && (
                      <span className="text-xs text-muted-foreground">{item.ruleReference}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

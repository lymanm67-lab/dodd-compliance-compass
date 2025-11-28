import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { domains, getChecklistByDomain, type TrafficLight, type ChecklistItem } from "@/complianceContent";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { 
  Building2, 
  Shield, 
  Users, 
  Compass, 
  Award,
  ExternalLink
} from "lucide-react";

const iconMap = {
  Structure: Building2,
  Compliance: Shield,
  Accountability: Users,
  Leadership: Compass,
  Excellence: Award,
};

const priorityColors = {
  critical: "bg-traffic-red/10 text-traffic-red border-traffic-red/30",
  high: "bg-traffic-yellow/10 text-traffic-yellow border-traffic-yellow/30",
  medium: "bg-muted text-muted-foreground border-border",
};

interface ComplianceChecklistProps {
  results: Record<string, TrafficLight>;
}

export function ComplianceChecklist({ results }: ComplianceChecklistProps) {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-display font-bold text-foreground mb-2">
          Compliance Checklist
        </h2>
        <p className="text-muted-foreground">
          Use this checklist to track your compliance improvements. Items are prioritized based on your assessment results.
        </p>
      </div>

      {domains.map((domain) => {
        const Icon = iconMap[domain.scaleKey];
        const items = getChecklistByDomain(domain.id);
        const status = results[domain.id];
        const checkedCount = items.filter(i => checkedItems[i.id]).length;

        return (
          <Card key={domain.id} className="overflow-hidden">
            <div className={cn(
              "h-1",
              status === "green" && "bg-traffic-green",
              status === "yellow" && "bg-traffic-yellow",
              status === "red" && "bg-traffic-red"
            )} />
            
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-display">{domain.title}</CardTitle>
                    <span className="text-xs font-semibold text-accent uppercase tracking-wider">
                      {domain.scaleKey}
                    </span>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  {checkedCount} / {items.length} complete
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              {items.map((item) => (
                <ChecklistRow
                  key={item.id}
                  item={item}
                  checked={checkedItems[item.id] || false}
                  onToggle={() => toggleItem(item.id)}
                />
              ))}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function ChecklistRow({ 
  item, 
  checked, 
  onToggle 
}: { 
  item: ChecklistItem; 
  checked: boolean; 
  onToggle: () => void;
}) {
  return (
    <div 
      className={cn(
        "flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer",
        checked ? "bg-traffic-green/5 border-traffic-green/20" : "bg-card border-border hover:bg-muted/50"
      )}
      onClick={onToggle}
    >
      <Checkbox 
        checked={checked} 
        onCheckedChange={onToggle}
        className="mt-0.5"
      />
      <div className="flex-1 min-w-0">
        <p className={cn(
          "text-sm font-medium",
          checked && "line-through text-muted-foreground"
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
  );
}

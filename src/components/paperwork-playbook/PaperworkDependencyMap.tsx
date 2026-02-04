import { motion } from "framer-motion";
import { 
  ArrowRight, 
  FileText, 
  Shield, 
  Users, 
  Building2,
  AlertTriangle,
  CheckCircle2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface DependencyNode {
  id: string;
  label: string;
  icon: typeof FileText;
  color: string;
  dependencies: string[];
  category: string;
}

const DEPENDENCY_NODES: DependencyNode[] = [
  {
    id: "ein-npi",
    label: "EIN & NPI Numbers",
    icon: Building2,
    color: "purple",
    dependencies: [],
    category: "foundation"
  },
  {
    id: "provider-agreement",
    label: "Provider Agreement",
    icon: FileText,
    color: "amber",
    dependencies: ["ein-npi"],
    category: "certification"
  },
  {
    id: "insurance",
    label: "Liability Insurance",
    icon: Shield,
    color: "blue",
    dependencies: ["ein-npi"],
    category: "foundation"
  },
  {
    id: "background-checks",
    label: "BCI/FBI Background Checks",
    icon: Users,
    color: "red",
    dependencies: [],
    category: "staff"
  },
  {
    id: "rapback",
    label: "Rapback Enrollment",
    icon: Shield,
    color: "red",
    dependencies: ["background-checks"],
    category: "staff"
  },
  {
    id: "staff-training",
    label: "Staff Training Completion",
    icon: Users,
    color: "emerald",
    dependencies: ["background-checks"],
    category: "staff"
  },
  {
    id: "client-contact",
    label: "Client Contact Authorized",
    icon: CheckCircle2,
    color: "green",
    dependencies: ["background-checks", "staff-training", "provider-agreement"],
    category: "operations"
  },
  {
    id: "service-delivery",
    label: "Service Delivery",
    icon: FileText,
    color: "primary",
    dependencies: ["client-contact", "insurance"],
    category: "operations"
  },
  {
    id: "billing",
    label: "Billing Submission",
    icon: Building2,
    color: "emerald",
    dependencies: ["service-delivery", "provider-agreement"],
    category: "revenue"
  }
];

const colorMap: Record<string, { bg: string; border: string; text: string }> = {
  purple: { bg: "bg-purple-500/10", border: "border-purple-500/30", text: "text-purple-600" },
  amber: { bg: "bg-amber-500/10", border: "border-amber-500/30", text: "text-amber-600" },
  blue: { bg: "bg-blue-500/10", border: "border-blue-500/30", text: "text-blue-600" },
  red: { bg: "bg-red-500/10", border: "border-red-500/30", text: "text-red-600" },
  emerald: { bg: "bg-emerald-500/10", border: "border-emerald-500/30", text: "text-emerald-600" },
  green: { bg: "bg-green-500/10", border: "border-green-500/30", text: "text-green-600" },
  primary: { bg: "bg-primary/10", border: "border-primary/30", text: "text-primary" }
};

interface PaperworkDependencyMapProps {
  providerType: string;
}

export function PaperworkDependencyMap({ providerType }: PaperworkDependencyMapProps) {
  const categories = {
    foundation: "Business Foundation",
    certification: "Certification",
    staff: "Staff Requirements",
    operations: "Operations",
    revenue: "Revenue Cycle"
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <AlertTriangle className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-xl">Dependency Map</CardTitle>
            <p className="text-sm text-muted-foreground">
              Understanding which documents depend on others prevents bottlenecks
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Visual Flow */}
        <div className="space-y-6">
          {/* Legend */}
          <div className="flex flex-wrap gap-3 p-3 bg-muted/50 rounded-lg">
            <span className="text-xs font-medium text-muted-foreground">Categories:</span>
            {Object.entries(categories).map(([key, label]) => (
              <Badge key={key} variant="outline" className="text-xs">
                {label}
              </Badge>
            ))}
          </div>

          {/* Dependency Grid */}
          <div className="grid gap-4">
            {/* Foundation Row */}
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-3">Step 1: Business Foundation</h4>
              <div className="flex flex-wrap gap-3">
                {DEPENDENCY_NODES.filter(n => n.category === "foundation").map((node, index) => {
                  const colors = colorMap[node.color];
                  const Icon = node.icon;
                  return (
                    <motion.div
                      key={node.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-lg border-2",
                        colors.bg, colors.border
                      )}
                    >
                      <Icon className={cn("h-4 w-4", colors.text)} />
                      <span className="text-sm font-medium">{node.label}</span>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Arrow */}
            <div className="flex justify-center">
              <ArrowRight className="h-6 w-6 text-muted-foreground rotate-90" />
            </div>

            {/* Staff & Certification Row */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-3">Step 2: Certification</h4>
                <div className="flex flex-wrap gap-3">
                  {DEPENDENCY_NODES.filter(n => n.category === "certification").map((node, index) => {
                    const colors = colorMap[node.color];
                    const Icon = node.icon;
                    return (
                      <motion.div
                        key={node.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 + index * 0.1 }}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-lg border-2",
                          colors.bg, colors.border
                        )}
                      >
                        <Icon className={cn("h-4 w-4", colors.text)} />
                        <span className="text-sm font-medium">{node.label}</span>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-3">Step 2: Staff Requirements</h4>
                <div className="flex flex-wrap gap-3">
                  {DEPENDENCY_NODES.filter(n => n.category === "staff").map((node, index) => {
                    const colors = colorMap[node.color];
                    const Icon = node.icon;
                    return (
                      <motion.div
                        key={node.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 + index * 0.1 }}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-lg border-2",
                          colors.bg, colors.border
                        )}
                      >
                        <Icon className={cn("h-4 w-4", colors.text)} />
                        <span className="text-sm font-medium">{node.label}</span>
                        {node.dependencies.length > 0 && (
                          <Badge variant="outline" className="text-xs">
                            requires {node.dependencies.length}
                          </Badge>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Arrow */}
            <div className="flex justify-center">
              <ArrowRight className="h-6 w-6 text-muted-foreground rotate-90" />
            </div>

            {/* Operations Row */}
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-3">Step 3: Operations & Revenue</h4>
              <div className="flex flex-wrap gap-3">
                {DEPENDENCY_NODES.filter(n => n.category === "operations" || n.category === "revenue").map((node, index) => {
                  const colors = colorMap[node.color];
                  const Icon = node.icon;
                  return (
                    <motion.div
                      key={node.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-lg border-2",
                        colors.bg, colors.border
                      )}
                    >
                      <Icon className={cn("h-4 w-4", colors.text)} />
                      <span className="text-sm font-medium">{node.label}</span>
                      {node.dependencies.length > 0 && (
                        <Badge variant="outline" className="text-xs">
                          requires {node.dependencies.length}
                        </Badge>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Key Insight */}
          <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-amber-700">Critical Path Insight</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  <strong>Background checks</strong> are the most common bottleneck. They block staff training completion, 
                  which blocks client contact authorization. Start background checks immediately—don't wait for other 
                  paperwork to be "ready." Many agencies lose 2-6 weeks because they sequence this incorrectly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

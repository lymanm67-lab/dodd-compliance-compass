import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FileText,
  ClipboardCheck,
  Target,
  Search,
  FileCheck,
  TrendingUp,
  GraduationCap,
  BarChart3,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ConsultingTool } from "@/data/consultantDemoData";
import { toast } from "sonner";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  FileText,
  ClipboardCheck,
  Target,
  Search,
  FileCheck,
  TrendingUp,
  GraduationCap,
  BarChart3,
};

const categoryColors = {
  agreement: "bg-blue-500/10 text-blue-600 border-blue-500/30",
  assessment: "bg-purple-500/10 text-purple-600 border-purple-500/30",
  framework: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  template: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  worksheet: "bg-cyan-500/10 text-cyan-600 border-cyan-500/30",
};

export function ConsultantToolCard({ tool }: { tool: ConsultingTool }) {
  const Icon = iconMap[tool.icon] || FileText;

  const handleDownload = () => {
    toast.info("Template download coming soon! This will generate a pre-filled document.");
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <div className="p-2 rounded-lg bg-muted">
              <Icon className="h-5 w-5 text-cyan-600" />
            </div>
            <div>
              <CardTitle className="text-sm leading-tight">{tool.name}</CardTitle>
              <Badge className={cn("text-[10px] mt-1", categoryColors[tool.category])}>
                {tool.category}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground leading-relaxed">{tool.description}</p>
        
        <div className="bg-muted/50 rounded-md p-2">
          <p className="text-[10px] font-medium text-muted-foreground mb-1">WHEN TO USE</p>
          <p className="text-xs">{tool.useCase}</p>
        </div>

        <div>
          <p className="text-[10px] font-medium text-muted-foreground mb-1.5">SECTIONS</p>
          <div className="flex flex-wrap gap-1">
            {tool.sections.map((section, i) => (
              <Badge key={i} variant="outline" className="text-[10px] font-normal">
                {section}
              </Badge>
            ))}
          </div>
        </div>

        <Button variant="outline" size="sm" className="w-full mt-2" onClick={handleDownload}>
          <Download className="h-3.5 w-3.5 mr-1.5" />
          Download Template
        </Button>
      </CardContent>
    </Card>
  );
}

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { 
  Rocket, 
  TrendingUp, 
  AlertTriangle, 
  Shield, 
  RefreshCw,
  Clock,
  FileCheck,
  CalendarDays,
  GitCompare,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Download,
  DollarSign
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DemoScenario } from "@/components/DemoScenarios";
import html2canvas from "html2canvas";
import { toast } from "sonner";
import { useRef } from "react";

interface ScenarioData {
  id: DemoScenario;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  siteVisitDays: number;
  sitePrepRate: number;
  trainingRate: number;
  complianceRate: number;
  urgentItems: number;
  warningItems: number;
  snapshotResults: Record<string, string>;
  monthlyBudgetEstimate: string;
  averageRevenuePerClient: string;
}

const SCENARIO_DATA: ScenarioData[] = [
  {
    id: "new-agency",
    name: "New Agency",
    description: "Just starting DODD certification process",
    icon: <Rocket className="h-5 w-5" />,
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    siteVisitDays: 90,
    sitePrepRate: 25,
    trainingRate: 40,
    complianceRate: 35,
    urgentItems: 8,
    warningItems: 12,
    snapshotResults: {
      "org-structure": "yellow",
      "compliance-docs": "red",
      "staff-accountability": "yellow",
      "leadership-practices": "red",
      "quality-excellence": "red",
    },
    monthlyBudgetEstimate: "$15,000 - $25,000",
    averageRevenuePerClient: "$2,500/mo",
  },
  {
    id: "established-agency",
    name: "High-Performing",
    description: "Mature agency with excellent compliance",
    icon: <TrendingUp className="h-5 w-5" />,
    color: "text-emerald-600",
    bgColor: "bg-emerald-500/10",
    siteVisitDays: 180,
    sitePrepRate: 85,
    trainingRate: 92,
    complianceRate: 92,
    urgentItems: 0,
    warningItems: 2,
    snapshotResults: {
      "org-structure": "green",
      "compliance-docs": "green",
      "staff-accountability": "green",
      "leadership-practices": "yellow",
      "quality-excellence": "green",
    },
    monthlyBudgetEstimate: "$75,000 - $150,000",
    averageRevenuePerClient: "$4,200/mo",
  },
  {
    id: "struggling-agency",
    name: "Needs Improvement",
    description: "Agency facing compliance challenges",
    icon: <AlertTriangle className="h-5 w-5" />,
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    siteVisitDays: 45,
    sitePrepRate: 35,
    trainingRate: 48,
    complianceRate: 48,
    urgentItems: 15,
    warningItems: 8,
    snapshotResults: {
      "org-structure": "yellow",
      "compliance-docs": "red",
      "staff-accountability": "red",
      "leadership-practices": "yellow",
      "quality-excellence": "red",
    },
    monthlyBudgetEstimate: "$35,000 - $60,000",
    averageRevenuePerClient: "$2,800/mo",
  },
  {
    id: "pre-survey",
    name: "Pre-Survey Mode",
    description: "Survey in 2 weeks - crunch time",
    icon: <Shield className="h-5 w-5" />,
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    siteVisitDays: 14,
    sitePrepRate: 70,
    trainingRate: 75,
    complianceRate: 75,
    urgentItems: 5,
    warningItems: 7,
    snapshotResults: {
      "org-structure": "green",
      "compliance-docs": "yellow",
      "staff-accountability": "green",
      "leadership-practices": "yellow",
      "quality-excellence": "red",
    },
    monthlyBudgetEstimate: "$50,000 - $85,000",
    averageRevenuePerClient: "$3,500/mo",
  },
];

const DOMAIN_LABELS: Record<string, string> = {
  "org-structure": "Organizational Structure",
  "compliance-docs": "Compliance Docs",
  "staff-accountability": "Staff Accountability",
  "leadership-practices": "Leadership",
  "quality-excellence": "Quality Excellence",
};

function getStatusIcon(status: string) {
  switch (status) {
    case "green":
      return <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />;
    case "yellow":
      return <AlertCircle className="h-4 w-4 text-[hsl(var(--traffic-yellow))]" />;
    case "red":
      return <XCircle className="h-4 w-4 text-[hsl(var(--traffic-red))]" />;
    default:
      return null;
  }
}

interface DemoScenarioComparisonViewProps {
  className?: string;
  selectedScenarios?: DemoScenario[];
}

export function DemoScenarioComparisonView({ 
  className,
  selectedScenarios: initialSelected 
}: DemoScenarioComparisonViewProps) {
  const [open, setOpen] = useState(false);
  const [selectedScenarios, setSelectedScenarios] = useState<DemoScenario[]>(
    initialSelected || ["new-agency", "established-agency"]
  );
  const comparisonRef = useRef<HTMLDivElement>(null);

  const toggleScenario = (id: DemoScenario) => {
    if (!id) return;
    if (selectedScenarios.includes(id)) {
      if (selectedScenarios.length > 1) {
        setSelectedScenarios(selectedScenarios.filter(s => s !== id));
      }
    } else {
      if (selectedScenarios.length < 3) {
        setSelectedScenarios([...selectedScenarios, id]);
      } else {
        toast.error("Maximum 3 scenarios for comparison");
      }
    }
  };

  const selectedData = SCENARIO_DATA.filter(s => s.id && selectedScenarios.includes(s.id));

  const handleExportPDF = async () => {
    if (!comparisonRef.current) return;
    
    try {
      toast.loading("Generating PDF...");
      
      const canvas = await html2canvas(comparisonRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
      });
      
      const link = document.createElement("a");
      link.download = `scenario-comparison-${new Date().toISOString().split("T")[0]}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      
      toast.dismiss();
      toast.success("Comparison exported successfully!");
    } catch (error) {
      toast.dismiss();
      toast.error("Failed to export comparison");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={cn("gap-2", className)}>
          <GitCompare className="h-4 w-4" />
          Compare Scenarios
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GitCompare className="h-5 w-5 text-primary" />
            Demo Scenario Comparison
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Scenario Selection */}
          <div className="flex flex-wrap gap-2">
            {SCENARIO_DATA.map((scenario) => (
              <Button
                key={scenario.id}
                variant={selectedScenarios.includes(scenario.id!) ? "default" : "outline"}
                size="sm"
                onClick={() => toggleScenario(scenario.id)}
                className={cn(
                  "gap-2",
                  selectedScenarios.includes(scenario.id!) && scenario.color
                )}
              >
                {scenario.icon}
                {scenario.name}
              </Button>
            ))}
          </div>

          {/* Export Button */}
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={handleExportPDF} className="gap-2">
              <Download className="h-4 w-4" />
              Export Comparison
            </Button>
          </div>

          {/* Comparison Table */}
          <div ref={comparisonRef} className="bg-background p-4 rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[200px]">Metric</TableHead>
                  {selectedData.map((scenario) => (
                    <TableHead key={scenario.id} className="text-center">
                      <div className={cn("flex items-center justify-center gap-2", scenario.color)}>
                        {scenario.icon}
                        <span>{scenario.name}</span>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* Site Visit Days */}
                <TableRow>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-muted-foreground" />
                      Days to Site Visit
                    </div>
                  </TableCell>
                  {selectedData.map((scenario) => (
                    <TableCell key={scenario.id} className="text-center">
                      <Badge variant={scenario.siteVisitDays <= 30 ? "destructive" : "outline"}>
                        {scenario.siteVisitDays} days
                      </Badge>
                    </TableCell>
                  ))}
                </TableRow>

                {/* Compliance Rate */}
                <TableRow>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <FileCheck className="h-4 w-4 text-muted-foreground" />
                      Compliance Rate
                    </div>
                  </TableCell>
                  {selectedData.map((scenario) => (
                    <TableCell key={scenario.id}>
                      <div className="space-y-1">
                        <Progress value={scenario.complianceRate} className="h-2" />
                        <p className="text-center text-sm font-medium">{scenario.complianceRate}%</p>
                      </div>
                    </TableCell>
                  ))}
                </TableRow>

                {/* Site Prep Progress */}
                <TableRow>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      Site Prep Progress
                    </div>
                  </TableCell>
                  {selectedData.map((scenario) => (
                    <TableCell key={scenario.id}>
                      <div className="space-y-1">
                        <Progress value={scenario.sitePrepRate} className="h-2" />
                        <p className="text-center text-sm font-medium">{scenario.sitePrepRate}%</p>
                      </div>
                    </TableCell>
                  ))}
                </TableRow>

                {/* Training Completion */}
                <TableRow>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      Training Completion
                    </div>
                  </TableCell>
                  {selectedData.map((scenario) => (
                    <TableCell key={scenario.id}>
                      <div className="space-y-1">
                        <Progress value={scenario.trainingRate} className="h-2" />
                        <p className="text-center text-sm font-medium">{scenario.trainingRate}%</p>
                      </div>
                    </TableCell>
                  ))}
                </TableRow>

                {/* Urgent Items */}
                <TableRow>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                      Urgent Items
                    </div>
                  </TableCell>
                  {selectedData.map((scenario) => (
                    <TableCell key={scenario.id} className="text-center">
                      <Badge variant={scenario.urgentItems > 5 ? "destructive" : "secondary"}>
                        {scenario.urgentItems}
                      </Badge>
                    </TableCell>
                  ))}
                </TableRow>

                {/* Monthly Revenue Estimate */}
                <TableRow>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      Est. Monthly Revenue
                    </div>
                  </TableCell>
                  {selectedData.map((scenario) => (
                    <TableCell key={scenario.id} className="text-center text-sm font-medium">
                      {scenario.monthlyBudgetEstimate}
                    </TableCell>
                  ))}
                </TableRow>

                {/* Average Per Client */}
                <TableRow>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      Avg Revenue/Client
                    </div>
                  </TableCell>
                  {selectedData.map((scenario) => (
                    <TableCell key={scenario.id} className="text-center">
                      <Badge variant="outline" className="text-primary">
                        {scenario.averageRevenuePerClient}
                      </Badge>
                    </TableCell>
                  ))}
                </TableRow>

                {/* Snapshot Results Header */}
                <TableRow className="bg-muted/50">
                  <TableCell colSpan={selectedData.length + 1} className="font-semibold">
                    SCALE Snapshot Results
                  </TableCell>
                </TableRow>

                {/* Snapshot Domain Results */}
                {Object.keys(DOMAIN_LABELS).map((domain) => (
                  <TableRow key={domain}>
                    <TableCell className="font-medium text-sm">
                      {DOMAIN_LABELS[domain]}
                    </TableCell>
                    {selectedData.map((scenario) => (
                      <TableCell key={scenario.id} className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          {getStatusIcon(scenario.snapshotResults[domain])}
                          <span className="text-xs capitalize">{scenario.snapshotResults[domain]}</span>
                        </div>
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

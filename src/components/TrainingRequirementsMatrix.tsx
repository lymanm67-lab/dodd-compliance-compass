import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTrainingRequirements, TrainingType, ComplianceGap } from "@/hooks/useTrainingRequirements";
import { format } from "date-fns";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  FileText,
  Download,
  Users,
  Shield,
  TrendingUp,
  AlertOctagon,
  Loader2,
  GraduationCap,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  onGenerateReport?: () => void;
  refreshKey?: number;
}

export function TrainingRequirementsMatrix({ onGenerateReport, refreshKey }: Props) {
  const { loading, matrixData, trainingTypes, positionRequirements, getHighRiskGaps, refreshData } = useTrainingRequirements();
  const [selectedPosition, setSelectedPosition] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"matrix" | "gaps" | "requirements">("matrix");

  const filteredStaff = selectedPosition === "all"
    ? matrixData.staffMembers
    : matrixData.staffMembers.filter(s => s.position === selectedPosition);

  const filteredGaps = selectedPosition === "all"
    ? matrixData.gaps
    : matrixData.gaps.filter(g => g.position === selectedPosition);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "current":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "expiring":
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      case "expired":
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "current": return "bg-green-100 text-green-800";
      case "expiring": return "bg-amber-100 text-amber-800";
      case "expired": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  const getRiskBadge = (riskLevel: ComplianceGap["riskLevel"]) => {
    switch (riskLevel) {
      case "critical":
        return <Badge variant="destructive">Critical</Badge>;
      case "high":
        return <Badge className="bg-orange-500 hover:bg-orange-600">High Risk</Badge>;
      case "medium":
        return <Badge className="bg-amber-500 hover:bg-amber-600">Medium</Badge>;
      default:
        return <Badge className="bg-green-500 hover:bg-green-600">Compliant</Badge>;
    }
  };

  const uniquePositions = [...new Set(matrixData.staffMembers.map(s => s.position))];

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              Training Requirements Matrix
            </CardTitle>
            <CardDescription>
              Position-based training requirements and compliance tracking
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={refreshData}>
              <RefreshCw className="h-4 w-4 mr-1" />
              Refresh
            </Button>
            {onGenerateReport && (
              <Button size="sm" onClick={onGenerateReport}>
                <Download className="h-4 w-4 mr-1" />
                Export Report
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">{matrixData.overallCompliance}%</div>
            <div className="text-sm text-blue-600 dark:text-blue-400 flex items-center justify-center gap-1">
              <TrendingUp className="h-3 w-3" />
              Overall Compliance
            </div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-green-700 dark:text-green-300">{matrixData.fullyCompliant}</div>
            <div className="text-sm text-green-600 dark:text-green-400 flex items-center justify-center gap-1">
              <Shield className="h-3 w-3" />
              Fully Compliant
            </div>
          </div>
          <div className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950 dark:to-amber-900 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-amber-700 dark:text-amber-300">{matrixData.needsAttention}</div>
            <div className="text-sm text-amber-600 dark:text-amber-400 flex items-center justify-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              Needs Attention
            </div>
          </div>
          <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950 dark:to-red-900 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-red-700 dark:text-red-300">{matrixData.criticalGaps}</div>
            <div className="text-sm text-red-600 dark:text-red-400 flex items-center justify-center gap-1">
              <AlertOctagon className="h-3 w-3" />
              Critical Gaps
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-purple-700 dark:text-purple-300">{matrixData.totalStaff}</div>
            <div className="text-sm text-purple-600 dark:text-purple-400 flex items-center justify-center gap-1">
              <Users className="h-3 w-3" />
              Total Staff
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <Select value={selectedPosition} onValueChange={setSelectedPosition}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Filter by position" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Positions</SelectItem>
              {uniquePositions.map(pos => (
                <SelectItem key={pos} value={pos}>{pos}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)}>
          <TabsList className="w-full justify-start mb-4" data-demo="training-grid">
            <TabsTrigger value="matrix">
              <FileText className="h-4 w-4 mr-1" />
              Training Matrix
            </TabsTrigger>
            <TabsTrigger value="gaps" data-demo="add-training">
              <AlertTriangle className="h-4 w-4 mr-1" />
              Compliance Gaps ({matrixData.criticalGaps + matrixData.needsAttention})
            </TabsTrigger>
            <TabsTrigger value="requirements">
              <Shield className="h-4 w-4 mr-1" />
              Position Requirements
            </TabsTrigger>
          </TabsList>

          <TabsContent value="matrix">
            {filteredStaff.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No staff members found.</p>
                <p className="text-sm">Add staff members to view the training matrix.</p>
              </div>
            ) : (
              <ScrollArea className="w-full whitespace-nowrap rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="sticky left-0 bg-background z-10 min-w-[180px]">Staff Member</TableHead>
                      {trainingTypes.slice(0, 8).map(training => (
                        <TableHead key={training.id} className="text-center min-w-[100px]">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger className="cursor-help">
                                <span className="text-xs">{training.name.split("/")[0]}</span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="font-medium">{training.name}</p>
                                <p className="text-xs text-muted-foreground">{training.description}</p>
                                <p className="text-xs">Renewal: {training.renewalMonths} months</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableHead>
                      ))}
                      <TableHead className="text-center">Compliance</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStaff.map(staff => {
                      const gap = matrixData.gaps.find(g => g.staffId === staff.id);
                      return (
                        <TableRow key={staff.id}>
                          <TableCell className="sticky left-0 bg-background z-10 font-medium">
                            <div>
                              <div>{staff.name}</div>
                              <div className="text-xs text-muted-foreground">{staff.position}</div>
                            </div>
                          </TableCell>
                          {trainingTypes.slice(0, 8).map(training => {
                            const cellData = matrixData.matrix[staff.id]?.[training.id];
                            return (
                              <TableCell key={training.id} className="text-center">
                                {cellData ? (
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <div className={cn("inline-flex items-center justify-center p-1 rounded", getStatusColor(cellData.status))}>
                                          {getStatusIcon(cellData.status)}
                                        </div>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p className="font-medium">{cellData.trainingName}</p>
                                        {cellData.completionDate && (
                                          <p className="text-xs">Completed: {format(new Date(cellData.completionDate), "MMM d, yyyy")}</p>
                                        )}
                                        {cellData.expirationDate && (
                                          <p className="text-xs">Expires: {format(new Date(cellData.expirationDate), "MMM d, yyyy")}</p>
                                        )}
                                        {cellData.daysUntilExpiration !== undefined && (
                                          <p className="text-xs">
                                            {cellData.daysUntilExpiration < 0 
                                              ? `Expired ${Math.abs(cellData.daysUntilExpiration)} days ago`
                                              : `${cellData.daysUntilExpiration} days remaining`
                                            }
                                          </p>
                                        )}
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                ) : (
                                  <span className="text-muted-foreground text-xs">N/A</span>
                                )}
                              </TableCell>
                            );
                          })}
                          <TableCell className="text-center">
                            <div className="flex flex-col items-center gap-1">
                              <Progress value={gap?.compliancePercentage || 0} className="w-16 h-2" />
                              <span className="text-xs font-medium">{gap?.compliancePercentage || 0}%</span>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            )}
          </TabsContent>

          <TabsContent value="gaps">
            <ScrollArea className="h-[500px]">
              {filteredGaps.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-green-500" />
                  <p>All staff members are fully compliant!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredGaps.map(gap => (
                    <Card key={gap.staffId} className={cn(
                      "border-l-4",
                      gap.riskLevel === "critical" && "border-l-red-500",
                      gap.riskLevel === "high" && "border-l-orange-500",
                      gap.riskLevel === "medium" && "border-l-amber-500",
                      gap.riskLevel === "low" && "border-l-green-500",
                    )}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-medium">{gap.staffName}</h4>
                            <p className="text-sm text-muted-foreground">{gap.position}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {getRiskBadge(gap.riskLevel)}
                            <span className="text-sm font-medium">{gap.compliancePercentage}%</span>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          {gap.expiredTrainings.length > 0 && (
                            <div className="flex items-start gap-2">
                              <XCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                              <div>
                                <span className="text-sm font-medium text-red-700 dark:text-red-400">Expired:</span>
                                <span className="text-sm ml-1">{gap.expiredTrainings.join(", ")}</span>
                              </div>
                            </div>
                          )}
                          {gap.missingTrainings.length > 0 && (
                            <div className="flex items-start gap-2">
                              <Clock className="h-4 w-4 text-gray-500 mt-0.5 shrink-0" />
                              <div>
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Missing:</span>
                                <span className="text-sm ml-1">{gap.missingTrainings.join(", ")}</span>
                              </div>
                            </div>
                          )}
                          {gap.expiringTrainings.length > 0 && (
                            <div className="flex items-start gap-2">
                              <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                              <div>
                                <span className="text-sm font-medium text-amber-700 dark:text-amber-400">Expiring Soon:</span>
                                <span className="text-sm ml-1">{gap.expiringTrainings.join(", ")}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="requirements">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {positionRequirements.map(req => {
                const reqTrainings = req.requiredTrainings
                  .map(id => trainingTypes.find(t => t.id === id))
                  .filter(Boolean) as TrainingType[];
                
                return (
                  <Card key={req.position}>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        {req.position}
                      </CardTitle>
                      <CardDescription>
                        {reqTrainings.length} required trainings
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {reqTrainings.map(training => (
                          <div key={training.id} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className={cn(
                                "text-xs",
                                training.category === "safety" && "bg-blue-50 text-blue-700",
                                training.category === "clinical" && "bg-purple-50 text-purple-700",
                                training.category === "compliance" && "bg-green-50 text-green-700",
                                training.category === "core" && "bg-orange-50 text-orange-700",
                                training.category === "empathy" && "bg-pink-50 text-pink-700",
                              )}>
                                {training.category}
                              </Badge>
                              <span>{training.name}</span>
                            </div>
                            <span className="text-muted-foreground text-xs">
                              {training.renewalMonths}mo
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

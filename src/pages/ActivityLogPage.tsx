import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  FileText, 
  Lightbulb,
  Search,
  Plus,
  Home,
  FolderSearch,
  Pill,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FlaskConical
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useDemo } from "@/contexts/DemoContext";
import { LogEntry, LogType, logTypes } from "@/complianceModels";
import { demoComplianceLogs } from "@/lib/demoDataSeeder";
import { demoDecisionEvaluations } from "@/contexts/DemoContext";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";

const logTypeIcons: Record<LogType, React.ElementType> = {
  "Home visit": Home,
  "File audit": FolderSearch,
  "Medication check": Pill,
  "Internal monitoring": ClipboardList,
  "Training": ClipboardList,
};

const logTypeColors: Record<LogType, string> = {
  "Home visit": "bg-blue-500",
  "File audit": "bg-purple-500",
  "Medication check": "bg-green-500",
  "Internal monitoring": "bg-orange-500",
  "Training": "bg-teal-500",
};

export default function ActivityLogPage() {
  const [activeTab, setActiveTab] = useState("logs");
  const [searchTerm, setSearchTerm] = useState("");
  const [storedLogs] = useLocalStorage<LogEntry[]>("complianceLogs", []);
  const { isDemoMode } = useDemo();

  const logs = isDemoMode && storedLogs.length === 0 ? demoComplianceLogs : storedLogs;
  const decisions = isDemoMode ? demoDecisionEvaluations : [];

  const filteredLogs = useMemo(() => {
    if (!searchTerm) return logs.slice(0, 5);
    const term = searchTerm.toLowerCase();
    return logs.filter(log => 
      log.location.toLowerCase().includes(term) ||
      log.notes.toLowerCase().includes(term) ||
      log.type.toLowerCase().includes(term)
    ).slice(0, 5);
  }, [logs, searchTerm]);

  const logCounts = useMemo(() => {
    const counts: Record<LogType, number> = {
      "Home visit": 0,
      "File audit": 0,
      "Medication check": 0,
      "Internal monitoring": 0,
      "Training": 0,
    };
    logs.forEach(log => {
      counts[log.type]++;
    });
    return counts;
  }, [logs]);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "green":
        return { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-500/10", label: "Proceed" };
      case "yellow":
        return { icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-500/10", label: "Caution" };
      case "red":
        return { icon: XCircle, color: "text-red-500", bg: "bg-red-500/10", label: "Reconsider" };
      default:
        return { icon: Lightbulb, color: "text-muted-foreground", bg: "bg-muted", label: "Pending" };
    }
  };

  return (
    <Layout>
      <SEOHead
        title="Activity Log | Compliance Logs & Decisions"
        description="Track your compliance monitoring activities, decisions, and evaluations in one unified activity log."
      />

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Hero Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="bg-gradient-to-br from-purple-500/10 via-blue-500/5 to-cyan-500/10 rounded-2xl p-6 md:p-8 border border-purple-500/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-xl bg-purple-500/20">
                <FileText className="h-8 w-8 text-purple-600" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold whitespace-nowrap">Activity Log</h1>
                <p className="text-xs sm:text-sm text-muted-foreground">Compliance Logs & Decisions</p>
              </div>
            </div>
            <p className="text-muted-foreground max-w-2xl">
              Your unified hub for tracking monitoring activities, compliance logs, and strategic decisions.
            </p>
          </div>
        </motion.div>

        {/* Demo Mode Activation Tip */}
        {!isDemoMode && (
          <Card className="mb-6 bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800">
            <CardContent className="py-4">
              <div className="flex items-center gap-3">
                <FlaskConical className="h-5 w-5 text-amber-600 flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">Tip:</strong> Click the{" "}
                  <FlaskConical className="inline h-4 w-4 text-amber-600" /> flask icon in the header to activate{" "}
                  <strong className="text-foreground">Demo Mode</strong> and explore sample compliance logs and decisions.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {logTypes.map(type => {
            const Icon = logTypeIcons[type];
            const count = logCounts[type];
            return (
              <Card key={type} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", logTypeColors[type])}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{count}</p>
                    <p className="text-xs text-muted-foreground">{type}s</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="logs" className="gap-2">
              <FileText className="h-4 w-4" />
              Compliance Logs
            </TabsTrigger>
            <TabsTrigger value="decisions" className="gap-2">
              <Lightbulb className="h-4 w-4" />
              Decisions
            </TabsTrigger>
          </TabsList>

          {/* Logs Tab */}
          <TabsContent value="logs" className="space-y-6">
            <div className="flex gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Card>
              <CardContent className="p-4">
                {filteredLogs.length > 0 ? (
                  <div className="space-y-3">
                    {filteredLogs.map(log => {
                      const Icon = logTypeIcons[log.type];
                      return (
                        <div key={log.id} className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                          <div className={cn("w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0", logTypeColors[log.type])}>
                            <Icon className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <Badge variant="secondary">{log.type}</Badge>
                              <span className="text-sm font-medium">{log.location}</span>
                            </div>
                            {log.notes && (
                              <p className="text-sm text-muted-foreground line-clamp-1">{log.notes}</p>
                            )}
                            <p className="text-xs text-muted-foreground mt-1">
                              {format(parseISO(log.date), "MMM d, yyyy")}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground">No logs recorded yet</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Button asChild className="w-full">
              <Link to="/logs">
                <Plus className="mr-2 h-4 w-4" />
                Manage All Logs
              </Link>
            </Button>
          </TabsContent>

          {/* Decisions Tab */}
          <TabsContent value="decisions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Decision Evaluations</CardTitle>
                <CardDescription>
                  Track your strategic decisions and their outcomes
                </CardDescription>
              </CardHeader>
              <CardContent>
                {decisions.length > 0 ? (
                  <div className="space-y-3">
                    {decisions.slice(0, 5).map((decision, idx) => {
                      const config = getStatusConfig(decision.overallColor);
                      const StatusIcon = config.icon;
                      return (
                        <div key={decision.ideaId || idx} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                          <StatusIcon className={cn("h-5 w-5", config.color)} />
                          <div className="flex-1">
                            <p className="font-medium text-sm">Decision {idx + 1}</p>
                            <p className="text-xs text-muted-foreground line-clamp-1">{decision.summary}</p>
                          </div>
                          <Badge variant="outline" className={config.color}>{config.label}</Badge>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground">No decisions evaluated yet</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Button asChild className="w-full">
              <Link to="/decisions">
                <Lightbulb className="mr-2 h-4 w-4" />
                Evaluate New Decision
              </Link>
            </Button>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

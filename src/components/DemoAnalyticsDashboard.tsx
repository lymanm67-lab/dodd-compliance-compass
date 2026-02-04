import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  BarChart3,
  Clock,
  Eye,
  Download,
  Trash2,
  CheckCircle2,
  MessageSquare,
  Layers,
} from "lucide-react";
import { useDemoAnalytics } from "@/hooks/useDemoAnalytics";
import { toast } from "sonner";

interface DemoAnalyticsDashboardProps {
  className?: string;
}

const ALL_FEATURES = [
  "Dashboard",
  "Compliance Calendar",
  "Site Prep",
  "Certification Tracker",
  "Compliance Snapshot",
  "POC Helper",
  "DODD Updates",
  "Training Library",
  "Game Plan",
];

export function DemoAnalyticsDashboard({ className }: DemoAnalyticsDashboardProps) {
  const { summary, events, resetAnalytics, exportAnalytics } = useDemoAnalytics();

  const handleExport = () => {
    const data = exportAnalytics();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `demo-analytics-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Analytics exported!");
  };

  const handleReset = () => {
    resetAnalytics();
    toast.success("Analytics reset");
  };

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const coveragePercent = summary
    ? Math.round((summary.featuresVisited.length / ALL_FEATURES.length) * 100)
    : 0;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <BarChart3 className="h-4 w-4 mr-2" />
          Demo Analytics
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Demo Analytics
          </DialogTitle>
          <DialogDescription>
            Track your demo exploration and engagement
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Summary Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border p-3">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Eye className="h-4 w-4" />
                <span className="text-xs">Features Visited</span>
              </div>
              <p className="mt-1 text-2xl font-bold">
                {summary?.featuresVisited.length || 0}
                <span className="text-sm font-normal text-muted-foreground">
                  /{ALL_FEATURES.length}
                </span>
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span className="text-xs">Time Spent</span>
              </div>
              <p className="mt-1 text-2xl font-bold">
                {formatTime(summary?.timeSpentSeconds || 0)}
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Layers className="h-4 w-4" />
                <span className="text-xs">Scenarios Tried</span>
              </div>
              <p className="mt-1 text-2xl font-bold">
                {summary?.scenariosExplored.length || 0}
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <div className="flex items-center gap-2 text-muted-foreground">
                <BarChart3 className="h-4 w-4" />
                <span className="text-xs">Total Events</span>
              </div>
              <p className="mt-1 text-2xl font-bold">
                {summary?.totalEvents || 0}
              </p>
            </div>
          </div>

          {/* Feature Coverage */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Feature Coverage</span>
              <span className="font-medium">{coveragePercent}%</span>
            </div>
            <Progress value={coveragePercent} className="h-2" />
          </div>

          {/* Status Badges */}
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {summary?.completedTour && (
              <Badge variant="secondary" className="gap-1 text-xs whitespace-nowrap flex-shrink-0">
                <CheckCircle2 className="h-3 w-3 flex-shrink-0" />
                <span className="hidden sm:inline">Tour Completed</span>
                <span className="sm:hidden">Tour</span>
              </Badge>
            )}
            {summary?.feedbackSubmitted && (
              <Badge variant="secondary" className="gap-1 text-xs whitespace-nowrap flex-shrink-0">
                <MessageSquare className="h-3 w-3 flex-shrink-0" />
                <span className="hidden sm:inline">Feedback Submitted</span>
                <span className="sm:hidden">Feedback</span>
              </Badge>
            )}
          </div>

          <Separator />

          {/* Features Visited */}
          <div className="space-y-2">
            <p className="text-sm font-medium">Features Explored</p>
            <div className="flex flex-wrap gap-1">
              {ALL_FEATURES.map((feature) => {
                const visited = summary?.featuresVisited.includes(feature);
                // Shorten feature names for mobile
                const shortName = feature === "Compliance Calendar" ? "Calendar" 
                  : feature === "Certification Tracker" ? "Certs"
                  : feature === "Compliance Snapshot" ? "Snapshot"
                  : feature === "DODD Updates" ? "Updates"
                  : feature === "Training Library" ? "Training"
                  : feature === "Game Plan" ? "Plan"
                  : feature === "POC Helper" ? "POC"
                  : feature === "Site Prep" ? "Prep"
                  : feature;
                return (
                  <Badge
                    key={feature}
                    variant={visited ? "default" : "outline"}
                    className="text-xs whitespace-nowrap flex-shrink-0"
                  >
                    <span className="hidden sm:inline">{feature}</span>
                    <span className="sm:hidden">{shortName}</span>
                  </Badge>
                );
              })}
            </div>
          </div>

          {/* Recent Events */}
          {events.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Recent Activity</p>
              <div className="max-h-32 space-y-1 overflow-y-auto rounded-lg bg-muted/50 p-2 text-xs">
                {events.slice(-5).reverse().map((event, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-muted-foreground">
                      {event.event.replace(/_/g, " ")}
                      {event.feature && ` - ${event.feature}`}
                    </span>
                    <span className="text-muted-foreground/70">
                      {new Date(event.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Separator />

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={handleExport}
            >
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="flex-1 text-destructive hover:text-destructive"
              onClick={handleReset}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Reset
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

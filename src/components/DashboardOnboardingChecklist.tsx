import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle2, 
  Circle, 
  ChevronRight, 
  Sparkles, 
  X,
  Camera,
  BookOpen,
  Download,
  Play,
  ClipboardCheck,
  Settings2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { WorkspaceSetupStep } from "@/components/getting-started/WorkspaceSetupStep";

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  link?: string;
  /** If set, clicking opens this action instead of navigating */
  action?: "workspace-setup";
  localStorageKey: string;
}

const checklistItems: ChecklistItem[] = [
  {
    id: "workspace-setup",
    title: "Customize Your Workspace",
    description: "Pick your role to show only the tools you need (everything stays reachable)",
    icon: Settings2,
    action: "workspace-setup",
    localStorageKey: "workspace-setup-complete",
  },
  {
    id: "snapshot",
    title: "Take FocusOS Snapshot",
    description: "5-minute assessment of your compliance status",
    icon: Camera,
    link: "/snapshot",
    localStorageKey: "complianceResults",
  },
  {
    id: "tour",
    title: "Complete Free Features Tour",
    description: "Learn about all the free tools available",
    icon: Play,
    link: "/#free-tools",
    localStorageKey: "free-features-tour-complete",
  },
  {
    id: "mui",
    title: "Explore MUI Guide",
    description: "Learn Major Unusual Incident reporting",
    icon: BookOpen,
    link: "/mui-reporting",
    localStorageKey: "visited-mui-guide",
  },
  {
    id: "install",
    title: "Install the App",
    description: "Add to your home screen for quick access",
    icon: Download,
    link: "/install",
    localStorageKey: "pwa-installed",
  },
  {
    id: "waiver",
    title: "Compare Waivers",
    description: "Understand Ohio DD waiver differences",
    icon: ClipboardCheck,
    link: "/waiver-comparison",
    localStorageKey: "visited-waiver-comparison",
  },
];

export function DashboardOnboardingChecklist() {
  const { user } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());
  const [workspaceDialogOpen, setWorkspaceDialogOpen] = useState(false);

  useEffect(() => {
    // Check which items are completed
    const completed = new Set<string>();
    checklistItems.forEach((item) => {
      const value = localStorage.getItem(item.localStorageKey);
      if (value && value !== "false" && value !== "null") {
        completed.add(item.id);
      }
    });
    setCompletedItems(completed);

    // Check if checklist was dismissed
    const wasDismissed = localStorage.getItem("onboarding-checklist-dismissed");
    if (wasDismissed === "true") {
      setDismissed(true);
    }
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem("onboarding-checklist-dismissed", "true");
  };

  const handleItemClick = (item: ChecklistItem) => {
    if (item.action === "workspace-setup") {
      setWorkspaceDialogOpen(true);
      return;
    }
    // Mark as visited
    if (!localStorage.getItem(item.localStorageKey)) {
      localStorage.setItem(item.localStorageKey, "visited");
      setCompletedItems((prev) => new Set([...prev, item.id]));
    }
  };

  const handleWorkspaceComplete = () => {
    setCompletedItems((prev) => new Set([...prev, "workspace-setup"]));
  };

  const progress = (completedItems.size / checklistItems.length) * 100;
  const allComplete = completedItems.size === checklistItems.length;

  // Don't show if dismissed or all complete
  if (dismissed || allComplete || !user) {
    return (
      <WorkspaceSetupStep
        open={workspaceDialogOpen}
        onOpenChange={setWorkspaceDialogOpen}
        onComplete={handleWorkspaceComplete}
      />
    );
  }

  const renderItemInner = (item: ChecklistItem, isComplete: boolean) => {
    const Icon = item.icon;
    return (
      <>
        <div className={`p-2 rounded-lg ${isComplete ? "bg-green-100 dark:bg-green-900/30" : "bg-muted"}`}>
          <Icon className={`h-4 w-4 ${isComplete ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className={`font-medium text-sm ${isComplete ? "text-green-700 dark:text-green-300" : "text-foreground"}`}>
            {item.title}
          </p>
          <p className="text-xs text-muted-foreground truncate" title={item.description}>
            {item.description}
          </p>
        </div>
        {isComplete ? (
          <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0" />
        ) : (
          <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
        )}
      </>
    );
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
      >
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg text-foreground">Getting Started</CardTitle>
                  <p className="text-sm text-foreground">
                    Complete these steps to get the most out of your account
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={handleDismiss}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-muted-foreground">
                  {completedItems.size} of {checklistItems.length} completed
                </span>
                <Badge variant="secondary">{Math.round(progress)}%</Badge>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2">
              {checklistItems.map((item) => {
                const isComplete = completedItems.has(item.id);
                const baseClass = `flex items-center gap-3 p-3 rounded-lg transition-all w-full text-left ${
                  isComplete
                    ? "bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900"
                    : "bg-background hover:bg-muted border border-border hover:border-primary/30"
                }`;

                if (item.action) {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleItemClick(item)}
                      className={baseClass}
                    >
                      {renderItemInner(item, isComplete)}
                    </button>
                  );
                }

                return (
                  <Link
                    key={item.id}
                    to={item.link!}
                    onClick={() => handleItemClick(item)}
                    className={baseClass}
                  >
                    {renderItemInner(item, isComplete)}
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <WorkspaceSetupStep
          open={workspaceDialogOpen}
          onOpenChange={setWorkspaceDialogOpen}
          onComplete={handleWorkspaceComplete}
        />
      </motion.div>
    </AnimatePresence>
  );
}

// Export a reset function for testing
export function resetOnboardingChecklist() {
  localStorage.removeItem("onboarding-checklist-dismissed");
  checklistItems.forEach((item) => {
    localStorage.removeItem(item.localStorageKey);
  });
}

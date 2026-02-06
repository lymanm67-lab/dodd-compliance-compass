import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { clearDemoData } from "@/lib/demoDataSeeder";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ClearDataButtonProps {
  className?: string;
  variant?: "default" | "outline" | "ghost" | "destructive";
}

/**
 * A button component that clears all local/session storage data
 * Useful for authenticated users who want to start fresh
 */
export function ClearDataButton({ className = "", variant = "outline" }: ClearDataButtonProps) {
  const handleClearAllData = useCallback(() => {
    // Clear demo data
    clearDemoData();
    
    // Clear additional localStorage items
    const additionalKeys = [
      "auditBinderProgress",
      "roadmapProgress",
      "demo_tts_autoplay_done",
      "sitePrepStates",
      "trainingStatuses",
      "complianceLogs",
      "consultantActivityLogs",
      "staffMembers",
      "pocTemplates",
      "documentVault",
      "onboarding-new-hires",
      "complianceResults",
      "complianceAnswers",
      "snapshotDate",
      "demoSettings",
      "demoScenario",
    ];
    additionalKeys.forEach(key => localStorage.removeItem(key));
    
    // Clear sessionStorage
    sessionStorage.clear();
    
    toast.success("All saved data has been cleared");
    
    // Reload to reset all state
    setTimeout(() => {
      window.location.reload();
    }, 500);
  }, []);

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant={variant} className={`gap-2 ${className}`}>
          <Trash2 className="h-4 w-4" />
          Clear All Data
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Clear All Saved Data?</AlertDialogTitle>
          <AlertDialogDescription>
            This will remove all your locally saved progress including:
            <ul className="list-disc ml-4 mt-2 space-y-1">
              <li>Compliance Snapshot results</li>
              <li>Site Prep checklist progress</li>
              <li>Training status tracking</li>
              <li>Document vault entries</li>
              <li>POC drafts</li>
              <li>Staff onboarding progress</li>
              <li>All cached preferences</li>
            </ul>
            <p className="mt-2 font-medium">This action cannot be undone.</p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleClearAllData} 
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Clear All Data
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

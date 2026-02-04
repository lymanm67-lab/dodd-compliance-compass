import { AlertTriangle, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function RefresherDisclaimer() {
  return (
    <Alert className="mb-4 sm:mb-6 border-accent/50 bg-accent/10">
      <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-accent flex-shrink-0" />
      <AlertTitle className="text-accent font-semibold text-sm sm:text-base">
        Refresher Courses – Not for Official Credit
      </AlertTitle>
      <AlertDescription className="text-muted-foreground mt-2">
        <p className="mb-2 text-xs sm:text-sm">
          These courses are <strong>refreshers</strong> to help prepare for official DODD trainings.
        </p>
        <p className="text-[10px] sm:text-xs">
          <Info className="inline h-3 w-3 sm:h-4 sm:w-4 mr-1" />
          <strong>Note:</strong> Does <strong>NOT</strong> count toward required DODD hours.
        </p>
      </AlertDescription>
    </Alert>
  );
}

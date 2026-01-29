import { AlertTriangle, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function RefresherDisclaimer() {
  return (
    <Alert className="mb-6 border-accent/50 bg-accent/10">
      <AlertTriangle className="h-5 w-5 text-accent" />
      <AlertTitle className="text-accent font-semibold">
        Refresher Courses – Not for Official Credit
      </AlertTitle>
      <AlertDescription className="text-muted-foreground mt-2">
        <p className="mb-2">
          These training courses are designed as <strong>refreshers and preparation tools</strong> to 
          help reinforce knowledge and prepare for your official DODD-required trainings.
        </p>
        <p className="text-sm">
          <Info className="inline h-4 w-4 mr-1" />
          <strong>Important:</strong> Completing these courses does <strong>NOT</strong> count toward 
          your required annual DODD training hours. You must still complete all mandated trainings 
          through approved DODD providers to maintain compliance.
        </p>
      </AlertDescription>
    </Alert>
  );
}

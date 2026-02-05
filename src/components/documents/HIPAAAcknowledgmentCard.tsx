import { Card, CardContent } from "@/components/ui/card";
import { Shield, CheckCircle2 } from "lucide-react";
import { useHIPAAAcknowledgment } from "@/hooks/useHIPAAAcknowledgment";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function HIPAAAcknowledgmentCard() {
  const { user } = useAuth();
  const { hasAcknowledged, acknowledgmentData, isLoading } = useHIPAAAcknowledgment();

  if (!user || isLoading) return null;

  const signed = hasAcknowledged && acknowledgmentData;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card
            className={cn(
              "transition-all hover:shadow-md",
              signed ? "border-traffic-green/30 bg-traffic-green/5" : "border-destructive/30 bg-destructive/5"
            )}
          >
            <CardContent className="p-4 flex items-center gap-3">
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center",
                signed ? "bg-traffic-green" : "bg-destructive"
              )}>
                {signed ? (
                  <CheckCircle2 className="h-5 w-5 text-white" />
                ) : (
                  <Shield className="h-5 w-5 text-white" />
                )}
              </div>
              <div>
                <p className="text-sm font-bold text-foreground leading-tight">
                  {signed ? "Signed" : "Pending"}
                </p>
                <p className="text-xs text-muted-foreground">HIPAA Agreement</p>
              </div>
            </CardContent>
          </Card>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs">
          {signed ? (
            <div className="text-xs space-y-1">
              <p className="font-medium">Security & HIPAA Compliance Acknowledgment</p>
              <p>Signed by: {acknowledgmentData.full_name}</p>
              <p>Date: {format(new Date(acknowledgmentData.acknowledged_at), "MMM d, yyyy 'at' h:mm a")}</p>
              <p>Version: {acknowledgmentData.version}</p>
            </div>
          ) : (
            <p className="text-xs">HIPAA acknowledgment not yet signed</p>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

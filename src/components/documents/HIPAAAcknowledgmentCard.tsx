import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle2, Calendar, User } from "lucide-react";
import { useHIPAAAcknowledgment } from "@/hooks/useHIPAAAcknowledgment";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";

export function HIPAAAcknowledgmentCard() {
  const { user } = useAuth();
  const { hasAcknowledged, acknowledgmentData, isLoading } = useHIPAAAcknowledgment();

  if (!user || isLoading || !hasAcknowledged) return null;

  const data = acknowledgmentData;

  return (
    <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-traffic-green/5">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-traffic-green/10 flex items-center justify-center flex-shrink-0">
            <Shield className="h-5 w-5 text-traffic-green" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <p className="font-medium text-foreground">Security & HIPAA Compliance Acknowledgment</p>
              <Badge variant="outline" className="text-traffic-green border-traffic-green/50 gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Signed
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-2">
              Data Protection & HIPAA Compliance Agreement — digitally signed and recorded.
            </p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
              {data?.full_name && (
                <span className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  {data.full_name}
                </span>
              )}
              {data?.acknowledged_at && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Signed {format(new Date(data.acknowledged_at), "MMM d, yyyy 'at' h:mm a")}
                </span>
              )}
              {data?.version && (
                <span>Version {data.version}</span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

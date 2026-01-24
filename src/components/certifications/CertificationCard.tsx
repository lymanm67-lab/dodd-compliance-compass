import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  Plus,
  Edit,
  Trash2
} from "lucide-react";
import { format, differenceInDays, isPast } from "date-fns";
import { ExpirationCountdown } from "./ExpirationCountdown";

interface CertificationType {
  id: string;
  name: string;
  description: string | null;
  validity_months: number;
  is_required: boolean;
}

interface Certification {
  id: string;
  certification_type_id: string;
  issue_date: string;
  expiration_date: string;
  certificate_number: string | null;
  issuing_organization: string | null;
  certification_type?: CertificationType;
}

interface CertificationCardProps {
  certificationType: CertificationType;
  certification?: Certification;
  onAdd: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function CertificationCard({ 
  certificationType, 
  certification, 
  onAdd, 
  onEdit, 
  onDelete 
}: CertificationCardProps) {
  const getStatus = () => {
    if (!certification) return "missing";
    
    const expirationDate = new Date(certification.expiration_date);
    const today = new Date();
    const daysUntilExpiration = differenceInDays(expirationDate, today);

    if (isPast(expirationDate)) return "expired";
    if (daysUntilExpiration <= 30) return "critical";
    if (daysUntilExpiration <= 60) return "warning";
    return "valid";
  };

  const status = getStatus();

  const getStatusConfig = () => {
    switch (status) {
      case "valid":
        return {
          icon: CheckCircle2,
          color: "text-[hsl(var(--traffic-green))]",
          bg: "bg-[hsl(var(--traffic-green))]/10",
          border: "border-[hsl(var(--traffic-green))]/30",
          label: "Valid",
        };
      case "warning":
        return {
          icon: AlertTriangle,
          color: "text-[hsl(var(--traffic-yellow))]",
          bg: "bg-[hsl(var(--traffic-yellow))]/10",
          border: "border-[hsl(var(--traffic-yellow))]/30",
          label: "Expiring Soon",
        };
      case "critical":
        return {
          icon: AlertTriangle,
          color: "text-orange-500",
          bg: "bg-orange-500/10",
          border: "border-orange-500/30",
          label: "Expires within 30 days",
        };
      case "expired":
        return {
          icon: XCircle,
          color: "text-[hsl(var(--traffic-red))]",
          bg: "bg-[hsl(var(--traffic-red))]/10",
          border: "border-[hsl(var(--traffic-red))]/30",
          label: "Expired",
        };
      default:
        return {
          icon: Plus,
          color: "text-muted-foreground",
          bg: "bg-muted",
          border: "border-dashed border-muted-foreground/30",
          label: "Not Added",
        };
    }
  };

  const config = getStatusConfig();
  const StatusIcon = config.icon;

  const getDaysText = () => {
    if (!certification) return null;
    
    const expirationDate = new Date(certification.expiration_date);
    const today = new Date();
    const daysUntilExpiration = differenceInDays(expirationDate, today);

    if (daysUntilExpiration < 0) {
      return `Expired ${Math.abs(daysUntilExpiration)} days ago`;
    }
    if (daysUntilExpiration === 0) {
      return "Expires today!";
    }
    if (daysUntilExpiration === 1) {
      return "Expires tomorrow!";
    }
    return `${daysUntilExpiration} days remaining`;
  };

  return (
    <Card className={`transition-all hover:shadow-md ${config.border} ${status === "missing" ? "border-dashed" : ""}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full ${config.bg} flex items-center justify-center`}>
              <StatusIcon className={`h-5 w-5 ${config.color}`} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-foreground">{certificationType.name}</span>
                {certificationType.is_required && (
                  <Badge variant="secondary" className="text-xs">Required</Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {certificationType.description || `Valid for ${certificationType.validity_months} months`}
              </p>
            </div>
          </div>
          <Badge 
            variant="outline" 
            className={`${config.color} ${config.border} ${config.bg}`}
          >
            {config.label}
          </Badge>
        </div>

        {certification ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>Expires: {format(new Date(certification.expiration_date), "MMM d, yyyy")}</span>
              </div>
              <ExpirationCountdown 
                expirationDate={certification.expiration_date}
                size="sm"
              />
            </div>
            
            {certification.certificate_number && (
              <p className="text-xs text-muted-foreground">
                Cert #: {certification.certificate_number}
              </p>
            )}
            
            <div className="flex gap-2 mt-3">
              <Button variant="outline" size="sm" onClick={onEdit} className="flex-1">
                <Edit className="h-3 w-3 mr-1" />
                Update
              </Button>
              <Button variant="outline" size="sm" onClick={onDelete} className="text-destructive hover:text-destructive">
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        ) : (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onAdd} 
            className="w-full mt-2 border-dashed"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Certification
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

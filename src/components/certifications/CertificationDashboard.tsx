import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  Users,
  Award,
  Clock,
  TrendingUp
} from "lucide-react";

interface DashboardStats {
  totalStaff: number;
  totalCertifications: number;
  validCertifications: number;
  expiringCertifications: number;
  expiredCertifications: number;
  complianceRate: number;
}

interface CertificationDashboardProps {
  stats: DashboardStats;
  expiringItems: Array<{
    staffName: string;
    certificationName: string;
    expirationDate: string;
    daysRemaining: number;
  }>;
}

export function CertificationDashboard({ stats, expiringItems }: CertificationDashboardProps) {
  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Staff</p>
                <p className="text-3xl font-bold text-foreground">{stats.totalStaff}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Valid Certifications</p>
                <p className="text-3xl font-bold text-[hsl(var(--traffic-green))]">{stats.validCertifications}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-[hsl(var(--traffic-green))]/10 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-[hsl(var(--traffic-green))]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Expiring Soon</p>
                <p className="text-3xl font-bold text-[hsl(var(--traffic-yellow))]">{stats.expiringCertifications}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-[hsl(var(--traffic-yellow))]/10 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-[hsl(var(--traffic-yellow))]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Expired</p>
                <p className="text-3xl font-bold text-[hsl(var(--traffic-red))]">{stats.expiredCertifications}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-[hsl(var(--traffic-red))]/10 flex items-center justify-center">
                <XCircle className="h-6 w-6 text-[hsl(var(--traffic-red))]" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Compliance Rate */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-accent" />
            Overall Compliance Rate
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Progress value={stats.complianceRate} className="flex-1 h-3" />
            <span className={`text-2xl font-bold ${
              stats.complianceRate >= 90 ? "text-[hsl(var(--traffic-green))]" :
              stats.complianceRate >= 70 ? "text-[hsl(var(--traffic-yellow))]" :
              "text-[hsl(var(--traffic-red))]"
            }`}>
              {stats.complianceRate.toFixed(0)}%
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {stats.validCertifications} of {stats.totalCertifications} certifications are current
          </p>
        </CardContent>
      </Card>

      {/* Expiring Soon Alert */}
      {expiringItems.length > 0 && (
        <Card className="border-[hsl(var(--traffic-yellow))]/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2 text-[hsl(var(--traffic-yellow))]">
              <Clock className="h-5 w-5" />
              Action Required - Expiring Within 60 Days
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {expiringItems.slice(0, 5).map((item, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div>
                    <p className="font-medium text-foreground">{item.staffName}</p>
                    <p className="text-sm text-muted-foreground">{item.certificationName}</p>
                  </div>
                  <Badge 
                    variant="outline"
                    className={
                      item.daysRemaining <= 30 
                        ? "border-orange-500 text-orange-500 bg-orange-500/10"
                        : "border-[hsl(var(--traffic-yellow))] text-[hsl(var(--traffic-yellow))] bg-[hsl(var(--traffic-yellow))]/10"
                    }
                  >
                    {item.daysRemaining} days
                  </Badge>
                </div>
              ))}
              {expiringItems.length > 5 && (
                <p className="text-sm text-muted-foreground text-center">
                  + {expiringItems.length - 5} more certifications expiring soon
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

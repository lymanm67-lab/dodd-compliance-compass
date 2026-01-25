import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  FileText, 
  Award, 
  ClipboardCheck, 
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  BarChart3,
  RefreshCw,
} from "lucide-react";
import { useDemo, demoDocuments, demoStaffMembers, demoStaffCertifications, demoPOCTemplates, demoSitePrepProgress } from "@/contexts/DemoContext";
import { demoTrainingStaff, demoTrainingCompletions } from "@/lib/demoDataSeeder";
import { cn } from "@/lib/utils";
import { differenceInDays, isPast, parseISO } from "date-fns";

interface DemoDataSummaryDashboardProps {
  variant?: "compact" | "full";
  className?: string;
}

export function DemoDataSummaryDashboard({ variant = "compact", className }: DemoDataSummaryDashboardProps) {
  const { isDemoMode, refreshDemoData } = useDemo();

  const stats = useMemo(() => {
    // Documents stats
    const docsWithExpiration = demoDocuments.filter(d => d.expirationDate);
    const expiredDocs = docsWithExpiration.filter(d => isPast(parseISO(d.expirationDate!)));
    const expiringDocs = docsWithExpiration.filter(d => {
      const days = differenceInDays(parseISO(d.expirationDate!), new Date());
      return days > 0 && days <= 30;
    });
    const validDocs = docsWithExpiration.filter(d => {
      const days = differenceInDays(parseISO(d.expirationDate!), new Date());
      return days > 30;
    });

    // Certifications stats
    const expiredCerts = demoStaffCertifications.filter(c => isPast(parseISO(c.expiration_date)));
    const expiringCerts = demoStaffCertifications.filter(c => {
      const days = differenceInDays(parseISO(c.expiration_date), new Date());
      return days > 0 && days <= 30;
    });
    const validCerts = demoStaffCertifications.filter(c => {
      const days = differenceInDays(parseISO(c.expiration_date), new Date());
      return days > 30;
    });

    // Training stats
    const expiredTrainings = demoTrainingCompletions.filter(t => 
      t.expiration_date && isPast(parseISO(t.expiration_date))
    );
    const expiringTrainings = demoTrainingCompletions.filter(t => {
      if (!t.expiration_date) return false;
      const days = differenceInDays(parseISO(t.expiration_date), new Date());
      return days > 0 && days <= 30;
    });

    // Site prep stats
    const completedPrep = demoSitePrepProgress.filter(p => p.status === "done").length;
    const inProgressPrep = demoSitePrepProgress.filter(p => p.status === "in_progress").length;
    const totalPrep = demoSitePrepProgress.length;

    // POC stats
    const activePOCs = demoPOCTemplates.filter(p => p.status !== "implemented").length;
    const completedPOCs = demoPOCTemplates.filter(p => p.status === "implemented").length;

    return {
      staff: demoStaffMembers.length,
      trainingStaff: demoTrainingStaff.length,
      documents: {
        total: demoDocuments.length,
        expired: expiredDocs.length,
        expiring: expiringDocs.length,
        valid: validDocs.length + (demoDocuments.length - docsWithExpiration.length),
      },
      certifications: {
        total: demoStaffCertifications.length,
        expired: expiredCerts.length,
        expiring: expiringCerts.length,
        valid: validCerts.length,
      },
      trainings: {
        total: demoTrainingCompletions.length,
        expired: expiredTrainings.length,
        expiring: expiringTrainings.length,
      },
      sitePrep: {
        completed: completedPrep,
        inProgress: inProgressPrep,
        total: totalPrep,
        percentage: Math.round((completedPrep / totalPrep) * 100),
      },
      pocs: {
        active: activePOCs,
        completed: completedPOCs,
        total: demoPOCTemplates.length,
      },
    };
  }, []);

  if (!isDemoMode) return null;

  if (variant === "compact") {
    return (
      <div className={cn("flex flex-wrap items-center gap-2 text-xs", className)}>
        <Badge variant="outline" className="gap-1 bg-primary/5">
          <Users className="h-3 w-3" />
          {stats.staff} Staff
        </Badge>
        <Badge variant="outline" className="gap-1 bg-primary/5">
          <FileText className="h-3 w-3" />
          {stats.documents.total} Docs
        </Badge>
        <Badge variant="outline" className="gap-1 bg-primary/5">
          <Award className="h-3 w-3" />
          {stats.certifications.total} Certs
        </Badge>
        {(stats.documents.expired + stats.certifications.expired) > 0 && (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" />
            {stats.documents.expired + stats.certifications.expired} Expired
          </Badge>
        )}
        {(stats.documents.expiring + stats.certifications.expiring) > 0 && (
          <Badge className="gap-1 bg-amber-500 hover:bg-amber-600">
            <Clock className="h-3 w-3" />
            {stats.documents.expiring + stats.certifications.expiring} Expiring
          </Badge>
        )}
      </div>
    );
  }

  return (
    <Card className={cn("bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20", className)}>
      <CardContent className="py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Demo Data Summary</h3>
          </div>
          <Button variant="ghost" size="sm" onClick={refreshDemoData} className="h-8">
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {/* Staff */}
          <div className="bg-background/50 rounded-lg p-3 text-center">
            <Users className="h-5 w-5 mx-auto mb-1 text-blue-500" />
            <p className="text-2xl font-bold">{stats.trainingStaff}</p>
            <p className="text-xs text-muted-foreground">Staff Members</p>
          </div>

          {/* Documents */}
          <div className="bg-background/50 rounded-lg p-3 text-center">
            <FileText className="h-5 w-5 mx-auto mb-1 text-purple-500" />
            <p className="text-2xl font-bold">{stats.documents.total}</p>
            <p className="text-xs text-muted-foreground">Documents</p>
            <div className="flex justify-center gap-1 mt-1">
              {stats.documents.expired > 0 && (
                <Badge variant="destructive" className="text-[10px] px-1 h-4">{stats.documents.expired}</Badge>
              )}
              {stats.documents.expiring > 0 && (
                <Badge className="text-[10px] px-1 h-4 bg-amber-500">{stats.documents.expiring}</Badge>
              )}
              <Badge className="text-[10px] px-1 h-4 bg-green-500">{stats.documents.valid}</Badge>
            </div>
          </div>

          {/* Certifications */}
          <div className="bg-background/50 rounded-lg p-3 text-center">
            <Award className="h-5 w-5 mx-auto mb-1 text-green-500" />
            <p className="text-2xl font-bold">{stats.certifications.total}</p>
            <p className="text-xs text-muted-foreground">Certifications</p>
            <div className="flex justify-center gap-1 mt-1">
              {stats.certifications.expired > 0 && (
                <Badge variant="destructive" className="text-[10px] px-1 h-4">{stats.certifications.expired}</Badge>
              )}
              {stats.certifications.expiring > 0 && (
                <Badge className="text-[10px] px-1 h-4 bg-amber-500">{stats.certifications.expiring}</Badge>
              )}
              <Badge className="text-[10px] px-1 h-4 bg-green-500">{stats.certifications.valid}</Badge>
            </div>
          </div>

          {/* Trainings */}
          <div className="bg-background/50 rounded-lg p-3 text-center">
            <ClipboardCheck className="h-5 w-5 mx-auto mb-1 text-orange-500" />
            <p className="text-2xl font-bold">{stats.trainings.total}</p>
            <p className="text-xs text-muted-foreground">Training Records</p>
            <div className="flex justify-center gap-1 mt-1">
              {stats.trainings.expired > 0 && (
                <Badge variant="destructive" className="text-[10px] px-1 h-4">{stats.trainings.expired}</Badge>
              )}
              {stats.trainings.expiring > 0 && (
                <Badge className="text-[10px] px-1 h-4 bg-amber-500">{stats.trainings.expiring}</Badge>
              )}
            </div>
          </div>

          {/* Site Prep */}
          <div className="bg-background/50 rounded-lg p-3 text-center">
            <CheckCircle2 className="h-5 w-5 mx-auto mb-1 text-teal-500" />
            <p className="text-2xl font-bold">{stats.sitePrep.percentage}%</p>
            <p className="text-xs text-muted-foreground">Site Prep</p>
            <p className="text-[10px] text-muted-foreground mt-1">
              {stats.sitePrep.completed}/{stats.sitePrep.total} done
            </p>
          </div>

          {/* POCs */}
          <div className="bg-background/50 rounded-lg p-3 text-center">
            <AlertTriangle className="h-5 w-5 mx-auto mb-1 text-red-500" />
            <p className="text-2xl font-bold">{stats.pocs.active}</p>
            <p className="text-xs text-muted-foreground">Active POCs</p>
            <p className="text-[10px] text-muted-foreground mt-1">
              {stats.pocs.completed} completed
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-destructive" />
            <span>Expired</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-amber-500" />
            <span>Expiring (≤30d)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span>Valid</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

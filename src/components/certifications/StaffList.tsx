import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  UserPlus, 
  User, 
  Mail, 
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  XCircle
} from "lucide-react";
import { ExpirationCountdown } from "./ExpirationCountdown";

interface StaffMember {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  position: string | null;
  hire_date: string | null;
  status: string;
  certificationStatus?: "good" | "warning" | "expired" | "none";
  expiringCount?: number;
  expiredCount?: number;
  nextExpiration?: string | null;
}

interface StaffListProps {
  staff: StaffMember[];
  onSelectStaff: (staff: StaffMember) => void;
  onAddStaff: () => void;
  selectedStaffId?: string;
}

export function StaffList({ staff, onSelectStaff, onAddStaff, selectedStaffId }: StaffListProps) {
  const getStatusIcon = (status?: string) => {
    switch (status) {
      case "good":
        return <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-[hsl(var(--traffic-yellow))]" />;
      case "expired":
        return <XCircle className="h-4 w-4 text-[hsl(var(--traffic-red))]" />;
      default:
        return <User className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (member: StaffMember) => {
    if (member.expiredCount && member.expiredCount > 0) {
      return (
        <Badge variant="destructive" className="text-xs">
          {member.expiredCount} expired
        </Badge>
      );
    }
    if (member.expiringCount && member.expiringCount > 0 && member.nextExpiration) {
      return (
        <ExpirationCountdown 
          expirationDate={member.nextExpiration} 
          size="sm"
          showIcon={true}
        />
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">Staff Members</h3>
        <Button onClick={onAddStaff} size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
          <UserPlus className="h-4 w-4 mr-2" />
          Add Staff
        </Button>
      </div>

      {staff.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">No staff members yet</p>
            <Button onClick={onAddStaff} variant="outline">
              <UserPlus className="h-4 w-4 mr-2" />
              Add Your First Staff Member
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {staff.map((member) => (
            <Card 
              key={member.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedStaffId === member.id 
                  ? "ring-2 ring-accent border-accent" 
                  : "hover:border-accent/50"
              }`}
              onClick={() => onSelectStaff(member)}
            >
              <CardContent className="py-3 px-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      {getStatusIcon(member.certificationStatus)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-foreground truncate" title={`${member.first_name} ${member.last_name}`}>
                          {member.first_name} {member.last_name}
                        </span>
                        {member.status !== "active" && (
                          <Badge variant="secondary" className="text-xs flex-shrink-0">
                            {member.status}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        {member.position && (
                          <span className="truncate" title={member.position}>{member.position}</span>
                        )}
                        {member.email && (
                          <span className="hidden sm:flex items-center gap-1 truncate">
                            <Mail className="h-3 w-3 flex-shrink-0" />
                            <span className="truncate" title={member.email}>{member.email}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {getStatusBadge(member)}
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

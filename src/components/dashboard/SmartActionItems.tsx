import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { differenceInDays, parseISO, format, isPast } from "date-fns";
import {
  AlertTriangle,
  Calendar,
  GraduationCap,
  FileCheck,
  ArrowRight,
  Clock,
  Zap,
} from "lucide-react";

interface ActionItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  urgency: "critical" | "warning" | "info";
  dueLabel: string;
  icon: React.ElementType;
}

export function SmartActionItems() {
  const { user } = useAuth();

  // Fetch upcoming compliance events
  const { data: events } = useQuery({
    queryKey: ["smart-actions-events", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase
        .from("compliance_events")
        .select("id, title, event_date, status, event_type")
        .eq("user_id", user.id)
        .neq("status", "completed")
        .order("event_date", { ascending: true })
        .limit(10);
      return data ?? [];
    },
    enabled: !!user,
  });

  // Fetch certification expirations (staff_certifications is owned via staff_members.user_id)
  const { data: certs } = useQuery({
    queryKey: ["smart-actions-certs", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("staff_members")
        .select("id, first_name, last_name, staff_certifications(id, expiration_date, certification_type_id, certification_types(name))")
        .eq("user_id", user.id);
      if (error) throw error;
      const flat: any[] = [];
      (data as any[] | null)?.forEach((sm) => {
        (sm.staff_certifications ?? []).forEach((c: any) => {
          flat.push({
            id: c.id,
            expiration_date: c.expiration_date,
            certification_name: c.certification_types?.name ?? "Certification",
            staff_name: [sm.first_name, sm.last_name].filter(Boolean).join(" ") || "Staff",
          });
        });
      });
      return flat;
    },
    enabled: !!user,
  });


  const actionItems = useMemo(() => {
    const items: ActionItem[] = [];
    const now = new Date();

    // Process compliance events
    events?.forEach((event) => {
      const eventDate = parseISO(event.event_date);
      const daysUntil = differenceInDays(eventDate, now);
      
      if (daysUntil > 30) return; // Only show within 30 days

      const urgency: ActionItem["urgency"] = 
        isPast(eventDate) || daysUntil <= 3 ? "critical" :
        daysUntil <= 14 ? "warning" : "info";

      items.push({
        id: `event-${event.id}`,
        title: event.title,
        subtitle: event.event_type,
        href: "/calendar",
        urgency,
        dueLabel: isPast(eventDate) ? "Overdue" : daysUntil === 0 ? "Today" : `${daysUntil}d`,
        icon: Calendar,
      });
    });

    // Process cert expirations
    certs?.forEach((cert: any) => {
      if (!cert.expiration_date) return;
      const expDate = parseISO(cert.expiration_date);
      const daysUntil = differenceInDays(expDate, now);
      
      if (daysUntil > 60) return;

      const urgency: ActionItem["urgency"] = 
        isPast(expDate) || daysUntil <= 7 ? "critical" :
        daysUntil <= 30 ? "warning" : "info";

      items.push({
        id: `cert-${cert.id}`,
        title: cert.certification_name || "Certification",
        subtitle: cert.staff_name || "Staff",
        href: "/certifications",
        urgency,
        dueLabel: isPast(expDate) ? "Expired" : `${daysUntil}d`,
        icon: GraduationCap,
      });
    });

    // Sort: critical first, then warning, then info
    const urgencyOrder = { critical: 0, warning: 1, info: 2 };
    return items.sort((a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency]).slice(0, 6);
  }, [events, certs]);

  if (actionItems.length === 0) {
    return null; // Don't render if no actions
  }

  const urgencyStyles = {
    critical: {
      badge: "bg-destructive/15 text-destructive border-destructive/30",
      dot: "bg-destructive",
      ring: "ring-destructive/20",
    },
    warning: {
      badge: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
      dot: "bg-amber-500",
      ring: "ring-amber-500/20",
    },
    info: {
      badge: "bg-primary/10 text-primary border-primary/30",
      dot: "bg-primary",
      ring: "ring-primary/20",
    },
  };

  return (
    <Card className="border-0 shadow-lg overflow-hidden mb-6">
      <div className="h-1 bg-gradient-to-r from-destructive via-amber-500 to-primary" />
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600">
            <Zap className="h-4 w-4 text-white" />
          </div>
          Action Items
          <Badge variant="secondary" className="ml-auto text-xs">
            {actionItems.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {actionItems.map((item) => {
          const styles = urgencyStyles[item.urgency];
          return (
            <Link
              key={item.id}
              to={item.href}
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg transition-all",
                "hover:bg-muted/80 group ring-1",
                styles.ring
              )}
            >
              <div className={cn("w-2 h-2 rounded-full flex-shrink-0", styles.dot)} />
              <item.icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.title}</p>
                <p className="text-xs text-muted-foreground truncate">{item.subtitle}</p>
              </div>
              <Badge variant="outline" className={cn("text-[10px] flex-shrink-0", styles.badge)}>
                <Clock className="h-3 w-3 mr-1" />
                {item.dueLabel}
              </Badge>
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}

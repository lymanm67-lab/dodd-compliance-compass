import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProviderType } from "@/hooks/useProviderType";
import { cn } from "@/lib/utils";
import {
  CalendarCheck,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Users,
  ArrowRight,
  CheckCircle2,
  Bell,
  FileText,
  Loader2,
  X,
} from "lucide-react";
import { format, isToday, isTomorrow, differenceInDays, parseISO, isPast } from "date-fns";

interface DigestItem {
  id: string;
  type: "task" | "cert_expiring" | "clock_in" | "compliance" | "overdue";
  title: string;
  subtitle?: string;
  urgency: "critical" | "warning" | "info";
  href?: string;
  dueDate?: string;
}

export function TodayDigestWidget() {
  const { user } = useAuth();
  const { providerType } = useProviderType();
  const isConsultant = providerType === "consultant";
  const [items, setItems] = useState<DigestItem[]>([]);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const dismissItem = (id: string) => {
    setDismissedIds((prev) => new Set(prev).add(id));
  };

  const visibleItems = items.filter((i) => !dismissedIds.has(i.id));

  useEffect(() => {
    if (!user) return;
    loadDigestData();
  }, [user]);

  const loadDigestData = async () => {
    if (!user) return;
    setLoading(true);
    const digestItems: DigestItem[] = [];

    try {
      // 1. Expiring certifications (next 30 days)
      const { data: certs } = await supabase
        .from("compliance_events")
        .select("*")
        .eq("user_id", user.id)
        .gte("event_date", new Date().toISOString().split("T")[0])
        .order("event_date", { ascending: true })
        .limit(10);

      certs?.forEach((cert) => {
        const days = differenceInDays(parseISO(cert.event_date), new Date());
        const urgency = days <= 7 ? "critical" : days <= 14 ? "warning" : "info";
        digestItems.push({
          id: `cert-${cert.id}`,
          type: "cert_expiring",
          title: cert.title,
          subtitle: isToday(parseISO(cert.event_date))
            ? "Due today!"
            : isTomorrow(parseISO(cert.event_date))
            ? "Due tomorrow"
            : `Due in ${days} days`,
          urgency,
          href: "/calendar",
          dueDate: cert.event_date,
        });
      });

      // 2. Pending EVV clock-ins (skip for consultants)
      if (!isConsultant) {
        const todayStr = new Date().toISOString().split("T")[0];
        const { data: visits } = await supabase
          .from("evv_visits")
          .select("*, evv_clients(first_name, last_name)")
          .eq("user_id", user.id)
          .eq("status", "in_progress")
          .limit(5);

        visits?.forEach((visit) => {
          const clientName = visit.evv_clients
            ? `${visit.evv_clients.first_name} ${visit.evv_clients.last_name}`
            : "Unknown Client";
          digestItems.push({
            id: `visit-${visit.id}`,
            type: "clock_in",
            title: `Pending clock-out: ${clientName}`,
            subtitle: visit.service_type,
            urgency: "warning",
            href: "/evv",
          });
        });
      }

      // 3. Overdue billing claims (skip for consultants)
      if (!isConsultant) {
        const { data: claims } = await supabase
          .from("billing_claims")
          .select("*")
          .eq("user_id", user.id)
          .eq("status", "denied")
          .limit(5);

        claims?.forEach((claim) => {
          digestItems.push({
            id: `claim-${claim.id}`,
            type: "overdue",
            title: `Denied claim: ${claim.service_code}`,
            subtitle: claim.denial_reason || "Review required",
            urgency: "critical",
            href: "/billing",
          });
        });
      }

      // 4. Unread notifications
      const { data: notifications } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .eq("is_read", false)
        .order("created_at", { ascending: false })
        .limit(3);

      notifications?.forEach((n) => {
        digestItems.push({
          id: `notif-${n.id}`,
          type: "compliance",
          title: n.title,
          subtitle: n.message?.substring(0, 60),
          urgency: n.type === "compliance_alert" ? "critical" : "info",
          href: "/notifications",
        });
      });
    } catch (err) {
      console.error("Error loading digest:", err);
    }

    setItems(digestItems);
    setLoading(false);
  };

  const urgencyConfig = {
    critical: {
      bg: "bg-destructive/10",
      border: "border-destructive/30",
      icon: AlertTriangle,
      iconColor: "text-destructive",
      badge: "bg-destructive text-destructive-foreground",
    },
    warning: {
      bg: "bg-amber-500/10",
      border: "border-amber-500/30",
      icon: Clock,
      iconColor: "text-amber-500",
      badge: "bg-amber-500 text-white",
    },
    info: {
      bg: "bg-primary/10",
      border: "border-primary/30",
      icon: Bell,
      iconColor: "text-primary",
      badge: "bg-primary/20 text-primary",
    },
  };

  const criticalCount = visibleItems.filter((i) => i.urgency === "critical").length;
  const warningCount = visibleItems.filter((i) => i.urgency === "warning").length;

  return (
    <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-card/80 overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-primary/80">
              <CalendarCheck className="h-4 w-4 text-primary-foreground" />
            </div>
            Today's Priorities
          </CardTitle>
          <div className="flex items-center gap-1.5">
            {criticalCount > 0 && (
              <Badge className="bg-destructive text-destructive-foreground text-[10px]">
                {criticalCount} urgent
              </Badge>
            )}
            {warningCount > 0 && (
              <Badge variant="outline" className="border-amber-500 text-amber-500 text-[10px]">
                {warningCount} pending
              </Badge>
            )}
            {visibleItems.length === 0 && !loading && (
              <Badge variant="outline" className="border-emerald-500 text-emerald-500 text-[10px]">
                All clear ✓
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="text-center py-6">
            <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-foreground">You're all caught up!</p>
            <p className="text-xs text-muted-foreground mt-1">
              No urgent items for today. Keep up the great work!
            </p>
          </div>
        ) : (
          <div className="max-h-[320px] overflow-y-auto space-y-2">
            {visibleItems.map((item) => {
              const config = urgencyConfig[item.urgency];
              const Icon = config.icon;
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg border transition-all hover:shadow-md overflow-hidden group",
                    config.bg,
                    config.border
                  )}
                >
                  <Link to={item.href || "#"} className="flex items-center gap-3 flex-1 min-w-0">
                    <Icon className={cn("h-4 w-4 flex-shrink-0", config.iconColor)} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground break-words">{item.title}</p>
                      {item.subtitle && (
                        <p className="text-xs text-muted-foreground">{item.subtitle}</p>
                      )}
                    </div>
                    <ArrowRight className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                  </Link>
                  <button
                    onClick={() => dismissItem(item.id)}
                    className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-muted flex-shrink-0"
                    aria-label="Dismiss notification"
                  >
                    <X className="h-3 w-3 text-muted-foreground" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

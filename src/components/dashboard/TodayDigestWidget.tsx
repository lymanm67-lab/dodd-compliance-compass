import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProviderType } from "@/hooks/useProviderType";
import { cn } from "@/lib/utils";
import {
  CalendarCheck,
  AlertTriangle,
  Clock,
  Bell,
  Loader2,
  X,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Check,
} from "lucide-react";
import { differenceInDays, parseISO, isToday, isTomorrow } from "date-fns";
import { getOnboardingNudges, getCompletedNudgeIds } from "./digest/onboardingNudges";
import { AddPriorityForm } from "./digest/AddPriorityForm";
import { toast } from "sonner";

interface DigestItem {
  id: string;
  type: "task" | "cert_expiring" | "clock_in" | "compliance" | "overdue" | "nudge" | "custom";
  title: string;
  subtitle?: string;
  urgency: "critical" | "warning" | "info";
  href?: string;
  dueDate?: string;
  isCustom?: boolean;
  isCompleted?: boolean;
}

const urgencyConfig = {
  critical: {
    bg: "bg-destructive/10",
    border: "border-destructive/30",
    icon: AlertTriangle,
    iconColor: "text-destructive",
  },
  warning: {
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    icon: Clock,
    iconColor: "text-amber-500",
  },
  info: {
    bg: "bg-primary/10",
    border: "border-primary/30",
    icon: Bell,
    iconColor: "text-primary",
  },
};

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

  const completeCustomPriority = async (itemId: string) => {
    // itemId format: "custom-<uuid>"
    const dbId = itemId.replace("custom-", "");
    const { error } = await supabase
      .from("user_priorities")
      .update({ is_completed: true })
      .eq("id", dbId);

    if (error) {
      toast.error("Failed to complete priority");
    } else {
      setItems((prev) => prev.filter((i) => i.id !== itemId));
      toast.success("Priority completed!");
    }
  };

  const deleteCustomPriority = async (itemId: string) => {
    const dbId = itemId.replace("custom-", "");
    const { error } = await supabase
      .from("user_priorities")
      .delete()
      .eq("id", dbId);

    if (error) {
      toast.error("Failed to delete priority");
    } else {
      setItems((prev) => prev.filter((i) => i.id !== itemId));
    }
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

      // 5. Custom user priorities
      const { data: customPriorities } = await supabase
        .from("user_priorities")
        .select("*")
        .eq("user_id", user.id)
        .eq("is_completed", false)
        .order("created_at", { ascending: true })
        .limit(10);

      customPriorities?.forEach((p) => {
        digestItems.push({
          id: `custom-${p.id}`,
          type: "custom",
          title: p.title,
          subtitle: p.subtitle || undefined,
          urgency: (p.urgency as "critical" | "warning" | "info") || "info",
          href: p.href || undefined,
          isCustom: true,
        });
      });

      // 6. Add onboarding nudges (with completion status)
      const nudges = getOnboardingNudges(providerType);
      const completedNudgeIds = await getCompletedNudgeIds(user.id);
      nudges.forEach((nudge) => {
        digestItems.push({
          id: nudge.id,
          type: "nudge",
          title: nudge.title,
          subtitle: completedNudgeIds.has(nudge.id) ? "Completed ✓" : nudge.subtitle,
          urgency: completedNudgeIds.has(nudge.id) ? "info" : nudge.urgency,
          href: nudge.href,
          isCompleted: completedNudgeIds.has(nudge.id),
        });
      });
    } catch (err) {
      console.error("Error loading digest:", err);
    }

    setItems(digestItems);
    setLoading(false);
  };

  const criticalCount = visibleItems.filter((i) => i.urgency === "critical").length;
  const warningCount = visibleItems.filter((i) => i.urgency === "warning").length;
  const hasOnlyNudges = visibleItems.length > 0 && visibleItems.every((i) => i.type === "nudge");
  // Sort: incomplete items first, completed last
  const sortedItems = [...visibleItems].sort((a, b) => (a.isCompleted ? 1 : 0) - (b.isCompleted ? 1 : 0));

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
            {hasOnlyNudges && (
              <Badge variant="outline" className="border-primary text-primary text-[10px]">
                Get started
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
              No urgent items for today. Add your own priorities below.
            </p>
          </div>
        ) : (
          <div className="max-h-[320px] overflow-y-auto space-y-2">
            {hasOnlyNudges && (
              <div className="flex items-center gap-2 mb-2 px-1">
                <Lightbulb className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
                <p className="text-xs text-muted-foreground">
                  Recommended next steps for your {providerType ? providerType.replace(/-/g, " ") : ""} setup:
                </p>
              </div>
            )}
            {sortedItems.map((item) => {
              const config = urgencyConfig[item.urgency];
              const Icon = item.isCompleted ? CheckCircle2 : item.type === "nudge" ? Lightbulb : config.icon;
              const iconColor = item.isCompleted ? "text-emerald-500" : item.type === "nudge" ? "text-amber-500" : config.iconColor;

              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg border transition-all hover:shadow-md overflow-hidden group",
                    item.isCompleted ? "bg-muted/50 border-muted opacity-70" : config.bg,
                    item.isCompleted ? "border-muted" : config.border
                  )}
                >
                  <Link to={item.href || "#"} className="flex items-center gap-3 flex-1 min-w-0">
                    <Icon className={cn("h-4 w-4 flex-shrink-0", iconColor)} />
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-sm font-medium text-foreground break-words", item.isCompleted && "line-through text-muted-foreground")}>{item.title}</p>
                      {item.subtitle && (
                        <p className="text-xs text-muted-foreground">{item.subtitle}</p>
                      )}
                    </div>
                    {item.isCompleted ? (
                      <Badge variant="outline" className="border-emerald-500 text-emerald-500 text-[10px] flex-shrink-0">
                        Done
                      </Badge>
                    ) : (
                      <ArrowRight className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                    )}
                  </Link>
                  {item.isCustom ? (
                    <div className="flex items-center gap-0.5 flex-shrink-0">
                      <button
                        onClick={() => completeCustomPriority(item.id)}
                        className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-emerald-100 dark:hover:bg-emerald-900/30"
                        aria-label="Complete priority"
                      >
                        <Check className="h-3 w-3 text-emerald-600" />
                      </button>
                      <button
                        onClick={() => deleteCustomPriority(item.id)}
                        className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-muted"
                        aria-label="Delete priority"
                      >
                        <X className="h-3 w-3 text-muted-foreground" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => dismissItem(item.id)}
                      className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-muted flex-shrink-0"
                      aria-label="Dismiss notification"
                    >
                      <X className="h-3 w-3 text-muted-foreground" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
        <AddPriorityForm onAdded={loadDigestData} />
      </CardContent>
    </Card>
  );
}

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bell, AlertTriangle, Clock, FileText, Shield, X, ChevronDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format, differenceInDays, parseISO } from "date-fns";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface Notification {
  id: string;
  type: "critical" | "warning" | "info";
  title: string;
  description: string;
  source: string;
  date: string;
  icon: typeof AlertTriangle;
}

export function NotificationCenter() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchNotifications();
  }, [user]);

  const fetchNotifications = async () => {
    if (!user) return;
    setLoading(true);
    const items: Notification[] = [];

    try {
      // Check compliance events due soon
      const { data: events } = await supabase
        .from("compliance_events")
        .select("id, title, event_date, status")
        .eq("user_id", user.id)
        .eq("status", "pending")
        .gte("event_date", new Date().toISOString())
        .order("event_date", { ascending: true })
        .limit(10);

      events?.forEach((event) => {
        const daysUntil = differenceInDays(parseISO(event.event_date), new Date());
        if (daysUntil <= 14) {
          items.push({
            id: `event-${event.id}`,
            type: daysUntil <= 3 ? "critical" : "warning",
            title: event.title,
            description: `Due ${format(parseISO(event.event_date), "MMM d")} (${daysUntil} day${daysUntil !== 1 ? "s" : ""})`,
            source: "Compliance",
            date: event.event_date,
            icon: daysUntil <= 3 ? AlertTriangle : Clock,
          });
        }
      });

      // Check expiring certifications
      const { data: certs } = await supabase
        .from("staff_certifications")
        .select("id, certification_name, expiration_date, staff_name")
        .eq("user_id", user.id)
        .gte("expiration_date", new Date().toISOString())
        .order("expiration_date", { ascending: true })
        .limit(10);

      certs?.forEach((cert) => {
        const daysUntil = differenceInDays(parseISO(cert.expiration_date), new Date());
        if (daysUntil <= 30) {
          items.push({
            id: `cert-${cert.id}`,
            type: daysUntil <= 7 ? "critical" : "warning",
            title: `${cert.staff_name}: ${cert.certification_name} expiring`,
            description: `Expires ${format(parseISO(cert.expiration_date), "MMM d")}`,
            source: "Credentials",
            date: cert.expiration_date,
            icon: Shield,
          });
        }
      });

      // Check pending claims
      const { data: claims } = await supabase
        .from("billing_claims")
        .select("id, claim_number, service_code, status")
        .eq("user_id", user.id)
        .eq("status", "denied")
        .order("created_at", { ascending: false })
        .limit(5);

      claims?.forEach((claim) => {
        items.push({
          id: `claim-${claim.id}`,
          type: "critical",
          title: `Claim ${claim.claim_number || claim.service_code} denied`,
          description: "Review and resubmit or appeal",
          source: "Billing",
          date: new Date().toISOString(),
          icon: FileText,
        });
      });
    } catch {
      // silently fail — notifications are non-blocking
    }

    // Sort: critical first, then by date
    items.sort((a, b) => {
      if (a.type === "critical" && b.type !== "critical") return -1;
      if (a.type !== "critical" && b.type === "critical") return 1;
      return 0;
    });

    setNotifications(items);
    setLoading(false);
  };

  const criticalCount = notifications.filter((n) => n.type === "critical").length;
  const displayItems = expanded ? notifications : notifications.slice(0, 4);

  if (loading || notifications.length === 0) return null;

  const typeStyles = {
    critical: "border-l-red-500 bg-red-500/5",
    warning: "border-l-amber-500 bg-amber-500/5",
    info: "border-l-blue-500 bg-blue-500/5",
  };

  return (
    <Card className="border-amber-500/20">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-amber-400" />
            <CardTitle className="text-sm">Notifications</CardTitle>
            {criticalCount > 0 && (
              <Badge variant="destructive" className="text-[10px] h-5 px-1.5">
                {criticalCount} urgent
              </Badge>
            )}
          </div>
          <Badge variant="secondary" className="text-[10px]">
            {notifications.length} total
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-1.5">
          {displayItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className={`flex items-start gap-2.5 p-2.5 rounded-lg border-l-2 ${typeStyles[item.type]}`}
              >
                <Icon className={`h-3.5 w-3.5 mt-0.5 flex-shrink-0 ${
                  item.type === "critical" ? "text-red-400" : item.type === "warning" ? "text-amber-400" : "text-blue-400"
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium leading-tight">{item.title}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{item.description}</p>
                </div>
                <Badge variant="outline" className="text-[9px] h-4 px-1 flex-shrink-0">
                  {item.source}
                </Badge>
              </div>
            );
          })}
        </div>
        {notifications.length > 4 && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full mt-2 text-xs h-7"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Show less" : `Show ${notifications.length - 4} more`}
            <ChevronDown className={`h-3 w-3 ml-1 transition-transform ${expanded ? "rotate-180" : ""}`} />
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

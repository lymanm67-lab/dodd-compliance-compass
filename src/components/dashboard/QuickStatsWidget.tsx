import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  TrendingUp,
  FileCheck,
  Users,
  CalendarCheck,
  Loader2,
} from "lucide-react";

interface Stat {
  label: string;
  value: number;
  icon: typeof TrendingUp;
  color: string;
}

export function QuickStatsWidget() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadStats();
  }, [user]);

  const loadStats = async () => {
    if (!user) return;
    setLoading(true);

    const [docs, events, clients, certs] = await Promise.all([
      supabase
        .from("documents")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id),
      supabase
        .from("compliance_events")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id),
      supabase
        .from("evv_clients")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id),
      supabase
        .from("compliance_events")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("status", "completed"),
    ]);

    setStats([
      { label: "Documents", value: docs.count ?? 0, icon: FileCheck, color: "text-primary" },
      { label: "Calendar Events", value: events.count ?? 0, icon: CalendarCheck, color: "text-amber-500" },
      { label: "Clients", value: clients.count ?? 0, icon: Users, color: "text-emerald-500" },
      { label: "Completed", value: certs.count ?? 0, icon: TrendingUp, color: "text-blue-500" },
    ]);
    setLoading(false);
  };

  return (
    <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-card/80">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600">
            <TrendingUp className="h-4 w-4 text-white" />
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="truncate">Quick Stats</span>
            </TooltipTrigger>
            <TooltipContent>Your account overview</TooltipContent>
          </Tooltip>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center gap-1.5 p-4 rounded-lg bg-muted/30 border border-border/50"
              >
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
                <span className="text-2xl font-bold text-foreground">{stat.value}</span>
                <span className="text-xs text-muted-foreground text-center">{stat.label}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

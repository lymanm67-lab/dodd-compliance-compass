import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { CalendarDays } from "lucide-react";
import { format, isSameDay, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

interface CalendarEvent {
  id: string;
  title: string;
  event_date: string;
  event_type: string;
}

export function MiniCalendarWidget() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    if (!user) return;
    loadEvents();
  }, [user]);

  const loadEvents = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("compliance_events")
      .select("id, title, event_date, event_type")
      .eq("user_id", user.id)
      .order("event_date", { ascending: true })
      .limit(100);
    if (data) setEvents(data);
  };

  const eventDates = events.map((e) => parseISO(e.event_date));

  const selectedDayEvents = events.filter(
    (e) => date && isSameDay(parseISO(e.event_date), date)
  );

  return (
    <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-card/80">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-primary/80">
              <CalendarDays className="h-4 w-4 text-primary-foreground" />
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="truncate">Compliance Calendar</span>
              </TooltipTrigger>
              <TooltipContent>Your upcoming compliance events</TooltipContent>
            </Tooltip>
          </CardTitle>
          <Badge
            variant="outline"
            className="text-[10px] cursor-pointer hover:bg-muted"
            onClick={() => navigate("/calendar")}
          >
            View all
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          className={cn("p-0 pointer-events-auto w-full")}
          classNames={{
            months: "w-full",
            month: "w-full",
            table: "w-full",
            head_row: "w-full",
            row: "w-full",
            cell: "text-center p-0 relative",
            day: cn(
              "h-8 w-8 p-0 font-normal text-sm mx-auto",
              "hover:bg-muted rounded-md transition-colors"
            ),
            day_selected: "bg-primary text-primary-foreground hover:bg-primary/90",
            day_today: "bg-accent text-accent-foreground font-bold",
          }}
          modifiers={{
            hasEvent: (day) =>
              eventDates.some((ed) => isSameDay(ed, day)),
          }}
          modifiersClassNames={{
            hasEvent: "ring-2 ring-primary/40 ring-offset-1 ring-offset-background rounded-md",
          }}
        />

        {/* Events for selected day */}
        <div className="mt-3 space-y-1.5 max-h-[80px] overflow-y-auto">
          {selectedDayEvents.length > 0 ? (
            selectedDayEvents.map((e) => (
              <div
                key={e.id}
                className="flex items-center gap-2 p-2 rounded-md bg-muted/40 text-sm cursor-pointer hover:bg-muted/60 transition-colors"
                onClick={() => navigate("/calendar")}
              >
                <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                <span className="truncate text-foreground text-xs font-medium">
                  {e.title}
                </span>
              </div>
            ))
          ) : date ? (
            <p className="text-xs text-muted-foreground text-center py-1">
              No events on {format(date, "MMM d")}
            </p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

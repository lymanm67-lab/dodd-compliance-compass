import { useState } from "react";
import { format, parseISO, differenceInDays } from "date-fns";
import { 
  Calendar, 
  Bell, 
  BellOff, 
  Eye, 
  Heart, 
  RefreshCw,
  GraduationCap,
  Clock,
  MapPin,
  Filter,
  Sparkles
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { IframeLinkViewer } from "@/components/IframeLinkViewer";
import { useDODDTrainingEvents, DODDTrainingEvent } from "@/hooks/useDODDTrainingEvents";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

function TrainingEventCard({ 
  event, 
  onToggleReminder,
  isAuthenticated 
}: { 
  event: DODDTrainingEvent;
  onToggleReminder: (id: string) => void;
  isAuthenticated: boolean;
}) {
  const daysUntil = event.event_date 
    ? differenceInDays(parseISO(event.event_date), new Date())
    : null;

  const getUrgencyColor = () => {
    if (daysUntil === null) return "bg-muted";
    if (daysUntil < 0) return "bg-muted text-muted-foreground";
    if (daysUntil <= 7) return "bg-destructive/10 text-destructive border-destructive/20";
    if (daysUntil <= 14) return "bg-warning/10 text-warning-foreground border-warning/20";
    return "bg-primary/5 border-primary/20";
  };

  return (
    <Card className={cn("transition-all hover:shadow-md", getUrgencyColor())}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              {event.is_empathy_training && (
                <Badge variant="secondary" className="bg-accent/20 text-accent-foreground">
                  <Heart className="h-3 w-3 mr-1" />
                  Empathy
                </Badge>
              )}
              {daysUntil !== null && daysUntil >= 0 && daysUntil <= 7 && (
                <Badge variant="destructive" className="text-xs">
                  {daysUntil === 0 ? "Today!" : `${daysUntil} days`}
                </Badge>
              )}
              {daysUntil !== null && daysUntil < 0 && (
                <Badge variant="outline" className="text-muted-foreground">
                  Past
                </Badge>
              )}
            </div>
            
            <h4 className="font-semibold text-sm line-clamp-2 mb-2">
              {event.title}
            </h4>
            
            {event.description && (
              <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                {event.description}
              </p>
            )}
            
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
              {event.event_date && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {format(parseISO(event.event_date), "MMM d, yyyy")}
                </span>
              )}
              {event.event_time && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {event.event_time}
                </span>
              )}
              {event.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {event.location}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            {isAuthenticated && event.event_date && daysUntil !== null && daysUntil >= 0 && (
              <Button
                variant={event.has_reminder ? "default" : "outline"}
                size="icon"
                className="h-8 w-8"
                onClick={() => onToggleReminder(event.id)}
                title={event.has_reminder ? "Remove reminder" : "Set reminder"}
              >
                {event.has_reminder ? (
                  <Bell className="h-4 w-4" />
                ) : (
                  <BellOff className="h-4 w-4" />
                )}
              </Button>
            )}
            
            {event.registration_url && (
              <IframeLinkViewer
                url={event.registration_url}
                title={event.title}
                description="Register for this training event"
                showExternalLink={false}
              >
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  title="Register"
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </IframeLinkViewer>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex gap-3">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <Skeleton className="h-8 w-8" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function DODDTrainingCalendar() {
  const { user } = useAuth();
  const {
    upcomingEvents,
    upcomingEmpathyEvents,
    eventsWithReminders,
    loading,
    syncing,
    syncTrainingEvents,
    toggleReminder,
  } = useDODDTrainingEvents();

  const [activeTab, setActiveTab] = useState("all");

  const filteredEvents = activeTab === "empathy" 
    ? upcomingEmpathyEvents 
    : activeTab === "reminders"
    ? eventsWithReminders
    : upcomingEvents;

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">DODD Training Calendar</CardTitle>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={syncTrainingEvents}
            disabled={syncing}
          >
            <RefreshCw className={cn("h-4 w-4 mr-2", syncing && "animate-spin")} />
            {syncing ? "Syncing..." : "Sync"}
          </Button>
        </div>
        <CardDescription>
          Upcoming training events from Ohio DODD including empathy initiative courses
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-3 mb-4">
            <TabsTrigger value="all" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px]">
              <Calendar className="h-3 w-3 mr-1" />
              All ({upcomingEvents.length})
            </TabsTrigger>
            <TabsTrigger value="empathy" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px]">
              <Heart className="h-3 w-3 mr-1" />
              Empathy ({upcomingEmpathyEvents.length})
            </TabsTrigger>
            <TabsTrigger value="reminders" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px]">
              <Bell className="h-3 w-3 mr-1" />
              My ({eventsWithReminders.length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value={activeTab} className="mt-0">
            {loading ? (
              <LoadingSkeleton />
            ) : filteredEvents.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">
                  {activeTab === "reminders" 
                    ? "No reminders set yet. Click the bell icon on any event to get notified."
                    : activeTab === "empathy"
                    ? "No empathy training events found. Try syncing to get the latest."
                    : "No upcoming events. Click sync to fetch the latest from DODD."
                  }
                </p>
                {activeTab !== "reminders" && (
                  <Button
                    variant="link"
                    size="sm"
                    onClick={syncTrainingEvents}
                    className="mt-2"
                  >
                    Sync now
                  </Button>
                )}
              </div>
            ) : (
              <ScrollArea className="h-[400px] pr-4">
                <div className="space-y-3">
                  {filteredEvents.map((event) => (
                    <TrainingEventCard
                      key={event.id}
                      event={event}
                      onToggleReminder={toggleReminder}
                      isAuthenticated={!!user}
                    />
                  ))}
                </div>
              </ScrollArea>
            )}
          </TabsContent>
        </Tabs>
        
        <div className="mt-4 pt-4 border-t">
          <IframeLinkViewer
            url="https://dodd.ohio.gov/training/training"
            title="DODD Training Calendar"
            description="View full calendar on DODD website"
            buttonVariant="ghost"
            buttonSize="sm"
            buttonClassName="text-xs text-muted-foreground hover:text-primary p-0 h-auto"
            triggerLabel="View full calendar on DODD website"
          />
        </div>
      </CardContent>
    </Card>
  );
}

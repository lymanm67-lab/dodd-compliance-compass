import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { CalendarClock, CalendarIcon, Settings2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format, differenceInDays, differenceInHours, isPast } from "date-fns";

interface ReviewSettings {
  nextReviewDate: string | null;
  reviewType: string;
  notes: string;
}

export function ReviewCountdown() {
  const [settings, setSettings] = useLocalStorage<ReviewSettings>("reviewSettings", {
    nextReviewDate: null,
    reviewType: "",
    notes: "",
  });
  const [isOpen, setIsOpen] = useState(false);
  const [tempSettings, setTempSettings] = useState(settings);
  const [tempDate, setTempDate] = useState<Date | undefined>(
    settings.nextReviewDate ? new Date(settings.nextReviewDate) : undefined
  );

  useEffect(() => {
    setTempSettings(settings);
    setTempDate(settings.nextReviewDate ? new Date(settings.nextReviewDate) : undefined);
  }, [settings]);

  const handleSave = () => {
    setSettings({
      ...tempSettings,
      nextReviewDate: tempDate ? format(tempDate, "yyyy-MM-dd") : null,
    });
    setIsOpen(false);
  };

  const daysUntilReview = settings.nextReviewDate
    ? differenceInDays(new Date(settings.nextReviewDate), new Date())
    : null;

  const getUrgencyLevel = () => {
    if (daysUntilReview === null) return "none";
    if (daysUntilReview < 0) return "overdue";
    if (daysUntilReview <= 5) return "critical";
    if (daysUntilReview <= 15) return "urgent";
    if (daysUntilReview <= 30) return "warning";
    return "normal";
  };

  const urgency = getUrgencyLevel();

  const urgencyStyles = {
    none: "bg-muted border-muted-foreground/20",
    overdue: "bg-traffic-red/10 border-traffic-red/50",
    critical: "bg-traffic-red/10 border-traffic-red/30",
    urgent: "bg-orange-500/10 border-orange-500/30",
    warning: "bg-traffic-yellow/10 border-traffic-yellow/30",
    normal: "bg-traffic-green/10 border-traffic-green/30",
  };

  const milestones = [60, 30, 15, 5, 1];
  const currentMilestone = milestones.find(m => daysUntilReview !== null && daysUntilReview <= m);

  return (
    <Card className={cn("border-2 transition-all", urgencyStyles[urgency])}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-navy" />
            Review Countdown
          </CardTitle>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Settings2 className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Set Review Date</DialogTitle>
                <DialogDescription>
                  Enter your next scheduled DODD review or survey date
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Review Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !tempDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {tempDate ? format(tempDate, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={tempDate}
                        onSelect={setTempDate}
                        initialFocus
                        className="p-3 pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>Review Type</Label>
                  <Input
                    placeholder="e.g., Annual Survey, Focused Review"
                    value={tempSettings.reviewType}
                    onChange={(e) => setTempSettings(prev => ({ ...prev, reviewType: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Input
                    placeholder="Any additional notes..."
                    value={tempSettings.notes}
                    onChange={(e) => setTempSettings(prev => ({ ...prev, notes: e.target.value }))}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button onClick={handleSave} className="bg-gold text-navy hover:bg-gold/90">
                  Save
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {settings.nextReviewDate ? (
          <div className="space-y-3">
            <div className="text-center">
              <div className={cn(
                "text-5xl font-bold",
                urgency === "overdue" || urgency === "critical" ? "text-traffic-red" :
                urgency === "urgent" ? "text-orange-500" :
                urgency === "warning" ? "text-traffic-yellow" :
                "text-traffic-green"
              )}>
                {daysUntilReview !== null && daysUntilReview < 0 
                  ? Math.abs(daysUntilReview) 
                  : daysUntilReview}
              </div>
              <p className="text-sm text-muted-foreground">
                {daysUntilReview !== null && daysUntilReview < 0 
                  ? "days overdue" 
                  : daysUntilReview === 1 
                  ? "day remaining" 
                  : "days remaining"}
              </p>
            </div>

            <div className="text-center text-sm">
              <p className="font-medium">{settings.reviewType || "DODD Review"}</p>
              <p className="text-muted-foreground">
                {format(new Date(settings.nextReviewDate), "EEEE, MMMM d, yyyy")}
              </p>
            </div>

            {/* Milestone alerts */}
            {currentMilestone && daysUntilReview !== null && daysUntilReview >= 0 && (
              <div className={cn(
                "flex items-center gap-2 p-2 rounded-lg text-sm",
                currentMilestone <= 5 ? "bg-traffic-red/20 text-traffic-red" :
                currentMilestone <= 15 ? "bg-orange-500/20 text-orange-600" :
                "bg-traffic-yellow/20 text-traffic-yellow"
              )}>
                <AlertTriangle className="h-4 w-4" />
                <span>{currentMilestone} day milestone reached!</span>
              </div>
            )}

            {daysUntilReview !== null && daysUntilReview > 60 && (
              <div className="flex items-center gap-2 p-2 rounded-lg bg-traffic-green/20 text-sm text-traffic-green">
                <CheckCircle2 className="h-4 w-4" />
                <span>Good buffer time before review</span>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-4">
            <CalendarClock className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground mb-3">
              No review date set
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsOpen(true)}
            >
              Set Review Date
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

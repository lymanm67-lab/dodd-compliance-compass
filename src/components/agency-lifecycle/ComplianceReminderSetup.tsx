import { useState } from "react";
import { Bell, Calendar, CheckCircle2, Trophy, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

interface ReminderInterval {
  id: string;
  label: string;
  days: number;
  points: number;
  description: string;
}

const REMINDER_INTERVALS: ReminderInterval[] = [
  { id: "60-day", label: "60 Days Before", days: 60, points: 50, description: "Early warning for planning" },
  { id: "30-day", label: "30 Days Before", days: 30, points: 40, description: "Standard compliance buffer" },
  { id: "15-day", label: "15 Days Before", days: 15, points: 30, description: "Urgent action required" },
  { id: "7-day", label: "7 Days Before", days: 7, points: 20, description: "Final countdown" },
  { id: "due-day", label: "Due Date", days: 0, points: 10, description: "Day of deadline" },
];

const REMINDER_CATEGORIES = [
  { id: "training", label: "Training Certifications", icon: "📚" },
  { id: "billing", label: "Billing Deadlines", icon: "💰" },
  { id: "dodd", label: "DODD Renewals", icon: "📋" },
  { id: "insurance", label: "Insurance Renewals", icon: "🛡️" },
  { id: "fire-drills", label: "Fire Drill Requirements", icon: "🔥" },
];

export function ComplianceReminderSetup() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [selectedIntervals, setSelectedIntervals] = useState<Set<string>>(new Set(["30-day", "7-day"]));
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set(["training", "billing"]));
  const [isSaving, setIsSaving] = useState(false);
  const [hasSetReminders, setHasSetReminders] = useState(() => {
    return localStorage.getItem("complianceRemindersSet") === "true";
  });

  const toggleInterval = (id: string) => {
    setSelectedIntervals(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleCategory = (id: string) => {
    setSelectedCategories(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const calculateTotalPoints = () => {
    return REMINDER_INTERVALS
      .filter(i => selectedIntervals.has(i.id))
      .reduce((sum, i) => sum + i.points, 0) * selectedCategories.size;
  };

  const triggerCelebration = () => {
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 },
      colors: ["#22C55E", "#F59E0B", "#3B82F6"],
    });
  };

  const handleSaveReminders = async () => {
    if (selectedIntervals.size === 0 || selectedCategories.size === 0) {
      toast.error("Please select at least one interval and category");
      return;
    }

    setIsSaving(true);

    try {
      // Save reminder preferences
      const reminderConfig = {
        intervals: Array.from(selectedIntervals),
        categories: Array.from(selectedCategories),
        points_earned: calculateTotalPoints(),
        configured_at: new Date().toISOString(),
      };

      localStorage.setItem("complianceReminderConfig", JSON.stringify(reminderConfig));
      localStorage.setItem("complianceRemindersSet", "true");

      // If user is logged in, save to database notification preferences
      if (user) {
        // Create compliance events for each selected category with reminder intervals
        for (const categoryId of selectedCategories) {
          const category = REMINDER_CATEGORIES.find(c => c.id === categoryId);
          if (category) {
            await supabase.from("compliance_events").upsert({
              user_id: user.id,
              title: `${category.label} Reminder Setup`,
              event_type: "reminder",
              event_date: new Date().toISOString().split("T")[0],
              reminder_days: Math.max(...Array.from(selectedIntervals).map(id => 
                REMINDER_INTERVALS.find(i => i.id === id)?.days || 0
              )),
              status: "active",
              description: `Automated reminders at: ${Array.from(selectedIntervals).join(", ")}`,
            }, { onConflict: "id" });
          }
        }
      }

      setHasSetReminders(true);
      triggerCelebration();
      
      toast.success("🎉 Reminders Activated!", {
        description: `+${calculateTotalPoints()} points earned! You'll receive alerts before deadlines.`,
        duration: 5000,
      });

      window.dispatchEvent(new CustomEvent("remindersConfigured"));
      setOpen(false);
    } catch (error) {
      console.error("Error saving reminders:", error);
      toast.error("Failed to save reminders");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="link" size="sm" className="text-primary p-0 h-auto font-medium gap-1">
          <Bell className="w-3.5 h-3.5" />
          Set Up Smart Reminders
          {hasSetReminders ? (
            <Badge className="bg-green-500 text-white text-[10px] px-1.5 py-0 ml-1">
              <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />
              Active
            </Badge>
          ) : (
            <Badge variant="secondary" className="bg-amber-500/20 text-amber-600 text-[10px] px-1.5 py-0 ml-1">
              <Sparkles className="w-2.5 h-2.5 mr-0.5" />
              +150 pts
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Configure Compliance Reminders
          </DialogTitle>
          <DialogDescription>
            Never miss a deadline. Set up automated reminders and earn points for proactive compliance management.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Point Preview */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-amber-500/10 to-emerald-500/10 border border-amber-500/20">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span className="font-medium">Points to Earn</span>
            </div>
            <Badge className="bg-amber-500 text-white text-lg px-3">
              +{calculateTotalPoints()}
            </Badge>
          </div>

          {/* Reminder Intervals */}
          <div className="space-y-3">
            <h4 className="font-medium text-sm">Reminder Schedule</h4>
            <div className="grid gap-2">
              {REMINDER_INTERVALS.map((interval) => (
                <label
                  key={interval.id}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors",
                    selectedIntervals.has(interval.id)
                      ? "bg-primary/10 border-primary/30"
                      : "hover:bg-muted/50"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={selectedIntervals.has(interval.id)}
                      onCheckedChange={() => toggleInterval(interval.id)}
                    />
                    <div>
                      <p className="font-medium text-sm">{interval.label}</p>
                      <p className="text-xs text-muted-foreground">{interval.description}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-amber-600 border-amber-500/30">
                    +{interval.points} pts
                  </Badge>
                </label>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-3">
            <h4 className="font-medium text-sm">Apply to Categories</h4>
            <div className="grid grid-cols-2 gap-2">
              {REMINDER_CATEGORIES.map((category) => (
                <label
                  key={category.id}
                  className={cn(
                    "flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition-colors text-sm",
                    selectedCategories.has(category.id)
                      ? "bg-primary/10 border-primary/30"
                      : "hover:bg-muted/50"
                  )}
                >
                  <Checkbox
                    checked={selectedCategories.has(category.id)}
                    onCheckedChange={() => toggleCategory(category.id)}
                  />
                  <span>{category.icon}</span>
                  <span className="text-xs">{category.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Save Button */}
          <Button 
            onClick={handleSaveReminders} 
            disabled={isSaving || selectedIntervals.size === 0 || selectedCategories.size === 0}
            className="w-full gap-2"
          >
            {isSaving ? (
              "Activating..."
            ) : (
              <>
                <Bell className="w-4 h-4" />
                Activate Reminders & Earn {calculateTotalPoints()} Points
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

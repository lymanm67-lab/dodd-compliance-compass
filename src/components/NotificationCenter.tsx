import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Bell, Check, Trash2, GraduationCap, CalendarClock, FileText, Info, Building2, ClipboardCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { format, parseISO, differenceInDays } from "date-fns";
import type { StaffMember, StaffTrainingStatus } from "@/complianceModels";
import { trainingRequirements, sampleStaff } from "@/complianceModels";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";


interface Notification {
  id: string;
  type: "training_reminder" | "review_reminder" | "document_expiry" | "system" | "site_visit" | "form_submission";
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  linkUrl?: string;
  remoteId?: string; // db id when sourced from agency_notifications
}

const typeIcons = {
  training_reminder: GraduationCap,
  review_reminder: CalendarClock,
  document_expiry: FileText,
  system: Info,
  site_visit: Building2,
  form_submission: ClipboardCheck,
};

const typeColors = {
  training_reminder: "bg-green-500",
  review_reminder: "bg-blue-500",
  document_expiry: "bg-orange-500",
  system: "bg-gray-500",
  site_visit: "bg-primary",
  form_submission: "bg-indigo-500",
};


export function NotificationCenter() {
  const [notifications, setNotifications] = useLocalStorage<Notification[]>("notifications", []);
  const [trainingStatuses] = useLocalStorage<StaffTrainingStatus[]>("trainingStatuses", []);
  const [staff] = useLocalStorage<StaffMember[]>("staffMembers", sampleStaff);
  const [reviewSettings] = useLocalStorage<{ nextReviewDate: string | null }>("reviewSettings", { nextReviewDate: null });
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  // Get site visit date from local storage
  const siteVisitDateStr = localStorage.getItem("siteVisitDate");

  // Load + subscribe to agency_notifications (team activity feed)
  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;

    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || cancelled) return;

      // Initial fetch (last 50)
      const { data: rows } = await supabase
        .from("agency_notifications")
        .select("id, event_type, title, body, link_url, is_read, created_at")
        .order("created_at", { ascending: false })
        .limit(50);

      if (rows && !cancelled) {
        setNotifications(prev => {
          const remoteIds = new Set(rows.map(r => `remote_${r.id}`));
          const local = prev.filter(n => !remoteIds.has(n.id));
          const mapped: Notification[] = rows.map(r => ({
            id: `remote_${r.id}`,
            remoteId: r.id,
            type: (r.event_type === "form_submission" ? "form_submission" : "system") as Notification["type"],
            title: r.title,
            message: r.body ?? "",
            isRead: r.is_read,
            createdAt: r.created_at,
            linkUrl: r.link_url ?? undefined,
          }));
          return [...mapped, ...local].slice(0, 100);
        });
      }

      // Realtime subscription for new rows targeted at this user
      channel = supabase
        .channel(`agency_notifications_${user.id}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "agency_notifications",
            filter: `recipient_user_id=eq.${user.id}`,
          },
          (payload) => {
            const r: any = payload.new;
            const incoming: Notification = {
              id: `remote_${r.id}`,
              remoteId: r.id,
              type: (r.event_type === "form_submission" ? "form_submission" : "system") as Notification["type"],
              title: r.title,
              message: r.body ?? "",
              isRead: r.is_read,
              createdAt: r.created_at,
              linkUrl: r.link_url ?? undefined,
            };
            setNotifications(prev => {
              if (prev.some(n => n.id === incoming.id)) return prev;
              return [incoming, ...prev].slice(0, 100);
            });
          }
        )
        .subscribe();
    };

    init();
    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);



  // Generate notifications based on current status
  useEffect(() => {
    const newNotifications: Notification[] = [];
    const today = new Date();
    const existingIds = new Set(notifications.map(n => n.id));

    // Check for site visit countdown
    if (siteVisitDateStr) {
      const visitDate = new Date(siteVisitDateStr);
      const daysUntil = differenceInDays(visitDate, today);

      // Notify at various milestones
      [14, 7, 3, 1, 0].forEach(milestone => {
        if (daysUntil === milestone) {
          const id = `site_visit_${siteVisitDateStr}_${milestone}`;
          if (!existingIds.has(id)) {
            const title = milestone === 0 
              ? "🏢 Site Visit is TODAY!" 
              : milestone === 1 
                ? "🏢 Site Visit is TOMORROW!" 
                : `🏢 Site Visit in ${milestone} days`;
            
            newNotifications.push({
              id,
              type: "site_visit",
              title,
              message: `Your site visit is scheduled for ${format(visitDate, "EEEE, MMMM d, yyyy")}. Make sure all prep items are complete!`,
              isRead: false,
              createdAt: today.toISOString(),
            });
          }
        }
      });
    }

    // Check for training expirations
    trainingStatuses.forEach(status => {
      if (status.expiresOn) {
        const expDate = parseISO(status.expiresOn);
        const daysUntil = differenceInDays(expDate, today);
        const staffMember = staff.find(s => s.id === status.staffId);
        const training = trainingRequirements.find(t => t.id === status.trainingId);

        [30, 15, 5, 1].forEach(milestone => {
          if (daysUntil === milestone || (daysUntil < milestone && daysUntil > milestone - 1)) {
            const id = `training_${status.staffId}_${status.trainingId}_${milestone}`;
            if (!existingIds.has(id)) {
              newNotifications.push({
                id,
                type: "training_reminder",
                title: `Training expiring in ${milestone} day${milestone !== 1 ? "s" : ""}`,
                message: `${staffMember?.name || "Staff member"}'s ${training?.name || "training"} expires on ${format(expDate, "MMM d, yyyy")}`,
                isRead: false,
                createdAt: today.toISOString(),
              });
            }
          }
        });

        // Expired notification
        if (daysUntil < 0 && daysUntil > -7) {
          const id = `training_expired_${status.staffId}_${status.trainingId}`;
          if (!existingIds.has(id)) {
            newNotifications.push({
              id,
              type: "training_reminder",
              title: "Training Expired",
              message: `${staffMember?.name || "Staff member"}'s ${training?.name || "training"} has expired`,
              isRead: false,
              createdAt: today.toISOString(),
            });
          }
        }
      }
    });

    // Check for review countdown
    if (reviewSettings.nextReviewDate) {
      const reviewDate = parseISO(reviewSettings.nextReviewDate);
      const daysUntil = differenceInDays(reviewDate, today);

      [60, 30, 15, 5, 1].forEach(milestone => {
        if (daysUntil === milestone) {
          const id = `review_${reviewSettings.nextReviewDate}_${milestone}`;
          if (!existingIds.has(id)) {
            newNotifications.push({
              id,
              type: "review_reminder",
              title: `Review in ${milestone} day${milestone !== 1 ? "s" : ""}`,
              message: `Your DODD review is scheduled for ${format(reviewDate, "MMMM d, yyyy")}`,
              isRead: false,
              createdAt: today.toISOString(),
            });
          }
        }
      });
    }

    if (newNotifications.length > 0) {
      setNotifications(prev => [...newNotifications, ...prev].slice(0, 50));
    }
  }, [trainingStatuses, reviewSettings.nextReviewDate, siteVisitDateStr]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = (id: string) => {
    const n = notifications.find(x => x.id === id);
    setNotifications(prev =>
      prev.map(x => x.id === id ? { ...x, isRead: true } : x)
    );
    if (n?.remoteId) {
      supabase.from("agency_notifications")
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq("id", n.remoteId)
        .then(() => {});
    }
  };

  const handleClick = (n: Notification) => {
    markAsRead(n.id);
    if (n.linkUrl) {
      setIsOpen(false);
      navigate(n.linkUrl);
    }
  };

  const markAllAsRead = () => {
    const remoteIds = notifications.filter(n => n.remoteId && !n.isRead).map(n => n.remoteId!);
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    if (remoteIds.length) {
      supabase.from("agency_notifications")
        .update({ is_read: true, read_at: new Date().toISOString() })
        .in("id", remoteIds)
        .then(() => {});
    }
  };

  const deleteNotification = (id: string) => {
    const n = notifications.find(x => x.id === id);
    setNotifications(prev => prev.filter(x => x.id !== id));
    if (n?.remoteId) {
      supabase.from("agency_notifications").delete().eq("id", n.remoteId).then(() => {});
    }
  };

  const clearAll = () => {
    const remoteIds = notifications.filter(n => n.remoteId).map(n => n.remoteId!);
    setNotifications([]);
    if (remoteIds.length) {
      supabase.from("agency_notifications").delete().in("id", remoteIds).then(() => {});
    }
  };


  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between p-3 border-b">
          <h4 className="font-semibold">Notifications</h4>
          <div className="flex gap-1">
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" onClick={markAllAsRead} className="text-xs h-7">
                Mark all read
              </Button>
            )}
            {notifications.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearAll} className="text-xs h-7 text-destructive">
                Clear
              </Button>
            )}
          </div>
        </div>

        <ScrollArea className="h-80">
          {notifications.length > 0 ? (
            <div className="divide-y">
              {notifications.map(notification => {
                const Icon = typeIcons[notification.type];
                return (
                  <div
                    key={notification.id}
                    className={cn(
                      "p-3 hover:bg-muted/50 transition-colors cursor-pointer",
                      !notification.isRead && "bg-muted/30"
                    )}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <div className="flex gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                        typeColors[notification.type]
                      )}>
                        <Icon className="h-4 w-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={cn(
                            "text-sm",
                            !notification.isRead && "font-medium"
                          )}>
                            {notification.title}
                          </p>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 flex-shrink-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notification.id);
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {notification.message}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(parseISO(notification.createdAt), "MMM d, h:mm a")}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Bell className="h-10 w-10 text-muted-foreground mb-2" />
              <p className="text-sm text-foreground">No notifications yet</p>
              <p className="text-xs text-muted-foreground">
                You'll see alerts for site visits, training expirations, and review dates here
              </p>
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

import { useEffect, useCallback, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { differenceInDays, isPast, format } from "date-fns";
import { toast } from "sonner";

interface ExpirationItem {
  id: string;
  staffName: string;
  itemName: string;
  itemType: "certification" | "training";
  expirationDate: string;
  daysRemaining: number;
  isExpired: boolean;
}

export function useExpirationNotifications() {
  const { user } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  // Check if browser supports notifications
  const isSupported = "Notification" in window;

  // Check current permission status
  const getPermissionStatus = useCallback(() => {
    if (!isSupported) return "unsupported";
    return Notification.permission;
  }, [isSupported]);

  // Request notification permission
  const requestPermission = useCallback(async () => {
    if (!isSupported) {
      toast.error("Push notifications are not supported in this browser");
      return false;
    }

    if (Notification.permission === "granted") {
      setNotificationsEnabled(true);
      toast.success("Notifications are already enabled");
      return true;
    }

    if (Notification.permission === "denied") {
      toast.error("Notifications are blocked. Please enable them in browser settings.");
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        setNotificationsEnabled(true);
        toast.success("Notifications enabled! You'll receive alerts for expiring certifications.");
        
        // Show a test notification
        new Notification("Compliance Compass", {
          body: "You'll now receive alerts for expiring certifications and training",
          icon: "/pwa-192x192.png",
          tag: "test-notification",
        });
        
        return true;
      } else {
        toast.error("Notification permission denied");
        return false;
      }
    } catch (err) {
      console.error("Error requesting notification permission:", err);
      toast.error("Failed to enable notifications");
      return false;
    }
  }, [isSupported]);

  // Send a browser notification
  const sendNotification = useCallback((title: string, body: string, tag?: string) => {
    if (!isSupported || Notification.permission !== "granted") return;

    try {
      new Notification(title, {
        body,
        icon: "/pwa-192x192.png",
        tag: tag || `notification-${Date.now()}`,
        requireInteraction: true,
      });
    } catch (err) {
      console.error("Error sending notification:", err);
    }
  }, [isSupported]);

  // Check for expiring items and send notifications
  const checkExpirations = useCallback(async () => {
    if (!user || Notification.permission !== "granted") return;
    
    setLoading(true);
    
    try {
      // Fetch staff members
      const { data: staffMembers } = await supabase
        .from("staff_members")
        .select("id, first_name, last_name")
        .eq("user_id", user.id);

      // Fetch certifications
      const { data: certifications } = await supabase
        .from("staff_certifications")
        .select(`
          id,
          staff_id,
          expiration_date,
          certification_types!inner(name)
        `)
        .in("staff_id", staffMembers?.map(s => s.id) || []);

      // Fetch training completions
      const { data: trainingCompletions } = await supabase
        .from("staff_training_completions")
        .select(`
          id,
          staff_id,
          training_name,
          expiration_date,
          staff_members!inner(first_name, last_name)
        `)
        .eq("user_id", user.id)
        .not("expiration_date", "is", null);

      const today = new Date();
      const urgentItems: ExpirationItem[] = [];

      // Check certifications
      certifications?.forEach(cert => {
        const expDate = new Date(cert.expiration_date);
        const daysRemaining = differenceInDays(expDate, today);
        const staff = staffMembers?.find(s => s.id === cert.staff_id);

        if (staff && (isPast(expDate) || daysRemaining <= 7)) {
          urgentItems.push({
            id: cert.id,
            staffName: `${staff.first_name} ${staff.last_name}`,
            itemName: (cert.certification_types as any)?.name || "Certification",
            itemType: "certification",
            expirationDate: cert.expiration_date,
            daysRemaining,
            isExpired: isPast(expDate),
          });
        }
      });

      // Check training
      trainingCompletions?.forEach(training => {
        if (!training.expiration_date) return;
        const expDate = new Date(training.expiration_date);
        const daysRemaining = differenceInDays(expDate, today);
        const staffData = training.staff_members as any;

        if (isPast(expDate) || daysRemaining <= 7) {
          urgentItems.push({
            id: training.id,
            staffName: `${staffData.first_name} ${staffData.last_name}`,
            itemName: training.training_name,
            itemType: "training",
            expirationDate: training.expiration_date,
            daysRemaining,
            isExpired: isPast(expDate),
          });
        }
      });

      // Send notifications for urgent items
      if (urgentItems.length > 0) {
        const expiredCount = urgentItems.filter(i => i.isExpired).length;
        const expiringCount = urgentItems.filter(i => !i.isExpired).length;

        let body = "";
        if (expiredCount > 0) {
          body += `${expiredCount} certification${expiredCount > 1 ? "s" : ""} expired. `;
        }
        if (expiringCount > 0) {
          body += `${expiringCount} expiring within 7 days.`;
        }

        sendNotification(
          "⚠️ Certification Alert",
          body.trim(),
          `expiration-alert-${format(today, "yyyy-MM-dd")}`
        );
      }

      return urgentItems;
    } catch (err) {
      console.error("Error checking expirations:", err);
    } finally {
      setLoading(false);
    }
  }, [user, sendNotification]);

  // Check permission on mount
  useEffect(() => {
    if (isSupported && Notification.permission === "granted") {
      setNotificationsEnabled(true);
    }
  }, [isSupported]);

  // Check expirations periodically (every hour)
  useEffect(() => {
    if (!user || !notificationsEnabled) return;

    // Check immediately
    checkExpirations();

    // Check every hour
    const interval = setInterval(checkExpirations, 60 * 60 * 1000);

    return () => clearInterval(interval);
  }, [user, notificationsEnabled, checkExpirations]);

  return {
    isSupported,
    notificationsEnabled,
    permissionStatus: getPermissionStatus(),
    loading,
    requestPermission,
    sendNotification,
    checkExpirations,
  };
}

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export interface YouthReferral {
  id: string;
  user_id: string;
  youth_name: string;
  youth_age: number | null;
  referral_source: string;
  referral_source_name: string | null;
  contact_name: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  programs: string[];
  status: "pending" | "in_review" | "accepted" | "placed" | "declined" | "waitlist";
  priority: "high" | "medium" | "low";
  notes: string | null;
  county: string;
  created_at: string;
  updated_at: string;
}

export interface NotificationSettings {
  id: string;
  user_id: string;
  email_on_status_change: boolean;
  email_on_new_referral: boolean;
  email_on_placement: boolean;
  push_notifications_enabled: boolean;
  push_subscription: any;
}

export function useYouthReferrals() {
  const { user } = useAuth();
  const [referrals, setReferrals] = useState<YouthReferral[]>([]);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch referrals
  const fetchReferrals = useCallback(async () => {
    if (!user) {
      setReferrals([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("youth_referrals")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setReferrals(data as YouthReferral[] || []);
    } catch (err) {
      console.error("Error fetching referrals:", err);
      setError("Failed to load referrals");
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch notification settings
  const fetchNotificationSettings = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("youth_referral_notification_settings")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      setNotificationSettings(data as NotificationSettings | null);
    } catch (err) {
      console.error("Error fetching notification settings:", err);
    }
  }, [user]);

  // Add referral
  const addReferral = async (referralData: Omit<YouthReferral, "id" | "user_id" | "created_at" | "updated_at">) => {
    if (!user) {
      toast.error("Please sign in to add referrals");
      return null;
    }

    try {
      const { data, error } = await supabase
        .from("youth_referrals")
        .insert({
          ...referralData,
          user_id: user.id
        })
        .select()
        .single();

      if (error) throw error;

      const newReferral = data as YouthReferral;
      setReferrals(prev => [newReferral, ...prev]);
      toast.success("Referral added successfully");

      // Send notification for new referral
      await sendNotification(newReferral.id, "new_referral", undefined, referralData.status, newReferral.youth_name, newReferral.county);

      return newReferral;
    } catch (err) {
      console.error("Error adding referral:", err);
      toast.error("Failed to add referral");
      return null;
    }
  };

  // Update referral status
  const updateReferralStatus = async (id: string, newStatus: YouthReferral["status"]) => {
    const currentReferral = referrals.find(r => r.id === id);
    if (!currentReferral) return false;

    const oldStatus = currentReferral.status;

    try {
      const { error } = await supabase
        .from("youth_referrals")
        .update({ status: newStatus })
        .eq("id", id);

      if (error) throw error;

      setReferrals(prev => prev.map(r => 
        r.id === id ? { ...r, status: newStatus, updated_at: new Date().toISOString() } : r
      ));

      toast.success(`Status updated to ${newStatus}`);

      // Send notification
      const notificationType = newStatus === "placed" ? "placement" : "status_change";
      await sendNotification(id, notificationType, oldStatus, newStatus, currentReferral.youth_name, currentReferral.county);

      // Show browser notification if enabled
      if (notificationSettings?.push_notifications_enabled) {
        showBrowserNotification(currentReferral.youth_name, oldStatus, newStatus);
      }

      return true;
    } catch (err) {
      console.error("Error updating referral status:", err);
      toast.error("Failed to update status");
      return false;
    }
  };

  // Update full referral
  const updateReferral = async (id: string, updates: Partial<YouthReferral>) => {
    try {
      const { error } = await supabase
        .from("youth_referrals")
        .update(updates)
        .eq("id", id);

      if (error) throw error;

      setReferrals(prev => prev.map(r => 
        r.id === id ? { ...r, ...updates, updated_at: new Date().toISOString() } : r
      ));

      toast.success("Referral updated");
      return true;
    } catch (err) {
      console.error("Error updating referral:", err);
      toast.error("Failed to update referral");
      return false;
    }
  };

  // Delete referral
  const deleteReferral = async (id: string) => {
    try {
      const { error } = await supabase
        .from("youth_referrals")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setReferrals(prev => prev.filter(r => r.id !== id));
      toast.success("Referral deleted");
      return true;
    } catch (err) {
      console.error("Error deleting referral:", err);
      toast.error("Failed to delete referral");
      return false;
    }
  };

  // Send notification via edge function
  const sendNotification = async (
    referralId: string,
    notificationType: "status_change" | "new_referral" | "placement",
    oldStatus?: string,
    newStatus?: string,
    youthName?: string,
    county?: string
  ) => {
    try {
      await supabase.functions.invoke("youth-referral-notification", {
        body: {
          referralId,
          notificationType,
          oldStatus,
          newStatus,
          youthName,
          county
        }
      });
    } catch (err) {
      console.error("Error sending notification:", err);
      // Don't show error to user - notification is secondary
    }
  };

  // Show browser notification
  const showBrowserNotification = (youthName: string, oldStatus: string, newStatus: string) => {
    if (!("Notification" in window)) return;

    if (Notification.permission === "granted") {
      const statusLabels: Record<string, string> = {
        pending: "Pending Review",
        in_review: "In Review",
        accepted: "Accepted",
        placed: "Placed",
        declined: "Declined",
        waitlist: "Waitlist"
      };

      new Notification(`Referral Status Update: ${youthName}`, {
        body: `Status changed to ${statusLabels[newStatus] || newStatus}`,
        icon: "/favicon.png",
        tag: `referral-${youthName}`
      });
    }
  };

  // Update notification settings
  const updateNotificationSettings = async (settings: Partial<NotificationSettings>) => {
    if (!user) return false;

    try {
      if (notificationSettings) {
        const { error } = await supabase
          .from("youth_referral_notification_settings")
          .update(settings)
          .eq("user_id", user.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("youth_referral_notification_settings")
          .insert({ ...settings, user_id: user.id });

        if (error) throw error;
      }

      setNotificationSettings(prev => prev ? { ...prev, ...settings } : null);
      toast.success("Notification settings updated");
      return true;
    } catch (err) {
      console.error("Error updating notification settings:", err);
      toast.error("Failed to update settings");
      return false;
    }
  };

  // Request browser notification permission
  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      toast.error("Browser notifications not supported");
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        await updateNotificationSettings({ push_notifications_enabled: true });
        toast.success("Browser notifications enabled");
        return true;
      } else {
        toast.error("Notification permission denied");
        return false;
      }
    } catch (err) {
      console.error("Error requesting notification permission:", err);
      return false;
    }
  };

  useEffect(() => {
    fetchReferrals();
    fetchNotificationSettings();
  }, [fetchReferrals, fetchNotificationSettings]);

  return {
    referrals,
    notificationSettings,
    loading,
    error,
    addReferral,
    updateReferralStatus,
    updateReferral,
    deleteReferral,
    updateNotificationSettings,
    requestNotificationPermission,
    refresh: fetchReferrals
  };
}

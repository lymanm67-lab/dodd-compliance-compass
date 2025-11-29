import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export function useSiteVisitDate() {
  const { user } = useAuth();
  const [siteVisitDate, setSiteVisitDateState] = useState<Date | undefined>(() => {
    const saved = localStorage.getItem("siteVisitDate");
    return saved ? new Date(saved) : undefined;
  });
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Fetch from database when logged in
  useEffect(() => {
    if (!user) return;

    const fetchFromDb = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("site_visit_settings")
          .select("visit_date")
          .eq("user_id", user.id)
          .maybeSingle();

        if (error) {
          console.error("Error fetching site visit date:", error);
          return;
        }

        if (data?.visit_date) {
          setSiteVisitDateState(new Date(data.visit_date));
        } else {
          // Sync local storage to db if exists
          const localDate = localStorage.getItem("siteVisitDate");
          if (localDate) {
            await syncToDb(new Date(localDate));
          }
        }
      } finally {
        setLoading(false);
      }
    };

    fetchFromDb();
  }, [user]);

  const syncToDb = async (date: Date | undefined) => {
    if (!user) return;

    setSyncing(true);
    try {
      if (date) {
        const { error } = await supabase
          .from("site_visit_settings")
          .upsert({
            user_id: user.id,
            visit_date: date.toISOString(),
            reminder_sent: false, // Reset reminder when date changes
          }, {
            onConflict: "user_id"
          });

        if (error) {
          console.error("Error saving site visit date:", error);
        }
      } else {
        // Clear the date
        const { error } = await supabase
          .from("site_visit_settings")
          .delete()
          .eq("user_id", user.id);

        if (error) {
          console.error("Error clearing site visit date:", error);
        }
      }
    } finally {
      setSyncing(false);
    }
  };

  const setSiteVisitDate = (date: Date | undefined) => {
    setSiteVisitDateState(date);

    // Save to local storage
    if (date) {
      localStorage.setItem("siteVisitDate", date.toISOString());
    } else {
      localStorage.removeItem("siteVisitDate");
    }

    // Sync to database if logged in
    if (user) {
      syncToDb(date);
    }
  };

  return {
    siteVisitDate,
    setSiteVisitDate,
    loading,
    syncing,
    isLoggedIn: !!user,
  };
}

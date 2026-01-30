import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export function useGetStartedCompletion() {
  const { user, loading: authLoading } = useAuth();
  const [isCompleted, setIsCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Wait for auth to finish loading before checking
    if (authLoading) {
      return;
    }

    async function checkCompletion() {
      if (!user) {
        // Check localStorage for anonymous users
        const localResults = localStorage.getItem("complianceResults");
        setIsCompleted(!!localResults);
        setIsLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("snapshot_results")
          .select("id")
          .eq("user_id", user.id)
          .limit(1);

        if (error) {
          console.error("Error checking snapshot completion:", error);
          setIsCompleted(false);
        } else {
          setIsCompleted(data && data.length > 0);
        }
      } catch (err) {
        console.error("Error in checkCompletion:", err);
        setIsCompleted(false);
      } finally {
        setIsLoading(false);
      }
    }

    checkCompletion();
  }, [user, authLoading]);

  return { isCompleted, isLoading };
}

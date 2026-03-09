import { useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

/**
 * Monitors the auth session and handles token expiry gracefully.
 * Refreshes the session automatically; if refresh fails, prompts re-login.
 */
export function useSessionTimeout() {
  const { user } = useAuth();

  const checkSession = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase.auth.getSession();

    if (error || !data.session) {
      toast.error("Your session has expired. Please sign in again.", {
        duration: 8000,
        action: {
          label: "Sign In",
          onClick: () => {
            window.location.href = "/";
          },
        },
      });
      await supabase.auth.signOut();
      return;
    }

    // Proactively refresh if expiring within 5 minutes
    const expiresAt = data.session.expires_at;
    if (expiresAt) {
      const fiveMinFromNow = Math.floor(Date.now() / 1000) + 300;
      if (expiresAt < fiveMinFromNow) {
        const { error: refreshError } = await supabase.auth.refreshSession();
        if (refreshError) {
          console.warn("Session refresh failed:", refreshError.message);
        }
      }
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;

    // Check every 2 minutes
    const interval = setInterval(checkSession, 2 * 60 * 1000);
    
    // Also check on window focus (user returns to tab)
    const handleFocus = () => checkSession();
    window.addEventListener("focus", handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [user, checkSession]);
}

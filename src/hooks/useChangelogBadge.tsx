import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Hook that checks if there are new changelog entries since the user last visited /changelog.
 * Returns true if there are unseen updates.
 */
export function useChangelogBadge() {
  const [hasNew, setHasNew] = useState(false);

  useEffect(() => {
    async function check() {
      const lastSeen = localStorage.getItem("changelog_last_seen");
      const lastSeenDate = lastSeen || "2000-01-01T00:00:00Z";

      try {
        // Check if there are any dodd_changes newer than last seen
        const { count, error } = await supabase
          .from("dodd_changes")
          .select("*", { count: "exact", head: true })
          .gt("created_at", lastSeenDate)
          .limit(1);

        if (!error && count && count > 0) {
          setHasNew(true);
        }
      } catch {
        // Silently fail
      }
    }

    check();
  }, []);

  const markSeen = () => {
    localStorage.setItem("changelog_last_seen", new Date().toISOString());
    setHasNew(false);
  };

  return { hasNew, markSeen };
}

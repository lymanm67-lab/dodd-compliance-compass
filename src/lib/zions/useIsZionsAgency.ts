import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";

// Allow-list for Zion's Caregivers LLC users. Extend as needed.
const ZIONS_EMAIL_ALLOWLIST = [
  "devaner",         // owner first-name match (devaner@...)
  "zionscaregivers", // any zionscaregivers.* email
];

/**
 * Returns true when the current user is part of Zion's Caregivers LLC and
 * should see the Zion's-branded module + demo. All other tenants get false
 * so the link/card is hidden from their sidebar and Learn hub.
 *
 * Match rules (any one wins):
 *  - localStorage `zions_demo` = "1" (manual demo override for screenshots)
 *  - URL `?zions=1` (one-time demo override, persisted to localStorage)
 *  - Email matches `ZIONS_EMAIL_ALLOWLIST`
 *  - User is admin (so the agency lead can always preview)
 */
export function useIsZionsAgency(): boolean {
  const { user, isAdmin } = useAuth();
  const [override, setOverride] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("zions_demo") === "1";
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("zions") === "1") {
      window.localStorage.setItem("zions_demo", "1");
      setOverride(true);
    }
  }, []);

  if (override) return true;
  if (isAdmin) return true;

  const email = user?.email?.toLowerCase() ?? "";
  if (!email) return false;
  return ZIONS_EMAIL_ALLOWLIST.some((needle) => email.includes(needle));
}

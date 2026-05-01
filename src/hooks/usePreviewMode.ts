import { useSearchParams } from "react-router-dom";

const STORAGE_KEY = "focusos:preview-mode";

/**
 * Read-only public preview mode for feature pages.
 * Activated via ?preview=1 query param so unauthenticated users can walk
 * through a feature without being forced to sign in.
 *
 * Once activated, preview mode is persisted in sessionStorage so that
 * client-side navigations (which strip the query param) still keep the
 * walkthrough alive until the tab is closed or the user signs in.
 */
export function usePreviewMode() {
  const [searchParams] = useSearchParams();
  const fromUrl = searchParams.get("preview") === "1";

  if (typeof window !== "undefined") {
    if (fromUrl) {
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {}
    }
  }

  let fromStorage = false;
  if (typeof window !== "undefined") {
    try {
      fromStorage = sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {}
  }

  return { isPreviewMode: fromUrl || fromStorage };
}

/** Clear preview mode (call on successful sign-in). */
export function clearPreviewMode() {
  if (typeof window !== "undefined") {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {}
  }
}

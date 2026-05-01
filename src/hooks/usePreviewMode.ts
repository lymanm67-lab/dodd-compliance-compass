import { useSearchParams } from "react-router-dom";

/**
 * Read-only public preview mode for feature pages.
 * Activated via ?preview=1 query param so unauthenticated users can walk
 * through a feature without being forced to sign in.
 */
export function usePreviewMode() {
  const [searchParams] = useSearchParams();
  const isPreviewMode = searchParams.get("preview") === "1";
  return { isPreviewMode };
}

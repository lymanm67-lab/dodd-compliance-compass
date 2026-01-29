import { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
}

/**
 * Legacy Layout wrapper - now simplified since AppLayout provides sidebar navigation.
 * Kept for backwards compatibility with pages that still import it.
 */
export function Layout({ children }: LayoutProps) {
  return <>{children}</>;
}

import { useDemo } from "@/contexts/DemoContext";
import { ShortcutHint, useShowShortcutHints } from "./ShortcutHint";
import { cn } from "@/lib/utils";

interface NavShortcutOverlayProps {
  children: React.ReactNode;
  shortcut: string;
  className?: string;
}

export function NavShortcutOverlay({ children, shortcut, className }: NavShortcutOverlayProps) {
  const { isDemoMode } = useDemo();
  const showHints = useShowShortcutHints();

  if (!isDemoMode || !showHints) {
    return <>{children}</>;
  }

  return (
    <div className={cn("relative", className)}>
      {children}
      <ShortcutHint shortcut={shortcut} position="top-right" />
    </div>
  );
}

// Mapping of routes to their keyboard shortcuts
export const NAV_SHORTCUTS: Record<string, string> = {
  "/dashboard": "1",
  "/compliance-calendar": "2",
  "/site-prep": "3",
  "/certifications": "4",
  "/training": "5",
  "/documents": "6",
};

export function getShortcutForRoute(route: string): string | undefined {
  return NAV_SHORTCUTS[route];
}

import { DashboardSkeleton, PageLoadingSkeleton, TableSkeleton } from "@/components/LoadingSkeletons";

type LoadingVariant = "page" | "dashboard" | "table" | "minimal";

interface AuthLoadingStateProps {
  variant?: LoadingVariant;
}

/**
 * Standardized loading state for auth-gated pages.
 * Replaces all "Loading..." text with proper skeleton UI.
 */
export function AuthLoadingState({ variant = "page" }: AuthLoadingStateProps) {
  switch (variant) {
    case "dashboard":
      return (
        <div className="min-h-[60vh]">
          <DashboardSkeleton />
        </div>
      );
    case "table":
      return (
        <div className="container py-6 max-w-7xl mx-auto px-4 md:px-6">
          <PageLoadingSkeleton />
        </div>
      );
    case "minimal":
      return (
        <div className="min-h-[40vh] flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <p className="text-sm text-muted-foreground animate-pulse">Loading...</p>
          </div>
        </div>
      );
    default:
      return (
        <div className="min-h-[60vh]">
          <PageLoadingSkeleton />
        </div>
      );
  }
}

/**
 * Inline loading state for sections within a page (e.g. a tab content area).
 */
export function InlineLoadingState({ message = "Loading data..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

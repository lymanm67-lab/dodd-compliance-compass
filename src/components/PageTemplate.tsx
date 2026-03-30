import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { InlineError } from "@/components/ErrorBoundary";
import { PageHeaderSkeleton, StatsGridSkeleton, TableSkeleton, ListSkeleton, CardSkeleton } from "@/components/LoadingSkeletons";
import { cn } from "@/lib/utils";

type PageVariant = "list" | "detail" | "dashboard";

interface PageTemplateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  iconColor?: string;
  variant?: PageVariant;
  // Data state
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  isEmpty?: boolean;
  // Empty state
  emptyIcon?: LucideIcon;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  // Header actions
  headerActions?: ReactNode;
  children: ReactNode;
  className?: string;
}

function LoadingSkeleton({ variant }: { variant: PageVariant }) {
  switch (variant) {
    case "dashboard":
      return (
        <div className="space-y-6">
          <StatsGridSkeleton count={4} />
          <div className="grid md:grid-cols-2 gap-6">
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <ListSkeleton count={3} />
        </div>
      );
    case "list":
      return <TableSkeleton rows={6} columns={4} />;
    case "detail":
      return (
        <div className="space-y-4">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      );
    default:
      return <TableSkeleton rows={5} columns={3} />;
  }
}

export function PageTemplate({
  title,
  description,
  icon: Icon,
  iconColor,
  variant = "list",
  loading = false,
  error,
  onRetry,
  isEmpty = false,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
  headerActions,
  children,
  className,
}: PageTemplateProps) {
  return (
    <div className={cn("container py-4 md:py-6 space-y-6 max-w-7xl mx-auto px-4 md:px-6", className)}>
      {/* Page Header */}
      {loading ? (
        <PageHeaderSkeleton />
      ) : (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {Icon && (
              <div className="hidden sm:flex h-10 w-10 rounded-lg bg-muted/50 items-center justify-center flex-shrink-0">
                <Icon className={cn("h-5 w-5", iconColor || "text-primary")} />
              </div>
            )}
            <div className="min-w-0">
              <h1 className="text-xl md:text-2xl font-bold text-foreground tracking-tight">{title}</h1>
              {description && (
                <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
              )}
            </div>
          </div>
          {headerActions && (
            <div className="flex items-center gap-2 flex-shrink-0 w-full sm:w-auto">
              {headerActions}
            </div>
          )}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <LoadingSkeleton variant={variant} />
      ) : error ? (
        <InlineError message={error} onRetry={onRetry} />
      ) : isEmpty ? (
        <EmptyState
          icon={emptyIcon}
          title={emptyTitle || `No ${title.toLowerCase()} yet`}
          description={emptyDescription || `Get started by adding your first item.`}
          actionLabel={emptyActionLabel}
          onAction={onEmptyAction}
        />
      ) : (
        children
      )}
    </div>
  );
}

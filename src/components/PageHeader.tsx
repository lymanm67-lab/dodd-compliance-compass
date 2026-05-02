import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { getPhaseTheme, type PhaseKey } from "@/lib/phaseTheme";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  /** Drives the icon-chip color via phaseTheme. Defaults to "neutral" (primary). */
  phase?: PhaseKey;
  /** Small status pill rendered next to the title. */
  badge?: ReactNode;
  /** CTA / action slot rendered to the right (wraps below on mobile). */
  actions?: ReactNode;
  /** Optional breadcrumb row rendered above the title. */
  breadcrumbs?: ReactNode;
  className?: string;
}

/**
 * Standardized page header used at the top of every page.
 *
 * Replaces the half-dozen ad-hoc header patterns scattered across pages.
 * Pairs with `phaseTheme` so colors stay consistent across the lifecycle
 * (Start = emerald, Operate = amber, Hire = sky, Sustain = violet, etc.).
 *
 * Icon size is locked to `h-6 w-6` per the project's icon-tier convention.
 */
export function PageHeader({
  title,
  subtitle,
  icon: Icon,
  phase = "neutral",
  badge,
  actions,
  breadcrumbs,
  className,
}: PageHeaderProps) {
  const theme = getPhaseTheme(phase);

  return (
    <div className={cn("space-y-2", className)}>
      {breadcrumbs && <div className="text-xs text-muted-foreground">{breadcrumbs}</div>}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3 min-w-0">
          {Icon && (
            <div
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                theme.iconBg,
              )}
            >
              <Icon className={cn("h-6 w-6", theme.accent)} />
            </div>
          )}
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                {title}
              </h1>
              {badge}
            </div>
            {subtitle && (
              <p className="text-sm md:text-base text-muted-foreground max-w-2xl">{subtitle}</p>
            )}
          </div>
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2 sm:flex-shrink-0">{actions}</div>
        )}
      </div>
    </div>
  );
}

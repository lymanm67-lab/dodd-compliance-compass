import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

export interface TableColumn<T> {
  key: string;
  header: string;
  render: (item: T) => ReactNode;
  className?: string;
  /** Hide this column on mobile card view */
  hideOnMobile?: boolean;
  /** Label override for mobile card view */
  mobileLabel?: string;
}

interface ResponsiveTableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  keyExtractor: (item: T) => string;
  /** Render a custom mobile card — if omitted, auto-generates from columns */
  renderMobileCard?: (item: T) => ReactNode;
  onRowClick?: (item: T) => void;
  className?: string;
}

export function ResponsiveTable<T>({
  data,
  columns,
  keyExtractor,
  renderMobileCard,
  onRowClick,
  className,
}: ResponsiveTableProps<T>) {
  return (
    <>
      {/* Desktop table */}
      <div className={cn("hidden md:block rounded-lg border overflow-hidden", className)}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/50 border-b">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={cn(
                      "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground",
                      col.className
                    )}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.map((item) => (
                <tr
                  key={keyExtractor(item)}
                  onClick={() => onRowClick?.(item)}
                  className={cn(
                    "transition-colors hover:bg-muted/30",
                    onRowClick && "cursor-pointer"
                  )}
                >
                  {columns.map((col) => (
                    <td key={col.key} className={cn("px-4 py-3 text-sm", col.className)}>
                      {col.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile cards */}
      <div className={cn("md:hidden space-y-3", className)}>
        {data.map((item) => {
          if (renderMobileCard) {
            return <div key={keyExtractor(item)}>{renderMobileCard(item)}</div>;
          }

          const visibleCols = columns.filter((c) => !c.hideOnMobile);
          return (
            <Card
              key={keyExtractor(item)}
              onClick={() => onRowClick?.(item)}
              className={cn(onRowClick && "cursor-pointer active:bg-muted/30 transition-colors")}
            >
              <CardContent className="p-4 space-y-2">
                {visibleCols.map((col, i) => (
                  <div key={col.key} className={i === 0 ? "font-medium text-foreground" : "flex justify-between items-center text-sm"}>
                    {i === 0 ? (
                      col.render(item)
                    ) : (
                      <>
                        <span className="text-muted-foreground text-xs">{col.mobileLabel || col.header}</span>
                        <span>{col.render(item)}</span>
                      </>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}

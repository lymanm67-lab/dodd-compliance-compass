import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { navCategories } from "@/config/navigation";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ElementType;
}

export function Breadcrumbs() {
  const location = useLocation();
  const currentPath = location.pathname;

  // Don't show breadcrumbs on home page
  if (currentPath === "/") return null;

  // Build breadcrumb trail
  const breadcrumbs: BreadcrumbItem[] = [
    { label: "Home", href: "/", icon: Home },
  ];

  // Find the current page in navigation
  let currentPage: BreadcrumbItem | null = null;
  let parentCategory: BreadcrumbItem | null = null;

  for (const category of navCategories) {
    // Check if it's a direct link category
    if (category.href === currentPath) {
      currentPage = { label: category.label, icon: category.icon };
      break;
    }

    // Check items in the category
    if (category.items) {
      const matchedItem = category.items.find(item => item.href === currentPath);
      if (matchedItem) {
        parentCategory = { label: category.label, icon: category.icon };
        currentPage = { label: matchedItem.label, icon: matchedItem.icon };
        break;
      }
    }
  }

  // Add parent category if exists
  if (parentCategory) {
    breadcrumbs.push(parentCategory);
  }

  // Add current page
  if (currentPage) {
    breadcrumbs.push(currentPage);
  } else {
    // Fallback for pages not in navigation
    const pageName = currentPath.split("/").pop() || "";
    const formattedName = pageName
      .split("-")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
    breadcrumbs.push({ label: formattedName || "Page" });
  }

  return (
    <nav
      aria-label="Breadcrumb"
      className="bg-muted/30 border-b border-border"
    >
      <div className="container px-4 py-2">
        <ol className="flex items-center flex-wrap gap-1 text-sm">
          {breadcrumbs.map((item, index) => {
            const isLast = index === breadcrumbs.length - 1;
            const Icon = item.icon;

            return (
              <li key={index} className="flex items-center">
                {index > 0 && (
                  <ChevronRight className="h-4 w-4 text-muted-foreground mx-1 flex-shrink-0" />
                )}
                
                {isLast ? (
                  <span
                    className={cn(
                      "flex items-center gap-1.5 font-medium text-foreground",
                      "px-2 py-1 rounded-md bg-primary/10"
                    )}
                  >
                    {Icon && <Icon className="h-3.5 w-3.5 text-primary" />}
                    <span className="max-w-[200px] truncate">{item.label}</span>
                  </span>
                ) : item.href ? (
                  <Link
                    to={item.href}
                    className={cn(
                      "flex items-center gap-1.5 text-muted-foreground",
                      "hover:text-foreground transition-colors",
                      "px-2 py-1 rounded-md hover:bg-muted"
                    )}
                  >
                    {Icon && <Icon className="h-3.5 w-3.5" />}
                    <span>{item.label}</span>
                  </Link>
                ) : (
                  <span className="flex items-center gap-1.5 text-muted-foreground px-2 py-1">
                    {Icon && <Icon className="h-3.5 w-3.5" />}
                    <span>{item.label}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
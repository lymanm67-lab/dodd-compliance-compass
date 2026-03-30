import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  Compass, 
  GraduationCap, 
  FolderOpen, 
  Search,
  MoreHorizontal,
} from "lucide-react";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { navCategories, type FeatureTier } from "@/config/navigation";
import { useSubscription, SubscriptionTier } from "@/hooks/useSubscription";
import { useUpgradePrompt } from "@/components/UpgradePromptDialog";
import { useAuth } from "@/hooks/useAuth";
import { Lock, ChevronDown } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

function hasAccessToTier(userTier: SubscriptionTier, requiredTier?: FeatureTier): boolean {
  if (!requiredTier) return true;
  const tierOrder: string[] = ["free", "starter", "growth", "professional", "agency", "enterprise"];
  return tierOrder.indexOf(userTier) >= tierOrder.indexOf(requiredTier);
}

const primaryTabs = [
  { href: "/command-center", label: "Home", icon: Compass },
  { href: "/demo-training", label: "Learn", icon: GraduationCap },
  { href: "/workspace", label: "Work", icon: FolderOpen },
  { href: "#search", label: "Search", icon: Search },
];

export function MobileBottomNav() {
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const { tier } = useSubscription();
  const { showUpgradePrompt } = useUpgradePrompt();
  const { isAdmin } = useAuth();
  const [openGroups, setOpenGroups] = useState<string[]>([]);

  const toggleGroup = (label: string) => {
    setOpenGroups(prev =>
      prev.includes(label) ? prev.filter(g => g !== label) : [...prev, label]
    );
  };

  const handleSearchClick = () => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }));
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 safe-area-bottom">
      <div className="flex items-stretch justify-around h-14 px-1">
        {primaryTabs.map((tab) => {
          if (tab.href === "#search") {
            return (
              <button
                key={tab.href}
                onClick={handleSearchClick}
                className="flex flex-col items-center justify-center gap-0.5 flex-1 text-muted-foreground active:text-primary transition-colors"
              >
                <tab.icon className="h-5 w-5" />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            );
          }

          const isActive = location.pathname === tab.href;
          return (
            <Link
              key={tab.href}
              to={tab.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 flex-1 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground active:text-primary"
              )}
            >
              <tab.icon className={cn("h-5 w-5", isActive && "text-primary")} />
              <span className={cn("text-[10px] font-medium", isActive && "text-primary")}>{tab.label}</span>
              {isActive && <span className="absolute bottom-1 w-4 h-0.5 rounded-full bg-primary" />}
            </Link>
          );
        })}

        {/* More tab with Sheet */}
        <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
          <SheetTrigger asChild>
            <button className="flex flex-col items-center justify-center gap-0.5 flex-1 text-muted-foreground active:text-primary transition-colors">
              <MoreHorizontal className="h-5 w-5" />
              <span className="text-[10px] font-medium">More</span>
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[80vh] overflow-y-auto rounded-t-2xl">
            <SheetHeader>
              <SheetTitle className="text-left">Navigation</SheetTitle>
            </SheetHeader>
            <nav className="mt-4 flex flex-col gap-1 pb-6">
              {navCategories.map((category) => {
                if (category.adminOnly && !isAdmin) return null;

                if (category.href) {
                  const isActive = location.pathname === category.href;
                  return (
                    <Link
                      key={category.label}
                      to={category.href}
                      onClick={() => setMoreOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                        isActive ? "bg-accent text-accent-foreground" : "hover:bg-accent/50"
                      )}
                    >
                      <category.icon className={cn("h-5 w-5 flex-shrink-0", category.iconColor)} />
                      <span>{category.label}</span>
                    </Link>
                  );
                }

                const isGroupOpen = openGroups.includes(category.label);
                const hasActiveItem = category.items?.some(i => location.pathname === i.href);

                return (
                  <Collapsible key={category.label} open={isGroupOpen || hasActiveItem} onOpenChange={() => toggleGroup(category.label)}>
                    <CollapsibleTrigger className={cn(
                      "flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors hover:bg-accent/50",
                      hasActiveItem && "text-primary"
                    )}>
                      <category.icon className={cn("h-5 w-5 flex-shrink-0", category.iconColor)} />
                      <span className="flex-1 text-left">{category.label}</span>
                      <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", (isGroupOpen || hasActiveItem) && "rotate-180")} />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="ml-5 pl-3 border-l border-border/50 flex flex-col gap-0.5 py-1">
                        {category.items?.map((item) => {
                          const hasAccess = hasAccessToTier(tier, item.tier);
                          const isItemActive = location.pathname === item.href;
                          const isExternal = item.href.startsWith("http");

                          if (!hasAccess && item.tier) {
                            return (
                              <button
                                key={item.href}
                                onClick={(e) => {
                                  e.preventDefault();
                                  showUpgradePrompt(item.label, item.tier!);
                                }}
                                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm opacity-50"
                              >
                                <Lock className="h-4 w-4 flex-shrink-0" />
                                <span>{item.label}</span>
                              </button>
                            );
                          }

                          if (isExternal) {
                            return (
                              <a
                                key={item.href}
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setMoreOpen(false)}
                                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-accent/50"
                              >
                                <item.icon className={cn("h-4 w-4 flex-shrink-0", item.iconColor)} />
                                <span>{item.label}</span>
                              </a>
                            );
                          }

                          return (
                            <Link
                              key={item.href}
                              to={item.href}
                              onClick={() => setMoreOpen(false)}
                              className={cn(
                                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                                isItemActive ? "bg-accent text-accent-foreground" : "hover:bg-accent/50"
                              )}
                            >
                              <item.icon className={cn("h-4 w-4 flex-shrink-0", item.iconColor)} />
                              <span>{item.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                );
              })}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
}

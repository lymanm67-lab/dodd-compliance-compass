import { Link, useLocation } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { navCategories, getTierBadgeColor, getTierLabel, type FeatureTier, type NavCategory } from "@/config/navigation";
import { useChangelogBadge } from "@/hooks/useChangelogBadge";
import { isRouteVisibleForProvider } from "@/config/providerNavMapping";
import { useProviderType } from "@/hooks/useProviderType";
import { PROVIDER_TYPE_CONFIG } from "@/constants/providerTypes";
import { 
  ChevronDown,
  CheckCircle2,
  Lock,
  Crown,
  Sparkles,
  LogOut,
  Filter,
  EyeOff,
  Search,
  Plus,
} from "lucide-react";
import { AddToolsDrawer } from "@/components/AddToolsDrawer";
import fdcLogo from "@/assets/fdc-logo-compass.png";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { useFeaturePreferences } from "@/hooks/useFeaturePreferences";
import { usePresentation } from "@/contexts/PresentationContext";
import { useSubscription, SubscriptionTier } from "@/hooks/useSubscription";
import { useUpgradePrompt } from "@/components/UpgradePromptDialog";
import { useGetStartedCompletion } from "@/hooks/useGetStartedCompletion";
import { useAgencySetupCompletion } from "@/hooks/useAgencySetupCompletion";
import { useAgencyProfiles } from "@/hooks/useAgencyProfiles";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SalesDeckGenerator } from "@/components/sales/SalesDeckGenerator";
import { useIsZionsAgency } from "@/lib/zions/useIsZionsAgency";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function hasAccessToTier(userTier: SubscriptionTier, requiredTier?: FeatureTier): boolean {
  if (!requiredTier) return true;
  const tierOrder: string[] = ["free", "starter", "growth", "professional", "agency", "enterprise"];
  return tierOrder.indexOf(userTier) >= tierOrder.indexOf(requiredTier);
}

export function AppSidebar() {
  const location = useLocation();
  const { user, signOut, isAdmin } = useAuth();
  const { isDemoMode } = useDemo();
  const { isFeatureEnabled } = useFeaturePreferences();
  const { isPresentationMode, isPageVisibleInPresentation, togglePresentationMode } = usePresentation();
  const { tier } = useSubscription();
  const { showUpgradePrompt } = useUpgradePrompt();
  const { isCompleted: isGetStartedCompleted } = useGetStartedCompletion();
  const { isCompleted: isAgencySetupCompleted } = useAgencySetupCompletion();
  const { profiles, hasMultipleProfiles } = useAgencyProfiles();
  const { effectiveProviderType, providerType, showAllPages, setShowAllPages } = useProviderType();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const providerConfig = providerType ? PROVIDER_TYPE_CONFIG[providerType] : null;
  const { hasNew: hasNewChangelog, markSeen: markChangelogSeen } = useChangelogBadge();
  const isZionsUser = useIsZionsAgency();

  // Filter navigation categories based on presentation mode, provider type, AND admin role
  const filteredCategories = navCategories.map(category => {
    // Hide admin-only categories from non-admins
    if (category.adminOnly && !isAdmin) return null;
    // Hide Zion's-specific categories from other tenants
    if (category.requiresZions && !isZionsUser) return null;

    if (category.href) {
      if (!isPageVisibleInPresentation(category.href)) return null;
      if (!isRouteVisibleForProvider(category.href, effectiveProviderType)) return null;
      if (!isFeatureEnabled(category.href)) return null;
      return category;
    }
    if (category.items) {
      // Admin-only categories bypass provider/feature toggle filtering so admin tools are always visible to admins
      const filteredItems = category.adminOnly
        ? category.items
        : category.items.filter(item =>
            (!item.requiresZions || isZionsUser) &&
            isPageVisibleInPresentation(item.href) &&
            isRouteVisibleForProvider(item.href, effectiveProviderType) &&
            isFeatureEnabled(item.href)
          );
      return filteredItems.length > 0 
        ? { ...category, items: filteredItems } 
        : null;
    }
    return category;
  }).filter(Boolean) as NavCategory[];

  const handleLockedFeatureClick = (e: React.MouseEvent, featureName: string, requiredTier: FeatureTier) => {
    e.preventDefault();
    e.stopPropagation();
    showUpgradePrompt(featureName, requiredTier);
  };

  const isActiveCategory = (items?: { href: string }[]) => {
    if (!items) return false;
    return items.some(item => location.pathname === item.href);
  };

  return (
    <Sidebar collapsible="offcanvas">
      {/* Header */}
      <SidebarHeader className="border-b border-sidebar-border hidden md:block">
        <div className="flex items-center gap-2 px-2 py-1">
          <Link to="/" className="flex items-center gap-2 group flex-1 min-w-0">
            <img src={fdcLogo} alt="FocusOS" className="h-8 w-8 object-contain flex-shrink-0" />
            {!isCollapsed && (
              <span className="font-display font-bold text-sidebar-foreground truncate">FocusOS</span>
            )}
          </Link>
          <SidebarTrigger className="flex-shrink-0" />
        </div>
        {!isCollapsed && (
          <button
            onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }))}
            className="mx-2 mb-2 flex items-center gap-2 px-3 py-1.5 text-xs text-muted-foreground bg-sidebar-accent/50 hover:bg-sidebar-accent rounded-md border border-sidebar-border transition-colors"
            data-tour="search-trigger"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="flex-1 text-left">Search...</span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-background/80 border border-border/50 rounded">⌘K</kbd>
          </button>
        )}
      </SidebarHeader>

      {/* Navigation */}
      <SidebarContent className="overflow-y-auto">
        {filteredCategories.map((category, idx) => {
          const previousVisiblePhase = filteredCategories
            .slice(0, idx)
            .reverse()
            .find((item) => item.phase)?.phase;
          const showPhaseLabel = !isCollapsed && category.phase && previousVisiblePhase !== category.phase;

          const phaseLabel = showPhaseLabel ? (
            <div className="px-4 pt-3 pb-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
                {category.phase}
              </span>
            </div>
          ) : null;

          if (category.href) {
            const isActive = location.pathname === category.href;
            const isGetStarted = category.label === "Get Started";
            const showCompleted = isGetStarted && isGetStartedCompleted;

            return (
              <div key={category.label}>
                {phaseLabel}
                <SidebarGroup className="py-0">
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={category.label}
                        className={cn(showCompleted && "text-traffic-green")}
                      >
                        <Link to={category.href}>
                          {showCompleted ? (
                            <CheckCircle2 className="text-traffic-green" />
                          ) : (
                            <category.icon className={category.iconColor} />
                          )}
                          <span>{category.label}</span>
                          {showCompleted && !isCollapsed && (
                            <Badge variant="outline" className="ml-auto text-[10px] px-1.5 py-0 h-4 text-traffic-green border-traffic-green/30">
                              Done
                            </Badge>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroup>
              </div>
            );
          }

          const isActive = isActiveCategory(category.items);

          return (
            <div key={category.label}>
              {phaseLabel}
              <Collapsible defaultOpen={isActive || (category.label === "Get Started" && !isAgencySetupCompleted)} className="group/collapsible">
                <SidebarGroup className="py-0">
                  <SidebarGroupLabel asChild className="px-2">
                    <CollapsibleTrigger className="flex w-full items-center gap-2 hover:bg-sidebar-accent rounded-md transition-colors">
                      <category.icon className={cn("h-4 w-4", category.iconColor)} />
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">{category.label}</span>
                          {isActive && (
                            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                          )}
                          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground/60 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                        </>
                      )}
                    </CollapsibleTrigger>
                  </SidebarGroupLabel>
                  <CollapsibleContent>
                    <SidebarGroupContent>
                      <SidebarMenu>
                        {(() => {
                          const groups = new Map<string, typeof category.items>();
                          const ungrouped: typeof category.items = [];
                          category.items?.forEach((item) => {
                            if (item.group) {
                              if (!groups.has(item.group)) groups.set(item.group, []);
                              groups.get(item.group)!.push(item);
                            } else {
                              ungrouped.push(item);
                            }
                          });

                          const hasSubGroups = groups.size > 1;

                          const renderItem = (item: typeof category.items extends (infer T)[] | undefined ? T : never) => {
                            const hasAccess = hasAccessToTier(tier, item.tier);
                            const isItemActive = location.pathname === item.href;

                            if (!hasAccess && item.tier) {
                              return (
                                <SidebarMenuItem key={item.href}>
                                  <SidebarMenuButton
                                    onClick={(e) => handleLockedFeatureClick(e, item.label, item.tier!)}
                                    tooltip={`${item.label} (${getTierLabel(item.tier)})`}
                                    className="opacity-50 cursor-pointer"
                                  >
                                    <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                                    <span className="flex-1 text-xs">{item.label}</span>
                                  </SidebarMenuButton>
                                </SidebarMenuItem>
                              );
                            }

                            if (item.href === "#presentation-mode") {
                              return (
                                <SidebarMenuItem key={item.href}>
                                  <SidebarMenuButton
                                    onClick={togglePresentationMode}
                                    tooltip={isPresentationMode ? "Exit Presentation" : "Presentation Mode"}
                                    className={cn(isPresentationMode && "bg-primary/20 text-primary")}
                                  >
                                    <item.icon className={item.iconColor} />
                                    <span className="flex-1 text-xs">{isPresentationMode ? "Presenting" : item.label}</span>
                                  </SidebarMenuButton>
                                </SidebarMenuItem>
                              );
                            }

                            if (item.href === "#sales-deck") {
                              return (
                                <SidebarMenuItem key={item.href}>
                                  <SidebarMenuButton asChild tooltip="Slide Deck">
                                    <div className="cursor-pointer">
                                      <item.icon className={item.iconColor} />
                                      <SalesDeckGenerator />
                                    </div>
                                  </SidebarMenuButton>
                                </SidebarMenuItem>
                              );
                            }

                            const isExternal = item.href.startsWith("http");

                            return (
                              <SidebarMenuItem key={item.href}>
                                <SidebarMenuButton
                                  asChild
                                  isActive={isItemActive}
                                  tooltip={item.label}
                                >
                                  {isExternal ? (
                                    <a href={item.href} target="_blank" rel="noopener noreferrer">
                                      <div className="relative">
                                        <item.icon className={cn("h-3.5 w-3.5", item.iconColor)} />
                                      </div>
                                      <span className="flex-1 text-xs">{item.label}</span>
                                    </a>
                                  ) : (
                                  <Link to={item.href} onClick={item.href === "/changelog" ? markChangelogSeen : undefined}>
                                    {item.href === "/welcome" && isAgencySetupCompleted ? (
                                      <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                                    ) : (
                                      <div className="relative">
                                        <item.icon className={cn("h-3.5 w-3.5", item.iconColor)} />
                                        {item.href === "/changelog" && hasNewChangelog && (
                                          <span className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-destructive animate-pulse" />
                                        )}
                                      </div>
                                    )}
                                    <span className="flex-1 text-xs">{item.label}</span>
                                  </Link>
                                  )}
                                </SidebarMenuButton>
                              </SidebarMenuItem>
                            );
                          };

                          if (hasSubGroups) {
                            return (
                              <>
                                {ungrouped.map(renderItem)}
                                {Array.from(groups.entries()).map(([groupName, items]) => {
                                  const groupActive = items!.some(i => location.pathname === i.href);
                                  return (
                                    <Collapsible key={groupName} defaultOpen={groupActive} className="group/subgroup">
                                      <SidebarMenuItem>
                                        <CollapsibleTrigger className="flex w-full items-center gap-2 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70 hover:text-muted-foreground hover:bg-sidebar-accent/50 rounded-md transition-colors">
                                          <span className="flex-1 text-left">{groupName}</span>
                                          {groupActive && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
                                          <ChevronDown className="h-3 w-3 transition-transform group-data-[state=open]/subgroup:rotate-180" />
                                        </CollapsibleTrigger>
                                      </SidebarMenuItem>
                                      <CollapsibleContent>
                                        <div className="pl-2">
                                          {items!.map(renderItem)}
                                        </div>
                                      </CollapsibleContent>
                                    </Collapsible>
                                  );
                                })}
                              </>
                            );
                          }

                          return category.items?.map(renderItem);
                        })()}
                      </SidebarMenu>
                    </SidebarGroupContent>
                  </CollapsibleContent>
                </SidebarGroup>
              </Collapsible>
            </div>
          );
        })}
      </SidebarContent>

      {/* Streamlined Footer */}
      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          {/* Add Tools — progressive disclosure */}
          {user && (
            <SidebarMenuItem>
              <AddToolsDrawer
                trigger={
                  <SidebarMenuButton tooltip="Add Tools" className="h-8 text-primary hover:text-primary">
                    <Plus className="h-3.5 w-3.5" />
                    {!isCollapsed && <span className="text-xs font-medium">Add Tools</span>}
                  </SidebarMenuButton>
                }
              />
            </SidebarMenuItem>
          )}

          {/* Provider filter (compact) */}
          {providerConfig && (
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => setShowAllPages(!showAllPages)}
                tooltip={showAllPages ? "Show my pages" : providerConfig.shortLabel}
                className={cn("h-8", !showAllPages && "text-primary")}
              >
                {showAllPages ? <EyeOff className="h-3.5 w-3.5" /> : <Filter className="h-3.5 w-3.5 text-primary" />}
                {!isCollapsed && (
                  <span className="text-xs truncate">{showAllPages ? "All Pages" : providerConfig.shortLabel}</span>
                )}
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}

          {/* Theme + Demo in one row */}
          <SidebarMenuItem>
            <div className="flex items-center justify-between px-2 py-0.5">
              {!isCollapsed && <span className="text-[11px] text-muted-foreground">Theme</span>}
              <ThemeToggle />
            </div>
          </SidebarMenuItem>

          <SidebarSeparator />

          {user ? (
            <>
              {/* Plan indicator */}
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Current Plan" className="h-8">
                  <Link to="/pricing" className="text-muted-foreground hover:text-foreground">
                    {tier === "enterprise" ? <Crown className="h-3.5 w-3.5 text-accent" /> : <Sparkles className="h-3.5 w-3.5" />}
                    {!isCollapsed && <span className="text-xs capitalize">{tier} Plan</span>}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>


              {/* Logout */}
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => signOut()} tooltip="Logout" className="h-8">
                  <LogOut className="h-3.5 w-3.5" />
                  {!isCollapsed && <span className="text-xs">Logout</span>}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </>
          ) : (
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Sign Up Free" className="h-8">
                <Link to="/" className="bg-accent text-accent-foreground hover:bg-accent/90">
                  <Sparkles className="h-3.5 w-3.5" />
                  {!isCollapsed && <span className="text-xs">Sign Up Free</span>}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

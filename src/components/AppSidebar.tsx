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
  User,
  LogOut,
  FlaskConical,
  Eye,
  EyeOff,
  Filter,
  Calendar,
  ExternalLink,
  Plus
} from "lucide-react";
import fdcLogo from "@/assets/fdc-logo-compass.png";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { usePresentation } from "@/contexts/PresentationContext";
import { useSubscription, SubscriptionTier } from "@/hooks/useSubscription";
import { useUpgradePrompt } from "@/components/UpgradePromptDialog";
import { useGetStartedCompletion } from "@/hooks/useGetStartedCompletion";
import { useAgencySetupCompletion } from "@/hooks/useAgencySetupCompletion";
import { useAgencyProfiles } from "@/hooks/useAgencyProfiles";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { InteractiveHighlight } from "@/components/InteractiveHighlight";
import { ConsultationForm } from "@/components/ConsultationForm";
import { SalesDeckGenerator } from "@/components/sales/SalesDeckGenerator";
import { AgencyProfileSwitcher } from "@/components/onboarding/AgencyProfileSwitcher";
import { getTourConfigForRoute } from "@/config/pageTourTargets";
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
  const { user, signOut } = useAuth();
  const { isDemoMode, toggleDemoMode } = useDemo();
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

  // Filter navigation categories based on presentation mode AND provider type
  const filteredCategories = navCategories.map(category => {
    // For direct link categories
    if (category.href) {
      if (!isPageVisibleInPresentation(category.href)) return null;
      if (!isRouteVisibleForProvider(category.href, effectiveProviderType)) return null;
      return category;
    }
    
    // For categories with items, filter the items
    if (category.items) {
      const filteredItems = category.items.filter(item => 
        isPageVisibleInPresentation(item.href) &&
        isRouteVisibleForProvider(item.href, effectiveProviderType)
      );
      
      // Only include category if it has visible items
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
      {/* Header with logo - hidden on mobile since we have mobile header in AppLayout */}
      <SidebarHeader className="border-b border-sidebar-border hidden md:block">
        <div className="flex items-center gap-2 px-2 py-1">
          <Link to="/" className="flex items-center gap-2 group flex-1 min-w-0">
            <img 
              src={fdcLogo} 
              alt="FocusOS" 
              className="h-8 w-8 object-contain flex-shrink-0"
            />
            {!isCollapsed && (
              <span className="font-display font-bold text-sidebar-foreground truncate">
                FocusOS
              </span>
            )}
          </Link>
          <SidebarTrigger className="flex-shrink-0" />
        </div>
      </SidebarHeader>

      {/* Main navigation content */}
      <SidebarContent>
        {filteredCategories.map((category) => {
          // Direct links (Home, Get Started)
          if (category.href) {
            const isActive = location.pathname === category.href;
            const isGetStarted = category.label === "Get Started";
            const showCompleted = isGetStarted && isGetStartedCompleted;

            return (
              <SidebarGroup key={category.label} className="py-0">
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
            );
          }

          // Collapsible groups
          const isActive = isActiveCategory(category.items);

          return (
            <Collapsible key={category.label} defaultOpen={false} className="group/collapsible">
              <SidebarGroup className="py-0">
                <SidebarGroupLabel asChild className="px-2">
                  <CollapsibleTrigger className="flex w-full items-center gap-2 hover:bg-sidebar-accent rounded-md transition-colors">
                    <category.icon className={cn("h-4 w-4", category.iconColor)} />
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 text-left">{category.label}</span>
                        <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                      </>
                    )}
                  </CollapsibleTrigger>
                </SidebarGroupLabel>
                <CollapsibleContent>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {(() => {
                        let lastGroup: string | undefined;
                        return category.items?.map((item) => {
                          const hasAccess = hasAccessToTier(tier, item.tier);
                          const isItemActive = location.pathname === item.href;

                          // Render sub-header when group changes
                          const groupHeader = item.group && item.group !== lastGroup ? (
                            <li key={`group-${item.group}`} className="px-3 pt-2 pb-0.5">
                              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                                {item.group}
                              </span>
                            </li>
                          ) : null;
                          if (item.group) lastGroup = item.group;

                          const menuItem = (() => {
                            if (!hasAccess && item.tier) {
                              return (
                                <SidebarMenuItem key={item.href}>
                                  <SidebarMenuButton
                                    onClick={(e) => handleLockedFeatureClick(e, item.label, item.tier!)}
                                    tooltip={`${item.label} (${getTierLabel(item.tier)})`}
                                    className="opacity-70 cursor-pointer"
                                  >
                                    <item.icon className={cn(item.iconColor, "opacity-60")} />
                                    <span className="flex-1">{item.label}</span>
                                    {!isCollapsed && (
                                      <Lock className={cn("h-3 w-3", getTierBadgeColor(item.tier))} />
                                    )}
                                  </SidebarMenuButton>
                                </SidebarMenuItem>
                              );
                            }

                            // Special action items (not routes)
                            if (item.href === "#presentation-mode") {
                              return (
                                <SidebarMenuItem key={item.href}>
                                  <SidebarMenuButton
                                    onClick={togglePresentationMode}
                                    tooltip={isPresentationMode ? "Exit Presentation" : "Presentation Mode"}
                                    className={cn(isPresentationMode && "bg-primary/20 text-primary")}
                                  >
                                    <item.icon className={item.iconColor} />
                                    <span className="flex-1">{isPresentationMode ? "Presenting" : item.label}</span>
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

                            return (
                              <SidebarMenuItem key={item.href}>
                                <SidebarMenuButton
                                  asChild
                                  isActive={isItemActive}
                                  tooltip={item.label}
                                >
                                  <Link to={item.href} onClick={item.href === "/changelog" ? markChangelogSeen : undefined}>
                                    {/* Show checkmark for completed Agency Setup */}
                                    {item.href === "/welcome" && isAgencySetupCompleted ? (
                                      <CheckCircle2 className="text-primary" />
                                    ) : (
                                      <div className="relative">
                                        <item.icon className={item.iconColor} />
                                        {item.href === "/changelog" && hasNewChangelog && (
                                          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-destructive animate-pulse" />
                                        )}
                                      </div>
                                    )}
                                    <span className="flex-1">{item.label}</span>
                                    {!isCollapsed && (
                                      <>
                                        {item.href === "/welcome" && isAgencySetupCompleted ? (
                                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 text-primary border-primary/30">
                                            Done
                                          </Badge>
                                        ) : item.tier && hasAccess ? (
                                          <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 h-4", getTierBadgeColor(item.tier))}>
                                            {getTierLabel(item.tier)}
                                          </Badge>
                                        ) : !item.tier ? (
                                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 text-primary border-primary/30">
                                            Free
                                          </Badge>
                                        ) : null}
                                      </>
                                    )}
                                  </Link>
                                </SidebarMenuButton>
                              </SidebarMenuItem>
                            );
                          })();

                          return groupHeader ? [groupHeader, menuItem] : menuItem;
                        });
                      })()}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </CollapsibleContent>
              </SidebarGroup>
            </Collapsible>
          );
        })}
      </SidebarContent>

      {/* Footer with user actions */}
      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
        {/* Provider Type Filter Toggle */}
        {providerConfig && (
          <SidebarMenuItem>
            <Tooltip>
              <TooltipTrigger asChild>
                <SidebarMenuButton
                  onClick={() => setShowAllPages(!showAllPages)}
                  className={cn(
                    !showAllPages && "bg-primary/10 text-primary"
                  )}
                  tooltip={showAllPages ? "Showing all pages" : `Filtered for ${providerConfig.shortLabel}`}
                >
                  {showAllPages ? (
                    <EyeOff className="text-muted-foreground" />
                  ) : (
                    <Filter className="text-primary" />
                  )}
                  {!isCollapsed && (
                    <span className="text-xs truncate">
                      {showAllPages ? "Show My Pages" : providerConfig.shortLabel}
                    </span>
                  )}
                  {!isCollapsed && !showAllPages && (
                    <Badge variant="outline" className="ml-auto text-[10px] px-1.5 py-0 h-4 text-primary border-primary/30">
                      Filtered
                    </Badge>
                  )}
                </SidebarMenuButton>
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-[220px]">
                <p className="text-xs">
                  {showAllPages 
                    ? `Click to filter navigation for ${providerConfig.shortLabel} providers only.`
                    : "Click to show all pages regardless of provider type."}
                </p>
              </TooltipContent>
            </Tooltip>
          </SidebarMenuItem>
        )}

        {/* Demo Mode Toggle */}
        <SidebarMenuItem>
          <Tooltip>
            <TooltipTrigger asChild>
              <SidebarMenuButton
                onClick={toggleDemoMode}
                className={cn(
                  isDemoMode && "bg-orange-600/20 text-orange-400"
                )}
                tooltip={isDemoMode ? "Demo Mode Active" : "Enable Demo Mode"}
              >
                <FlaskConical className="text-orange-400" />
                <span>{isDemoMode ? "Demo ON" : "Demo Mode"}</span>
              </SidebarMenuButton>
            </TooltipTrigger>
            <TooltipContent side="right" className="max-w-[200px]">
              <p className="text-xs">
                {isDemoMode 
                  ? "Sample data loaded. Click to disable." 
                  : "Load sample data to explore features."}
              </p>
            </TooltipContent>
          </Tooltip>
        </SidebarMenuItem>

          <SidebarSeparator />

          {/* Theme Toggle */}
          <SidebarMenuItem>
            <div className="flex items-center justify-between px-2 py-1">
              {!isCollapsed && <span className="text-xs text-sidebar-foreground/70">Theme</span>}
              <ThemeToggle />
            </div>
          </SidebarMenuItem>

          {/* Tour & Consultation - Quick Actions */}
          {getTourConfigForRoute(location.pathname) && (
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Page Tour">
                <div className="cursor-pointer">
                  <InteractiveHighlight 
                    targets={getTourConfigForRoute(location.pathname)!.targets}
                    featureName={getTourConfigForRoute(location.pathname)!.featureName}
                    sidebarMode
                  />
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}

          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Request Consultation">
              <div className="cursor-pointer">
                <ConsultationForm sidebarMode />
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>

          {/* Coach Lyman Backlink */}
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Coach Lyman Consulting">
              <a 
                href="https://coachlyman.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Coach Lyman</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarSeparator />

          {user ? (
            <>
              {/* Current Tier */}
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Current Plan">
                  <div className="flex items-center cursor-default">
                    {tier === "enterprise" ? <Crown className="text-accent" /> : <Sparkles />}
                    <span className="flex-1 capitalize">{tier} Plan</span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>

              {/* Upgrade Button - only if not enterprise */}
              {tier !== "enterprise" && (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip="Upgrade Plan">
                    <Link to="/pricing" className="bg-gradient-to-r from-accent/20 to-primary/20 hover:from-accent/30 hover:to-primary/30">
                      <Sparkles className="text-accent" />
                      <span>Upgrade to Agency</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}

              {/* Profile */}
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Profile & Settings">
                  <Link to="/profile">
                    <User />
                    <span>Profile</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              {/* Logout */}
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => signOut()} tooltip="Logout">
                  <LogOut />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </>
          ) : (
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Sign Up Free">
                <Link to="/" className="bg-accent text-accent-foreground hover:bg-accent/90">
                  <Sparkles />
                  <span>Sign Up Free</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

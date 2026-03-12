import { Link, useLocation } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { navCategories, getTierBadgeColor, getTierLabel, type FeatureTier } from "@/config/navigation";
import { 
  Menu,
  CheckCircle2,
  Lock,
  Crown,
  Sparkles,
  User,
  LogOut,
  FlaskConical,
  X,
  PlayCircle,
  RefreshCw,
  Eye,
  Presentation,
  Vote,
  ChevronDown,
} from "lucide-react";
import fdcLogo from "@/assets/fdc-logo-compass.png";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { usePresentation } from "@/contexts/PresentationContext";
import { useSubscription, SubscriptionTier } from "@/hooks/useSubscription";
import { useUpgradePrompt } from "@/components/UpgradePromptDialog";
import { useGetStartedCompletion } from "@/hooks/useGetStartedCompletion";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InteractiveHighlight } from "@/components/InteractiveHighlight";
import { ConsultationForm } from "@/components/ConsultationForm";
import { getTourConfigForRoute } from "@/config/pageTourTargets";
import { SalesDeckGenerator } from "@/components/sales/SalesDeckGenerator";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useState } from "react";

function hasAccessToTier(userTier: SubscriptionTier, requiredTier?: FeatureTier): boolean {
  if (!requiredTier) return true;
  const tierOrder: string[] = ["free", "starter", "growth", "professional", "agency", "enterprise"];
  return tierOrder.indexOf(userTier) >= tierOrder.indexOf(requiredTier);
}

export function AppHeader() {
  const location = useLocation();
  const { user, signOut, isAdmin } = useAuth();
  const { isDemoMode, toggleDemoMode } = useDemo();
  const { isPresentationMode, togglePresentationMode } = usePresentation();
  const { tier } = useSubscription();
  const { showUpgradePrompt } = useUpgradePrompt();
  const { isCompleted: isGetStartedCompleted } = useGetStartedCompletion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<string[]>([]);

  const handleLockedFeatureClick = (e: React.MouseEvent, featureName: string, requiredTier: FeatureTier) => {
    e.preventDefault();
    e.stopPropagation();
    showUpgradePrompt(featureName, requiredTier);
  };

  const toggleGroup = (label: string) => {
    setOpenGroups(prev => 
      prev.includes(label) ? prev.filter(g => g !== label) : [...prev, label]
    );
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-12 sm:h-14 items-center px-3 sm:px-4 gap-2 sm:gap-4">
        {/* Hamburger Menu - Popover with inline collapsibles */}
        <Popover open={menuOpen} onOpenChange={setMenuOpen}>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8 sm:h-9 sm:w-9">
                  <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>Menu</p>
            </TooltipContent>
          </Tooltip>
          <PopoverContent
            align="start"
            sideOffset={8}
            className="w-64 max-h-[80vh] overflow-y-auto p-2"
          >
            <nav className="flex flex-col gap-0.5">
              {navCategories.map((category) => {
                // Direct links
                if (category.href) {
                  const isActive = location.pathname === category.href;
                  const isGetStarted = category.label === "Get Started";
                  const showCompleted = isGetStarted && isGetStartedCompleted;

                  return (
                    <Link
                      key={category.label}
                      to={category.href}
                      onClick={closeMenu}
                      className={cn(
                        "flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium transition-colors",
                        isActive ? "bg-accent text-accent-foreground" : "hover:bg-accent/50",
                        showCompleted && "text-traffic-green"
                      )}
                    >
                      {showCompleted ? (
                        <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-traffic-green" />
                      ) : (
                        <category.icon className={cn("h-4 w-4 flex-shrink-0", category.iconColor)} />
                      )}
                      <span className="truncate">{category.label}</span>
                      {showCompleted && (
                        <Badge variant="outline" className="ml-auto text-[10px] px-1.5 py-0 h-4 text-traffic-green border-traffic-green/30">
                          Done
                        </Badge>
                      )}
                    </Link>
                  );
                }

                // Collapsible groups (inline, no flyout)
                const isGroupOpen = openGroups.includes(category.label);
                const hasActiveItem = category.items?.some(i => location.pathname === i.href);

                return (
                  <Collapsible key={category.label} open={isGroupOpen} onOpenChange={() => toggleGroup(category.label)}>
                    <CollapsibleTrigger className={cn(
                      "flex w-full items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium transition-colors hover:bg-accent/50",
                      hasActiveItem && "text-primary"
                    )}>
                      <category.icon className={cn("h-4 w-4 flex-shrink-0", category.iconColor)} />
                      <span className="flex-1 text-left truncate">{category.label}</span>
                      {hasActiveItem && <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />}
                      <ChevronDown className={cn("h-3.5 w-3.5 flex-shrink-0 text-muted-foreground transition-transform", isGroupOpen && "rotate-180")} />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="ml-4 pl-2.5 border-l border-border/50 flex flex-col gap-0.5 py-1">
                        {category.items?.map((item) => {
                          const hasAccess = hasAccessToTier(tier, item.tier);
                          const isItemActive = location.pathname === item.href;

                          if (!hasAccess && item.tier) {
                            return (
                              <button
                                key={item.href}
                                onClick={(e) => handleLockedFeatureClick(e, item.label, item.tier!)}
                                className="flex w-full items-center gap-2.5 px-2.5 py-1.5 rounded-md text-sm opacity-50 hover:bg-accent/30 transition-colors"
                              >
                                <Lock className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                                <span className="truncate">{item.label}</span>
                              </button>
                            );
                          }

                          return (
                            <Link
                              key={item.href}
                              to={item.href}
                              onClick={closeMenu}
                              className={cn(
                                "flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-sm transition-colors",
                                isItemActive ? "bg-accent text-accent-foreground" : "hover:bg-accent/50"
                              )}
                            >
                              <item.icon className={cn("h-3.5 w-3.5 flex-shrink-0", item.iconColor)} />
                              <span className="truncate">{item.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                );
              })}

              {/* Separator */}
              <div className="h-px bg-border my-1.5" />

              {/* Demo Mode */}
              <button
                onClick={() => { toggleDemoMode(); closeMenu(); }}
                className={cn(
                  "flex w-full items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium transition-colors",
                  isDemoMode ? "bg-accent/30 text-accent" : "hover:bg-accent/50"
                )}
              >
                <FlaskConical className="h-4 w-4 flex-shrink-0 text-orange-400" />
                <span>{isDemoMode ? "Demo ON" : "Demo Mode"}</span>
              </button>

              {/* Separator */}
              <div className="h-px bg-border my-1.5" />

              {/* Theme */}
              <div className="flex items-center justify-between px-2.5 py-1.5">
                <span className="text-sm text-muted-foreground">Theme</span>
                <ThemeToggle />
              </div>

              {/* Separator */}
              <div className="h-px bg-border my-1.5" />

              {user ? (
                <>
                  <div className="flex items-center gap-2 px-2.5 py-1.5 text-sm text-muted-foreground">
                    {tier === "enterprise" ? <Crown className="h-4 w-4 text-accent" /> : <Sparkles className="h-4 w-4" />}
                    <span className="capitalize">{tier} Plan</span>
                  </div>
                  {tier !== "enterprise" && (
                    <Link
                      to="/pricing"
                      onClick={closeMenu}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium bg-accent/20 hover:bg-accent/30 transition-colors"
                    >
                      <Sparkles className="h-4 w-4 flex-shrink-0 text-accent" />
                      <span>Upgrade to Agency</span>
                    </Link>
                  )}
                  <Link
                    to="/profile"
                    onClick={closeMenu}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm hover:bg-accent/50 transition-colors"
                  >
                    <User className="h-4 w-4 flex-shrink-0 text-sky-400" />
                    <span>Profile</span>
                  </Link>
                  <button
                    onClick={() => { signOut(); closeMenu(); }}
                    className="flex w-full items-center gap-2.5 px-2.5 py-2 rounded-md text-sm hover:bg-accent/50 transition-colors"
                  >
                    <LogOut className="h-4 w-4 flex-shrink-0 text-rose-400" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/"
                  onClick={closeMenu}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium bg-accent text-accent-foreground hover:bg-accent/90 transition-colors"
                >
                  <Sparkles className="h-4 w-4 flex-shrink-0" />
                  <span>Sign Up Free</span>
                </Link>
              )}
            </nav>
          </PopoverContent>
        </Popover>

        {/* Logo */}
        <Link to="/" className="flex items-center gap-1.5 sm:gap-2">
          <img src={fdcLogo} alt="FocusOS" className="h-6 w-6 sm:h-7 sm:w-7 object-contain" />
          <span className="font-display font-bold text-sm sm:text-base text-foreground hidden sm:inline">
            FocusOS
          </span>
        </Link>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right side actions */}
        <div className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto scrollbar-hide">
          {/* Page-specific Tour Icon */}
          {getTourConfigForRoute(location.pathname) && (
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <InteractiveHighlight 
                    targets={getTourConfigForRoute(location.pathname)!.targets}
                    featureName={getTourConfigForRoute(location.pathname)!.featureName}
                    iconOnly
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Page Tour</p>
              </TooltipContent>
            </Tooltip>
          )}
          {/* App Training Tour Icon */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9" asChild>
                <Link to="/demo-training">
                  <PlayCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-400" />
                </Link>
              </Button>
            </TooltipTrigger>
                <TooltipContent>
                  <p>Guided Tour</p>
                </TooltipContent>
          </Tooltip>
          {/* Refresh App Button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 sm:h-9 sm:w-9"
                onClick={async () => {
                  // Clear all caches
                  if ("caches" in window) {
                    const cacheNames = await caches.keys();
                    await Promise.all(cacheNames.map(name => caches.delete(name)));
                  }
                  // Force reload
                  window.location.reload();
                }}
              >
                <RefreshCw className="h-4 w-4 sm:h-5 sm:w-5 text-blue-400" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Refresh App</p>
            </TooltipContent>
          </Tooltip>
          {/* Demo Mode Toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className={cn(
                  "h-8 w-8 sm:h-9 sm:w-9",
                  isDemoMode && "bg-accent/20 text-accent"
                )}
                onClick={toggleDemoMode}
              >
                <FlaskConical className="h-4 w-4 sm:h-5 sm:w-5 text-orange-400" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{isDemoMode ? "Exit Demo" : "Demo Mode"}</p>
            </TooltipContent>
          </Tooltip>
          {/* Presentation Mode Toggle - Admin Only */}
          {isAdmin && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={cn(
                    "h-8 w-8 sm:h-9 sm:w-9",
                    isPresentationMode && "bg-primary/20 text-primary"
                  )}
                  onClick={togglePresentationMode}
                >
                  <Eye className="h-4 w-4 sm:h-5 sm:w-5 text-violet-400" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{isPresentationMode ? "Exit Presentation" : "Presentation Mode"}</p>
              </TooltipContent>
            </Tooltip>
          )}
          {/* Sales Deck Generator - Admin Only */}
          {isAdmin && (
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <SalesDeckGenerator iconOnly />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Sales Deck</p>
              </TooltipContent>
            </Tooltip>
          )}
          {/* Live Polls - Admin Only */}
          {isAdmin && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Link to="/live-polls">
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Vote className="h-4 w-4 text-cyan-400" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p>Live Polls</p>
              </TooltipContent>
            </Tooltip>
          )}
          {/* Consultation Icon */}
          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <ConsultationForm iconOnly />
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>Request Consultation</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <ThemeToggle />
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>Toggle Theme</p>
            </TooltipContent>
          </Tooltip>
          {user && (
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9">
                        <User className="h-4 w-4 sm:h-5 sm:w-5 text-sky-400" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link to="/profile">Profile</Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => signOut()}>
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Account</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
    </header>
  );
}

import { Link, useLocation } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { navCategories, getTierBadgeColor, getTierLabel, type FeatureTier } from "@/config/navigation";
import { 
  Menu,
  ChevronDown,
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
  Vote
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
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
  const [isOpen, setIsOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<string[]>([]);

  const handleLockedFeatureClick = (e: React.MouseEvent, featureName: string, requiredTier: FeatureTier) => {
    e.preventDefault();
    e.stopPropagation();
    showUpgradePrompt(featureName, requiredTier);
  };

  const toggleGroup = (label: string) => {
    setOpenGroups(prev => 
      prev.includes(label) 
        ? prev.filter(g => g !== label)
        : [...prev, label]
    );
  };

  const closeSheet = () => setIsOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-12 sm:h-14 items-center px-3 sm:px-4 gap-2 sm:gap-4">
        {/* Hamburger Menu */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <Tooltip>
            <TooltipTrigger asChild>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8 sm:h-9 sm:w-9">
                  <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>Menu</p>
            </TooltipContent>
          </Tooltip>
          <SheetContent side="left" className="w-[280px] sm:w-[350px] p-0 overflow-y-auto">
            <SheetHeader className="p-3 sm:p-4 border-b border-border">
              <SheetTitle className="flex items-center gap-2 text-base sm:text-lg">
                <img src={fdcLogo} alt="FocusOS" className="h-7 w-7 sm:h-8 sm:w-8 object-contain" />
                <span className="font-display font-bold">FocusOS</span>
              </SheetTitle>
            </SheetHeader>
            
            <nav className="flex flex-col p-2">
              {navCategories.map((category) => {
                // Direct links (Dashboard, Get Started)
                if (category.href) {
                  const isActive = location.pathname === category.href;
                  const isGetStarted = category.label === "Get Started";
                  const showCompleted = isGetStarted && isGetStartedCompleted;

                  return (
                    <SheetClose asChild key={category.label}>
                      <Link
                        to={category.href}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                          isActive ? "bg-accent text-accent-foreground" : "hover:bg-accent/50",
                          showCompleted && "text-traffic-green"
                        )}
                      >
                        {showCompleted ? (
                          <CheckCircle2 className="h-4 w-4 text-traffic-green" />
                        ) : (
                          <category.icon className={cn("h-4 w-4", category.iconColor)} />
                        )}
                        <span className="flex-1">{category.label}</span>
                        {showCompleted && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 text-traffic-green border-traffic-green/30">
                            Done
                          </Badge>
                        )}
                      </Link>
                    </SheetClose>
                  );
                }

                // Collapsible groups
                const isGroupOpen = openGroups.includes(category.label);

                return (
                  <Collapsible key={category.label} open={isGroupOpen} onOpenChange={() => toggleGroup(category.label)}>
                    <CollapsibleTrigger className="flex w-full items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium hover:bg-accent/50 transition-colors">
                      <category.icon className={cn("h-4 w-4", category.iconColor)} />
                      <span className="flex-1 text-left">{category.label}</span>
                      <ChevronDown className={cn("h-4 w-4 transition-transform", isGroupOpen && "rotate-180")} />
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pl-4">
                      {category.items?.map((item) => {
                        const hasAccess = hasAccessToTier(tier, item.tier);
                        const isItemActive = location.pathname === item.href;

                        if (!hasAccess && item.tier) {
                          return (
                            <button
                              key={item.href}
                              onClick={(e) => handleLockedFeatureClick(e, item.label, item.tier!)}
                              className="flex w-full items-center gap-3 px-3 py-2 rounded-md text-sm opacity-70 hover:bg-accent/30 transition-colors"
                            >
                              <item.icon className={cn("h-4 w-4", item.iconColor)} />
                              <span className="flex-1 text-left">{item.label}</span>
                              <Lock className={cn("h-3 w-3", getTierBadgeColor(item.tier))} />
                            </button>
                          );
                        }

                        return (
                          <SheetClose asChild key={item.href}>
                            <Link
                              to={item.href}
                              className={cn(
                                "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                                isItemActive ? "bg-accent text-accent-foreground" : "hover:bg-accent/50"
                              )}
                            >
                              <item.icon className={cn("h-4 w-4", item.iconColor)} />
                              <span className="flex-1">{item.label}</span>
                              {item.tier && hasAccess && (
                                <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 h-4", getTierBadgeColor(item.tier))}>
                                  {getTierLabel(item.tier)}
                                </Badge>
                              )}
                              {!item.tier && (
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 text-traffic-green border-traffic-green/30">
                                  Free
                                </Badge>
                              )}
                            </Link>
                          </SheetClose>
                        );
                      })}
                    </CollapsibleContent>
                  </Collapsible>
                );
              })}

              {/* Footer actions */}
              <div className="mt-4 pt-4 border-t border-border space-y-1">
                {/* Demo Mode Toggle */}
                <button
                  onClick={toggleDemoMode}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                    isDemoMode ? "bg-accent/30 text-accent" : "hover:bg-accent/50"
                  )}
                >
                  <FlaskConical className="h-4 w-4 text-orange-400" />
                  <span>{isDemoMode ? "Demo ON" : "Demo Mode"}</span>
                </button>

                {/* Present Section - Admin Only */}
                {isAdmin && (
                  <div className="space-y-1">
                    <p className="px-3 pt-2 pb-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Present</p>
                    <button
                      onClick={togglePresentationMode}
                      className={cn(
                        "flex w-full items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                        isPresentationMode ? "bg-primary/20 text-primary" : "hover:bg-accent/50"
                      )}
                    >
                      <Eye className="h-4 w-4 text-violet-400" />
                      <span>{isPresentationMode ? "Presenting" : "Presentation Mode"}</span>
                    </button>
                    <div className="flex w-full items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium hover:bg-accent/50 transition-colors">
                      <Presentation className="h-4 w-4 text-pink-400" />
                      <SalesDeckGenerator />
                    </div>
                    <SheetClose asChild>
                      <Link
                        to="/live-polls"
                        className="flex w-full items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium hover:bg-accent/50 transition-colors"
                      >
                        <Vote className="h-4 w-4 text-cyan-400" />
                        <span>Live Polls</span>
                      </Link>
                    </SheetClose>
                  </div>
                )}

                {/* Theme Toggle */}
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-sm text-muted-foreground">Theme</span>
                  <ThemeToggle />
                </div>

                {user ? (
                  <>
                    {/* Current Tier */}
                    <div className="flex items-center gap-3 px-3 py-2.5 text-sm">
                      {tier === "enterprise" ? <Crown className="h-4 w-4 text-accent" /> : <Sparkles className="h-4 w-4" />}
                      <span className="capitalize">{tier} Plan</span>
                    </div>

                    {/* Upgrade Button */}
                    {tier !== "enterprise" && (
                      <SheetClose asChild>
                        <Link
                          to="/pricing"
                          className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium bg-accent/20 hover:bg-accent/30 transition-colors"
                        >
                          <Sparkles className="h-4 w-4 text-accent" />
                          <span>Upgrade to Agency</span>
                        </Link>
                      </SheetClose>
                    )}

                    {/* Profile */}
                    <SheetClose asChild>
                      <Link
                        to="/profile"
                        className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm hover:bg-accent/50 transition-colors"
                      >
                        <User className="h-4 w-4 text-sky-400" />
                        <span>Profile</span>
                      </Link>
                    </SheetClose>

                    {/* Logout */}
                    <button
                      onClick={() => signOut()}
                      className="flex w-full items-center gap-3 px-3 py-2.5 rounded-md text-sm hover:bg-accent/50 transition-colors"
                    >
                      <LogOut className="h-4 w-4 text-rose-400" />
                      <span>Logout</span>
                    </button>
                  </>
                ) : (
                  <SheetClose asChild>
                    <Link
                      to="/"
                      className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium bg-accent text-accent-foreground hover:bg-accent/90 transition-colors"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Sign Up Free</span>
                    </Link>
                  </SheetClose>
                )}
              </div>
            </nav>
          </SheetContent>
        </Sheet>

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

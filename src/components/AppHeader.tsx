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
  DropdownMenuLabel,
  DropdownMenuGroup,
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

  const handleLockedFeatureClick = (e: React.MouseEvent, featureName: string, requiredTier: FeatureTier) => {
    e.preventDefault();
    e.stopPropagation();
    showUpgradePrompt(featureName, requiredTier);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-12 sm:h-14 items-center px-3 sm:px-4 gap-2 sm:gap-4">
        {/* Hamburger Dropdown Menu */}
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8 sm:h-9 sm:w-9">
                  <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>Menu</p>
            </TooltipContent>
          </Tooltip>
          <DropdownMenuContent 
            align="start" 
            sideOffset={8}
            className="w-64 max-h-[80vh] overflow-y-auto"
          >
            {navCategories.map((category) => {
              // Direct links
              if (category.href) {
                const isActive = location.pathname === category.href;
                const isGetStarted = category.label === "Get Started";
                const showCompleted = isGetStarted && isGetStartedCompleted;

                return (
                  <DropdownMenuItem key={category.label} asChild className={cn(isActive && "bg-accent")}>
                    <Link to={category.href} className="flex items-center gap-2">
                      {showCompleted ? (
                        <CheckCircle2 className="h-4 w-4 text-traffic-green" />
                      ) : (
                        <category.icon className={cn("h-4 w-4", category.iconColor)} />
                      )}
                      <span className={cn(showCompleted && "text-traffic-green")}>{category.label}</span>
                      {showCompleted && (
                        <Badge variant="outline" className="ml-auto text-[10px] px-1.5 py-0 h-4 text-traffic-green border-traffic-green/30">
                          Done
                        </Badge>
                      )}
                    </Link>
                  </DropdownMenuItem>
                );
              }

              // Sub-menu groups
              return (
                <DropdownMenuSub key={category.label}>
                  <DropdownMenuSubTrigger className="flex items-center gap-2">
                    <category.icon className={cn("h-4 w-4", category.iconColor)} />
                    <span>{category.label}</span>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent className="max-h-[60vh] overflow-y-auto max-w-[min(200px,calc(100vw-4rem))]">
                      {category.items?.map((item) => {
                        const hasAccess = hasAccessToTier(tier, item.tier);
                        const isItemActive = location.pathname === item.href;

                        if (!hasAccess && item.tier) {
                          return (
                            <DropdownMenuItem
                              key={item.href}
                              onClick={(e) => handleLockedFeatureClick(e, item.label, item.tier!)}
                              className="flex items-center gap-2 opacity-50 cursor-pointer"
                            >
                              <Lock className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                              <span className="truncate">{item.label}</span>
                            </DropdownMenuItem>
                          );
                        }

                        return (
                          <DropdownMenuItem key={item.href} asChild className={cn("min-w-0", isItemActive && "bg-accent")}>
                            <Link to={item.href} className="flex items-center gap-2 min-w-0">
                              <item.icon className={cn("h-3.5 w-3.5 flex-shrink-0", item.iconColor)} />
                              <span className="truncate">{item.label}</span>
                            </Link>
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
              );
            })}

            <DropdownMenuSeparator />

            {/* Demo Mode */}
            <DropdownMenuItem
              onClick={toggleDemoMode}
              className={cn(isDemoMode && "bg-accent/30")}
            >
              <FlaskConical className="h-4 w-4 text-orange-400 mr-2" />
              <span>{isDemoMode ? "Demo ON" : "Demo Mode"}</span>
            </DropdownMenuItem>

            {/* Admin tools */}
            {isAdmin && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground">Present</DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={togglePresentationMode}
                  className={cn(isPresentationMode && "bg-primary/20")}
                >
                  <Eye className="h-4 w-4 text-violet-400 mr-2" />
                  <span>{isPresentationMode ? "Presenting" : "Presentation Mode"}</span>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                  <Presentation className="h-4 w-4 text-pink-400 mr-2" />
                  <SalesDeckGenerator />
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/live-polls" className="flex items-center gap-2">
                    <Vote className="h-4 w-4 text-cyan-400" />
                    <span>Live Polls</span>
                  </Link>
                </DropdownMenuItem>
              </>
            )}

            <DropdownMenuSeparator />

            {/* Theme */}
            <div className="flex items-center justify-between px-2 py-1.5">
              <span className="text-sm text-muted-foreground">Theme</span>
              <ThemeToggle />
            </div>

            <DropdownMenuSeparator />

            {user ? (
              <>
                <div className="flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground">
                  {tier === "enterprise" ? <Crown className="h-4 w-4 text-accent" /> : <Sparkles className="h-4 w-4" />}
                  <span className="capitalize">{tier} Plan</span>
                </div>
                {tier !== "enterprise" && (
                  <DropdownMenuItem asChild>
                    <Link to="/pricing" className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-accent" />
                      <span>Upgrade to Agency</span>
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link to="/profile" className="flex items-center gap-2">
                    <User className="h-4 w-4 text-sky-400" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => signOut()}>
                  <LogOut className="h-4 w-4 text-rose-400 mr-2" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </>
            ) : (
              <DropdownMenuItem asChild>
                <Link to="/" className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  <span>Sign Up Free</span>
                </Link>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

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

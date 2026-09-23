import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { navCategories, getTierBadgeColor, getTierLabel, type FeatureTier } from "@/config/navigation";
import { 
  Menu, 
  X, 
  ChevronDown,
  LogIn,
  LogOut,
  FlaskConical,
  Sparkles,
  Crown,
  CheckCircle2,
  Lock,
  User
} from "lucide-react";
import fdcLogo from "@/assets/fdc-app-logo.png";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { useSubscription, SUBSCRIPTION_TIERS, SubscriptionTier } from "@/hooks/useSubscription";
import { ThemeToggle } from "@/components/ThemeToggle";

import { UpgradeButton } from "@/components/UpgradeHoverCard";
import { useUpgradePrompt } from "@/components/UpgradePromptDialog";
import { useGetStartedCompletion } from "@/hooks/useGetStartedCompletion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Check if user has access to a tier
function hasAccessToTier(userTier: SubscriptionTier, requiredTier?: FeatureTier): boolean {
  if (!requiredTier) return true; // Free feature
  const tierOrder: string[] = ["free", "starter", "growth", "professional", "agency", "enterprise"];
  return tierOrder.indexOf(userTier) >= tierOrder.indexOf(requiredTier);
}

const tierOrder: SubscriptionTier[] = ["free", "starter", "growth", "professional", "agency", "enterprise"];

function getNextTier(currentTier: SubscriptionTier): SubscriptionTier | null {
  const currentIndex = tierOrder.indexOf(currentTier);
  if (currentIndex === -1 || currentIndex >= tierOrder.length - 1) return null;
  return tierOrder[currentIndex + 1];
}

function getUpgradeButtonText(tier: SubscriptionTier): string {
  const nextTier = getNextTier(tier);
  if (!nextTier) return "Manage Plan";
  const nextTierDetails = SUBSCRIPTION_TIERS[nextTier];
  return nextTierDetails ? `Upgrade to ${nextTierDetails.name}` : "Upgrade";
}

export function Header() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const { user, signOut } = useAuth();
  const { isDemoMode, toggleDemoMode } = useDemo();
  const { tier, subscribed } = useSubscription();
  const { showUpgradePrompt } = useUpgradePrompt();
  const { isCompleted: isGetStartedCompleted } = useGetStartedCompletion();
  
  const nextTier = getNextTier(tier);
  const isMaxTier = tier === "enterprise";
  const upgradeText = getUpgradeButtonText(tier);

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
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <img 
            src={fdcLogo} 
            alt="Focused Driven Compliance" 
            className="h-12 w-auto object-contain"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {navCategories.map((category) => {
            if (category.href) {
              const isActive = location.pathname === category.href;
              const isGetStarted = category.label === "Get Started";
              const showCompleted = isGetStarted && isGetStartedCompleted;
              
              return (
                <Link key={category.label} to={category.href}>
                  <Button
                    variant="ghost"
                    className={cn(
                      "text-muted-foreground hover:text-foreground",
                      isActive && "text-foreground bg-muted",
                      showCompleted && "text-traffic-green"
                    )}
                  >
                    {showCompleted ? (
                      <CheckCircle2 className="h-4 w-4 mr-1.5 text-traffic-green" />
                    ) : (
                      <category.icon className="h-4 w-4 mr-1.5" />
                    )}
                    {category.label}
                    {showCompleted && (
                      <Badge variant="outline" className="ml-1.5 text-[10px] px-1.5 py-0 h-4 text-traffic-green border-traffic-green/30">
                        Done
                      </Badge>
                    )}
                  </Button>
                </Link>
              );
            }

            const isActive = isActiveCategory(category.items);
            return (
              <DropdownMenu key={category.label}>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className={cn(
                      "text-muted-foreground hover:text-foreground",
                      isActive && "text-foreground bg-muted"
                    )}
                  >
                    <category.icon className="h-4 w-4 mr-1.5" />
                    {category.label}
                    <ChevronDown className="h-3 w-3 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  {category.items?.map((item) => {
                    const hasAccess = hasAccessToTier(tier, item.tier);
                    
                    if (!hasAccess && item.tier) {
                      return (
                        <DropdownMenuItem 
                          key={item.href}
                          onClick={(e) => handleLockedFeatureClick(e, item.label, item.tier!)}
                          className="flex items-center gap-2 cursor-pointer w-full opacity-70"
                        >
                          <item.icon className="h-4 w-4 shrink-0" />
                          <span className="flex-1">{item.label}</span>
                          <Lock className={cn("h-3 w-3 shrink-0", getTierBadgeColor(item.tier))} />
                        </DropdownMenuItem>
                      );
                    }
                    
                    return (
                      <DropdownMenuItem key={item.href} asChild>
                        <Link
                          to={item.href}
                          className={cn(
                            "flex items-center gap-2 cursor-pointer w-full",
                            location.pathname === item.href && "text-primary font-medium"
                          )}
                        >
                          <item.icon className="h-4 w-4 shrink-0" />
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
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            );
          })}
        </nav>

        {/* Right Side Actions */}
        <div className="hidden lg:flex items-center gap-2">
          {/* Demo Mode Toggle - Simplified */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={isDemoMode ? "default" : "outline"}
                  size="sm"
                  onClick={toggleDemoMode}
                  className={cn(
                    "gap-1.5",
                    isDemoMode && "bg-emerald-600 hover:bg-emerald-700 text-white"
                  )}
                >
                  <FlaskConical className="h-4 w-4" />
                  {isDemoMode ? "Demo ON" : "Demo"}
                </Button>
              </TooltipTrigger>
              <TooltipContent className="max-w-[240px]">
                <p className="font-medium">{isDemoMode ? "Demo Mode Active" : "Enable Demo Mode"}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {isDemoMode 
                    ? "Sample data loaded. Use the banner controls above for tour & refresh." 
                    : "Load sample data to explore features without affecting your real data."}
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <ThemeToggle />
          {user ? (
            <div className="flex items-center gap-2">
              {/* Current Tier Badge */}
              <Badge 
                variant="outline" 
                className={cn(
                  "hidden xl:flex items-center gap-1 text-xs",
                  tier === "enterprise" && "border-accent text-accent",
                  tier === "agency" && "border-purple-500 text-purple-600",
                  tier === "professional" && "border-primary text-primary",
                  tier === "growth" && "border-green-500 text-green-600",
                  tier === "starter" && "border-blue-500 text-blue-600",
                  tier === "free" && "border-muted text-muted-foreground"
                )}
              >
                {tier === "enterprise" ? <Crown className="h-3 w-3" /> : null}
                {tier.charAt(0).toUpperCase() + tier.slice(1)}
              </Badge>
              
              {/* Dynamic Upgrade Button with Feature Preview */}
              <UpgradeButton />
              
              {/* Profile Button */}
              <Link to="/profile">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-foreground"
                >
                  <User className="h-4 w-4 mr-1.5" />
                  Profile
                </Button>
              </Link>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => signOut()}
                className="text-muted-foreground hover:text-foreground"
              >
                <LogOut className="h-4 w-4 mr-1.5" />
                Logout
              </Button>
            </div>
          ) : (
            <Link to="/">
              <Button className="bg-accent text-accent-foreground hover:bg-accent/90" size="sm">
                Sign Up Free
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex lg:hidden items-center gap-2">
          {/* Mobile Demo Toggle */}
          <Button
            variant={isDemoMode ? "default" : "outline"}
            size="icon"
            aria-label={isDemoMode ? "Turn demo mode off" : "Turn demo mode on"}
            onClick={toggleDemoMode}
            className={cn(
              isDemoMode && "bg-emerald-600 hover:bg-emerald-700 text-white"
            )}
          >
            <FlaskConical className="h-4 w-4" />
          </Button>
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-blue-800 animate-fade-in max-h-[calc(100vh-4rem)] overflow-y-auto">
          <nav className="container flex flex-col gap-1 p-4">
            {/* Auth button for mobile */}
            {!user && (
              <div className="mb-4 pb-4 border-b border-white/20">
                <Link to="/" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full bg-white text-blue-800 hover:bg-white/90">
                    Sign Up Free
                  </Button>
                </Link>
              </div>
            )}

            {navCategories.map((category) => {
              if (category.href) {
                const isActive = location.pathname === category.href;
                const isGetStarted = category.label === "Get Started";
                const showCompleted = isGetStarted && isGetStartedCompleted;
                
                return (
                  <Link
                    key={category.label}
                    to={category.href}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button
                      variant="ghost"
                      className={cn(
                        "w-full justify-start text-white/80 hover:text-white hover:bg-white/10",
                        isActive && "text-white bg-white/20",
                        showCompleted && "text-traffic-green"
                      )}
                    >
                      {showCompleted ? (
                        <CheckCircle2 className="h-4 w-4 mr-2 text-traffic-green" />
                      ) : (
                        <category.icon className="h-4 w-4 mr-2" />
                      )}
                      {category.label}
                      {showCompleted && (
                        <Badge variant="outline" className="ml-2 text-[10px] px-1.5 py-0 h-4 text-traffic-green border-traffic-green/30">
                          Done
                        </Badge>
                      )}
                    </Button>
                  </Link>
                );
              }

              const isOpen = openDropdown === category.label;
              const isActive = isActiveCategory(category.items);

              return (
                <div key={category.label}>
                  <Button
                    variant="ghost"
                    className={cn(
                      "w-full justify-between text-white/80 hover:text-white hover:bg-white/10",
                      isActive && "text-white"
                    )}
                    onClick={() => setOpenDropdown(isOpen ? null : category.label)}
                  >
                    <span className="flex items-center">
                      <category.icon className="h-4 w-4 mr-2" />
                      {category.label}
                    </span>
                    <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
                  </Button>
                  {isOpen && (
                    <div className="ml-6 mt-1 space-y-1 border-l border-white/20 pl-3">
                      {category.items?.map((item) => {
                        const hasAccess = hasAccessToTier(tier, item.tier);
                        
                        if (!hasAccess && item.tier) {
                          return (
                            <Button
                              key={item.href}
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                handleLockedFeatureClick(e, item.label, item.tier!);
                                setMobileMenuOpen(false);
                              }}
                              className="w-full justify-between text-white/70 hover:text-white hover:bg-white/10 opacity-70"
                            >
                              <span className="flex items-center">
                                <item.icon className="h-4 w-4 mr-2" />
                                {item.label}
                              </span>
                              <Lock className="h-3 w-3 text-white/50" />
                            </Button>
                          );
                        }
                        
                        return (
                          <Link
                            key={item.href}
                            to={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              className={cn(
                                "w-full justify-between text-white/70 hover:text-white hover:bg-white/10",
                                location.pathname === item.href && "text-white bg-white/20"
                              )}
                            >
                              <span className="flex items-center">
                                <item.icon className="h-4 w-4 mr-2" />
                                {item.label}
                              </span>
                              {!item.tier && (
                                <span className="text-[10px] text-traffic-green">FREE</span>
                              )}
                            </Button>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Profile, Upgrade & Logout for mobile */}
            {user && (
              <div className="mt-4 pt-4 border-t border-white/20 space-y-2">
                {/* Current Tier Display */}
                <div className="flex items-center gap-2 px-2 mb-2">
                  <span className="text-sm text-white/60">Current Plan:</span>
                  <Badge 
                    variant="outline" 
                    className={cn(
                      "text-xs",
                      tier === "enterprise" && "border-accent text-accent",
                      tier !== "enterprise" && "border-white/30 text-white"
                    )}
                  >
                    {tier === "enterprise" && <Crown className="h-3 w-3 mr-1" />}
                    {tier.charAt(0).toUpperCase() + tier.slice(1)}
                  </Badge>
                </div>
                
                {/* Profile Link */}
                <Link to="/profile" onClick={() => setMobileMenuOpen(false)}>
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-white/80 hover:text-white hover:bg-white/10"
                  >
                    <User className="h-4 w-4 mr-2" />
                    Profile & Settings
                  </Button>
                </Link>
                
                {!isMaxTier ? (
                  <Link to="/pricing" onClick={() => setMobileMenuOpen(false)}>
                    <Button
                      className="w-full justify-start bg-gradient-to-r from-accent to-primary text-accent-foreground hover:opacity-90"
                    >
                      <Sparkles className="h-4 w-4 mr-2" />
                      {upgradeText}
                    </Button>
                  </Link>
                ) : (
                  <div className="flex items-center gap-2 px-2 py-2 text-sm text-traffic-green">
                    <CheckCircle2 className="h-4 w-4" />
                    Full access to all features
                  </div>
                )}
                <Button
                  variant="ghost"
                  className="w-full justify-start text-white/80 hover:text-white hover:bg-white/10"
                  onClick={() => {
                    signOut();
                    setMobileMenuOpen(false);
                  }}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            )}
          </nav>
        </div>
      )}
      
    </header>
  );
}

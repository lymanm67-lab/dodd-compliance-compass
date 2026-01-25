import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { navCategories } from "@/config/navigation";
import { 
  Menu,
  X,
  LogOut,
  LogIn,
  ChevronDown,
  FlaskConical,
  ChevronUp,
} from "lucide-react";
import fdcLogo from "@/assets/fdc-app-logo.png";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { Button } from "@/components/ui/button";
import { NotificationCenter } from "@/components/NotificationCenter";
import { AIAssistant } from "@/components/AIAssistant";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InstallBanner } from "@/components/InstallBanner";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DemoModeBanner } from "@/components/DemoModeBanner";
import { WelcomeModal } from "@/components/WelcomeModal";
import { GlobalHelpButton } from "@/components/GlobalHelpButton";
import { DemoCompletionCelebration, useDemoCompletion } from "@/components/DemoCompletionCelebration";
import { DemoNavigationButton } from "@/components/DemoNavigationButton";
import { SkipLink } from "@/components/SkipLink";
import { BetaFeedbackWidget } from "@/components/BetaFeedbackWidget";
import { TourProgressBar } from "@/components/TourProgressBar";
import { DemoProgressTracker } from "@/components/DemoProgressTracker";
import { DemoDataSummaryDashboard } from "@/components/DemoDataSummaryDashboard";
import { DemoScenarioSelector } from "@/components/DemoScenarioSelector";
import { useDemoScenarioState } from "@/hooks/useDemoScenarioState";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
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

// Pages to track for demo completion
const DEMO_PAGES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/calendar": "Calendar",
  "/certifications": "Certifications",
  "/training": "Training",
  "/site-prep": "Site Prep",
  "/game-plan": "Game Plan",
  "/poc-helper": "POC Helper",
  "/documents": "Documents",
};

interface LayoutProps {
  children: ReactNode;
}

// Collapsible demo panel component
function CollapsibleDemoPanel({ isDemoMode }: { isDemoMode: boolean }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { scenario, updateScenario } = useDemoScenarioState();

  if (!isDemoMode) return null;

  return (
    <div className="border-b border-primary/20 bg-primary/5 py-2">
      <div className="container px-4 space-y-2">
        <DemoProgressTracker variant="inline" />
        <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <DemoDataSummaryDashboard variant="compact" />
            <div className="flex items-center gap-2">
              <DemoScenarioSelector 
                currentScenario={scenario} 
                onSelectScenario={updateScenario}
                compact
              />
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground">
                  {isExpanded ? (
                    <>
                      <ChevronUp className="h-3 w-3 mr-1" />
                      Collapse
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3 w-3 mr-1" />
                      Expand
                    </>
                  )}
                </Button>
              </CollapsibleTrigger>
            </div>
          </div>
          <CollapsibleContent className="mt-3">
            <DemoDataSummaryDashboard variant="full" />
          </CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  );
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const { user, signOut } = useAuth();
  const { isDemoMode, toggleDemoMode } = useDemo();
  const { pagesVisited, trackPageVisit } = useDemoCompletion();

  // Track page visits in demo mode
  useEffect(() => {
    if (isDemoMode && DEMO_PAGES[location.pathname]) {
      trackPageVisit(DEMO_PAGES[location.pathname]);
    }
  }, [isDemoMode, location.pathname, trackPageVisit]);

  const isActiveCategory = (items?: { href: string }[]) => {
    if (!items) return false;
    return items.some(item => location.pathname === item.href);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Skip Link for Accessibility */}
      <SkipLink />
      
      {/* Header */}
      <header 
        className="sticky top-0 z-50 w-full border-b border-border bg-primary text-primary-foreground transition-all duration-200"
        role="banner"
      >
        <div className="container flex h-16 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-3">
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
                // Direct link (Home)
                const isActive = location.pathname === category.href;
                return (
                  <Link key={category.label} to={category.href}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "text-white/70 hover:text-white hover:bg-white/10",
                        isActive && "text-gold bg-white/10"
                      )}
                    >
                      <category.icon className="h-4 w-4 mr-1.5" />
                      {category.label}
                    </Button>
                  </Link>
                );
              }

              // Dropdown menu
              const isActive = isActiveCategory(category.items);
              return (
                <DropdownMenu key={category.label}>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "text-white/70 hover:text-white hover:bg-white/10",
                        isActive && "text-gold bg-white/10"
                      )}
                    >
                      <category.icon className="h-4 w-4 mr-1.5" />
                      {category.label}
                      <ChevronDown className="h-3 w-3 ml-1" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-48">
                    {category.items?.map((item) => (
                      <DropdownMenuItem key={item.href} asChild>
                        <Link
                          to={item.href}
                          className={cn(
                            "flex items-center gap-2 cursor-pointer",
                            location.pathname === item.href && "text-primary font-medium"
                          )}
                        >
                          <item.icon className="h-4 w-4" />
                          {item.label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              );
            })}
          </nav>

          {/* Right Side Actions */}
          <div className="hidden lg:flex items-center gap-2 border-l border-white/20 pl-4 ml-2">
            {/* Demo Mode Toggle */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleDemoMode}
                    className={cn(
                      "text-white/70 hover:text-white hover:bg-white/10 gap-1.5",
                      isDemoMode && "bg-emerald-500 hover:bg-emerald-600 text-white"
                    )}
                  >
                    <FlaskConical className="h-4 w-4" />
                    {isDemoMode ? "Demo ON" : "Demo"}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{isDemoMode ? "Click to disable demo data" : "Enable demo data for screenshots"}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            <ThemeToggle />
            <NotificationCenter />
            {user ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => signOut()}
                className="text-white/70 hover:text-white hover:bg-white/10"
              >
                <LogOut className="h-4 w-4 mr-1.5" />
                Logout
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/auth">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white/70 hover:text-white hover:bg-white/10"
                  >
                    <LogIn className="h-4 w-4 mr-1.5" />
                    Sign In
                  </Button>
                </Link>
                <Link to="/auth">
                  <Button
                    size="sm"
                    className="bg-gold text-navy hover:bg-gold/90 font-semibold"
                  >
                    Sign Up Free
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            {/* Mobile Demo Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleDemoMode}
              className={cn(
                "text-white hover:bg-white/10",
                isDemoMode && "bg-emerald-500 hover:bg-emerald-600 text-white"
              )}
            >
              <FlaskConical className="h-4 w-4" />
            </Button>
            <ThemeToggle />
            <NotificationCenter />
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-navy animate-fade-in max-h-[calc(100vh-4rem)] overflow-y-auto">
            <nav className="container flex flex-col gap-1 p-4">
              {/* Auth buttons for mobile */}
              {!user && (
                <div className="flex gap-2 mb-4 pb-4 border-b border-white/10">
                  <Link to="/auth" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full border-white/20 text-white hover:bg-white/10">
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/auth" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full bg-gold text-navy hover:bg-gold/90 font-semibold">
                      Sign Up Free
                    </Button>
                  </Link>
                </div>
              )}

              {navCategories.map((category) => {
                if (category.href) {
                  const isActive = location.pathname === category.href;
                  return (
                    <Link
                      key={category.label}
                      to={category.href}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Button
                        variant="ghost"
                        className={cn(
                          "w-full justify-start text-white/70 hover:text-white hover:bg-white/10",
                          isActive && "text-gold bg-white/10"
                        )}
                      >
                        <category.icon className="h-4 w-4 mr-2" />
                        {category.label}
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
                        "w-full justify-between text-white/70 hover:text-white hover:bg-white/10",
                        isActive && "text-gold"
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
                      <div className="ml-6 mt-1 space-y-1 border-l border-white/10 pl-3">
                        {category.items?.map((item) => (
                          <Link
                            key={item.href}
                            to={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              className={cn(
                                "w-full justify-start text-white/60 hover:text-white hover:bg-white/10",
                                location.pathname === item.href && "text-gold bg-white/10"
                              )}
                            >
                              <item.icon className="h-4 w-4 mr-2" />
                              {item.label}
                            </Button>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Logout for mobile */}
              {user && (
                <div className="mt-4 pt-4 border-t border-white/10">
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-white/70 hover:text-white hover:bg-white/10"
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

      {/* Demo Mode Banner */}
      <DemoModeBanner />

      {/* Guided Tour Progress Bar */}
      <TourProgressBar />

      {/* Demo Progress Tracker - Below tour progress, inline with collapsible full dashboard */}
      <CollapsibleDemoPanel isDemoMode={isDemoMode} />

      {/* Breadcrumbs */}
      <Breadcrumbs />

      {/* Main Content */}
      <main id="main-content" className="flex-1" role="main" tabIndex={-1}>
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 py-6">
        <div className="container px-4 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Compliance Compass App • Part of the CoachLyman Family
          </p>
          <p className="text-xs text-accent mt-1 font-medium">
            We SERVE — Stewardship • Excellence • Respect • Vision • Empowerment
          </p>
        </div>
      </footer>

      {/* PWA Install Banner */}
      <InstallBanner />

      {/* AI Assistant */}
      <AIAssistant />

      {/* Global Help Button */}
      <GlobalHelpButton />

      {/* Welcome Modal for New Users */}
      <WelcomeModal />

      {/* Demo Completion Celebration */}
      {isDemoMode && (
        <DemoCompletionCelebration 
          pagesVisited={pagesVisited}
          totalPages={Object.keys(DEMO_PAGES).length}
        />
      )}

      {/* Floating Demo Navigation Button */}
      <DemoNavigationButton />

      {/* Beta Feedback Widget */}
      <BetaFeedbackWidget />
    </div>
  );
}

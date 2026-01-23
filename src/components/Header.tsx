import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { navCategories } from "@/config/navigation";
import { 
  Menu, 
  X, 
  ChevronDown,
  LogIn,
  LogOut,
  FlaskConical,
  Sparkles
} from "lucide-react";
import fdcLogo from "@/assets/fdc-app-logo.png";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DemoModeBanner } from "@/components/DemoModeBanner";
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

export function Header() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const { user, signOut } = useAuth();
  const { isDemoMode, toggleDemoMode } = useDemo();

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
              return (
                <Link key={category.label} to={category.href}>
                  <Button
                    variant="ghost"
                    className={cn(
                      "text-muted-foreground hover:text-foreground",
                      isActive && "text-foreground bg-muted"
                    )}
                  >
                    <category.icon className="h-4 w-4 mr-1.5" />
                    {category.label}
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
        <div className="hidden lg:flex items-center gap-2">
          {/* Demo Mode Toggle */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={isDemoMode ? "default" : "outline"}
                  size="sm"
                  onClick={toggleDemoMode}
                  className={cn(
                    "gap-1.5",
                    isDemoMode && "bg-amber-500 hover:bg-amber-600 text-white"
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
          {user ? (
            <div className="flex items-center gap-2">
              <Link to="/pricing">
                <Button 
                  size="sm"
                  className="bg-gradient-to-r from-accent to-primary text-accent-foreground hover:opacity-90 gap-1.5"
                >
                  <Sparkles className="h-4 w-4" />
                  Upgrade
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
            <div className="flex items-center gap-2">
              <Link to="/auth">
                <Button variant="ghost" size="sm">
                  <LogIn className="h-4 w-4 mr-1.5" />
                  Sign In
                </Button>
              </Link>
              <Link to="/auth">
                <Button className="bg-accent text-accent-foreground hover:bg-accent/90" size="sm">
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
            variant={isDemoMode ? "default" : "outline"}
            size="icon"
            onClick={toggleDemoMode}
            className={cn(
              isDemoMode && "bg-amber-500 hover:bg-amber-600 text-white"
            )}
          >
            <FlaskConical className="h-4 w-4" />
          </Button>
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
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
            {/* Auth buttons for mobile */}
            {!user && (
              <div className="flex gap-2 mb-4 pb-4 border-b border-white/20">
                <Link to="/auth" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full border-white/30 text-white hover:bg-white/10">
                    Sign In
                  </Button>
                </Link>
                <Link to="/auth" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full bg-white text-blue-800 hover:bg-white/90">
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
                        "w-full justify-start text-white/80 hover:text-white hover:bg-white/10",
                        isActive && "text-white bg-white/20"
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
                              "w-full justify-start text-white/70 hover:text-white hover:bg-white/10",
                              location.pathname === item.href && "text-white bg-white/20"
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

            {/* Upgrade & Logout for mobile */}
            {user && (
              <div className="mt-4 pt-4 border-t border-white/20 space-y-2">
                <Link to="/pricing" onClick={() => setMobileMenuOpen(false)}>
                  <Button
                    className="w-full justify-start bg-gradient-to-r from-accent to-primary text-accent-foreground hover:opacity-90"
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    Upgrade Plan
                  </Button>
                </Link>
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
      <DemoModeBanner />
    </header>
  );
}

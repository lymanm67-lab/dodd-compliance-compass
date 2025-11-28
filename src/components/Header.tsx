import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { navCategories } from "@/config/navigation";
import { 
  Menu, 
  X, 
  Shield, 
  ChevronDown,
  LogIn,
  LogOut
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Header() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const { user, signOut } = useAuth();

  const isActiveCategory = (items?: { href: string }[]) => {
    if (!items) return false;
    return items.some(item => location.pathname === item.href);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-lg bg-gradient-hero flex items-center justify-center">
            <Shield className="h-6 w-6 text-primary-foreground" />
          </div>
          <div className="hidden sm:block">
            <span className="font-display font-semibold text-foreground text-lg">
              Focused Driven
            </span>
            <span className="block text-xs text-accent font-semibold tracking-wider uppercase">
              Compliance App
            </span>
          </div>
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
          <ThemeToggle />
          {user ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut()}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-4 w-4 mr-1.5" />
              Logout
            </Button>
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
        <div className="lg:hidden border-t border-border bg-card animate-fade-in max-h-[calc(100vh-4rem)] overflow-y-auto">
          <nav className="container flex flex-col gap-1 p-4">
            {/* Auth buttons for mobile */}
            {!user && (
              <div className="flex gap-2 mb-4 pb-4 border-b border-border">
                <Link to="/auth" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link to="/auth" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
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
                        "w-full justify-start text-muted-foreground hover:text-foreground",
                        isActive && "text-foreground bg-muted"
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
                      "w-full justify-between text-muted-foreground hover:text-foreground",
                      isActive && "text-foreground"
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
                    <div className="ml-6 mt-1 space-y-1 border-l border-border pl-3">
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
                              "w-full justify-start text-muted-foreground hover:text-foreground",
                              location.pathname === item.href && "text-foreground bg-muted"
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
              <div className="mt-4 pt-4 border-t border-border">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-muted-foreground hover:text-foreground"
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

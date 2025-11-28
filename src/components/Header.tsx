import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export function Header() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/snapshot", label: "Snapshot" },
    { href: "/evaluate", label: "Idea Evaluator" },
    { href: "/certifications", label: "Certifications" },
    { href: "/dashboard", label: "Dashboard" },
    { href: "/resources", label: "Resources" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-lg bg-gradient-hero flex items-center justify-center">
            <span className="text-primary-foreground font-display font-bold text-lg">FD</span>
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
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link key={link.href} to={link.href}>
              <Button
                variant="ghost"
                className={cn(
                  "text-muted-foreground hover:text-foreground",
                  location.pathname === link.href && "text-foreground bg-muted"
                )}
              >
                {link.label}
              </Button>
            </Link>
          ))}
          <Link to="/snapshot" className="ml-2">
            <Button className="bg-accent text-accent-foreground hover:bg-accent/90" size="sm">
              Start Snapshot
            </Button>
          </Link>
        </nav>

        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-card animate-fade-in">
          <nav className="container flex flex-col gap-1 p-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full justify-start text-muted-foreground hover:text-foreground",
                    location.pathname === link.href && "text-foreground bg-muted"
                  )}
                >
                  {link.label}
                </Button>
              </Link>
            ))}
            <Link to="/snapshot" onClick={() => setMobileMenuOpen(false)}>
              <Button className="w-full mt-2 bg-accent text-accent-foreground hover:bg-accent/90">
                Start Snapshot
              </Button>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

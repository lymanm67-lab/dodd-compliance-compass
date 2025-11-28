import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  ClipboardCheck, 
  GraduationCap, 
  FileText, 
  Lightbulb,
  FolderOpen,
  AlertCircle,
  Menu,
  X,
  Shield,
  UserPlus,
  PlayCircle,
  Brain,
  LogOut,
  LogIn,
  BarChart3
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { NotificationCenter } from "@/components/NotificationCenter";
import { AIAssistant } from "@/components/AIAssistant";
import { ThemeToggle } from "@/components/ThemeToggle";

interface LayoutProps {
  children: ReactNode;
}

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/site-prep", label: "Site Prep", icon: ClipboardCheck },
  { href: "/training", label: "Training", icon: GraduationCap },
  { href: "/videos", label: "Videos", icon: PlayCircle },
  { href: "/onboarding", label: "Onboarding", icon: UserPlus },
  { href: "/mindset", label: "Mindset", icon: Brain },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/logs", label: "Logs", icon: FileText },
  { href: "/documents", label: "Docs", icon: FolderOpen },
  { href: "/poc-helper", label: "POC", icon: AlertCircle },
  { href: "/decisions", label: "Decisions", icon: Lightbulb },
];

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-navy text-white">
        <div className="container flex h-16 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gold flex items-center justify-center">
              <Shield className="h-6 w-6 text-navy" />
            </div>
            <div className="hidden sm:block">
              <span className="font-display font-bold text-lg text-white">
                Focused Driven
              </span>
              <span className="block text-xs text-gold font-semibold tracking-wider uppercase">
                Compliance
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link key={item.href} to={item.href}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "text-white/70 hover:text-white hover:bg-white/10",
                      isActive && "text-gold bg-white/10"
                    )}
                  >
                    <item.icon className="h-4 w-4 mr-1" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
            <div className="ml-2 border-l border-white/20 pl-2 flex items-center gap-2">
              <ThemeToggle />
              <NotificationCenter />
              {user ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => signOut()}
                  className="text-white/70 hover:text-white hover:bg-white/10"
                >
                  <LogOut className="h-4 w-4 mr-1" />
                  Logout
                </Button>
              ) : (
                <Link to="/auth">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white/70 hover:text-white hover:bg-white/10"
                  >
                    <LogIn className="h-4 w-4 mr-1" />
                    Login
                  </Button>
                </Link>
              )}
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-white hover:bg-white/10"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-navy animate-fade-in">
            <nav className="container flex flex-col gap-1 p-4">
              {navItems.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button
                      variant="ghost"
                      className={cn(
                        "w-full justify-start text-white/70 hover:text-white hover:bg-white/10",
                        isActive && "text-gold bg-white/10"
                      )}
                    >
                      <item.icon className="h-4 w-4 mr-2" />
                      {item.label}
                    </Button>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 py-6">
        <div className="container px-4 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Focused Driven Compliance • Part of the CoachLyman Family
          </p>
          <p className="text-xs text-gold mt-1 font-medium">
            We SERVE — Stewardship • Excellence • Respect • Vision • Empowerment
          </p>
        </div>
      </footer>

      {/* AI Assistant */}
      <AIAssistant />
    </div>
  );
}

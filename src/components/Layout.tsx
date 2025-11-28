import { ReactNode, useState } from "react";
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
  Crown,
  UserPlus,
  PlayCircle,
  Brain,
  LogOut,
  LogIn,
  BarChart3,
  ChevronDown,
  Users,
  Download,
  Award,
  BookOpen,
  Target,
  FileCheck,
  Share2,
  Camera
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { NotificationCenter } from "@/components/NotificationCenter";
import { AIAssistant } from "@/components/AIAssistant";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InstallBanner } from "@/components/InstallBanner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

interface LayoutProps {
  children: ReactNode;
}

const navCategories = [
  {
    label: "Home",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Prepare",
    icon: Target,
    items: [
      { href: "/site-prep", label: "Site Prep", icon: ClipboardCheck },
      { href: "/snapshot", label: "Snapshot", icon: Camera },
      { href: "/evaluate", label: "Idea Evaluator", icon: Lightbulb },
      { href: "/poc-helper", label: "POC Helper", icon: AlertCircle },
      { href: "/welcome", label: "About / Landing", icon: BookOpen },
    ],
  },
  {
    label: "Learn",
    icon: GraduationCap,
    items: [
      { href: "/training", label: "Training", icon: GraduationCap },
      { href: "/videos", label: "Video Library", icon: PlayCircle },
      { href: "/resources", label: "Resources", icon: BookOpen },
      { href: "/onboarding", label: "Staff Onboarding", icon: UserPlus },
      { href: "/mindset", label: "Mindset Framework", icon: Brain },
    ],
  },
  {
    label: "Track",
    icon: BarChart3,
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/certifications", label: "Certifications", icon: Award },
      { href: "/analytics", label: "Progress Analytics", icon: BarChart3 },
      { href: "/logs", label: "Activity Logs", icon: FileText },
    ],
  },
  {
    label: "Manage",
    icon: FolderOpen,
    items: [
      { href: "/documents", label: "Document Vault", icon: FolderOpen },
      { href: "/teams", label: "Teams", icon: Users },
      { href: "/compliance-report", label: "Compliance Report", icon: FileCheck },
      { href: "/decisions", label: "Decision Log", icon: Lightbulb },
      { href: "/install", label: "Install App", icon: Download },
    ],
  },
];

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const { user, signOut } = useAuth();

  const isActiveCategory = (items?: { href: string }[]) => {
    if (!items) return false;
    return items.some(item => location.pathname === item.href);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-primary text-primary-foreground">
        <div className="container flex h-16 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
              <Crown className="h-6 w-6 text-accent-foreground" />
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
          <p className="text-xs text-accent mt-1 font-medium">
            We SERVE — Stewardship • Excellence • Respect • Vision • Empowerment
          </p>
        </div>
      </footer>

      {/* PWA Install Banner */}
      <InstallBanner />

      {/* AI Assistant */}
      <AIAssistant />
    </div>
  );
}

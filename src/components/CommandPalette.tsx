import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { navCategories, helpLinks } from "@/config/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Search, ArrowRight, Clock, Sparkles } from "lucide-react";

interface CommandEntry {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor?: string;
  category: string;
  keywords?: string;
}

// Recent pages stored in localStorage
const RECENT_KEY = "focusos-recent-pages";
const MAX_RECENT = 5;

function getRecentPages(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
  } catch {
    return [];
  }
}

function addRecentPage(href: string) {
  if (href === "/" || href.startsWith("/auth") || href.startsWith("/admin")) return;
  const recent = getRecentPages().filter(p => p !== href);
  recent.unshift(href);
  localStorage.setItem(RECENT_KEY, JSON.stringify(recent.slice(0, MAX_RECENT)));
}

function flattenNav(): CommandEntry[] {
  const entries: CommandEntry[] = [];

  for (const cat of navCategories) {
    if (cat.href) {
      entries.push({
        label: cat.label,
        href: cat.href,
        icon: cat.icon,
        iconColor: cat.iconColor,
        category: cat.phase ?? "Navigation",
        keywords: cat.label,
      });
    }
    if (cat.items) {
      for (const item of cat.items) {
        if (item.href.startsWith("http") || item.href.startsWith("#")) continue;
        entries.push({
          label: item.label.replace(/^\d+\.\s*/, ""),
          href: item.href,
          icon: item.icon,
          iconColor: item.iconColor,
          category: cat.label,
          keywords: `${cat.label} ${item.label} ${item.group ?? ""}`,
        });
      }
    }
  }

  for (const link of helpLinks) {
    if (!entries.some(e => e.href === link.href)) {
      entries.push({
        label: link.label,
        href: link.href,
        icon: link.icon,
        iconColor: link.iconColor,
        category: "Help",
        keywords: link.label,
      });
    }
  }

  return entries;
}

const quickActions = [
  { label: "Toggle Dark Mode", action: "theme", keywords: "dark light theme mode" },
  { label: "View Profile", action: "/profile", keywords: "account settings profile" },
  { label: "Sign Out", action: "signout", keywords: "logout sign out exit" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();

  const entries = useMemo(() => flattenNav(), []);

  // Track recent pages
  useEffect(() => {
    addRecentPage(location.pathname);
  }, [location.pathname]);

  // Build recent entries
  const recentEntries = useMemo(() => {
    const recentPaths = getRecentPages();
    return recentPaths
      .map(path => entries.find(e => e.href === path))
      .filter(Boolean) as CommandEntry[];
  }, [entries, open]); // re-compute when dialog opens

  // Group entries by category
  const grouped = useMemo(() => {
    const map = new Map<string, CommandEntry[]>();
    for (const entry of entries) {
      if (!map.has(entry.category)) map.set(entry.category, []);
      map.get(entry.category)!.push(entry);
    }
    return map;
  }, [entries]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) {
      return;
    }

    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault();
      setOpen(prev => !prev);
    }

    if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      setOpen(true);
    }
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const handleSelect = (value: string) => {
    setOpen(false);

    if (value === "theme") {
      const html = document.documentElement;
      html.classList.toggle("dark");
      return;
    }
    if (value === "signout") {
      signOut();
      return;
    }
    if (value.startsWith("/")) {
      navigate(value);
    }
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search pages, tools, and actions... (⌘K)" />
      <CommandList>
        <CommandEmpty>
          <div className="flex flex-col items-center gap-2 py-4">
            <Search className="h-8 w-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">No results found</p>
            <p className="text-xs text-muted-foreground/60">Try a different search term</p>
          </div>
        </CommandEmpty>

        {/* Recent Pages */}
        {recentEntries.length > 0 && (
          <CommandGroup heading="Recent">
            {recentEntries.map((entry) => (
              <CommandItem
                key={`recent-${entry.href}`}
                value={`recent ${entry.label} ${entry.keywords ?? ""}`}
                onSelect={() => handleSelect(entry.href)}
              >
                <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
                <span>{entry.label}</span>
                <span className="ml-auto text-xs text-muted-foreground">{entry.category}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        <CommandSeparator />

        {/* Quick Actions */}
        <CommandGroup heading="Quick Actions">
          {quickActions.map((action) => (
            <CommandItem
              key={action.action}
              value={`${action.label} ${action.keywords}`}
              onSelect={() => handleSelect(action.action)}
            >
              <Sparkles className="mr-2 h-4 w-4 text-muted-foreground" />
              <span>{action.label}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        {/* Navigation groups */}
        {Array.from(grouped.entries()).map(([category, items]) => (
          <CommandGroup key={category} heading={category}>
            {items.map((entry) => (
              <CommandItem
                key={entry.href}
                value={`${entry.label} ${entry.keywords ?? ""}`}
                onSelect={() => handleSelect(entry.href)}
              >
                <entry.icon className={`mr-2 h-4 w-4 ${entry.iconColor ?? "text-muted-foreground"}`} />
                <span>{entry.label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
}

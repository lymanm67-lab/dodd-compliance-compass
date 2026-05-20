import { cn } from "@/lib/utils";
import { useState } from "react";
import {
  LayoutDashboard,
  Send,
  Users,
  Workflow,
  BarChart3,
  ListFilter,
  Menu,
  X,
  Tag,
  Video,
  LineChart,
  LayoutTemplate,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export type EmailMarketingView =
  | "dashboard"
  | "campaigns"
  | "contacts"
  | "tags"
  | "automations"
  | "lists"
  | "templates"
  | "webinar"
  | "reports"
  | "analytics";

interface EmailMarketingSidebarProps {
  activeView: EmailMarketingView;
  onViewChange: (view: EmailMarketingView) => void;
  campaignCount: number;
  contactCount: number;
  automationCount: number;
}

const navItems: { id: EmailMarketingView; label: string; icon: React.ElementType; section?: string }[] = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard, section: "Main" },
  { id: "campaigns", label: "Campaigns", icon: Send, section: "Main" },
  { id: "contacts", label: "Contacts", icon: Users, section: "Manage" },
  { id: "lists", label: "Lists & Segments", icon: ListFilter, section: "Manage" },
  { id: "templates", label: "Templates", icon: LayoutTemplate, section: "Manage" },
  { id: "tags", label: "Tags", icon: Tag, section: "Manage" },
  { id: "webinar", label: "Webinar", icon: Video, section: "Manage" },
  { id: "automations", label: "Automations", icon: Workflow, section: "Automate" },
  { id: "reports", label: "Reports", icon: BarChart3, section: "Analyze" },
  { id: "analytics", label: "Advanced Analytics", icon: LineChart, section: "Analyze" },
];

function SidebarNav({
  activeView,
  onViewChange,
  counts,
  onItemClick,
}: {
  activeView: EmailMarketingView;
  onViewChange: (view: EmailMarketingView) => void;
  counts: Record<string, number>;
  onItemClick?: () => void;
}) {
  let lastSection = "";

  return (
    <nav className="flex-1 p-2 space-y-0.5">
      {navItems.map((item) => {
        const showSection = item.section && item.section !== lastSection;
        if (item.section) lastSection = item.section;
        return (
          <div key={item.id}>
            {showSection && (
              <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-3 pt-4 pb-1">
                {item.section}
              </div>
            )}
            <button
              onClick={() => {
                onViewChange(item.id);
                onItemClick?.();
              }}
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors",
                activeView === item.id
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4 flex-shrink-0" />
              <span className="flex-1 text-left">{item.label}</span>
              {counts[item.id] !== undefined && (
                <span className={cn(
                  "text-[10px] font-medium px-1.5 py-0.5 rounded-full",
                  activeView === item.id ? "bg-primary/20" : "bg-muted"
                )}>
                  {counts[item.id]}
                </span>
              )}
            </button>
          </div>
        );
      })}
    </nav>
  );
}

export function EmailMarketingSidebar({
  activeView,
  onViewChange,
  campaignCount,
  contactCount,
  automationCount,
}: EmailMarketingSidebarProps) {
  const [open, setOpen] = useState(false);
  const counts: Record<string, number> = {
    campaigns: campaignCount,
    contacts: contactCount,
    automations: automationCount,
  };

  const activeLabel = navItems.find(i => i.id === activeView)?.label || "Overview";
  const ActiveIcon = navItems.find(i => i.id === activeView)?.icon || LayoutDashboard;

  return (
    <>
      {/* Mobile: sticky top bar with sheet trigger */}
      <div className="md:hidden flex items-center gap-2 p-3 border-b bg-card">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Menu className="h-4 w-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <div className="p-4 border-b">
              <h2 className="font-bold text-sm tracking-wide text-primary flex items-center gap-2">
                <Send className="h-4 w-4" />
                Email Marketing
              </h2>
            </div>
            <SidebarNav
              activeView={activeView}
              onViewChange={onViewChange}
              counts={counts}
              onItemClick={() => setOpen(false)}
            />
          </SheetContent>
        </Sheet>
        <ActiveIcon className="h-4 w-4 text-primary" />
        <span className="font-semibold text-sm">{activeLabel}</span>
      </div>

      {/* Desktop: persistent sidebar */}
      <div className="hidden md:flex w-44 lg:w-56 border-r bg-card flex-shrink-0 flex-col">
        <div className="p-4 border-b">
          <h2 className="font-bold text-sm tracking-wide text-primary flex items-center gap-2">
            <Send className="h-4 w-4" />
            Email Marketing
          </h2>
        </div>
        <SidebarNav
          activeView={activeView}
          onViewChange={onViewChange}
          counts={counts}
        />
      </div>
    </>
  );
}

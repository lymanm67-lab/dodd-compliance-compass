import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Send,
  Users,
  Workflow,
  BarChart3,
  ListFilter,
  Tag,
  Settings,
} from "lucide-react";

export type EmailMarketingView =
  | "dashboard"
  | "campaigns"
  | "contacts"
  | "automations"
  | "lists"
  | "reports";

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
  { id: "automations", label: "Automations", icon: Workflow, section: "Automate" },
  { id: "reports", label: "Reports", icon: BarChart3, section: "Analyze" },
];

export function EmailMarketingSidebar({
  activeView,
  onViewChange,
  campaignCount,
  contactCount,
  automationCount,
}: EmailMarketingSidebarProps) {
  const counts: Record<string, number> = {
    campaigns: campaignCount,
    contacts: contactCount,
    automations: automationCount,
  };

  let lastSection = "";

  return (
    <div className="w-56 border-r bg-card flex-shrink-0 flex flex-col">
      <div className="p-4 border-b">
        <h2 className="font-bold text-sm tracking-wide text-primary flex items-center gap-2">
          <Send className="h-4 w-4" />
          Email Marketing
        </h2>
      </div>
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
                onClick={() => onViewChange(item.id)}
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
    </div>
  );
}

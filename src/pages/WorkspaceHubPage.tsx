import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Layers,
  Calendar,
  FolderOpen,
  FolderKanban,
  FileText,
  ClipboardList,
  ChevronRight,
  WifiOff,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SEOHead } from "@/components/SEOHead";

const WORKSPACE_TOOLS = [
  {
    href: "/calendar",
    label: "Calendar",
    description: "Schedule events, deadlines & team coordination",
    icon: Calendar,
    iconColor: "text-cyan-400",
    bgColor: "bg-cyan-500/10",
    borderColor: "border-cyan-500/20",
    hoverBg: "hover:bg-cyan-500/15",
  },
  {
    href: "/documents",
    label: "Documents",
    description: "Secure document vault & file management",
    icon: FolderOpen,
    iconColor: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/20",
    hoverBg: "hover:bg-amber-500/15",
  },
  {
    href: "/projects",
    label: "Projects",
    description: "Kanban boards & project tracking",
    icon: FolderKanban,
    iconColor: "text-sky-400",
    bgColor: "bg-sky-500/10",
    borderColor: "border-sky-500/20",
    hoverBg: "hover:bg-sky-500/15",
  },
  {
    href: "/activity-log",
    label: "Activity Log",
    description: "Audit trail & operational history",
    icon: FileText,
    iconColor: "text-slate-400",
    bgColor: "bg-slate-500/10",
    borderColor: "border-slate-500/20",
    hoverBg: "hover:bg-slate-500/15",
  },
  {
    href: "/ots-tracking",
    label: "OTS Tracking",
    description: "Overtime & scheduling compliance tracking",
    icon: ClipboardList,
    iconColor: "text-teal-400",
    bgColor: "bg-teal-500/10",
    borderColor: "border-teal-500/20",
    hoverBg: "hover:bg-teal-500/15",
  },
  {
    href: "/scheduling",
    label: "Advanced Scheduling",
    description: "AI-powered shift scheduling & caregiver matching",
    icon: Calendar,
    iconColor: "text-violet-400",
    bgColor: "bg-violet-500/10",
    borderColor: "border-violet-500/20",
    hoverBg: "hover:bg-violet-500/15",
  },
  {
    href: "/offline-management",
    label: "Offline Mode",
    description: "Manage offline data sync & cached resources",
    icon: WifiOff,
    iconColor: "text-rose-400",
    bgColor: "bg-rose-500/10",
    borderColor: "border-rose-500/20",
    hoverBg: "hover:bg-rose-500/15",
  },
];

export default function WorkspaceHubPage() {
  return (
    <>
      <SEOHead
        title="Workspace - Tools & Productivity"
        description="Centralized workspace for calendar, documents, projects, activity tracking, and OTS compliance for Ohio HCBS providers."
      />

      <div className="container max-w-4xl mx-auto py-6 px-4 space-y-6">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-xl bg-gradient-to-br from-cyan-500/15 via-sky-500/10 to-teal-500/15 p-5 sm:p-8 border border-cyan-500/20"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center shadow-lg shadow-cyan-500/25">
              <Layers className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-cyan-400 via-sky-400 to-teal-400 bg-clip-text text-transparent">
                Workspace
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Daily tools for scheduling, documents & project management
              </p>
            </div>
          </div>
        </motion.div>

        {/* Tool Cards */}
        <div className="space-y-3">
          {WORKSPACE_TOOLS.map((tool, idx) => (
            <motion.div
              key={tool.href}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Link to={tool.href} className="group block">
                <Card className={`${tool.borderColor} ${tool.bgColor} ${tool.hoverBg} transition-colors cursor-pointer`}>
                  <CardContent className="py-4 flex items-center gap-4">
                    <div className={`w-11 h-11 rounded-lg ${tool.bgColor} flex items-center justify-center shrink-0`}>
                      <tool.icon className={`w-5 h-5 ${tool.iconColor}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className={`text-sm font-semibold ${tool.iconColor} group-hover:brightness-125 transition-all`}>
                        {tool.label}
                      </h3>
                      <p className="text-xs text-muted-foreground truncate">
                        {tool.description}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </>
  );
}

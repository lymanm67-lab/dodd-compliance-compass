import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Shield,
  AlertCircle,
  Building2,
  Users,
  Calendar,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SEOHead } from "@/components/SEOHead";
import { DODDSearch } from "@/components/DODDSearch";
import { PageHeader } from "@/components/PageHeader";

const COMPLIANCE_TOOLS = [
  {
    href: "/incident-reporting",
    label: "Incident Workflow",
    description: "MUI/UI reporting, 6-step workflow & documentation",
    icon: AlertCircle,
    iconColor: "text-rose-400",
    bgColor: "bg-rose-500/10",
    borderColor: "border-rose-500/20",
    hoverBg: "hover:bg-rose-500/15",
  },
  {
    href: "/odh-licensure",
    label: "ODH Licensure",
    description: "HEA-0411/0412 license management & pathways",
    icon: Building2,
    iconColor: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/20",
    hoverBg: "hover:bg-green-500/15",
  },
  {
    href: "/mco-credentialing",
    label: "MCO Credentialing",
    description: "Managed care organization enrollment & status",
    icon: Users,
    iconColor: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/20",
    hoverBg: "hover:bg-blue-500/15",
  },
  {
    href: "/odjfs-compliance",
    label: "ODJFS Calendar",
    description: "Compliance deadlines, events & renewal tracking",
    icon: Calendar,
    iconColor: "text-purple-400",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/20",
    hoverBg: "hover:bg-purple-500/15",
  },
  {
    href: "/county-board-portal",
    label: "County Boards",
    description: "County board directory & coordination portal",
    icon: Building2,
    iconColor: "text-indigo-400",
    bgColor: "bg-indigo-500/10",
    borderColor: "border-indigo-500/20",
    hoverBg: "hover:bg-indigo-500/15",
  },
];

export default function ComplianceHubPage() {
  return (
    <>
      <SEOHead
        title="Compliance Hub - Ohio Regulatory Management"
        description="Centralized compliance management for Ohio HCBS providers including incident reporting, ODH licensure, MCO credentialing, and ODJFS compliance tracking."
      />

      <div className="container max-w-4xl mx-auto py-6 px-4 space-y-6">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-xl bg-gradient-to-br from-rose-500/15 via-purple-500/10 to-blue-500/15 p-5 sm:p-8 border border-rose-500/20"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-rose-500/10 via-transparent to-transparent pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-rose-500 to-purple-500 flex items-center justify-center shadow-lg shadow-rose-500/25">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-rose-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
                Compliance Hub
              </h1>
              <p className="text-sm text-foreground mt-1">
                Ohio regulatory management for HCBS & Home Health providers
              </p>
            </div>
          </div>
        </motion.div>

        {/* DODD AI Search */}
        <DODDSearch />

        {/* Tool Cards */}
        <div className="space-y-3">
          {COMPLIANCE_TOOLS.map((tool, idx) => (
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

        {/* Info Footer */}
        <Card className="bg-muted/30 border-dashed">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium">Stay Compliant</p>
                <p className="text-xs text-muted-foreground mt-1">
                  All compliance tools are aligned with current Ohio Administrative Code (OAC) and Ohio Revised Code (ORC) requirements for developmental disability service providers.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

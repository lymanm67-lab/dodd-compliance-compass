import { motion } from "framer-motion";
import { 
  FileCheck,
  FileText,
  FolderOpen,
  Users,
  GraduationCap,
  Bell,
  BarChart3,
  ClipboardCheck,
  CheckCircle2,
  FileSearch,
  Clock,
  Target,
  Route,
  Network,
  ListChecks,
  ClipboardList,
  Receipt,
  Sparkles,
  PieChart
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.5 }
  }
};

const featureGroups = [
  {
    title: "Know what paperwork to do first",
    icon: ClipboardList,
    color: "from-amber-500 to-orange-500",
    features: [
      { icon: Route, text: "4-phase roadmap: Pre-Launch → Day 1-30 → Ongoing → Audit-Ready" },
      { icon: Network, text: "Dependency mapping shows what must happen before what" },
      { icon: ListChecks, text: "Provider-type filtering for your specific requirements" }
    ]
  },
  {
    title: "Build proof as work happens",
    icon: FileCheck,
    color: "from-blue-500 to-indigo-500",
    features: [
      { icon: FileText, text: "Track policies, updates, and acknowledgements" },
      { icon: FolderOpen, text: "Store evidence where it belongs, tied to the requirement" },
      { icon: Users, text: "Keep documentation consistent across sites and teams" }
    ]
  },
  {
    title: "Keep staff requirements clean",
    icon: GraduationCap,
    color: "from-purple-500 to-pink-500",
    features: [
      { icon: ClipboardCheck, text: "Training matrix by role, due dates, and completions" },
      { icon: Bell, text: "Reminders and follow up when deadlines slip" },
      { icon: BarChart3, text: "Clear visibility for leadership without chasing spreadsheets" }
    ]
  },
  {
    title: "AI-Powered Expense Tracking",
    icon: Receipt,
    color: "from-accent to-primary",
    link: "/expenses",
    features: [
      { icon: Sparkles, text: "Snap a receipt, AI extracts vendor, amount, date instantly" },
      { icon: PieChart, text: "Build budgets from templates, track actuals in real-time" },
      { icon: FileText, text: "Generate P&L, Cash Flow reports — auto-refresh on new receipts" }
    ]
  },
  {
    title: "Close gaps the right way",
    icon: Target,
    color: "from-traffic-green to-emerald-500",
    features: [
      { icon: CheckCircle2, text: "Corrective action plans with owners, steps, and timelines" },
      { icon: FileSearch, text: "Closure evidence tracked, not just discussed" },
      { icon: Clock, text: "Reporting that shows progress and risk areas quickly" }
    ]
  }
];

export function FocusOSFeatures() {
  return (
    <section className="py-16 md:py-24 bg-card/50">
      <div className="container px-4">
        <motion.div
          className="max-w-6xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {/* Section Header */}
          <motion.div variants={itemVariants} className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              What you can do with FocusOS
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to stay audit-ready, organized in one place.
            </p>
          </motion.div>

          {/* Feature Groups */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {featureGroups.map((group, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="bg-background border border-border rounded-xl overflow-hidden hover:border-primary/30 transition-all hover:shadow-lg"
              >
                {/* Header */}
                <div className={`bg-gradient-to-r ${group.color} p-4`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                      <group.icon className="h-5 w-5 text-white" />
                    </div>
                    <h3 className="text-base font-semibold text-white leading-tight">{group.title}</h3>
                  </div>
                </div>
                
                {/* Features */}
                <div className="p-5 space-y-4">
                  {group.features.map((feature, fidx) => (
                    <div key={fidx} className="flex items-start gap-3">
                      <feature.icon className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                      <p className="text-sm text-muted-foreground">{feature.text}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

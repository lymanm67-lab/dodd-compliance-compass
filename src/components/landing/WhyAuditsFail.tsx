import { motion } from "framer-motion";
import { EditableText } from "@/components/editor/EditableText";
import { 
  AlertTriangle,
  FileX,
  GraduationCap,
  ClipboardList,
  FileWarning,
  CheckCircle2,
  Users,
  FolderOpen
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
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

const gaps = [
  {
    key: "gap1",
    key: "gap2",
    key: "gap3",
    key: "gap4",
    icon: FileX,
    problem: "A policy exists, but acknowledgements are missing",
    color: "text-traffic-red"
  },
  {
    icon: GraduationCap,
    problem: "Training happened, but proof is scattered or incomplete",
    color: "text-traffic-yellow"
  },
  {
    icon: ClipboardList,
    problem: "Tasks get done, but there is no consistent trail",
    color: "text-traffic-yellow"
  },
  {
    icon: FileWarning,
    problem: "Corrective actions start, but closure evidence is thin",
    color: "text-traffic-red"
  }
];

export function WhyAuditsFail() {
  return (
    <section className="py-16 md:py-24 bg-card/50">
      <div className="container px-4">
        <motion.div
          className="max-w-4xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {/* Section Header */}
          <motion.div variants={itemVariants} className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-traffic-red/10 border border-traffic-red/30 text-traffic-red px-4 py-2 rounded-full text-sm font-medium mb-4">
              <AlertTriangle className="h-4 w-4" />
              <EditableText contentKey="home.whyAuditsFail.badge">Common Citation Sources</EditableText>
            </div>
            <EditableText as="h2" contentKey="home.whyAuditsFail.heading" className="block text-3xl md:text-4xl font-bold text-foreground mb-4">
              Why audits go sideways
            </EditableText>
            <EditableText as="p" contentKey="home.whyAuditsFail.subheading" multiline className="block text-lg text-muted-foreground max-w-2xl mx-auto">
              Most citations do not come from one big mistake. They come from small gaps that pile up:
            </EditableText>
          </motion.div>

          {/* Gap Cards */}
          <motion.div 
            variants={containerVariants}
            className="grid md:grid-cols-2 gap-4 mb-12"
          >
            {gaps.map((gap, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="bg-background border border-border rounded-xl p-6 flex items-start gap-4 hover:border-primary/30 transition-colors"
              >
                <div className={`p-3 rounded-lg bg-background border border-border ${gap.color}`}>
                  <gap.icon className="h-6 w-6" />
                </div>
                <EditableText as="p" contentKey={`home.whyAuditsFail.${gap.key}`} multiline className="block text-foreground font-medium pt-2">{gap.problem}</EditableText>
              </motion.div>
            ))}
          </motion.div>

          {/* Solution Statement */}
          <motion.div 
            variants={itemVariants}
            className="bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/20 rounded-xl p-8 text-center"
          >
            <EditableText as="h3" contentKey="home.whyAuditsFail.solutionHeading" className="block text-xl md:text-2xl font-semibold text-foreground mb-4">
              FocusOS helps you catch those gaps early
            </EditableText>
            <div className="grid md:grid-cols-3 gap-6 mt-6">
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-traffic-green/10 flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-traffic-green" />
                </div>
                <p className="text-sm text-foreground">Catch gaps early</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <p className="text-sm text-foreground">Assign ownership</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                  <FolderOpen className="h-6 w-6 text-accent" />
                </div>
                <p className="text-sm text-foreground">Store proof in one place</p>
              </div>
            </div>
            <EditableText as="p" contentKey="home.whyAuditsFail.closing" className="block mt-6 text-muted-foreground">
              So you stay ready without burning out your team.
            </EditableText>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

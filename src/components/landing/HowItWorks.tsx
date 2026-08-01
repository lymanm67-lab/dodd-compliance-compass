import { motion } from "framer-motion";
import { EditableText } from "@/components/editor/EditableText";
import { 
  Settings,
  ClipboardList,
  FileOutput,
  ArrowRight,
  Upload,
  CheckSquare,
  FileCheck
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.2 }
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

const steps = [
  {
    key: "step1",
    number: "01",
    title: "Set your standards",
    description: "Upload policies, define requirements, and map training expectations by role.",
    icon: Settings,
    color: "from-blue-500 to-indigo-500",
    subIcon: Upload
  },
  {
    key: "step2",
    number: "02",
    title: "Track the work",
    description: "Assign tasks, collect acknowledgements, and log completion as you go.",
    icon: ClipboardList,
    color: "from-purple-500 to-pink-500",
    subIcon: CheckSquare
  },
  {
    key: "step3",
    number: "03",
    title: "Show your proof",
    description: "Export audit-ready reports and evidence packets when reviewers ask.",
    icon: FileOutput,
    color: "from-traffic-green to-emerald-500",
    subIcon: FileCheck
  }
];

export function HowItWorks() {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container px-4">
        <motion.div
          className="max-w-5xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {/* Section Header */}
          <motion.div variants={itemVariants} className="text-center mb-12">
            <EditableText as="h2" contentKey="home.howItWorks.heading" className="block text-3xl md:text-4xl font-bold text-foreground mb-4">
              How it works
            </EditableText>
            <EditableText as="p" contentKey="home.howItWorks.subheading" className="block text-lg text-muted-foreground">
              Three simple steps to audit readiness
            </EditableText>
          </motion.div>

          {/* Steps */}
          <div className="relative">
            {/* Connection Line - Desktop */}
            <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 via-purple-500 to-traffic-green transform -translate-y-1/2 z-0" />
            
            <div className="grid md:grid-cols-3 gap-8 relative z-10">
              {steps.map((step, idx) => (
                <motion.div
                  key={idx}
                  variants={itemVariants}
                  className="relative"
                >
                  <div className="bg-card border border-border rounded-xl p-6 hover:border-primary/30 transition-all hover:shadow-lg h-full">
                    {/* Step Number */}
                    <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${step.color} flex items-center justify-center text-white font-bold text-lg mb-4 shadow-lg`}>
                      {step.number}
                    </div>
                    
                    {/* Icon */}
                    <div className="flex items-center gap-2 mb-3">
                      <step.icon className="h-6 w-6 text-primary" />
                      <step.subIcon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    
                    {/* Content */}
                    <EditableText as="h3" contentKey={`home.howItWorks.${step.key}Title`} className="block text-xl font-semibold text-foreground mb-2">
                      {step.title}
                    </EditableText>
                    <EditableText as="p" contentKey={`home.howItWorks.${step.key}Description`} multiline className="block text-muted-foreground">
                      {step.description}
                    </EditableText>
                  </div>
                  
                  {/* Arrow - Desktop only */}
                  {idx < steps.length - 1 && (
                    <div className="hidden md:flex absolute -right-4 top-1/2 transform -translate-y-1/2 z-20">
                      <div className="w-8 h-8 rounded-full bg-background border border-border flex items-center justify-center">
                        <ArrowRight className="h-4 w-4 text-primary" />
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

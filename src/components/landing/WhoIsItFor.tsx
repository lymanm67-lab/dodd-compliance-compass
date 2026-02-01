import { motion } from "framer-motion";
import { 
  Building2,
  Settings,
  Shield,
  UserCog,
  CheckCircle2,
  Users,
  Stethoscope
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

const audiences = [
  {
    icon: Building2,
    title: "Agency owners and executive directors",
    benefit: "who want fewer surprises",
    color: "text-blue-500",
    bgColor: "bg-blue-500/10"
  },
  {
    icon: Settings,
    title: "Directors of operations",
    benefit: "who need one system that keeps everyone aligned",
    color: "text-purple-500",
    bgColor: "bg-purple-500/10"
  },
  {
    icon: Shield,
    title: "Compliance and QA leads",
    benefit: "who want issues caught early",
    color: "text-traffic-green",
    bgColor: "bg-traffic-green/10"
  },
  {
    icon: UserCog,
    title: "HR and training coordinators",
    benefit: "who need proof fast and clean",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10"
  },
  {
    icon: Stethoscope,
    title: "Home health and home care agencies",
    benefit: "who want MCO billing and EVV compliance",
    color: "text-rose-500",
    bgColor: "bg-rose-500/10"
  }
];

export function WhoIsItFor() {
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
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/30 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Users className="h-4 w-4" />
              Built For You
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Who it is for
            </h2>
          </motion.div>

          {/* Audience Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {audiences.map((audience, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="bg-background border border-border rounded-xl p-6 hover:border-primary/30 transition-all hover:shadow-md"
              >
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-lg ${audience.bgColor}`}>
                    <audience.icon className={`h-6 w-6 ${audience.color}`} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-1">
                      {audience.title}
                    </h3>
                    <p className="text-muted-foreground flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-traffic-green shrink-0" />
                      {audience.benefit}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

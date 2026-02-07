import { motion } from "framer-motion";
import { 
  Building2,
  Shield,
  CheckCircle2,
  Users,
  Stethoscope,
  Car,
  Sun,
  Wallet,
  Heart,
  Quote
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
    title: "DD Agency owners & executive directors",
    benefit: "who want fewer audit surprises",
    color: "text-blue-500",
    bgColor: "bg-blue-500/10"
  },
  {
    icon: Stethoscope,
    title: "Home Health & Home Care agencies",
    benefit: "who need MCO billing and EVV compliance",
    color: "text-rose-500",
    bgColor: "bg-rose-500/10"
  },
  {
    icon: Car,
    title: "Medical Transportation (NEMT) providers",
    benefit: "who need trip documentation and Medicaid compliance",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10"
  },
  {
    icon: Sun,
    title: "Adult Day Services programs",
    benefit: "who need attendance tracking and activity documentation",
    color: "text-yellow-500",
    bgColor: "bg-yellow-500/10"
  },
  {
    icon: Shield,
    title: "Compliance and QA leads",
    benefit: "who want issues caught early",
    color: "text-traffic-green",
    bgColor: "bg-traffic-green/10"
  },
  {
    icon: Wallet,
    title: "Money Managers & Rep Payees",
    benefit: "who need financial documentation and reporting",
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10"
  }
];

export function WhoIsItFor() {
  return (
    <section className="py-16 md:py-24 bg-card/50">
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
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/30 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Users className="h-4 w-4" />
              Built For You
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Who it is for
            </h2>
          </motion.div>

          {/* Built by a Provider Story */}
          <motion.div 
            variants={itemVariants}
            className="mb-12 p-6 md:p-8 rounded-2xl bg-gradient-to-br from-primary/5 via-accent/5 to-primary/10 border border-primary/20"
          >
            <div className="flex flex-col md:flex-row items-start gap-6">
              <div className="shrink-0">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                  <Heart className="h-8 w-8 text-primary" />
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <Quote className="h-5 w-5 text-primary/60" />
                  <span className="text-sm font-medium text-primary">Why This OS Exists</span>
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-foreground mb-4">
                  Built by a Former HCBS Provider Who Learned These Lessons the Hard Way
                </h3>
                <div className="space-y-4 text-muted-foreground">
                  <p>
                    <strong className="text-foreground">I've been where you are.</strong> As a former agency owner, 
                    I experienced firsthand the chaos of not knowing what paperwork to do first. The sleepless nights 
                    before audits. The frustration of finding out a background check was missing—after I'd already 
                    started serving individuals.
                  </p>
                  <p>
                    Generic business software doesn't understand that a missed quarterly review can trigger a 
                    survey finding. That documentation must connect to ISP goals. That EVV data needs to match 
                    your billing claims. <strong className="text-foreground">HCBS compliance has rules that generic 
                    tools simply weren't designed for.</strong>
                  </p>
                  <p>
                    FocusOS was created to be the system I wished I had when I started—a <strong className="text-foreground">
                    vertical ERP built specifically for HCBS providers</strong>, covering HR, Operations, Finance, 
                    and Compliance in one integrated operating system. Including our <strong className="text-foreground">
                    Paperwork Playbook</strong> that shows you exactly what to do first and why.
                  </p>
                </div>
                <div className="mt-6 flex items-center gap-4 pt-4 border-t border-primary/10 flex-wrap">
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-traffic-green" />
                    <span className="text-foreground font-medium">Provider-tested workflows</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-traffic-green" />
                    <span className="text-foreground font-medium">Ohio DODD & HCBS compliance built-in</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-traffic-green" />
                    <span className="text-foreground font-medium">Paperwork Playbook included</span>
                  </div>
                </div>
              </div>
            </div>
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

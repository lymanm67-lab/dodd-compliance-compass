import { motion } from "framer-motion";
import { EditableText } from "@/components/editor/EditableText";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { 
  CalendarCheck,
  ArrowRight,
  Shield,
  Heart,
  TrendingUp,
  FileCheck,
  GraduationCap,
  ClipboardCheck,
  ClipboardList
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

export function ClosingCTA() {
  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-background to-primary/5">
      <div className="container px-4">
        <motion.div
          className="max-w-4xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {/* Main CTA Box */}
          <motion.div 
            variants={itemVariants}
            className="bg-card border border-border rounded-2xl p-8 md:p-12 text-center shadow-xl"
          >
            <div className="inline-flex items-center gap-2 bg-traffic-green/10 border border-traffic-green/30 text-traffic-green px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Shield className="h-4 w-4" />
              <EditableText contentKey="home.closingCta.badge">Start Building Proof Today</EditableText>
            </div>
            
            <EditableText as="h2" contentKey="home.closingCta.heading" className="block text-2xl md:text-4xl font-bold text-foreground mb-4">
              Stop hoping audit week goes well.
            </EditableText>
            <EditableText as="p" contentKey="home.closingCta.subheading" className="block text-lg md:text-xl text-foreground mb-2">
              Start running a system built for audit readiness.
            </EditableText>
            <EditableText as="p" contentKey="home.closingCta.body" multiline className="block text-muted-foreground mb-8 max-w-2xl mx-auto">
              Book a demo and see how FocusOS builds proof day by day, supports quality care, and keeps your team on a clear path for growth.
            </EditableText>
            
            {/* Benefits Row */}
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              <div className="flex items-center gap-2 text-sm text-foreground">
                <FileCheck className="h-4 w-4 text-traffic-green" />
                <span>Daily proof building</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-foreground">
                <Heart className="h-4 w-4 text-traffic-green" />
                <span>Quality care support</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-foreground">
                <TrendingUp className="h-4 w-4 text-traffic-green" />
                <span>Clear growth path</span>
              </div>
            </div>
            
            {/* CTA Button */}
            <Link to="/consultation">
              <Button size="lg" className="h-14 px-10 text-lg gap-2 bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg">
                <CalendarCheck className="h-5 w-5" />
                <EditableText contentKey="home.closingCta.ctaLabel">Book a Demo</EditableText>
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </motion.div>

          {/* Final Question */}
          <motion.div 
            variants={itemVariants}
            className="mt-12 text-center"
          >
            <p className="text-lg text-muted-foreground mb-6">
              <span className="font-semibold text-foreground">Final question:</span>{" "}
              <EditableText contentKey="home.closingCta.finalQuestion" multiline>If your audit were scheduled 30 days from now, what would you want to feel most confident about?</EditableText>
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/paperwork-playbook">
                <Button variant="outline" className="gap-2">
                  <ClipboardList className="h-4 w-4" />
                  Paperwork sequencing
                </Button>
              </Link>
              <Link to="/training">
                <Button variant="outline" className="gap-2">
                  <GraduationCap className="h-4 w-4" />
                  Training proof
                </Button>
              </Link>
              <Link to="/document-vault">
                <Button variant="outline" className="gap-2">
                  <FileCheck className="h-4 w-4" />
                  Policy acknowledgements
                </Button>
              </Link>
              <Link to="/mock-audit">
                <Button variant="outline" className="gap-2">
                  <ClipboardCheck className="h-4 w-4" />
                  Documentation completeness
                </Button>
              </Link>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

import { motion } from "framer-motion";
import { 
  Compass,
  ClipboardCheck,
  Eye,
  FileText,
  UserCheck,
  Award,
  ArrowRight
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

const pillars = [
  { letter: "C", word: "Compliance", icon: ClipboardCheck, color: "bg-blue-500" },
  { letter: "O", word: "Oversight", icon: Eye, color: "bg-indigo-500" },
  { letter: "M", word: "Monitoring", icon: Compass, color: "bg-purple-500" },
  { letter: "P", word: "Procedures", icon: FileText, color: "bg-pink-500" },
  { letter: "A", word: "Accountability", icon: UserCheck, color: "bg-rose-500" },
  { letter: "S", word: "Staff Success", icon: Award, color: "bg-orange-500" },
  { letter: "S", word: "Success", icon: Award, color: "bg-amber-500" }
];

export function WhatIsCompass() {
  return (
    <section className="py-16 md:py-24 bg-background">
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
              <Compass className="h-4 w-4" />
              The System
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              What COMPASS is
            </h2>
            <p className="text-xl text-foreground font-medium mb-2">
              COMPASS is your audit-readiness operating system.
            </p>
            <p className="text-lg text-muted-foreground">
              It helps you run compliance like a routine, not a rescue mission.
            </p>
          </motion.div>

          {/* COMPASS Acronym */}
          <motion.div 
            variants={itemVariants}
            className="bg-card border border-border rounded-xl p-8 mb-8"
          >
            <p className="text-center text-muted-foreground mb-6">
              <span className="font-semibold text-foreground">COMPASS</span> = <span className="text-primary font-medium">C</span>ompliance <span className="text-primary font-medium">O</span>versight, <span className="text-primary font-medium">M</span>onitoring, <span className="text-primary font-medium">P</span>rocedures, <span className="text-primary font-medium">A</span>ccountability, <span className="text-primary font-medium">S</span>taff <span className="text-primary font-medium">S</span>uccess
            </p>
            
            <div className="flex flex-wrap justify-center gap-3">
              {pillars.slice(0, 6).map((pillar, idx) => (
                <motion.div
                  key={idx}
                  className="flex items-center gap-2 bg-background border border-border rounded-lg px-4 py-2"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className={`w-8 h-8 rounded-full ${pillar.color} flex items-center justify-center text-white font-bold text-sm`}>
                    {pillar.letter}
                  </div>
                  <span className="text-sm font-medium text-foreground">{pillar.word}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Outcome Statement */}
          <motion.div 
            variants={itemVariants}
            className="text-center bg-gradient-to-r from-traffic-green/10 via-primary/10 to-accent/10 border border-traffic-green/30 rounded-xl p-6"
          >
            <p className="text-lg text-foreground">
              Those are the pillars that support one outcome:{" "}
              <span className="font-bold text-traffic-green">
                an agency that is ready when it counts.
              </span>
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

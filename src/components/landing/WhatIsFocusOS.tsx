import { motion } from "framer-motion";
import { EditableText } from "@/components/editor/EditableText";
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
  { letter: "F", word: "Focused", icon: Eye, color: "bg-blue-500" },
  { letter: "O", word: "Oversight", icon: Compass, color: "bg-indigo-500" },
  { letter: "C", word: "Compliance", icon: ClipboardCheck, color: "bg-purple-500" },
  { letter: "U", word: "Understanding", icon: FileText, color: "bg-pink-500" },
  { letter: "S", word: "Staff Success", icon: Award, color: "bg-rose-500" },
];

export function WhatIsFocusOS() {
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
              <EditableText contentKey="home.whatIs.badge">Vertical ERP for HCBS</EditableText>
            </div>
            <EditableText as="h2" contentKey="home.whatIs.heading" className="block text-3xl md:text-4xl font-bold text-foreground mb-4">
              What FOCUS is
            </EditableText>
            <p className="text-xl text-foreground font-medium mb-2">
              <EditableText contentKey="home.whatIs.leadPrefix">FOCUS is your </EditableText>
              <EditableText contentKey="home.whatIs.leadHighlight" className="text-primary">vertical ERP</EditableText>
              <EditableText contentKey="home.whatIs.leadSuffix"> — an audit-readiness operating system.</EditableText>
            </p>
            <EditableText as="p" contentKey="home.whatIs.subLead" multiline className="block text-lg text-muted-foreground">
              HR, Operations, Finance, and Compliance in one integrated platform built specifically for HCBS providers.
            </EditableText>
          </motion.div>

          {/* FOCUS Acronym */}
          <motion.div 
            variants={itemVariants}
            className="bg-card border border-border rounded-xl p-8 mb-8"
          >
            <p className="text-center text-muted-foreground mb-6">
              <span className="font-semibold text-foreground">FOCUS</span> = <span className="text-primary font-medium">F</span>ocused <span className="text-primary font-medium">O</span>versight, <span className="text-primary font-medium">C</span>ompliance <span className="text-primary font-medium">U</span>nderstanding, <span className="text-primary font-medium">S</span>taff Success
            </p>
            
            <div className="flex flex-wrap justify-center gap-3">
              {pillars.map((pillar, idx) => (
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
              <EditableText contentKey="home.whatIs.outcome" className="font-bold text-traffic-green">
                an agency that is ready when it counts.
              </EditableText>
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

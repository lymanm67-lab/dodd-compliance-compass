import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link } from "react-router-dom";
import { 
  ClipboardCheck, 
  ArrowRight, 
  AlertTriangle,
  CheckCircle2,
  Target,
  Clock,
  TrendingUp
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

// Sample preview data showing what users will get
const sampleDomains = [
  { name: "Structure", score: 85, status: "green" },
  { name: "Compliance", score: 62, status: "yellow" },
  { name: "Accountability", score: 78, status: "green" },
  { name: "Leadership", score: 45, status: "red" },
  { name: "Excellence", score: 71, status: "yellow" },
];

const sampleGaps = [
  "Training acknowledgement documentation incomplete",
  "Staff certification tracking needs formalization",
  "Incident reporting procedures need update"
];

const sampleNextSteps = [
  "Implement training tracking system",
  "Update policy acknowledgement process",
  "Schedule leadership compliance review"
];

export function SnapshotPreview() {
  const overallScore = Math.round(sampleDomains.reduce((sum, d) => sum + d.score, 0) / sampleDomains.length);
  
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
          <motion.div variants={itemVariants} className="text-center mb-10">
            <Badge variant="outline" className="mb-4 border-accent/50 text-accent">
              <Target className="w-3 h-3 mr-1" />
              See What You'll Get
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Your Compliance Snapshot Results
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              In just 5 minutes, get a complete picture of your compliance readiness with 
              actionable next steps—not just a score.
            </p>
          </motion.div>

          {/* Preview Card */}
          <motion.div variants={itemVariants}>
            <Card className="border-2 border-dashed border-primary/30 bg-gradient-to-br from-primary/5 via-background to-accent/5 overflow-hidden">
              <CardContent className="p-6 md:p-8">
                <div className="grid md:grid-cols-3 gap-6">
                  {/* Overall Score */}
                  <div className="md:col-span-1">
                    <div className="text-center p-6 rounded-xl bg-card border border-border">
                      <p className="text-sm text-muted-foreground mb-2">Overall Readiness Score</p>
                      <div className="relative w-32 h-32 mx-auto mb-4">
                        <svg className="w-32 h-32 transform -rotate-90">
                          <circle
                            cx="64"
                            cy="64"
                            r="56"
                            stroke="currentColor"
                            strokeWidth="12"
                            fill="none"
                            className="text-muted/30"
                          />
                          <circle
                            cx="64"
                            cy="64"
                            r="56"
                            stroke="currentColor"
                            strokeWidth="12"
                            fill="none"
                            strokeDasharray={`${overallScore * 3.52} 352`}
                            className="text-primary transition-all duration-1000"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-4xl font-bold text-foreground">{overallScore}%</span>
                        </div>
                      </div>
                      <Badge className="bg-primary/10 text-primary border-primary/30">
                        SCALE Framework Score
                      </Badge>
                    </div>

                    {/* Domain Scores */}
                    <div className="mt-4 space-y-2">
                      {sampleDomains.map((domain, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground w-24">{domain.name}</span>
                          <Progress value={domain.score} className="flex-1 h-2" />
                          <span className={`text-xs font-medium ${
                            domain.status === "green" ? "text-traffic-green" :
                            domain.status === "yellow" ? "text-accent" : "text-destructive"
                          }`}>{domain.score}%</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Gaps Identified */}
                  <div className="md:col-span-1">
                    <div className="p-5 rounded-xl bg-destructive/5 border border-destructive/20 h-full">
                      <div className="flex items-center gap-2 mb-4">
                        <AlertTriangle className="w-5 h-5 text-destructive" />
                        <h4 className="font-semibold text-foreground">Gaps Identified</h4>
                      </div>
                      <ul className="space-y-3">
                        {sampleGaps.map((gap, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm">
                            <div className="w-1.5 h-1.5 rounded-full bg-destructive mt-2 shrink-0" />
                            <span className="text-muted-foreground">{gap}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-4 text-xs text-muted-foreground italic">
                        + More gaps specific to your answers
                      </p>
                    </div>
                  </div>

                  {/* Recommended Next Steps */}
                  <div className="md:col-span-1">
                    <div className="p-5 rounded-xl bg-traffic-green/5 border border-traffic-green/20 h-full">
                      <div className="flex items-center gap-2 mb-4">
                        <TrendingUp className="w-5 h-5 text-traffic-green" />
                        <h4 className="font-semibold text-foreground">Next Steps</h4>
                      </div>
                      <ul className="space-y-3">
                        {sampleNextSteps.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm">
                            <CheckCircle2 className="w-4 h-4 text-traffic-green mt-0.5 shrink-0" />
                            <span className="text-muted-foreground">{step}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 p-3 rounded-lg bg-background/50">
                        <p className="text-xs text-muted-foreground">
                          <strong className="text-foreground">Recommended Path:</strong> Start with 
                          Leadership domain improvements for highest impact.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* CTA */}
                <div className="mt-8 text-center">
                  <div className="flex flex-wrap items-center justify-center gap-4 mb-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4 text-accent" />
                      <span>5 minutes to complete</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-traffic-green" />
                      <span>No account required</span>
                    </div>
                  </div>
                  <Link to="/snapshot">
                    <Button size="lg" className="gap-2 bg-accent hover:bg-accent/90">
                      <ClipboardCheck className="w-5 h-5" />
                      Get Your Real Score Now
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

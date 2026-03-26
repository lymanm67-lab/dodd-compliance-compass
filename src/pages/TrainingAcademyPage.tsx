import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, GraduationCap, BookOpen, Shield, Users, Clock, ArrowRight, Star, Award, Play, Lock, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const courses = [
  {
    title: "DODD Compliance Fundamentals",
    description: "Ohio DODD regulations, OAC rule references, and compliance best practices for new agency staff.",
    modules: 8,
    hours: 4,
    level: "Beginner",
    status: "available",
    category: "Compliance",
  },
  {
    title: "MUI Incident Reporting Mastery",
    description: "Complete training on Major Unusual Incident reporting — the 6-step workflow, timelines, and documentation.",
    modules: 6,
    hours: 3,
    level: "Intermediate",
    status: "available",
    category: "Compliance",
  },
  {
    title: "DSP Core Competencies",
    description: "Essential skills for Direct Support Professionals: person-centered planning, rights, and documentation.",
    modules: 10,
    hours: 5,
    level: "Beginner",
    status: "available",
    category: "Staff Training",
  },
  {
    title: "EVV Compliance & Best Practices",
    description: "Electronic Visit Verification training — mobile clock-in, GPS, signatures, and CMS mandate compliance.",
    modules: 5,
    hours: 2.5,
    level: "Beginner",
    status: "available",
    category: "Operations",
  },
  {
    title: "MCO Billing & Claims Management",
    description: "837P claims generation, Ohio MCO billing workflows, denial management, and revenue cycle optimization.",
    modules: 7,
    hours: 3.5,
    level: "Advanced",
    status: "available",
    category: "Billing",
  },
  {
    title: "Audit Preparation Workshop",
    description: "Step-by-step audit readiness — mock audits, POC generation, documentation review, and surveyor preparation.",
    modules: 6,
    hours: 3,
    level: "Intermediate",
    status: "available",
    category: "Compliance",
  },
  {
    title: "ODH Home Health Licensure",
    description: "Navigate HEA-0411/HEA-0412 licensure requirements, renewal processes, and ODH compliance.",
    modules: 4,
    hours: 2,
    level: "Intermediate",
    status: "coming_soon",
    category: "Licensure",
  },
  {
    title: "Agency Leadership & Growth",
    description: "Business development, staff retention strategies, succession planning, and scaling your agency.",
    modules: 8,
    hours: 4,
    level: "Advanced",
    status: "coming_soon",
    category: "Leadership",
  },
];

const faqs = [
  {
    question: "What is FocusOS Academy?",
    answer: "FocusOS Academy is an integrated training platform within FocusOS that provides Ohio-specific compliance courses for DODD providers, Home Health agencies, and IDD organizations. Courses cover DODD compliance, MUI reporting, DSP skills, EVV, billing, and audit preparation."
  },
  {
    question: "Is FocusOS Academy included in my subscription?",
    answer: "Core compliance courses are included with Growth plans and above. Advanced courses and certification tracks are available with Professional and Agency plans."
  },
  {
    question: "Do courses count toward CE credits?",
    answer: "Select courses are being developed for continuing education credit eligibility. Check individual course pages for CE credit status."
  },
  {
    question: "How is this different from Relias?",
    answer: "Relias offers general healthcare training. FocusOS Academy is purpose-built for Ohio DODD/HCBS providers with Ohio-specific regulations, OAC references, and direct integration with your compliance dashboard — so training completion automatically updates your certification matrix."
  },
];

const categoryColors: Record<string, string> = {
  Compliance: "bg-primary/10 text-primary",
  "Staff Training": "bg-accent/10 text-accent",
  Operations: "bg-blue-500/10 text-blue-500",
  Billing: "bg-emerald-500/10 text-emerald-500",
  Licensure: "bg-amber-500/10 text-amber-500",
  Leadership: "bg-purple-500/10 text-purple-500",
};

export default function TrainingAcademyPage() {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="FocusOS Academy | Ohio DODD Compliance Training for DSPs & Agencies"
        description="Free compliance training courses for Ohio DODD providers. DODD fundamentals, MUI reporting, DSP skills, EVV, MCO billing & audit prep. Built into FocusOS."
        keywords="DODD compliance training, DSP training Ohio, Ohio DODD courses, IDD staff training, compliance certification Ohio, Relias alternative"
        url="/academy"
      />
      <FAQSchema faqs={faqs} />
      <BreadcrumbSchema items={[
        { name: "Home", url: "/" },
        { name: "FocusOS Academy", url: "/academy" }
      ]} />

      {/* HERO */}
      <section className="relative py-10 md:py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-center gap-2 mb-6"
            >
              <GraduationCap className="w-6 h-6 text-primary" />
              <span className="text-sm font-semibold text-primary tracking-wide uppercase">FocusOS Academy</span>
            </motion.div>
            <h1 className="text-3xl md:text-5xl font-display font-bold text-foreground mb-6 leading-tight">
              Ohio-Specific Compliance Training
              <span className="block text-primary">Built Into Your Workflow</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Stop using generic healthcare training platforms. FocusOS Academy delivers Ohio DODD-specific courses that automatically update your compliance dashboard when completed.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto mb-8">
              {[
                { value: "8+", label: "Courses" },
                { value: "50+", label: "Modules" },
                { value: "27hrs", label: "Content" },
                { value: "Free", label: "With Plan" },
              ].map((stat) => (
                <div key={stat.label} className="p-3 rounded-lg bg-card border border-border">
                  <div className="text-xl font-bold text-foreground">{stat.value}</div>
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* COURSE CATALOG */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-center text-foreground mb-2">Course Catalog</h2>
          <p className="text-center text-muted-foreground mb-8">Ohio-specific training for every role in your agency</p>
          
          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {courses.map((course) => (
              <Card key={course.title} className="group hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between mb-2">
                    <Badge className={categoryColors[course.category] || "bg-muted text-muted-foreground"}>
                      {course.category}
                    </Badge>
                    {course.status === "coming_soon" ? (
                      <Badge variant="outline" className="text-xs gap-1">
                        <Clock className="w-3 h-3" /> Coming Soon
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs gap-1">
                        <Play className="w-3 h-3" /> Available
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg">{course.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{course.description}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                    <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {course.modules} modules</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {course.hours} hours</span>
                    <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5" /> {course.level}</span>
                  </div>
                  {course.status === "available" ? (
                    <Link to="/training-courses">
                      <Button size="sm" className="w-full gap-2">
                        Start Course <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  ) : (
                    <Button size="sm" variant="outline" className="w-full gap-2" disabled>
                      <Lock className="w-3.5 h-3.5" /> Notify Me
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* WHY ACADEMY */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-2xl font-display font-bold text-center text-foreground mb-8">
            Why FocusOS Academy Over Generic Training?
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { icon: Shield, title: "Ohio-Specific Content", desc: "Every course references Ohio OAC rules, DODD guidelines, and state-specific requirements — not generic national content." },
              { icon: Zap, title: "Integrated Compliance", desc: "Course completions automatically update your staff certification matrix and compliance dashboard. No manual tracking." },
              { icon: Users, title: "Role-Based Learning Paths", desc: "Curated tracks for DSPs, supervisors, compliance officers, and agency owners — each role gets relevant training." },
              { icon: Star, title: "Included with FocusOS", desc: "No separate LMS subscription needed. Academy is built into FocusOS and included with Growth plans and above." },
            ].map((item) => (
              <div key={item.title} className="flex gap-4 p-4 rounded-lg bg-card border border-border">
                <item.icon className="w-6 h-6 text-primary shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-10">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-2xl font-display font-bold text-center text-foreground mb-8">FAQ</h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <details key={i} className="group border border-border rounded-lg">
                <summary className="flex items-center justify-between p-4 cursor-pointer font-medium text-foreground">
                  {faq.question}
                  <ArrowRight className="w-4 h-4 transition-transform group-open:rotate-90" />
                </summary>
                <p className="px-4 pb-4 text-sm text-muted-foreground">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-10 bg-primary/5">
        <div className="container mx-auto px-4 text-center">
          <GraduationCap className="w-10 h-10 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-display font-bold text-foreground mb-4">
            Start Training Your Team Today
          </h2>
          <p className="text-muted-foreground mb-6">Ohio-specific compliance training, built into your workflow</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/?tab=signup">
              <Button size="lg" className="gap-2 w-full sm:w-auto">
                Get Started Free <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/training-courses">
              <Button size="lg" variant="outline" className="gap-2 w-full sm:w-auto">
                Browse Courses
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

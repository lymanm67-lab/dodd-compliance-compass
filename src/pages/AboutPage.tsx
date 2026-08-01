import { CoreValuesSection } from "@/components/CoreValuesSection";
import { EditableText } from "@/components/editor/EditableText";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { LocalBusinessSchema, ServiceSchema } from "@/components/seo/StructuredData";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { SuccessMetricsDashboard } from "@/components/SuccessMetricsDashboard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Award, 
  ArrowRight, 
  Mail, 
  Phone, 
  Globe,
  ClipboardCheck,
  Camera,
  GraduationCap,
  Calendar,
  FileText,
  Lightbulb,
  Shield,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import bestOfBestAward from "@/assets/best-of-best-award.png";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PageSEOConfig page="about" />
      <LocalBusinessSchema />
      <ServiceSchema 
        name="Ohio DODD Compliance Consulting" 
        description="Expert compliance consulting services for Ohio DODD provider agencies, including audits, training, and POC guidance."
        serviceType="Compliance Consulting"
      />
      
      <main className="flex-grow">
        {/* Hero */}
        <section className="bg-gradient-hero text-primary-foreground py-16 px-4">
          <div className="container mx-auto max-w-4xl text-center">
            <EditableText as="p" contentKey="about.hero.eyebrow" className="block text-lg md:text-xl font-semibold text-accent tracking-wide mb-4">
              FocusOS™
            </EditableText>
            <EditableText as="h1" contentKey="about.hero.headline" className="block font-display text-4xl md:text-5xl font-bold mb-4">
              About Focused Driven Compliance
            </EditableText>
            <EditableText as="p" contentKey="about.hero.subheadline" multiline className="block text-lg text-primary-foreground/80 max-w-2xl mx-auto">
              A paragon of excellence and integrity, serving the home healthcare, faith-based, and non-profit sectors across Ohio.
            </EditableText>
          </div>
        </section>

        {/* About the App Section */}
        <section className="py-16 px-4 bg-secondary/30">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-12">
              <EditableText as="h2" contentKey="about.hero.appSectionHeading" className="block font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                About This App
              </EditableText>
              <EditableText as="p" contentKey="about.hero.appSectionBody" multiline className="block text-muted-foreground max-w-2xl mx-auto">
                Your comprehensive compliance management platform designed specifically for Ohio DODD provider agencies.
              </EditableText>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              <Card className="bg-card hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <ClipboardCheck className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground">Site Prep Checklist</h3>
                  </div>
                  <p className="text-sm text-foreground">
                    Comprehensive preparation checklist to ensure you're ready for DODD site visits. Track progress, assign tasks, and log visit results.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Camera className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground">Compliance Snapshot</h3>
                  </div>
                  <p className="text-sm text-foreground">
                    Quick assessment tool to evaluate your current compliance status across all key domains. Get instant insights and recommendations.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <GraduationCap className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground">Training Matrix</h3>
                  </div>
                  <p className="text-sm text-foreground">
                    Manage staff training requirements and track certifications. Never miss a renewal deadline with automated reminders.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Calendar className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground">Compliance Calendar</h3>
                  </div>
                  <p className="text-sm text-foreground">
                    Track all compliance deadlines, certifications, and important dates in one centralized calendar with reminders.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <FileText className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground">POC Helper</h3>
                  </div>
                  <p className="text-sm text-foreground">
                    Create Plans of Correction quickly with our guided templates. Export professional documents ready for submission.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Lightbulb className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground">Idea Evaluator</h3>
                  </div>
                  <p className="text-sm text-foreground">
                    AI-powered tool to evaluate new service ideas and programs for compliance feasibility before implementation.
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-wrap gap-4 justify-center">
              <Button asChild size="lg">
                <Link to="/site-prep">
                  Get Started with Site Prep
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/user-guide">
                  View User Guide
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Founders Section */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-5xl">
            <div className="text-center mb-12">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                Meet the Founders
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Focused Driven Compliance Advisors, LLC emerges as a paragon of excellence and integrity, 
                serving the home healthcare, faith-based, and non-profit sectors.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="bg-card border-border hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center mb-4">
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                      <Award className="h-10 w-10 text-primary" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-foreground">
                      Dr. Lyman Montgomery
                    </h3>
                    <p className="text-accent font-medium">Ph.D., MBA</p>
                  </div>
                  <p className="text-muted-foreground text-sm mb-4">
                    A multitasking and employee relations visionary, Dr. Montgomery is a distinguished DODD 
                    Compliance Advisor to provider agencies. His multifaceted achievements span business coaching, 
                    authoring bestselling books, and making a global impact beyond conventional coaching.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">IPMA-SCP</span>
                    <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">CLRP</span>
                    <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">NPCM</span>
                    <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">LSSB</span>
                    <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">CM</span>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-card border-border hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center mb-4">
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                      <Award className="h-10 w-10 text-primary" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-foreground">
                      Dr. Lillian Williams
                    </h3>
                    <p className="text-accent font-medium">D.H.A., MHHS</p>
                  </div>
                  <p className="text-muted-foreground text-sm mb-4">
                    Dr. Williams brings over 28 years of invaluable experience in non-profit healthcare operations 
                    and management. A strategic planner and operational innovator, her expertise encompasses 
                    strategic planning, operations management, program evaluation, and financial management.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">Doctorate in Healthcare Admin</span>
                    <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">Lean Management</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Award Section */}
        <section className="py-16 px-4 bg-secondary">
          <div className="container mx-auto max-w-4xl">
            <Card className="bg-card border-accent/30 overflow-hidden">
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row gap-8 items-center">
                  <div className="flex-shrink-0">
                    <img 
                      src={bestOfBestAward} 
                      alt="Best of Best Award" 
                      className="w-32 h-32 object-contain"
                    />
                  </div>
                  <div className="text-center md:text-left">
                    <h3 className="font-display text-2xl font-bold text-foreground mb-3">
                      Award-Winning Excellence
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      Recognized for outstanding contributions to compliance and quality improvement 
                      in the Ohio DODD provider community. Our commitment to excellence drives 
                      everything we do.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Core Values Section */}
        <CoreValuesSection />

        {/* Success Metrics Dashboard */}
        <SuccessMetricsDashboard />

        {/* Testimonials Section */}
        <TestimonialsSection />

        {/* Services & Contact */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-5xl">
            <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-accent/30">
              <CardContent className="p-8">
                <div className="grid md:grid-cols-3 gap-8">
                  <div className="text-center md:text-left">
                    <h4 className="font-semibold text-foreground mb-3">Core Services</h4>
                    <ul className="text-sm text-foreground space-y-2">
                      <li>Snapshot Compliance Audits</li>
                      <li>Compliance Preparation</li>
                      <li>Post-Audit POC Guidance</li>
                      <li>Staff Training & Development</li>
                    </ul>
                  </div>
                  <div className="text-center md:text-left">
                    <h4 className="font-semibold text-foreground mb-3">Core Competencies</h4>
                    <ul className="text-sm text-foreground space-y-2">
                      <li>Safety & Security</li>
                      <li>Transparency & Growth</li>
                      <li>Teamwork & Innovation</li>
                      <li>Excellence in Compliance</li>
                    </ul>
                  </div>
                  <div className="text-center md:text-left">
                    <h4 className="font-semibold text-foreground mb-3">Contact Us</h4>
                    <ul className="text-sm text-foreground space-y-2">
                      <li className="flex items-center gap-2 justify-center md:justify-start">
                        <Mail className="h-4 w-4" />
                        info@focuseddrivencompliance.com
                      </li>
                      <li className="flex items-center gap-2 justify-center md:justify-start">
                        <Phone className="h-4 w-4" />
                        330-305-2639
                      </li>
                      <li className="flex items-center gap-2 justify-center md:justify-start">
                        <Globe className="h-4 w-4" />
                        <a 
                          href="https://www.focuseddrivencompliance.com" 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-accent hover:underline"
                        >
                          www.focuseddrivencompliance.com
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 px-4 bg-primary text-primary-foreground">
          <div className="container mx-auto max-w-3xl text-center">
            <h2 className="font-display text-3xl font-bold mb-4">
              Ready to Work Together?
            </h2>
            <p className="text-primary-foreground/80 mb-8">
              Let us help you build a compliance program that works for your agency.
            </p>
            <Button 
              asChild 
              size="lg" 
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              <a 
                href="https://focuseddrivencompliance.com" 
                target="_blank" 
                rel="noopener noreferrer"
              >
                Schedule a Consultation
                <ArrowRight className="ml-2 h-5 w-5" />
              </a>
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}

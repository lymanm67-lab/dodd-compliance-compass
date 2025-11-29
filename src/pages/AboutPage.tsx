import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CoreValuesSection } from "@/components/CoreValuesSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { SuccessMetricsDashboard } from "@/components/SuccessMetricsDashboard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, ArrowRight, Mail, Phone, Globe } from "lucide-react";
import bestOfBestAward from "@/assets/best-of-best-award.png";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-grow">
        {/* Hero */}
        <section className="bg-gradient-hero text-primary-foreground py-16 px-4">
          <div className="container mx-auto max-w-4xl text-center">
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              About Focused Driven Compliance
            </h1>
            <p className="text-lg text-primary-foreground/80 max-w-2xl mx-auto">
              A paragon of excellence and integrity, serving the home healthcare, 
              faith-based, and non-profit sectors across Ohio.
            </p>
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
                    <ul className="text-sm text-muted-foreground space-y-2">
                      <li>Snapshot Compliance Audits</li>
                      <li>Compliance Preparation</li>
                      <li>Post-Audit POC Guidance</li>
                      <li>Staff Training & Development</li>
                    </ul>
                  </div>
                  <div className="text-center md:text-left">
                    <h4 className="font-semibold text-foreground mb-3">Core Competencies</h4>
                    <ul className="text-sm text-muted-foreground space-y-2">
                      <li>Safety & Security</li>
                      <li>Transparency & Growth</li>
                      <li>Teamwork & Innovation</li>
                      <li>Excellence in Compliance</li>
                    </ul>
                  </div>
                  <div className="text-center md:text-left">
                    <h4 className="font-semibold text-foreground mb-3">Contact Us</h4>
                    <ul className="text-sm text-muted-foreground space-y-2">
                      <li className="flex items-center gap-2 justify-center md:justify-start">
                        <Mail className="h-4 w-4" />
                        info@focuseddrivencompliance.com
                      </li>
                      <li className="flex items-center gap-2 justify-center md:justify-start">
                        <Phone className="h-4 w-4" />
                        833-233-2777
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

      <Footer />
    </div>
  );
}

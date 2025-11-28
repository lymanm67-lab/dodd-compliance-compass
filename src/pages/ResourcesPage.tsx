import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SurveyResultsSection } from "@/components/SurveyResultsSection";
import { 
  FileText, 
  ClipboardList, 
  GraduationCap,
  AlertCircle,
  FolderOpen,
  Link2,
  Upload,
  ArrowRight,
  BarChart3
} from "lucide-react";

const resourceSections = [
  {
    id: "policies",
    title: "Policy And Procedure Templates",
    description: "Standard templates and sample policies aligned with Ohio DODD requirements.",
    icon: FileText,
    items: [
      { label: "Upload your policy PDFs here in the future.", type: "placeholder" },
      { label: "Add links to DODD rules and guidance here.", type: "placeholder" },
      { label: "Corporate compliance program template", type: "placeholder" },
      { label: "Emergency procedures template", type: "placeholder" },
    ],
  },
  {
    id: "monitoring",
    title: "Internal Monitoring Tools",
    description: "Checklists and tracking tools to maintain ongoing compliance.",
    icon: ClipboardList,
    items: [
      { label: "Staff certification tracking spreadsheet", type: "placeholder" },
      { label: "MUI reporting checklist", type: "placeholder" },
      { label: "Monthly compliance audit form", type: "placeholder" },
      { label: "ISP review tracking tool", type: "placeholder" },
    ],
  },
  {
    id: "training",
    title: "Training And Development",
    description: "Resources for staff onboarding and ongoing professional development.",
    icon: GraduationCap,
    items: [
      { label: "New hire orientation checklist", type: "placeholder" },
      { label: "Required training tracker", type: "placeholder" },
      { label: "Leadership development resources", type: "placeholder" },
      { label: "Person-centered thinking training materials", type: "placeholder" },
    ],
  },
];

export default function ResourcesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-5xl">
          {/* Header */}
          <div className="mb-10 text-center">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Compliance Resources
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A central hub for policies, checklists, training materials, and industry insights. 
              This space will grow as you work with your compliance team.
            </p>
          </div>

          {/* Notice Card */}
          <Card className="mb-10 bg-accent/10 border-accent/30">
            <CardContent className="py-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">
                    Sample Content Notice
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    This version of the app uses sample text and placeholder content. 
                    Work with <strong>Focused Driven Compliance Advisors</strong> to customize 
                    this space with your own policies, checklists, and rule summaries tailored 
                    to your agency's specific needs.
                  </p>
                  <Button 
                    asChild 
                    variant="link" 
                    className="px-0 text-accent hover:text-accent/80 mt-2"
                  >
                    <a 
                      href="https://focuseddrivencompliance.com" 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      Contact Focused Driven Compliance
                      <ArrowRight className="ml-1 h-4 w-4" />
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Resource Sections */}
          <div className="space-y-8">
            {resourceSections.map(section => {
              const Icon = section.icon;
              
              return (
                <Card key={section.id} className="border-border">
                  <CardHeader>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">{section.title}</CardTitle>
                        <CardDescription>{section.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {section.items.map((item, index) => (
                        <div 
                          key={index}
                          className="flex items-center gap-3 p-4 rounded-lg bg-muted/50 border border-dashed border-border"
                        >
                          <div className="w-8 h-8 rounded bg-muted flex items-center justify-center flex-shrink-0">
                            {item.type === "placeholder" ? (
                              <Upload className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <Link2 className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-border flex items-center justify-center">
                      <Button 
                        variant="ghost" 
                        className="text-muted-foreground"
                        disabled
                      >
                        <FolderOpen className="mr-2 h-4 w-4" />
                        More resources coming soon
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Industry Insights Section */}
          <div className="mt-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-foreground">Industry Insights</h2>
                <p className="text-sm text-muted-foreground">Data from Ohio DODD provider surveys</p>
              </div>
            </div>
            <SurveyResultsSection />
          </div>

          {/* Bottom CTA */}
          <Card className="mt-10 bg-gradient-hero text-primary-foreground">
            <CardContent className="py-10 text-center">
              <h3 className="font-display text-2xl font-bold mb-3">
                Need Custom Resources?
              </h3>
              <p className="text-primary-foreground/80 mb-6 max-w-xl mx-auto">
                Focused Driven Compliance Advisors can help you build a complete resource library 
                with policies, procedures, and checklists tailored to your Ohio DODD agency.
              </p>
              <Button 
                asChild 
                className="bg-accent text-accent-foreground hover:bg-accent/90"
              >
                <a 
                  href="https://focuseddrivencompliance.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  Schedule A Consultation
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}

import { useState } from "react";
import { Layout } from "@/components/Layout";
import { SEOHead } from "@/components/seo/PageSEO";
import { BillableServicesSection } from "@/components/BillableServicesSection";
import { BillingHowToGuide } from "@/components/billable/BillingHowToGuide";
import { ClientAcquisitionGuide } from "@/components/ClientAcquisitionGuide";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TextToSpeech } from "@/components/TextToSpeech";
import { 
  BookOpen, 
  Search, 
  Calculator, 
  Lightbulb, 
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Bot,
  FileText,
  Users
} from "lucide-react";
import { Link } from "react-router-dom";
import { DemoDataBadge } from "@/components/DemoDataBadge";

const howToUseContent = `
How to Use This Billable Services Guide:

Step 1: Browse Service Categories. Start by exploring the six service categories in the Services Guide tab. Each category contains services you may be eligible to bill for.

Step 2: Identify Under-Utilized Services. Look for services marked with the yellow "Under-utilized" badge. These are commonly missed billing opportunities that could increase your revenue.

Step 3: Check Waiver Eligibility. Each service shows which waivers apply, such as IO, Level 1, or SELF. Make sure your clients are enrolled in the appropriate waiver before billing.

Step 4: Use the Revenue Calculator. Click "Add to Calculator" on any service to estimate potential annual revenue. Adjust client counts and hours to see realistic projections for your agency.

Step 5: Evaluate New Ideas. Use the "Evaluate Idea" button to run services through our compliance check before implementing them. This helps identify potential risks.

Step 6: Review Pro Tips. Many services include helpful tips that explain common mistakes and best practices for successful billing.
`;

const steps = [
  {
    icon: Search,
    title: "Browse Categories",
    description: "Explore 6 service categories covering personal care, employment, transportation, and more."
  },
  {
    icon: Lightbulb,
    title: "Find Opportunities",
    description: "Look for 'Under-utilized' badges to find commonly missed billing opportunities."
  },
  {
    icon: Calculator,
    title: "Calculate Revenue",
    description: "Add services to the calculator to estimate annual revenue potential for your agency."
  },
  {
    icon: CheckCircle,
    title: "Evaluate & Bill",
    description: "Use the Idea Evaluator to check compliance before implementing new services."
  }
];

export default function BillableServicesPage() {
  const [showHowToUse, setShowHowToUse] = useState(true);
  const [activeTab, setActiveTab] = useState("services");

  return (
    <Layout>
      <SEOHead
        title="Ohio DODD Billable Services Guide | FDC"
        description="Comprehensive guide to Ohio DODD waiver billable services. Discover often-missed billing opportunities and maximize your agency's revenue."
        keywords="Ohio DODD, billable services, waiver services, HPC, respite care, employment services, revenue optimization"
      />
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Back Button */}
        <Button variant="ghost" size="sm" asChild className="mb-4 gap-2 text-muted-foreground hover:text-foreground">
          <Link to="/dd-services">
            <ArrowLeft className="h-4 w-4" />
            Back to DD Services
          </Link>
        </Button>

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="font-display text-xl sm:text-2xl md:text-4xl font-bold text-foreground mb-2 whitespace-nowrap">
                Billable Services Guide
              </h1>
              <p className="text-xs sm:text-sm md:text-lg text-muted-foreground max-w-3xl">
                Identify billing opportunities you may be missing
              </p>
            </div>
            <div className="flex items-center gap-2">
              <TextToSpeech text={howToUseContent} variant="button" label="Listen to Guide" />
            </div>
          </div>
        </div>

        {/* How to Use Section */}
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <BookOpen className="w-5 h-5 text-primary" />
                How to Use This Guide
                <Badge variant="secondary" className="ml-2">Quick Start</Badge>
              </CardTitle>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setShowHowToUse(!showHowToUse)}
                className="gap-1"
              >
                {showHowToUse ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                {showHowToUse ? "Hide" : "Show"}
              </Button>
            </div>
          </CardHeader>
          {showHowToUse && (
            <CardContent className="pt-2">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {steps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <div 
                      key={index}
                      className="flex items-start gap-3 p-3 rounded-lg bg-background border"
                    >
      <DemoDataBadge className="mb-4" />
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary flex-shrink-0">
                        <span className="text-sm font-bold">{index + 1}</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Icon className="w-4 h-4 text-primary" />
                          <h4 className="font-medium text-sm">{step.title}</h4>
                        </div>
                        <p className="text-xs text-muted-foreground">{step.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Example Workflow */}
              <div className="mt-4 p-4 rounded-lg border bg-muted/30">
                <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-primary" />
                  Example: Finding a New Billable Service
                </h4>
                <div className="flex items-center gap-2 text-sm text-foreground flex-wrap">
                  <Badge variant="outline">Browse "Financial" category</Badge>
                  <ArrowRight className="w-3 h-3" />
                  <Badge variant="outline">Find "Money Management"</Badge>
                  <ArrowRight className="w-3 h-3" />
                  <Badge variant="outline">See it's under-utilized</Badge>
                  <ArrowRight className="w-3 h-3" />
                  <Badge variant="outline">Add to Calculator</Badge>
                  <ArrowRight className="w-3 h-3" />
                  <Badge className="bg-accent text-accent-foreground">
                    +$15,000/year potential!
                  </Badge>
                </div>
              </div>

              {/* AI Help Prompt */}
              <div className="mt-4 p-3 rounded-lg border border-primary/30 bg-primary/5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-primary/10">
                    <Bot className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Need help finding the right services?</p>
                    <p className="text-xs text-muted-foreground">
                      Use the AI Assistant to ask questions about billing, waivers, or service eligibility.
                    </p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="flex-shrink-0 gap-2"
                  onClick={() => {
                    // Find and click the AI Assistant button in the Layout
                    const aiButton = document.querySelector('[data-ai-assistant-trigger]') as HTMLButtonElement;
                    if (aiButton) {
                      aiButton.click();
                    } else {
                      // Dispatch custom event as fallback
                      window.dispatchEvent(new CustomEvent('open-ai-assistant'));
                    }
                  }}
                >
                  <Bot className="w-4 h-4" />
                  Assistant Help
                </Button>
              </div>
            </CardContent>
          )}
        </Card>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="services" className="gap-2">
              <Calculator className="h-4 w-4" />
              Services Guide
            </TabsTrigger>
            <TabsTrigger value="how-to-bill" className="gap-2">
              <FileText className="h-4 w-4" />
              How to Bill
            </TabsTrigger>
            <TabsTrigger value="clients" className="gap-2">
              <Users className="h-4 w-4" />
              Find Clients
            </TabsTrigger>
          </TabsList>

          <TabsContent value="services" className="mt-6">
            <BillableServicesSection />
          </TabsContent>

          <TabsContent value="how-to-bill" className="mt-6">
            <BillingHowToGuide />
          </TabsContent>

          <TabsContent value="clients" className="mt-6">
            <ClientAcquisitionGuide />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

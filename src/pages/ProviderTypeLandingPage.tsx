import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  GraduationCap, 
  Award, 
  Briefcase, 
  CheckCircle2, 
  AlertTriangle,
  Wrench,
  ArrowRight,
  ChevronRight,
  FileText,
  Home,
  Building2,
  Users,
  Heart,
  Car,
  Sun,
  Wallet,
  XCircle,
  Clock,
  Frown,
  Smile,
  Sparkles,
  Shield,
  TrendingUp
} from "lucide-react";
import { PROVIDER_QUALIFICATIONS, getProviderById } from "@/data/providerQualificationsData";
import { cn } from "@/lib/utils";
import { Footer } from "@/components/Footer";
import { MultiStateExpansion } from "@/components/MultiStateExpansion";
import fccaLogo from "@/assets/fcca-logo.png";

// Provider type metadata for SEO
const PROVIDER_SEO_DATA: Record<string, { 
  title: string; 
  description: string; 
  keywords: string[];
  h1: string;
  intro: string;
}> = {
  "icf": {
    title: "Ohio ICF/IID Compliance Guide | Start an Intermediate Care Facility",
    description: "Complete guide to starting an ICF/IID in Ohio. Learn about QIDP requirements, CMS certification, staffing ratios, and active treatment compliance for intermediate care facilities.",
    keywords: ["Ohio ICF", "ICF/IID compliance", "intermediate care facility Ohio", "QIDP requirements", "CMS certification Ohio"],
    h1: "Ohio ICF/IID Provider Compliance Guide",
    intro: "Intermediate Care Facilities for Individuals with Intellectual Disabilities (ICF/IID) provide 24-hour residential care with active treatment programming. This guide covers everything you need to know about starting and operating an ICF in Ohio."
  },
  "group-home": {
    title: "Ohio Group Home Certification | DODD Waiver Residential Provider Guide",
    description: "Step-by-step guide to starting a DODD waiver group home in Ohio. Learn certification requirements, staffing ratios, ISP documentation, and MUI reporting procedures.",
    keywords: ["Ohio group home", "DODD waiver provider", "residential DD services Ohio", "group home certification"],
    h1: "Ohio DODD Waiver Group Home Guide",
    intro: "DODD waiver group homes provide community-based residential services for individuals with developmental disabilities. This comprehensive guide covers certification, staffing, and compliance requirements."
  },
  "shared-living": {
    title: "Ohio Shared Living Provider Guide | Host Home Certification Requirements",
    description: "Everything you need to know about becoming a Shared Living provider in Ohio. Learn about home inspections, background checks, respite planning, and County Board certification.",
    keywords: ["Ohio shared living", "host home provider", "shared living certification", "County Board DD"],
    h1: "Ohio Shared Living Provider Guide",
    intro: "Shared Living providers open their homes to individuals with developmental disabilities, providing a family-like environment. This guide covers certification, training, and successful shared living practices."
  },
  "independent": {
    title: "Ohio Independent DD Provider Guide | Solo Provider Certification",
    description: "Guide to becoming an independent DD provider in Ohio. Learn about self-employment, billing, documentation requirements, and building your own provider business.",
    keywords: ["independent provider Ohio", "solo DD provider", "self-employed caregiver", "independent provider certification"],
    h1: "Ohio Independent DD Provider Guide",
    intro: "Independent providers deliver direct support services while operating as self-employed professionals. This guide covers certification, billing, taxes, and building a sustainable practice."
  },
  "agency-nonmed": {
    title: "Ohio Home Care Agency Guide | Non-Medical DD Agency Certification",
    description: "Complete guide to starting a non-medical home care agency in Ohio. Learn about DODD certification, EVV compliance, Medicaid enrollment, and staff management.",
    keywords: ["home care agency Ohio", "non-medical home care", "DODD agency provider", "EVV compliance Ohio"],
    h1: "Ohio Non-Medical Home Care Agency Guide",
    intro: "Agency providers employ DSPs to deliver waiver services across multiple clients. This guide covers certification, EVV compliance, staff management, and scaling your agency."
  },
  "youth-housing": {
    title: "Ohio Youth Housing Provider Guide | Transitional Living Services",
    description: "Guide to starting youth housing services in Ohio. Learn about PCSA agreements, trauma-informed care requirements, and supporting youth aging out of foster care.",
    keywords: ["youth housing Ohio", "transitional living", "aging out foster care", "PCSA housing"],
    h1: "Ohio Youth Housing Services Provider Guide",
    intro: "Youth housing services support young people aging out of foster care and other systems. This guide covers trauma-informed approaches, PCSA partnerships, and independent living programming."
  },
  "home-health": {
    title: "Ohio Home Health Agency Guide | ODH Licensing & MCO Credentialing",
    description: "Complete guide to starting a home health agency in Ohio. Learn about ODH licensing, Medicare certification, MCO credentialing, and OASIS documentation requirements.",
    keywords: ["home health agency Ohio", "ODH license", "MCO credentialing Ohio", "Medicare home health"],
    h1: "Ohio Home Health Agency Startup Guide",
    intro: "Home health agencies provide skilled nursing and therapy services in patients' homes. This guide covers ODH licensing, Medicare/Medicaid certification, and MCO credentialing processes."
  },
  "medical-transportation": {
    title: "Ohio NEMT Provider Guide | Medical Transportation Business Startup",
    description: "Guide to starting a non-emergency medical transportation (NEMT) business in Ohio. Learn about PUCO certification, broker credentialing, and vehicle requirements.",
    keywords: ["NEMT Ohio", "medical transportation", "PUCO certification", "ModivCare provider", "medical transport business"],
    h1: "Ohio NEMT Provider Startup Guide",
    intro: "Non-Emergency Medical Transportation (NEMT) providers help individuals access medical appointments. This guide covers PUCO certification, broker relationships, and operational requirements."
  },
  "adult-day": {
    title: "Ohio Adult Day Services Guide | Day Program Certification Requirements",
    description: "Complete guide to starting an adult day services program in Ohio. Learn about DODD certification, facility requirements, activity programming, and staffing ratios.",
    keywords: ["adult day services Ohio", "day program DD", "DODD adult day certification", "day habilitation Ohio"],
    h1: "Ohio Adult Day Services Provider Guide",
    intro: "Adult day services programs provide structured daytime activities and support for individuals with developmental disabilities. This guide covers certification, facility requirements, and programming."
  },
  "money-manager": {
    title: "Ohio Money Manager Guide | Representative Payee & ABLE Account Services",
    description: "Guide to providing money management services in Ohio. Learn about SSA Representative Payee certification, ABLE account administration, and fiduciary responsibilities.",
    keywords: ["representative payee Ohio", "money manager DD", "ABLE account Ohio", "SSI management", "financial services DD"],
    h1: "Ohio Money Manager Services Guide",
    intro: "Money managers help individuals with disabilities manage their benefits and finances. This guide covers Representative Payee certification, ABLE accounts, and fiduciary best practices."
  }
};

// Map provider IDs to valid route slugs
const PROVIDER_SLUGS = [
  "icf", "group-home", "shared-living", "independent", "agency-nonmed",
  "youth-housing", "home-health", "medical-transportation", "adult-day", "money-manager"
];

export default function ProviderTypeLandingPage() {
  const { providerType } = useParams<{ providerType: string }>();
  
  // Get provider data
  const provider = providerType ? getProviderById(providerType) : undefined;
  const seoData = providerType ? PROVIDER_SEO_DATA[providerType] : undefined;

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [providerType]);

  // Handle invalid provider type
  if (!provider || !seoData) {
    return (
      <div className="min-h-screen bg-background">
        <main className="container py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Provider Type Not Found</h1>
          <p className="text-muted-foreground mb-8">
            The provider type you're looking for doesn't exist.
          </p>
          <Button asChild>
            <Link to="/provider-types">View All Provider Types</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const IconComponent = provider.icon;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{seoData.title}</title>
        <meta name="description" content={seoData.description} />
        <meta name="keywords" content={seoData.keywords.join(", ")} />
        <link rel="canonical" href={`https://focusdrivencompliance.com/provider/${providerType}`} />
        
        {/* Open Graph */}
        <meta property="og:title" content={seoData.title} />
        <meta property="og:description" content={seoData.description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`https://focusdrivencompliance.com/provider/${providerType}`} />
        
        {/* Schema.org markup */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": seoData.h1,
            "description": seoData.description,
            "author": {
              "@type": "Organization",
              "name": "Focus Driven Compliance"
            },
            "publisher": {
              "@type": "Organization",
              "name": "Focus Driven Compliance",
              "url": "https://focusdrivencompliance.com"
            }
          })}
        </script>
      </Helmet>

      <main className="container py-8 md:py-12">
        {/* Breadcrumb */}
        <nav className="text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="mx-2">/</span>
          <Link to="/provider-types" className="hover:text-primary">Provider Types</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">{provider.name}</span>
        </nav>

        {/* Hero Section with Logo */}
        <div className="mb-12">
          <div className="flex flex-col md:flex-row items-start gap-6 mb-8">
            <div className="flex items-center gap-4">
              <img 
                src={fccaLogo} 
                alt="Focused Compliance Compass App" 
                className="w-20 h-20 md:w-24 md:h-24 rounded-xl shadow-lg"
              />
              <div className={cn("p-4 rounded-xl bg-primary/10")}>
                <IconComponent className={cn("h-10 w-10", provider.color)} />
              </div>
            </div>
            <div className="flex-1">
              <Badge variant="secondary" className="mb-2">{provider.type}</Badge>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                {seoData.h1}
              </h1>
              <p className="text-sm text-primary font-medium">
                Powered by FCCA — Focused Compliance Compass App™
              </p>
            </div>
          </div>
          <p className="text-lg text-muted-foreground max-w-3xl">
            {seoData.intro}
          </p>
        </div>

        {/* Pain to Joy Story Section */}
        <div className="mb-16 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 via-yellow-500/5 to-green-500/5 rounded-3xl" />
          <div className="relative p-8 md:p-12">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-2">
              Your Journey from Chaos to Confidence
            </h2>
            <p className="text-center text-muted-foreground mb-10 max-w-2xl mx-auto">
              Every successful {provider.type} provider started exactly where you are now
            </p>

            <div className="grid md:grid-cols-3 gap-6">
              {/* Pain Section */}
              <div className="relative">
                <div className="absolute -top-3 left-4 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                  BEFORE
                </div>
                <Card className="border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 h-full">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 rounded-full bg-red-100 dark:bg-red-900/30">
                        <Frown className="h-6 w-6 text-red-500" />
                      </div>
                      <h3 className="font-bold text-red-700 dark:text-red-400">The Compliance Nightmare</h3>
                    </div>
                    <ul className="space-y-3">
                      <li className="flex items-start gap-2 text-sm text-red-700/80 dark:text-red-300/80">
                        <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>Paperwork scattered across folders, emails, and sticky notes</span>
                      </li>
                      <li className="flex items-start gap-2 text-sm text-red-700/80 dark:text-red-300/80">
                        <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>Sleepless nights before audits, scrambling to find documents</span>
                      </li>
                      <li className="flex items-start gap-2 text-sm text-red-700/80 dark:text-red-300/80">
                        <Clock className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>Missed deadlines leading to citations and penalties</span>
                      </li>
                      <li className="flex items-start gap-2 text-sm text-red-700/80 dark:text-red-300/80">
                        <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>Constant fear of "what am I forgetting?"</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>

              {/* Transformation Section */}
              <div className="relative">
                <div className="absolute -top-3 left-4 bg-yellow-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                  THE SHIFT
                </div>
                <Card className="border-yellow-200 dark:border-yellow-900/50 bg-yellow-50/50 dark:bg-yellow-950/20 h-full">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 rounded-full bg-yellow-100 dark:bg-yellow-900/30">
                        <Sparkles className="h-6 w-6 text-yellow-600" />
                      </div>
                      <h3 className="font-bold text-yellow-700 dark:text-yellow-400">Discover FCCA</h3>
                    </div>
                    <div className="flex justify-center mb-4">
                      <img 
                        src={fccaLogo} 
                        alt="FCCA Logo" 
                        className="w-16 h-16 rounded-lg shadow-md"
                      />
                    </div>
                    <p className="text-sm text-yellow-700/80 dark:text-yellow-300/80 text-center mb-3">
                      The <strong>Focused Compliance Compass App</strong> transforms how {provider.type} providers manage compliance.
                    </p>
                    <div className="text-center">
                      <ArrowRight className="h-8 w-8 text-yellow-500 mx-auto animate-pulse" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Joy Section */}
              <div className="relative">
                <div className="absolute -top-3 left-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                  AFTER
                </div>
                <Card className="border-green-200 dark:border-green-900/50 bg-green-50/50 dark:bg-green-950/20 h-full">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/30">
                        <Smile className="h-6 w-6 text-green-500" />
                      </div>
                      <h3 className="font-bold text-green-700 dark:text-green-400">Compliance Confidence</h3>
                    </div>
                    <ul className="space-y-3">
                      <li className="flex items-start gap-2 text-sm text-green-700/80 dark:text-green-300/80">
                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>Everything organized in one dashboard, always accessible</span>
                      </li>
                      <li className="flex items-start gap-2 text-sm text-green-700/80 dark:text-green-300/80">
                        <Shield className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>Walk into audits with confidence and complete documentation</span>
                      </li>
                      <li className="flex items-start gap-2 text-sm text-green-700/80 dark:text-green-300/80">
                        <TrendingUp className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>Proactive reminders mean zero missed deadlines</span>
                      </li>
                      <li className="flex items-start gap-2 text-sm text-green-700/80 dark:text-green-300/80">
                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>Peace of mind knowing you're always audit-ready</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* CTA under story */}
            <div className="mt-8 text-center">
              <Button size="lg" asChild className="shadow-lg">
                <Link to="/">
                  Start Your Transformation with FCCA
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Link>
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                Join thousands of Ohio providers who've made the switch
              </p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          <Card>
            <CardContent className="p-4 text-center">
              <GraduationCap className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <p className="font-semibold">{provider.education.minimum}</p>
              <p className="text-xs text-muted-foreground">Minimum Education</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Briefcase className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <p className="font-semibold">{provider.experience.minimum}</p>
              <p className="text-xs text-muted-foreground">Minimum Experience</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Award className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <p className="font-semibold">{provider.certifications.required.length} Required</p>
              <p className="text-xs text-muted-foreground">Certifications</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <FileText className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <p className="font-semibold">{provider.renewals.annualCEUs}</p>
              <p className="text-xs text-muted-foreground">Annual CEUs</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Requirements */}
          <div className="lg:col-span-2 space-y-8">
            {/* Education Requirements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-blue-600" />
                  Education Requirements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Minimum</p>
                    <p className="font-medium">{provider.education.minimum}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Preferred</p>
                    <p className="font-medium">{provider.education.preferred}</p>
                  </div>
                </div>
                <ul className="space-y-2">
                  {provider.education.details.map((detail, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <ChevronRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      {detail}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Certifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-green-600" />
                  Required Certifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  {provider.certifications.required.map((cert, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-2 rounded bg-green-50 dark:bg-green-950/30">
                      <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                      <span className="text-sm">{cert}</span>
                    </div>
                  ))}
                </div>
                {provider.certifications.recommended.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Recommended:</p>
                    <div className="flex flex-wrap gap-2">
                      {provider.certifications.recommended.map((cert, idx) => (
                        <Badge key={idx} variant="outline">{cert}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Experience & Training */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-purple-600" />
                  Experience & Training
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Minimum Experience</p>
                    <p className="font-medium">{provider.experience.minimum}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Preferred Experience</p>
                    <p className="font-medium">{provider.experience.preferred}</p>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                    <p className="text-xs text-muted-foreground">Initial Training</p>
                    <p className="font-bold text-blue-700 dark:text-blue-300">{provider.training.initialHours}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                    <p className="text-xs text-muted-foreground">Annual Training</p>
                    <p className="font-bold text-blue-700 dark:text-blue-300">{provider.training.annualHours}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Required Training Topics:</p>
                  <div className="flex flex-wrap gap-2">
                    {provider.training.requiredTopics.map((topic, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">{topic}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Common Pitfalls */}
            <Card className="border-red-200/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                  Common Pitfalls to Avoid
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="multiple" className="w-full">
                  {provider.pitfalls.map((pitfall, idx) => (
                    <AccordionItem key={idx} value={`pitfall-${idx}`}>
                      <AccordionTrigger className="text-sm font-medium">
                        {pitfall.title}
                      </AccordionTrigger>
                      <AccordionContent>
                        <p className="text-sm text-muted-foreground mb-2">{pitfall.description}</p>
                        <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded">
                          <p className="text-sm text-green-700 dark:text-green-300">
                            <strong>Prevention:</strong> {pitfall.prevention}
                          </p>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* CTA Card with Logo */}
            <Card className="bg-primary/5 border-primary/30">
              <CardContent className="p-6 text-center">
                <img 
                  src={fccaLogo} 
                  alt="FCCA Logo" 
                  className="w-16 h-16 mx-auto mb-4 rounded-lg shadow-md"
                />
                <h3 className="font-semibold mb-2">Ready to Transform Your Compliance?</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Use the <strong>Focused Compliance Compass App</strong> to track your certification progress and stay audit-ready—always.
                </p>
                <Button className="w-full" asChild>
                  <Link to="/">
                    Start Free Trial
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Renewal Requirements */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Renewal Requirements</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Frequency:</span>
                    <Badge variant="outline">{provider.renewals.frequency}</Badge>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Annual CEUs:</span>
                    <Badge variant="secondary">{provider.renewals.annualCEUs}</Badge>
                  </div>
                </div>
                <div className="space-y-1">
                  {provider.renewals.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs py-1">
                      <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Tools */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Wrench className="h-4 w-4" />
                  Tools & Templates
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {provider.tools.map((tool, idx) => (
                    <div key={idx} className="p-2 rounded bg-muted/50 hover:bg-muted transition-colors">
                      <p className="text-sm font-medium">{tool.name}</p>
                      <p className="text-xs text-muted-foreground">{tool.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Other Provider Types */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Explore Other Provider Types</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  {PROVIDER_QUALIFICATIONS.filter(p => p.id !== providerType).slice(0, 5).map((p) => {
                    const Icon = p.icon;
                    return (
                      <Link
                        key={p.id}
                        to={`/provider/${p.id}`}
                        className="flex items-center gap-2 p-2 rounded hover:bg-muted transition-colors text-sm"
                      >
                        <Icon className={cn("h-4 w-4", p.color)} />
                        {p.type}
                      </Link>
                    );
                  })}
                  <Link
                    to="/provider-types"
                    className="flex items-center gap-2 p-2 rounded hover:bg-muted transition-colors text-sm text-primary"
                  >
                    View all provider types
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Real-World Examples */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-6">Real-World Examples</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {provider.examples.map((example, idx) => (
              <Card key={idx}>
                <CardContent className="p-4">
                  <Badge variant="outline" className="mb-2">Example {idx + 1}</Badge>
                  <p className="text-sm">{example}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* FAQ Schema Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="education">
              <AccordionTrigger>
                What education do I need to become a {provider.type} provider in Ohio?
              </AccordionTrigger>
              <AccordionContent>
                The minimum education requirement is {provider.education.minimum}. However, {provider.education.preferred} is preferred. {provider.education.details[0]}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="certifications">
              <AccordionTrigger>
                What certifications are required for {provider.type} providers?
              </AccordionTrigger>
              <AccordionContent>
                Required certifications include: {provider.certifications.required.join(", ")}. Additional recommended certifications are {provider.certifications.recommended.join(", ")}.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="training">
              <AccordionTrigger>
                How much training is required for {provider.type} certification?
              </AccordionTrigger>
              <AccordionContent>
                Initial training requires {provider.training.initialHours}, with {provider.training.annualHours} required annually. Training must cover topics including {provider.training.requiredTopics.slice(0, 3).join(", ")}, and more.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="renewals">
              <AccordionTrigger>
                How often do {provider.type} certifications need to be renewed?
              </AccordionTrigger>
              <AccordionContent>
                Certifications typically renew {provider.renewals.frequency.toLowerCase()}. Annual CEU requirements are {provider.renewals.annualCEUs}. Renewal items include: {provider.renewals.items.slice(0, 3).join(", ")}.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* Multi-State Expansion */}
        <div className="mt-12">
          <MultiStateExpansion />
        </div>
      </main>

      <Footer />
    </div>
  );
}

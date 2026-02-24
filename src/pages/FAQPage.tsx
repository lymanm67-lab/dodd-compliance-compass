import { PageSEOConfig } from "@/components/seo/PageSEO";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FAQSectionWithToggle } from "@/components/FAQSectionWithToggle";
import { ExternalLink, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Helmet } from "react-helmet-async";

const generalFAQs = [
  {
    question: "What does FocusOS mean?",
    answer: "FocusOS™ stands for Focused Driven Compliance Operating System. The 'Focus' comes from our parent company, Focused Driven Compliance, LLC, and 'OS' represents Operating System. Just like your computer's operating system runs everything seamlessly behind the scenes, FocusOS orchestrates your compliance tasks, documentation, training, and audit readiness into one unified workflow. It's designed to be your compliance autopilot — keeping you audit-ready year-round, not just audit week."
  },
  {
    question: "How much time does it take to use FocusOS?",
    answer: "Most providers spend 15-30 minutes per week maintaining compliance documentation. The system is designed to fit into your existing workflow, not replace it. Initial setup takes about an hour, and after that, small daily updates keep you audit-ready year-round."
  },
  {
    question: "Will my staff need extensive training to use this?",
    answer: "No. The interface is designed for busy providers, not tech experts. Most staff can navigate the core features within 10 minutes. We provide guided walkthroughs, video tutorials, and our App Training module walks you through every feature step-by-step."
  },
  {
    question: "I'm worried about my next audit. Can this really help?",
    answer: "Yes. The Compliance Snapshot identifies your gaps before surveyors do. Our Game Plan feature creates a prioritized action list based on your specific situation. Providers using our system report feeling significantly more confident and prepared going into audits."
  },
  {
    question: "What if I have high staff turnover?",
    answer: "The system is built for this reality. Certification tracking automatically alerts you when staff credentials expire. The onboarding module ensures new hires complete required training. All documentation stays with the agency, not individual staff members."
  },
  {
    question: "Is my data secure and HIPAA compliant?",
    answer: "Absolutely. We use 256-bit encryption for all data in transit and at rest. Our infrastructure follows SOC 2 security practices. No PHI is required to use core compliance features, and any sensitive data is handled according to HIPAA guidelines."
  },
  {
    question: "How is this different from using spreadsheets?",
    answer: "Spreadsheets don't remind you when certifications expire, don't track compliance domains automatically, and can't generate audit-ready reports. FocusOS provides automated alerts, real-time compliance scoring, and structured documentation that surveyors expect to see."
  },
  {
    question: "What if I'm just starting my agency?",
    answer: "Even better! Our 'Start Agency' module guides you through the entire certification process step-by-step. Starting with compliance tools from day one means you build good habits early and avoid costly remediation later."
  },
  {
    question: "Can multiple staff members access the system?",
    answer: "Yes! Team Management is available on Agency and Enterprise tiers. You can invite staff with role-based permissions—Administrators see everything, Members can edit, and Viewers have read-only access. Each team member gets their own login while your agency maintains a single source of compliance truth."
  },
  {
    question: "How often is the compliance information updated?",
    answer: "Our DODD regulatory content is updated as soon as new rules, guidance, or policy changes are published. We monitor Ohio Administrative Code changes, DODD announcements, and provider alerts to ensure you always have current information."
  },
  {
    question: "Can I track compliance for multiple locations or programs?",
    answer: "Yes. The system supports multi-site agencies with separate tracking for each location while maintaining unified reporting. You can view compliance status by program, location, or across your entire organization."
  }
];

const billingFAQs = [
  {
    question: "Does this replace my billing software?",
    answer: "The Billing module complements your existing billing workflow. It helps track claims, manage MCO contracts, and identify denial patterns. For full 837P submission, you'll still use your existing clearinghouse or MCO portals."
  },
  {
    question: "Which Ohio MCOs are supported?",
    answer: "We support all six Ohio Medicaid MCOs: Buckeye Health Plan, CareSource, Molina Healthcare, United Healthcare Community Plan, Humana Healthy Horizons, and Anthem Blue Cross Blue Shield. Each has specific processing tips and requirements documented in the system."
  }
];

const technicalFAQs = [
  {
    question: "Can I access this on my phone?",
    answer: "Yes. FocusOS is fully responsive and works on phones, tablets, and desktop computers. There's also a PWA (Progressive Web App) option for adding it to your home screen."
  },
  {
    question: "What happens if I cancel my subscription?",
    answer: "You can export all your data at any time. We provide data export tools that give you everything you've entered in standard formats. Your compliance documentation belongs to you."
  },
  {
    question: "Is there a free trial?",
    answer: "Yes. The Compliance Snapshot is completely free and gives you an immediate view of your compliance status. Core features are available on our free tier, with premium features available on paid plans."
  }
];

export default function FAQPage() {
  const allFaqs = [...generalFAQs, ...billingFAQs, ...technicalFAQs];
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": allFaqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer,
      },
    })),
  };

  return (
    <>
      <PageSEOConfig page="faq" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>
      <div className="container max-w-4xl py-8 space-y-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <HelpCircle className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Frequently Asked Questions</h1>
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Find answers to common questions about FocusOS™ — The Compliance Operating System. 
            Can't find what you're looking for? Contact us for personalized support.
          </p>
        </div>

        <FAQSectionWithToggle 
          faqs={generalFAQs} 
          title="General Questions"
          initialCount={5}
        />

        <FAQSectionWithToggle 
          faqs={billingFAQs} 
          title="Billing & MCO Questions"
          initialCount={5}
        />

        <FAQSectionWithToggle 
          faqs={technicalFAQs} 
          title="Technical & Account Questions"
          initialCount={5}
        />

        {/* Backlinks Section */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ExternalLink className="h-5 w-5" />
              Additional Resources
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              For personalized consulting, training programs, and hands-on compliance support, 
              visit our parent organization:
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline">
                <a 
                  href="https://coachlyman.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="gap-2"
                >
                  <ExternalLink className="h-4 w-4" />
                  Coach Lyman Consulting
                </a>
              </Button>
              <Button asChild variant="outline">
                <a 
                  href="https://coachlyman.com/contact" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="gap-2"
                >
                  <ExternalLink className="h-4 w-4" />
                  Request Consultation
                </a>
              </Button>
              <Button asChild variant="outline">
                <a 
                  href="https://coachlyman.com/training" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="gap-2"
                >
                  <ExternalLink className="h-4 w-4" />
                  Training Programs
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

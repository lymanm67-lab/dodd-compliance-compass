import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PricingSection } from "@/components/PricingSection";
import { PricingCalculator } from "@/components/PricingCalculator";
import { ContactSection } from "@/components/ContactSection";
import { ComparisonSection } from "@/components/ComparisonSection";
import { FeatureComparisonTable } from "@/components/FeatureComparisonTable";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { FAQSchema } from "@/components/seo/StructuredData";

const pricingFAQs = [
  { question: "Is there a free plan?", answer: "Yes! Our Free tier includes the Compliance Snapshot assessment, basic dashboard, MUI Reporting Guide, Waiver Comparison Tool, LifeCourse Framework, and Billable Services Guide." },
  { question: "What's included for free?", answer: "Free users get access to essential compliance resources: MUI reporting guidance, waiver comparisons, LifeCourse framework, billable services education, and 2 compliance snapshots per year." },
  { question: "Can I cancel my subscription anytime?", answer: "Absolutely. You can cancel your subscription at any time with no cancellation fees." },
  { question: "Do you offer discounts for multiple agencies?", answer: "Yes, we offer volume discounts for organizations managing multiple agencies. Contact us for enterprise pricing." },
  { question: "Is my data secure?", answer: "Yes, we use enterprise-grade encryption and comply with HIPAA requirements to keep your compliance data secure." },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <PageSEOConfig page="pricing" />
      <FAQSchema faqs={pricingFAQs} />
      
      <main className="flex-grow">
        <ComparisonSection />
        <PricingSection />
        
        {/* Feature Comparison Table */}
        <section className="py-16 bg-muted/30">
          <div className="container px-4 max-w-7xl mx-auto">
            <FeatureComparisonTable />
          </div>
        </section>
        
        {/* Pricing Calculator Section */}
        <section className="py-16 bg-background">
          <div className="container px-4 max-w-5xl mx-auto">
            <PricingCalculator />
          </div>
        </section>
        
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}

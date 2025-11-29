import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PricingSection } from "@/components/PricingSection";
import { PricingCalculator } from "@/components/PricingCalculator";
import { ContactSection } from "@/components/ContactSection";

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-grow">
        <PricingSection />
        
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

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PricingSection } from "@/components/PricingSection";
import { ContactSection } from "@/components/ContactSection";

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-grow">
        <PricingSection />
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}

import { Layout } from "@/components/Layout";
import { SEOHead } from "@/components/seo/PageSEO";
import { BillableServicesSection } from "@/components/BillableServicesSection";

export default function BillableServicesPage() {
  return (
    <Layout>
      <SEOHead
        title="Ohio DODD Billable Services Guide | FDC"
        description="Comprehensive guide to Ohio DODD waiver billable services. Discover often-missed billing opportunities and maximize your agency's revenue."
        keywords="Ohio DODD, billable services, waiver services, HPC, respite care, employment services, revenue optimization"
      />
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Ohio DODD Billable Services Guide
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl">
            Many providers leave money on the table by not billing for all eligible services. 
            This comprehensive guide helps you identify opportunities you may be missing.
          </p>
        </div>
        <BillableServicesSection />
      </div>
    </Layout>
  );
}

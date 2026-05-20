import { SEOHead } from "@/components/SEOHead";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PTOManager } from "@/components/hr/PTOManager";
import { BenefitsManager } from "@/components/hr/BenefitsManager";
import { PerformanceReviewsManager } from "@/components/hr/PerformanceReviewsManager";
import { Calendar, Heart, ClipboardCheck } from "lucide-react";

export default function HRToolsPage() {
  return (
    <>
      <SEOHead title="HR Tools | FocusOS" description="PTO, benefits, and performance reviews" />
      <div className="container max-w-6xl py-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">HR Tools</h1>
          <p className="text-muted-foreground">Manage PTO, benefits, and performance reviews</p>
        </div>
        <Tabs defaultValue="pto">
          <TabsList>
            <TabsTrigger value="pto"><Calendar className="h-4 w-4 mr-2" />PTO</TabsTrigger>
            <TabsTrigger value="benefits"><Heart className="h-4 w-4 mr-2" />Benefits</TabsTrigger>
            <TabsTrigger value="reviews"><ClipboardCheck className="h-4 w-4 mr-2" />Reviews</TabsTrigger>
          </TabsList>
          <TabsContent value="pto" className="mt-4"><PTOManager /></TabsContent>
          <TabsContent value="benefits" className="mt-4"><BenefitsManager /></TabsContent>
          <TabsContent value="reviews" className="mt-4"><PerformanceReviewsManager /></TabsContent>
        </Tabs>
      </div>
    </>
  );
}

import { useState, useEffect } from "react";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Presentation, FileText, Vote, Layers, Eye, Radio } from "lucide-react";
import { useSearchParams } from "react-router-dom";

// Lazy-load tab contents from existing pages/components
import CustomSlidesContent from "@/components/present/tabs/SlideLibraryTab";
import LivePollsContent from "@/components/present/tabs/LivePollsTab";
import SlideDeckTab from "@/components/present/tabs/SlideDeckTab";
import PresentTab from "@/components/present/tabs/PresentTab";
import LivePreviewTab from "@/components/present/tabs/LivePreviewTab";

const TABS = [
  { value: "slide-library", label: "Slide Library", icon: FileText },
  { value: "live-polls", label: "Live Polls", icon: Vote },
  { value: "slide-deck", label: "Slide Deck", icon: Layers },
  { value: "present", label: "Present", icon: Eye },
  { value: "live-preview", label: "Live Preview", icon: Radio },
] as const;

export default function PresentationToolsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "slide-library";
  const [activeTab, setActiveTab] = useState(initialTab);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setSearchParams({ tab: value }, { replace: true });
  };

  // Listen for programmatic tab switches
  useEffect(() => {
    const handler = (e: Event) => {
      const tab = (e as CustomEvent).detail?.tab;
      if (tab) handleTabChange(tab);
    };
    window.addEventListener("switchPresentationTab", handler);
    return () => window.removeEventListener("switchPresentationTab", handler);
  }, []);

  return (
    <>
      <PageSEOConfig page="customSlides" />

      <div className="container max-w-5xl py-6 sm:py-8 space-y-6 px-4 sm:px-6">
        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Presentation className="h-6 w-6 text-primary" />
            <h1 className="text-xl sm:text-2xl font-bold">Presentation Tools</h1>
          </div>
          <p className="text-muted-foreground text-xs sm:text-sm">
            Build, present, and engage your audience with interactive slide decks
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="w-full flex flex-wrap h-auto gap-1 bg-muted/50 p-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="flex-1 min-w-[120px] gap-1.5 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </TabsTrigger>
              );
            })}
          </TabsList>

          <TabsContent value="slide-library" className="mt-6">
            <CustomSlidesContent />
          </TabsContent>

          <TabsContent value="live-polls" className="mt-6">
            <LivePollsContent />
          </TabsContent>

          <TabsContent value="slide-deck" className="mt-6">
            <SlideDeckTab />
          </TabsContent>

          <TabsContent value="present" className="mt-6">
            <PresentTab />
          </TabsContent>

          <TabsContent value="live-preview" className="mt-6">
            <LivePreviewTab />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

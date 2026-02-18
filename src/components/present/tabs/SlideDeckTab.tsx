import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Layers, Maximize2 } from "lucide-react";
import { SalesDeckGenerator } from "@/components/sales/SalesDeckGenerator";

export default function SlideDeckTab() {
  const handleOpenDeck = () => {
    window.dispatchEvent(new CustomEvent("openSalesDeckAtSlide", { detail: { slideIndex: 0 } }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Layers className="h-5 w-5 text-primary" />
          Slide Deck
        </h2>
        <p className="text-muted-foreground text-sm">
          View and present your compiled slide deck
        </p>
      </div>

      <Card>
        <CardContent className="py-12 text-center space-y-4">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Layers className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-lg mb-1">Your Sales Deck</h3>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              Open the full slide deck viewer with navigation, speaker notes, and fullscreen mode.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3">
            <Button onClick={handleOpenDeck} className="gap-2">
              <Maximize2 className="h-4 w-4" />
              Open Slide Deck
            </Button>
            <SalesDeckGenerator />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

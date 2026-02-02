import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Presentation, Download, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { SALES_DECK_SLIDES, type SalesDeckSlide } from "./SalesDeckSlides";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface SalesDeckGeneratorProps {
  iconOnly?: boolean;
}

export function SalesDeckGenerator({ iconOnly = false }: SalesDeckGeneratorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const goToNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % SALES_DECK_SLIDES.length);
  };

  const goToPrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + SALES_DECK_SLIDES.length) % SALES_DECK_SLIDES.length);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      goToNextSlide();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToPrevSlide();
    } else if (e.key === "Escape") {
      setIsFullscreen(false);
    }
  };

  const exportToPDF = () => {
    const htmlContent = generateSlideshowHTML();
    openPrintableContent(htmlContent, { title: "FDC Compass Sales Deck" });
    toast.success("Sales deck opened for printing/saving as PDF");
  };

  const generateSlideshowHTML = (): string => {
    const slidesHTML = SALES_DECK_SLIDES.map((slide, index) => generateSlideHTML(slide, index + 1)).join("");
    
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>FDC Compliance Compass - Sales Deck</title>
        <style>
          @page { size: landscape; margin: 0; }
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: system-ui, -apple-system, sans-serif; }
          .slide {
            width: 100vw;
            height: 100vh;
            padding: 60px 80px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            page-break-after: always;
            position: relative;
            overflow: hidden;
          }
          .slide:last-child { page-break-after: avoid; }
          .slide-number {
            position: absolute;
            bottom: 20px;
            right: 30px;
            font-size: 14px;
            color: rgba(255,255,255,0.6);
          }
          .logo {
            position: absolute;
            top: 20px;
            left: 30px;
            font-size: 16px;
            font-weight: 700;
            color: rgba(255,255,255,0.8);
          }
          h1 {
            font-size: 52px;
            font-weight: 800;
            color: white;
            margin-bottom: 16px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.2);
          }
          h2 {
            font-size: 28px;
            font-weight: 500;
            color: rgba(255,255,255,0.9);
            margin-bottom: 40px;
          }
          .bullet-list {
            list-style: none;
            padding: 0;
          }
          .bullet-list li {
            font-size: 24px;
            color: white;
            margin-bottom: 16px;
            padding-left: 32px;
            position: relative;
          }
          .bullet-list li::before {
            content: "✓";
            position: absolute;
            left: 0;
            color: rgba(255,255,255,0.8);
          }
          .stats-row {
            display: flex;
            gap: 60px;
            margin-top: 40px;
          }
          .stat {
            text-align: center;
          }
          .stat-value {
            font-size: 56px;
            font-weight: 800;
            color: white;
          }
          .stat-label {
            font-size: 18px;
            color: rgba(255,255,255,0.8);
            margin-top: 8px;
          }
          .cta {
            margin-top: 40px;
            padding: 20px 40px;
            background: rgba(255,255,255,0.15);
            border-radius: 12px;
            font-size: 22px;
            color: white;
            display: inline-block;
          }
          @media print {
            .slide { height: 100vh !important; }
          }
        </style>
      </head>
      <body>
        ${slidesHTML}
      </body>
      </html>
    `;
  };

  const generateSlideHTML = (slide: SalesDeckSlide, slideNumber: number): string => {
    return `
      <div class="slide" style="background: ${slide.bgGradient};">
        <div class="logo">FDC Compass</div>
        <div class="slide-number">${slideNumber} / ${SALES_DECK_SLIDES.length}</div>
        <h1>${slide.title}</h1>
        ${slide.subtitle ? `<h2>${slide.subtitle}</h2>` : ""}
        ${slide.bulletPoints ? `
          <ul class="bullet-list">
            ${slide.bulletPoints.map(point => `<li>${point}</li>`).join("")}
          </ul>
        ` : ""}
        ${slide.keyStats ? `
          <div class="stats-row">
            ${slide.keyStats.map(stat => `
              <div class="stat">
                <div class="stat-value">${stat.value}</div>
                <div class="stat-label">${stat.label}</div>
              </div>
            `).join("")}
          </div>
        ` : ""}
        ${slide.ctaText ? `<div class="cta">${slide.ctaText}</div>` : ""}
      </div>
    `;
  };

  const currentSlideData = SALES_DECK_SLIDES[currentSlide];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {iconOnly ? (
          <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9">
            <Presentation className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        ) : (
          <Button variant="outline" className="gap-2">
            <Presentation className="h-4 w-4" />
            Sales Deck
          </Button>
        )}
      </DialogTrigger>
      <DialogContent 
        className={cn(
          "max-w-5xl",
          isFullscreen && "fixed inset-0 max-w-none rounded-none"
        )}
        onKeyDown={handleKeyDown}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Sales Deck Preview</span>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsFullscreen(!isFullscreen)}
              >
                <Maximize2 className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" className="gap-2" onClick={exportToPDF}>
                <Download className="h-4 w-4" />
                Export PDF
              </Button>
            </div>
          </DialogTitle>
          <DialogDescription>
            Use arrow keys or buttons to navigate. Export to share with prospects.
          </DialogDescription>
        </DialogHeader>

        {/* Slide Preview */}
        <div 
          className="relative aspect-video rounded-lg overflow-hidden"
          style={{ background: currentSlideData.bgGradient }}
          tabIndex={0}
        >
          <div className="absolute top-4 left-6 text-sm font-bold text-white/80">
            FDC Compass
          </div>
          <div className="absolute bottom-4 right-6 text-sm text-white/60">
            {currentSlide + 1} / {SALES_DECK_SLIDES.length}
          </div>

          <div className="p-8 md:p-12 h-full flex flex-col justify-center">
            <h1 className="text-2xl md:text-4xl font-bold text-white mb-2">
              {currentSlideData.title}
            </h1>
            {currentSlideData.subtitle && (
              <h2 className="text-lg md:text-xl text-white/90 mb-6">
                {currentSlideData.subtitle}
              </h2>
            )}
            
            {currentSlideData.bulletPoints && (
              <ul className="space-y-2 text-white text-sm md:text-base">
                {currentSlideData.bulletPoints.map((point, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-white/80">✓</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}

            {currentSlideData.keyStats && (
              <div className="flex gap-8 mt-6">
                {currentSlideData.keyStats.map((stat, i) => (
                  <div key={i} className="text-center">
                    <div className="text-3xl md:text-4xl font-bold text-white">
                      {stat.value}
                    </div>
                    <div className="text-sm text-white/80">{stat.label}</div>
                  </div>
                ))}
              </div>
            )}

            {currentSlideData.ctaText && (
              <div className="mt-6 inline-block px-6 py-3 bg-white/15 rounded-lg text-white text-sm md:text-base">
                {currentSlideData.ctaText}
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between pt-4">
          <Button
            variant="outline"
            onClick={goToPrevSlide}
            disabled={currentSlide === 0}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

          {/* Slide indicators */}
          <div className="flex gap-2">
            {SALES_DECK_SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                className={cn(
                  "w-2 h-2 rounded-full transition-colors",
                  i === currentSlide ? "bg-primary" : "bg-muted hover:bg-muted-foreground/50"
                )}
              />
            ))}
          </div>

          <Button
            variant="outline"
            onClick={goToNextSlide}
            disabled={currentSlide === SALES_DECK_SLIDES.length - 1}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

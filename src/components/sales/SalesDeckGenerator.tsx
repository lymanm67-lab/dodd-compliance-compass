import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Presentation, 
  ChevronLeft, 
  ChevronRight, 
  Maximize2,
  StickyNote,
  Clock,
  Eye,
  EyeOff,
  ExternalLink,
  ArrowLeft,
  Play,
  Monitor,
  Vote,
  X,
  Download,
  ChevronDown,
  Layers,
} from "lucide-react";
import { SALES_DECK_SLIDES, type SalesDeckSlide } from "./SalesDeckSlides";
import { useCustomSlides } from "@/hooks/useCustomSlides";
import { toast } from "sonner";
import { SalesDeckExportMenu } from "./SalesDeckExportMenu";
import { PptxClientViewer } from "@/components/slides/PptxClientViewer";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { QRCodeSVG } from "qrcode.react";
import { usePresentation } from "@/contexts/PresentationContext";
import { Link, useNavigate } from "react-router-dom";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const APP_URL = "https://dodd-compliance-compass.lovable.app";

interface SalesDeckGeneratorProps {
  iconOnly?: boolean;
}

export function SalesDeckGenerator({ iconOnly = false }: SalesDeckGeneratorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showNotes, setShowNotes] = useState(true);
  const [showLiveDemo, setShowLiveDemo] = useState(false);
  const [customOnly, setCustomOnly] = useState(true);
  // "main" = full deck, or a slide ID to show that single custom presentation
  const [activeDeck, setActiveDeck] = useState<"main" | string>("main");
  const [addedPresentations, setAddedPresentations] = useState<Array<{ id: string; title: string }>>([]);
  const { isPresentationMode, togglePresentationMode, disablePresentationMode } = usePresentation();
  const { customSlides } = useCustomSlides();
  const navigate = useNavigate();

  // Hide the global PresentationModeBanner when the deck dialog is open
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("sales-deck-open");
    } else {
      document.body.classList.remove("sales-deck-open");
    }
    return () => document.body.classList.remove("sales-deck-open");
  }, [isOpen]);

  // Listen for external "open at slide" events from Custom Slides page
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.slideIndex != null && !detail._handled) {
        detail._handled = true;
        const isCustomOnlyMode = !!detail.customOnly;
        console.log("[SalesDeck] Opening at slide index:", detail.slideIndex, "customOnly:", isCustomOnlyMode);
        setCustomOnly(isCustomOnlyMode);
        if (isCustomOnlyMode) {
          setActiveDeck("main"); // still uses the customOnly path
        }
        setCurrentSlide(detail.slideIndex);
        setIsOpen(true);
      }
    };
    window.addEventListener("openSalesDeckAtSlide", handler);
    return () => window.removeEventListener("openSalesDeckAtSlide", handler);
  }, []);

  // Listen for "addPresentationsToDeck" events
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.slides?.length) {
        const newPresentations = detail.slides.map((s: any) => ({
          id: s.id,
          title: s.title || s.file_name,
        }));
        setAddedPresentations(prev => {
          const existingIds = new Set(prev.map(p => p.id));
          const unique = newPresentations.filter((p: any) => !existingIds.has(p.id));
          return [...prev, ...unique];
        });
      }
    };
    window.addEventListener("addPresentationsToDeck", handler);
    return () => window.removeEventListener("addPresentationsToDeck", handler);
  }, []);

  // Clear all state when the deck opens fresh
  useEffect(() => {
    if (isOpen) {
      setAddedPresentations([]);
      setActiveDeck("main");
      setCurrentSlide(0);
      setCustomOnly(true);
      setShowLiveDemo(false);
      setShowNotes(true);
    }
  }, [isOpen]);

  const handleDialogClose = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setCustomOnly(false);
      setActiveDeck("main");
      if (isPresentationMode) {
        disablePresentationMode();
        navigate("/command-center");
      }
    }
  };

  const removePresentation = (id: string) => {
    setAddedPresentations(prev => prev.filter(p => p.id !== id));
    if (activeDeck === id) {
      setActiveDeck("main");
      setCurrentSlide(0);
    }
  };

  // When viewing a specific added presentation, filter to just that slide
  const viewingSinglePresentation = activeDeck !== "main" && !customOnly;
  const singlePresentationSlide = viewingSinglePresentation
    ? customSlides.find(s => s.id === activeDeck)
    : null;

  const activeSlides = customOnly ? [] : SALES_DECK_SLIDES;
  const effectiveCustomSlides = viewingSinglePresentation && singlePresentationSlide
    ? [singlePresentationSlide]
    : customSlides;
  const totalSlideCount = viewingSinglePresentation
    ? 1
    : activeSlides.length + effectiveCustomSlides.length;

  const goToNextSlide = () => {
    setShowLiveDemo(false);
    setCurrentSlide((prev) => (prev + 1) % totalSlideCount);
  };

  const goToPrevSlide = () => {
    setShowLiveDemo(false);
    setCurrentSlide((prev) => (prev - 1 + totalSlideCount) % totalSlideCount);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showLiveDemo && e.key === "Escape") {
      e.preventDefault();
      setShowLiveDemo(false);
      return;
    }
    if (e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      goToNextSlide();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToPrevSlide();
    } else if (e.key === "Escape") {
      setIsFullscreen(false);
    } else if (e.key === "n" || e.key === "N") {
      setShowNotes(prev => !prev);
    } else if ((e.key === "d" || e.key === "D") && currentSlideData.demoRoute) {
      setShowLiveDemo(prev => !prev);
    }
  };

  const openFullDemo = () => {
    if (currentSlideData.demoRoute) {
      window.open(APP_URL + currentSlideData.demoRoute, "_blank", "noopener,noreferrer");
    }
  };

  // Removed exportToPDF - now handled by SalesDeckExportMenu

  const generateSlideshowHTML = (includeNotes: boolean = false): string => {
    const slidesHTML = SALES_DECK_SLIDES.map((slide, index) => 
      generateSlideHTML(slide, index + 1, includeNotes)
    ).join("");
    
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>FocusOS™ - Sales Deck</title>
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
          .section-badge {
            position: absolute;
            top: 20px;
            right: 30px;
            font-size: 12px;
            padding: 4px 12px;
            background: rgba(255,255,255,0.15);
            border-radius: 20px;
            color: rgba(255,255,255,0.9);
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
            font-size: 48px;
            font-weight: 800;
            color: white;
            margin-bottom: 16px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.2);
            line-height: 1.1;
          }
          h2 {
            font-size: 26px;
            font-weight: 500;
            color: rgba(255,255,255,0.9);
            margin-bottom: 36px;
          }
          .bullet-list {
            list-style: none;
            padding: 0;
          }
          .bullet-list li {
            font-size: 22px;
            color: white;
            margin-bottom: 14px;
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
            gap: 48px;
            margin-top: 36px;
          }
          .stat {
            text-align: center;
          }
          .stat-value {
            font-size: 52px;
            font-weight: 800;
            color: white;
          }
          .stat-label {
            font-size: 16px;
            color: rgba(255,255,255,0.8);
            margin-top: 6px;
          }
          .cta {
            margin-top: 36px;
            padding: 18px 36px;
            background: rgba(255,255,255,0.15);
            border-radius: 12px;
            font-size: 20px;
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

  const generateSlideHTML = (slide: SalesDeckSlide, slideNumber: number, includeNotes: boolean): string => {
    const qrCodeHTML = slide.showQRCode ? `
      <div style="display: flex; flex-direction: column; align-items: center; margin-top: 24px;">
        <div style="background: white; padding: 16px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
          <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(APP_URL)}" alt="QR Code" style="width: 150px; height: 150px;" />
        </div>
        <div style="margin-top: 12px; font-size: 14px; color: rgba(255,255,255,0.9);">dodd-compliance-compass.lovable.app</div>
      </div>
    ` : "";

    const imageHTML = slide.imageUrl && slide.imagePosition !== 'background' ? `
      <div style="position: absolute; ${slide.imagePosition === 'left' ? 'left: 40px;' : 'right: 40px;'} top: 50%; transform: translateY(-50%); z-index: 10;">
        <img src="${slide.imageUrl}" alt="" style="max-width: 300px; max-height: 350px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.3); object-fit: cover;" />
      </div>
    ` : "";
    
    const contentMargin = slide.imageUrl && slide.imagePosition === 'left' 
      ? 'margin-left: 360px;' 
      : slide.imageUrl && slide.imagePosition === 'right' 
        ? 'margin-right: 360px;' 
        : '';

    return `
      <div class="slide" style="background: ${slide.bgGradient};">
        <div class="logo">FocusOS</div>
        <div class="section-badge">${slide.section} (${slide.sectionTime})</div>
        <div class="slide-number">${slideNumber} / ${SALES_DECK_SLIDES.length}</div>
        ${imageHTML}
        <div style="${contentMargin}">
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
        ${qrCodeHTML}
        </div>
      </div>
    `;
  };

  const isCustomSlide = currentSlide >= activeSlides.length;
  const currentCustomSlide = isCustomSlide ? effectiveCustomSlides[currentSlide - activeSlides.length] : null;
  const isCustomPptx = currentCustomSlide?.file_name?.toLowerCase().endsWith(".pptx");
  const isCustomPdf = currentCustomSlide?.file_name?.toLowerCase().endsWith(".pdf");
  const isCustomDocument = isCustomPptx || isCustomPdf;
  const currentSlideData = isCustomSlide
    ? {
        title: currentCustomSlide?.title || "Custom Slide",
        subtitle: isCustomPptx ? "PowerPoint Presentation" : isCustomPdf ? "PDF Document" : "",
        section: "Custom",
        sectionTime: "",
        bgGradient: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
        bulletPoints: undefined,
        keyStats: undefined,
        ctaText: undefined,
        presenterNotes: undefined,
        demoRoute: undefined,
        showQRCode: false,
        imageUrl: isCustomDocument ? undefined : currentCustomSlide?.publicUrl,
        imagePosition: "background" as const,
        hideTitle: isCustomDocument ? false : true,
      } as SalesDeckSlide
    : activeSlides[currentSlide];

  // Group slides by section for the section indicator
  const sections = [...new Set(activeSlides.map(s => s.section))];
  const currentSectionIndex = isCustomSlide ? -1 : sections.indexOf(currentSlideData.section);

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogClose}>
      <DialogTrigger asChild>
        {iconOnly ? (
          <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9">
            <Presentation className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        ) : (
          <Button variant="outline" className="gap-2">
            <Presentation className="h-4 w-4" />
            Slide Deck
          </Button>
        )}
      </DialogTrigger>
      <DialogContent 
        className={cn(
          "max-w-6xl flex flex-col max-h-[90vh] overflow-hidden",
          isFullscreen && "fixed inset-0 max-w-none max-h-none rounded-none translate-x-0 translate-y-0 left-0 top-0 w-full h-full"
        )}
        onKeyDown={handleKeyDown}
      >
        <DialogHeader>
          <DialogTitle className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              {isPresentationMode && (
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
                </span>
              )}
              {/* Deck switcher dropdown */}
              {addedPresentations.length > 0 ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="gap-1.5 h-8 px-2 font-semibold text-base">
                      <Layers className="h-4 w-4" />
                      {customOnly ? "My Slides" : viewingSinglePresentation
                        ? (singlePresentationSlide?.title || singlePresentationSlide?.file_name || "Presentation")
                        : "Slide Deck"}
                      <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="z-[100] bg-popover min-w-[200px]">
                    <DropdownMenuItem
                      onClick={() => {
                        setActiveDeck("main");
                        setCustomOnly(false);
                        setCurrentSlide(0);
                      }}
                      className={cn(activeDeck === "main" && !customOnly && "bg-accent")}
                    >
                      <Presentation className="h-4 w-4 mr-2" />
                      Main Slide Deck
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {addedPresentations.map(pres => (
                      <DropdownMenuItem
                        key={pres.id}
                        onClick={() => {
                          setActiveDeck(pres.id);
                          setCustomOnly(false);
                          setCurrentSlide(0);
                        }}
                        className={cn(activeDeck === pres.id && "bg-accent", "flex items-center justify-between gap-2")}
                      >
                        <span className="flex items-center gap-2 truncate min-w-0">
                          <Layers className="h-4 w-4 flex-shrink-0" />
                          <span className="truncate">{pres.title}</span>
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removePresentation(pres.id);
                          }}
                          className="flex-shrink-0 p-0.5 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
                          title="Remove from deck"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <span>{customOnly ? "My Slides" : "Slide Deck"}</span>
              )}
              {!customOnly && !viewingSinglePresentation && (
                <Badge variant="outline" className="text-xs">
                  <Clock className="h-3 w-3 mr-1" />
                  {currentSlideData.section} ({currentSlideData.sectionTime})
                </Badge>
              )}
              {(customOnly || viewingSinglePresentation) && (
                <Badge variant="outline" className="text-xs">
                  {currentSlide + 1} / {totalSlideCount}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              {/* Presentation Mode toggle */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={isPresentationMode ? "default" : "ghost"}
                    size="icon"
                    className={cn(
                      "h-8 w-8",
                      isPresentationMode && "bg-violet-600 hover:bg-violet-700 text-white"
                    )}
                    onClick={togglePresentationMode}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <p>{isPresentationMode ? "Exit Presentation" : "Presentation Mode"}</p>
                </TooltipContent>
              </Tooltip>
              {/* Live Polls link */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link to="/live-polls" onClick={() => setIsOpen(false)}>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Vote className="h-4 w-4 text-cyan-400" />
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <p>Live Polls</p>
                </TooltipContent>
              </Tooltip>
              {/* Live Preview - navigate to any app page */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => {
                      const route = window.prompt("Enter app route to preview (e.g. /evv, /billing, /command-center):");
                      if (route && route.startsWith("/")) {
                        setIsOpen(false);
                        navigate(route);
                      }
                    }}
                  >
                    <Monitor className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <p>Live Preview</p>
                </TooltipContent>
              </Tooltip>
              <div className="w-px h-5 bg-border mx-0.5" />
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={showNotes ? "secondary" : "ghost"}
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setShowNotes(!showNotes)}
                  >
                    {showNotes ? <StickyNote className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <p>{showNotes ? "Hide Notes" : "Show Notes"}</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setIsFullscreen(!isFullscreen)}
                  >
                    <Maximize2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <p>{isFullscreen ? "Exit Fullscreen" : "Fullscreen"}</p>
                </TooltipContent>
              </Tooltip>
              <SalesDeckExportMenu />
            </div>
          </DialogTitle>
          <DialogDescription>
            Use arrow keys to navigate. Press N to toggle notes.{currentSlideData.demoRoute ? " Press D for live demo." : ""} Esc to exit.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto min-h-0">
        {/* Live Demo Mode with iframe */}
        {showLiveDemo && currentSlideData.demoRoute ? (
          <div className="flex flex-col gap-4">
            {/* Demo Header */}
            <div className="flex items-center justify-between bg-muted/50 rounded-lg p-3 border">
              <div className="flex items-center gap-3">
                <Monitor className="h-5 w-5 text-primary" />
                <div>
                  <h3 className="font-semibold text-sm">Live App Preview</h3>
                  <p className="text-xs text-muted-foreground">{APP_URL}{currentSlideData.demoRoute}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={openFullDemo}
                  className="gap-2"
                >
                  <ExternalLink className="h-4 w-4" />
                  Open Full Demo
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => setShowLiveDemo(false)}
                  className="gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Return to Presentation
                </Button>
              </div>
            </div>
            
            {/* Iframe Container */}
            <div className="relative aspect-video rounded-lg overflow-hidden border bg-muted/30">
              <iframe
                src={APP_URL + currentSlideData.demoRoute}
                className="w-full h-full border-0"
                title={`Live demo: ${currentSlideData.title}`}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
              />
            </div>
          </div>
        ) : (

        <div className={cn("flex gap-4", showNotes && "flex-col lg:flex-row")}>
          {/* Slide Preview */}
          <div className="flex-1">
            <div 
              className="relative aspect-video rounded-lg overflow-hidden"
              style={{ background: currentSlideData.bgGradient }}
              tabIndex={0}
            >
              {/* Background image */}
              {currentSlideData.imageUrl && currentSlideData.imagePosition === 'background' && (
                <img 
                  src={currentSlideData.imageUrl} 
                  alt="" 
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
              
              <div className="absolute top-4 left-6 text-sm font-bold text-white/80 z-10">
                FocusOS
              </div>
              {currentSlideData.section && (
                <div className="absolute top-4 right-6 text-xs px-2 py-1 bg-white/15 rounded-full text-white/90 z-10">
                  {currentSlideData.section}
                </div>
              )}
              <div className="absolute bottom-4 right-6 text-sm text-white/60 z-10">
                {currentSlide + 1} / {totalSlideCount}
              </div>

              {/* Side image - left position */}
              {currentSlideData.imageUrl && currentSlideData.imagePosition === 'left' && (
                <div className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-10">
                  <img 
                    src={currentSlideData.imageUrl} 
                    alt="" 
                    className="max-w-[120px] md:max-w-[200px] lg:max-w-[280px] max-h-[150px] md:max-h-[250px] lg:max-h-[320px] rounded-xl shadow-2xl object-cover"
                  />
                </div>
              )}

              {/* Side image - right position */}
              {currentSlideData.imageUrl && currentSlideData.imagePosition === 'right' && (
                <div className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-10">
                  <img 
                    src={currentSlideData.imageUrl} 
                    alt="" 
                    className="max-w-[120px] md:max-w-[200px] lg:max-w-[280px] max-h-[150px] md:max-h-[250px] lg:max-h-[320px] rounded-xl shadow-2xl object-cover"
                  />
                </div>
              )}

              <div className={cn(
                "p-6 md:p-10 h-full flex flex-col justify-center",
                currentSlideData.imageUrl && currentSlideData.imagePosition === 'left' && "pl-[150px] md:pl-[240px] lg:pl-[340px]",
                currentSlideData.imageUrl && currentSlideData.imagePosition === 'right' && "pr-[150px] md:pr-[240px] lg:pr-[340px] max-w-[calc(100%-120px)] md:max-w-[calc(100%-200px)] lg:max-w-[calc(100%-280px)]"
              )}>
                <h1 className="text-xl md:text-3xl lg:text-4xl font-bold text-white mb-2 leading-tight">
                  {currentSlideData.title}
                </h1>
                {currentSlideData.subtitle && (
                  <h2 className="text-base md:text-lg lg:text-xl text-white/90 mb-4">
                    {currentSlideData.subtitle}
                  </h2>
                )}
                
                {currentSlideData.bulletPoints && (
                  <ul className="space-y-1.5 text-white text-xs md:text-sm lg:text-base">
                    {currentSlideData.bulletPoints.map((point, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-white/80">✓</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {currentSlideData.keyStats && (
                  <div className="flex gap-6 mt-4">
                    {currentSlideData.keyStats.map((stat, i) => (
                      <div key={i} className="text-center">
                        <div className="text-2xl md:text-3xl font-bold text-white">
                          {stat.value}
                        </div>
                        <div className="text-xs text-white/80">{stat.label}</div>
                      </div>
                    ))}
                  </div>
                )}

                {currentSlideData.ctaText && !currentSlideData.showQRCode && (
                  <div className="mt-4 inline-block px-4 py-2 bg-white/15 rounded-lg text-white text-xs md:text-sm">
                    {currentSlideData.ctaText}
                  </div>
                )}

                {/* PDF Embed */}
                {isCustomPdf && currentCustomSlide && (
                  <div className="mt-4 flex flex-col items-center gap-3 w-full">
                    <iframe
                      src={currentCustomSlide.publicUrl}
                      className="w-full h-[60vh] rounded-lg border-0"
                      title={currentCustomSlide.title || "PDF Document"}
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => window.open(currentCustomSlide.publicUrl, "_blank")}
                      className="gap-2 bg-white/20 hover:bg-white/30 text-white border-white/30"
                    >
                      <Download className="h-4 w-4" />
                      Open PDF
                    </Button>
                  </div>
                )}

                {/* PPTX Viewer - Google Docs with built-in navigation */}
                {isCustomPptx && currentCustomSlide && (
                  <div className="mt-2 flex flex-col items-center gap-2 w-full">
                    <div className="w-full rounded-lg overflow-hidden border border-white/10 bg-white relative" style={{ height: "70vh" }}>
                      <iframe
                        src={`https://docs.google.com/gview?url=${encodeURIComponent(currentCustomSlide.publicUrl)}&embedded=true`}
                        className="w-full h-full border-0"
                        title={currentCustomSlide.title || "PowerPoint Presentation"}
                        sandbox="allow-scripts allow-same-origin allow-popups"
                        allowFullScreen
                      />
                    </div>
                    <div className="flex items-center gap-3 flex-wrap justify-center">
                      <p className="text-white/50 text-xs text-center">
                        Use the ◀ ▶ arrows at the bottom of the viewer to navigate slides
                      </p>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => window.open(currentCustomSlide.publicUrl, "_blank")}
                        className="gap-2 bg-white/20 hover:bg-white/30 text-white border-white/30"
                      >
                        <Download className="h-4 w-4" />
                        Download
                      </Button>
                    </div>
                  </div>
                )}

                {currentSlideData.demoRoute && (
                  <div className="mt-4 flex items-center gap-3">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setShowLiveDemo(true)}
                      className="gap-2 bg-white/20 hover:bg-white/30 text-white border-white/30"
                    >
                      <Play className="h-4 w-4" />
                      Show Live Demo
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={openFullDemo}
                      className="gap-2 bg-transparent hover:bg-white/20 text-white border-white/30"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Open Full Page
                    </Button>
                  </div>
                )}

                {/* QR Code for last slide */}
                {currentSlideData.showQRCode && (
                  <div className="mt-4 flex flex-col items-center">
                    <div className="bg-white p-3 rounded-xl shadow-lg">
                      <QRCodeSVG 
                        value={APP_URL} 
                        size={100}
                        level="H"
                        includeMargin={false}
                      />
                    </div>
                    <p className="mt-2 text-white/90 text-xs md:text-sm font-medium">
                      {currentSlideData.ctaText}
                    </p>
                    <p className="text-white/70 text-[10px] md:text-xs">
                      dodd-compliance-compass.lovable.app
                    </p>
                  </div>
                )}

                {/* Optional slide image (non-background) */}
                {currentSlideData.imageUrl && currentSlideData.imagePosition !== 'background' && (
                  <div className={cn(
                    "absolute z-10",
                    currentSlideData.imagePosition === 'right' && "right-4 top-1/2 -translate-y-1/2",
                    currentSlideData.imagePosition === 'left' && "left-4 top-1/2 -translate-y-1/2",
                    currentSlideData.imagePosition === 'bottom' && "bottom-16 left-1/2 -translate-x-1/2"
                  )}>
                    <img 
                      src={currentSlideData.imageUrl} 
                      alt="" 
                      className="max-w-[150px] md:max-w-[200px] rounded-lg shadow-xl"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Presenter Notes Panel */}
          {showNotes && (
            <div className="lg:w-80 bg-muted/50 rounded-lg p-4 border">
              <div className="flex items-center gap-2 mb-3">
                <StickyNote className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium text-sm">Presenter Notes</span>
                <Badge variant="outline" className="text-[10px] ml-auto">
                  Hidden from audience
                </Badge>
              </div>
              <ScrollArea className="h-48 lg:h-64">
                <ul className="space-y-2 text-sm">
                  {(currentSlideData.presenterNotes || []).map((note, i) => (
                    <li key={i} className="flex items-start gap-2 text-muted-foreground">
                      <span className="text-primary font-bold shrink-0">•</span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            </div>
          )}
        </div>
        )}

        {/* Section Progress */}
        {!customOnly && !viewingSinglePresentation && (
          <div className="flex items-center gap-1 justify-center py-2 flex-wrap">
            {sections.map((section, i) => (
              <div
                key={section}
                className={cn(
                  "px-2 py-1 text-xs rounded-full transition-colors",
                  i === currentSectionIndex 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-muted text-muted-foreground"
                )}
              >
                {section}
              </div>
            ))}
            {effectiveCustomSlides.length > 0 && (
              <div
                className={cn(
                  "px-2 py-1 text-xs rounded-full transition-colors",
                  isCustomSlide
                    ? "bg-primary text-primary-foreground" 
                    : "bg-muted text-muted-foreground"
                )}
              >
                Custom ({effectiveCustomSlides.length})
              </div>
            )}
          </div>
        )}

        {/* Navigation between files - show when more than 1 file */}
        {totalSlideCount > 1 && (
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              onClick={goToPrevSlide}
              disabled={currentSlide === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>

            {/* Slide indicators */}
            <div className="flex gap-1.5 flex-wrap justify-center max-w-md">
              {!customOnly && activeSlides.map((slide, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentSlide(i)}
                  className={cn(
                    "w-2 h-2 rounded-full transition-colors",
                    i === currentSlide ? "bg-primary" : "bg-muted hover:bg-muted-foreground/50"
                  )}
                  title={slide.title}
                />
              ))}
              {effectiveCustomSlides.map((slide, i) => (
                <button
                  key={`custom-${slide.id}`}
                  onClick={() => setCurrentSlide(activeSlides.length + i)}
                  className={cn(
                    "w-2 h-2 rounded-full transition-colors ring-1 ring-primary/30",
                    activeSlides.length + i === currentSlide ? "bg-primary" : "bg-accent hover:bg-accent-foreground/50"
                  )}
                  title={slide.title || slide.file_name}
                />
              ))}
            </div>

            <Button
              variant="outline"
              onClick={goToNextSlide}
              disabled={currentSlide === totalSlideCount - 1}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

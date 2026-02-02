import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ChevronLeft,
  ChevronRight,
  X,
  StickyNote,
  Clock,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Play,
  ExternalLink,
  ArrowLeft,
  Monitor,
  Download,
  FileText,
  FileSpreadsheet,
  ChevronDown,
} from "lucide-react";
import { SALES_DECK_SLIDES } from "./sales/SalesDeckSlides";
import { cn } from "@/lib/utils";
import { downloadPowerPoint, downloadPDF, openPresentation, SlideContent } from "@/lib/pptxExportUtils";
import { toast } from "sonner";

const APP_URL = "https://dodd-compliance-compass.lovable.app";

interface DemoPresenterOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DemoPresenterOverlay({ isOpen, onClose }: DemoPresenterOverlayProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showNotes, setShowNotes] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showLiveDemo, setShowLiveDemo] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const currentSlideData = SALES_DECK_SLIDES[currentSlide];

  const getSlides = (): SlideContent[] => {
    return SALES_DECK_SLIDES.map((slide, index) => ({
      title: slide.title,
      description: slide.subtitle || slide.presenterNotes[0] || '',
      steps: slide.bulletPoints,
      tips: slide.presenterNotes.slice(1, 4),
      slideType: index >= 1 && index <= 10 ? 'image' as const : index >= 12 && index <= 35 ? 'iframe' as const : 'default' as const,
      iframeUrl: slide.demoRoute ? `${APP_URL}${slide.demoRoute}` : undefined
    }));
  };

  const handleDownloadPowerPoint = async () => {
    setIsDownloading(true);
    try {
      await downloadPowerPoint({
        title: "FDC-Sales-Deck",
        subtitle: "Surviving the DODD Review — Without Costly Citations or Burnout",
        slides: getSlides(),
        onError: (error) => toast.error(error)
      });
      toast.success("PowerPoint downloaded!");
    } catch (error) {
      toast.error("Failed to download PowerPoint");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      await downloadPDF({
        title: "FDC-Sales-Deck",
        subtitle: "Surviving the DODD Review — Without Costly Citations or Burnout",
        slides: getSlides(),
        onError: (error) => toast.error(error)
      });
      toast.success("PDF print dialog opened!");
    } catch (error) {
      toast.error("Failed to generate PDF");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleOpenPresentation = async () => {
    setIsDownloading(true);
    try {
      await openPresentation({
        title: "FDC-Sales-Deck",
        subtitle: "Live Demo Presentation",
        slides: getSlides(),
        onError: (error) => toast.error(error)
      });
      toast.success("Presentation opened in new window!");
    } catch (error) {
      toast.error("Failed to open presentation");
    } finally {
      setIsDownloading(false);
    }
  };

  const goToNextSlide = useCallback(() => {
    setShowLiveDemo(false);
    setCurrentSlide((prev) => Math.min(prev + 1, SALES_DECK_SLIDES.length - 1));
  }, []);

  const goToPrevSlide = useCallback(() => {
    setShowLiveDemo(false);
    setCurrentSlide((prev) => Math.max(prev - 1, 0));
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  const openFullDemo = useCallback(() => {
    if (currentSlideData.demoRoute) {
      window.open(APP_URL + currentSlideData.demoRoute, "_blank", "noopener,noreferrer");
    }
  }, [currentSlideData.demoRoute]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      // Handle escape from live demo first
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
        if (isFullscreen) {
          setIsFullscreen(false);
        } else {
          onClose();
        }
      } else if (e.key === "n" || e.key === "N") {
        setShowNotes((prev) => !prev);
      } else if (e.key === "f" || e.key === "F") {
        toggleFullscreen();
      } else if ((e.key === "d" || e.key === "D") && currentSlideData.demoRoute) {
        setShowLiveDemo((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, goToNextSlide, goToPrevSlide, onClose, isFullscreen, toggleFullscreen, showLiveDemo, currentSlideData.demoRoute]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  if (!isOpen) return null;

  const sections = [...new Set(SALES_DECK_SLIDES.map((s) => s.section))];
  const currentSectionIndex = sections.indexOf(currentSlideData.section);

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/50">
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" />
            {currentSlideData.section} ({currentSlideData.sectionTime})
          </Badge>
          <span className="text-sm text-muted-foreground">
            Slide {currentSlide + 1} of {SALES_DECK_SLIDES.length}
          </span>
          {showLiveDemo && currentSlideData.demoRoute && (
            <Badge variant="default" className="gap-1 bg-primary">
              <Monitor className="h-3 w-3" />
              Live Demo
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                disabled={isDownloading}
                className="gap-1"
              >
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Download</span>
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="z-[101]">
              <DropdownMenuItem onClick={handleDownloadPowerPoint} disabled={isDownloading}>
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                PowerPoint (.pptx)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDownloadPDF} disabled={isDownloading}>
                <FileText className="h-4 w-4 mr-2" />
                PDF (Print Dialog)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleOpenPresentation} disabled={isDownloading}>
                <Eye className="h-4 w-4 mr-2" />
                Print View (New Window)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <div className="h-4 w-px bg-border mx-1" />
          <Button
            variant={showNotes ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setShowNotes(!showNotes)}
            className="gap-1"
          >
            {showNotes ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            <span className="hidden sm:inline">Notes (N)</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={toggleFullscreen} className="gap-1">
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            <span className="hidden sm:inline">Fullscreen (F)</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose} className="gap-1">
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Exit (Esc)</span>
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Slide Display / Live Demo */}
        <div className={cn("flex-1 flex flex-col p-4", showNotes && "lg:pr-0")}>
          
          {/* Live Demo Mode */}
          {showLiveDemo && currentSlideData.demoRoute ? (
            <div className="flex-1 flex flex-col gap-3">
              {/* Demo Header */}
              <div className="flex items-center justify-between bg-muted/50 rounded-lg p-3 border shrink-0">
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
              <div className="flex-1 relative rounded-lg overflow-hidden border bg-muted/30 shadow-2xl">
                <iframe
                  src={APP_URL + currentSlideData.demoRoute}
                  className="w-full h-full border-0"
                  title={`Live demo: ${currentSlideData.title}`}
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
                />
              </div>
            </div>
          ) : (
            /* Standard Slide View */
            <div
              className="flex-1 relative rounded-lg overflow-hidden shadow-2xl"
              style={{ background: currentSlideData.bgGradient }}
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
                FDC Compass
              </div>
              <div className="absolute top-4 right-6 text-xs px-2 py-1 bg-white/15 rounded-full text-white/90 z-10">
                {currentSlideData.section}
              </div>
              <div className="absolute bottom-4 right-6 text-sm text-white/60 z-10">
                {currentSlide + 1} / {SALES_DECK_SLIDES.length}
              </div>

              <div className="p-8 md:p-12 lg:p-16 h-full flex flex-col justify-center relative z-10">
                {!currentSlideData.hideTitle && (
                  <>
                    <h1 className="text-2xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-3 leading-tight">
                      {currentSlideData.title}
                    </h1>
                    {currentSlideData.subtitle && (
                      <h2 className="text-lg md:text-xl lg:text-2xl text-white/90 mb-6">
                        {currentSlideData.subtitle}
                      </h2>
                    )}
                  </>
                )}

                {currentSlideData.bulletPoints && (
                  <ul className="space-y-2 text-white text-sm md:text-base lg:text-lg">
                    {currentSlideData.bulletPoints.map((point, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="text-white/80 shrink-0">✓</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {currentSlideData.keyStats && (
                  <div className="flex gap-8 mt-6">
                    {currentSlideData.keyStats.map((stat, i) => (
                      <div key={i} className="text-center">
                        <div className="text-3xl md:text-4xl lg:text-5xl font-bold text-white">
                          {stat.value}
                        </div>
                        <div className="text-xs md:text-sm text-white/80">{stat.label}</div>
                      </div>
                    ))}
                  </div>
                )}

                {currentSlideData.ctaText && (
                  <div className="mt-6 inline-block px-5 py-3 bg-white/15 rounded-lg text-white text-sm md:text-base">
                    {currentSlideData.ctaText}
                  </div>
                )}

                {/* Live Demo Button */}
                {currentSlideData.demoRoute && (
                  <div className="mt-6 flex items-center gap-3">
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={() => setShowLiveDemo(true)}
                      className="gap-2 bg-white/20 hover:bg-white/30 text-white border-white/30"
                    >
                      <Play className="h-5 w-5" />
                      Show Live Demo (D)
                    </Button>
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={openFullDemo}
                      className="gap-2 bg-transparent hover:bg-white/20 text-white border-white/30"
                    >
                      <ExternalLink className="h-5 w-5" />
                      Open Full Page
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between pt-4">
            <Button
              variant="outline"
              onClick={goToPrevSlide}
              disabled={currentSlide === 0}
              className="gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            {/* Section Progress */}
            <div className="hidden md:flex items-center gap-1">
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
            </div>

            <Button
              variant="outline"
              onClick={goToNextSlide}
              disabled={currentSlide === SALES_DECK_SLIDES.length - 1}
              className="gap-2"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Presenter Notes Panel */}
        {showNotes && (
          <div className="hidden lg:block w-80 border-l bg-muted/30 p-4">
            <div className="flex items-center gap-2 mb-3">
              <StickyNote className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium text-sm">Presenter Notes</span>
              <Badge variant="outline" className="text-[10px] ml-auto">
                Hidden from audience
              </Badge>
            </div>
            <ScrollArea className="h-[calc(100vh-180px)]">
              <ul className="space-y-3 text-sm pr-2">
                {currentSlideData.presenterNotes.map((note, i) => (
                  <li key={i} className="flex items-start gap-2 text-muted-foreground">
                    <span className="text-primary font-bold shrink-0">•</span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
              {currentSlideData.demoRoute && (
                <div className="mt-4 p-3 bg-primary/10 rounded-lg border border-primary/20">
                  <p className="text-xs font-medium text-primary mb-1">💡 Live Demo Available</p>
                  <p className="text-xs text-muted-foreground">
                    Press <kbd className="px-1 py-0.5 bg-muted rounded text-[10px]">D</kbd> to show the live app preview for this feature.
                  </p>
                </div>
              )}
            </ScrollArea>
          </div>
        )}
      </div>

      {/* Slide Thumbnails */}
      <div className="border-t bg-muted/30 p-2">
        <div className="flex gap-1.5 overflow-x-auto justify-center">
          {SALES_DECK_SLIDES.map((slide, i) => (
            <button
              key={i}
              onClick={() => {
                setShowLiveDemo(false);
                setCurrentSlide(i);
              }}
              className={cn(
                "w-3 h-3 rounded-full transition-all shrink-0",
                i === currentSlide
                  ? "bg-primary scale-125"
                  : slide.demoRoute
                    ? "bg-primary/40 hover:bg-primary/60"
                    : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
              )}
              title={slide.demoRoute ? `${slide.title} (has live demo)` : slide.title}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

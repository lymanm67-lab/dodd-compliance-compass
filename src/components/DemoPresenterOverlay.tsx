import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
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
} from "lucide-react";
import { SALES_DECK_SLIDES } from "./sales/SalesDeckSlides";
import { cn } from "@/lib/utils";

interface DemoPresenterOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DemoPresenterOverlay({ isOpen, onClose }: DemoPresenterOverlayProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showNotes, setShowNotes] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const goToNextSlide = useCallback(() => {
    setCurrentSlide((prev) => Math.min(prev + 1, SALES_DECK_SLIDES.length - 1));
  }, []);

  const goToPrevSlide = useCallback(() => {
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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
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
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, goToNextSlide, goToPrevSlide, onClose, isFullscreen, toggleFullscreen]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  if (!isOpen) return null;

  const currentSlideData = SALES_DECK_SLIDES[currentSlide];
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
        </div>
        <div className="flex items-center gap-2">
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
        {/* Slide Display */}
        <div className={cn("flex-1 flex flex-col p-4", showNotes && "lg:pr-0")}>
          <div
            className="flex-1 relative rounded-lg overflow-hidden shadow-2xl"
            style={{ background: currentSlideData.bgGradient }}
          >
            <div className="absolute top-4 left-6 text-sm font-bold text-white/80">
              FDC Compass
            </div>
            <div className="absolute top-4 right-6 text-xs px-2 py-1 bg-white/15 rounded-full text-white/90">
              {currentSlideData.section}
            </div>
            <div className="absolute bottom-4 right-6 text-sm text-white/60">
              {currentSlide + 1} / {SALES_DECK_SLIDES.length}
            </div>

            <div className="p-8 md:p-12 lg:p-16 h-full flex flex-col justify-center">
              <h1 className="text-2xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-3 leading-tight">
                {currentSlideData.title}
              </h1>
              {currentSlideData.subtitle && (
                <h2 className="text-lg md:text-xl lg:text-2xl text-white/90 mb-6">
                  {currentSlideData.subtitle}
                </h2>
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
            </div>
          </div>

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
              onClick={() => setCurrentSlide(i)}
              className={cn(
                "w-3 h-3 rounded-full transition-all shrink-0",
                i === currentSlide
                  ? "bg-primary scale-125"
                  : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
              )}
              title={slide.title}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

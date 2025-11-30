import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Presentation,
  Calendar,
  ClipboardCheck,
  Award,
  Target,
  FileCheck,
  GraduationCap,
  Bell,
  LayoutDashboard,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface Highlight {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  feature: string;
  benefits: string[];
  color: string;
}

const highlights: Highlight[] = [
  {
    id: "dashboard",
    title: "Command Dashboard",
    description: "Your compliance HQ with real-time status, alerts, and quick actions all in one place.",
    icon: <LayoutDashboard className="h-8 w-8" />,
    feature: "Central Hub",
    benefits: ["At-a-glance compliance status", "Quick action buttons", "Upcoming deadlines"],
    color: "from-blue-500/20 to-blue-600/10",
  },
  {
    id: "snapshot",
    title: "Compliance Snapshot",
    description: "Traffic light indicators show exactly where your agency stands across all domains.",
    icon: <Target className="h-8 w-8" />,
    feature: "Self-Assessment",
    benefits: ["Visual traffic light system", "Domain-by-domain breakdown", "Track improvement over time"],
    color: "from-green-500/20 to-green-600/10",
  },
  {
    id: "site-prep",
    title: "Site Prep Checklist",
    description: "Comprehensive checklist organized by DODD's 5 domains to prepare for your survey.",
    icon: <ClipboardCheck className="h-8 w-8" />,
    feature: "Survey Readiness",
    benefits: ["Task assignment", "Progress tracking", "PDF export for teams"],
    color: "from-amber-500/20 to-amber-600/10",
  },
  {
    id: "calendar",
    title: "Compliance Calendar",
    description: "Never miss a deadline with automated reminders and color-coded events.",
    icon: <Calendar className="h-8 w-8" />,
    feature: "Deadline Management",
    benefits: ["Automated reminders", "Color-coded by type", "Integration with dashboard"],
    color: "from-purple-500/20 to-purple-600/10",
  },
  {
    id: "certifications",
    title: "Certification Tracker",
    description: "Track all staff certifications, get expiration alerts, and maintain compliance.",
    icon: <Award className="h-8 w-8" />,
    feature: "Staff Compliance",
    benefits: ["Expiration warnings", "Bulk management", "Custom certification types"],
    color: "from-rose-500/20 to-rose-600/10",
  },
  {
    id: "training",
    title: "Training Management",
    description: "Monitor staff training completion and access on-demand video resources.",
    icon: <GraduationCap className="h-8 w-8" />,
    feature: "Staff Development",
    benefits: ["Training tracking", "Video library access", "Completion reports"],
    color: "from-cyan-500/20 to-cyan-600/10",
  },
  {
    id: "poc",
    title: "POC Helper",
    description: "Create professional Plans of Correction with templates and AI assistance.",
    icon: <FileCheck className="h-8 w-8" />,
    feature: "Citation Response",
    benefits: ["Professional templates", "Root cause analysis", "Export for submission"],
    color: "from-indigo-500/20 to-indigo-600/10",
  },
  {
    id: "alerts",
    title: "Smart Notifications",
    description: "Stay informed with intelligent alerts for certifications, deadlines, and updates.",
    icon: <Bell className="h-8 w-8" />,
    feature: "Proactive Alerts",
    benefits: ["Email notifications", "Customizable timing", "DODD update alerts"],
    color: "from-orange-500/20 to-orange-600/10",
  },
];

const SLIDE_DURATION = 5000; // 5 seconds per slide

interface DemoHighlightsReelProps {
  className?: string;
}

export function DemoHighlightsReel({ className }: DemoHighlightsReelProps) {
  const [open, setOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const slide = highlights[currentSlide];

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % highlights.length);
    setProgress(0);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + highlights.length) % highlights.length);
    setProgress(0);
  }, []);

  // Auto-advance slides
  useEffect(() => {
    if (!open || !isPlaying) return;

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          nextSlide();
          return 0;
        }
        return prev + (100 / (SLIDE_DURATION / 100));
      });
    }, 100);

    return () => clearInterval(progressInterval);
  }, [open, isPlaying, nextSlide]);

  // Reset when dialog opens
  useEffect(() => {
    if (open) {
      setCurrentSlide(0);
      setProgress(0);
      setIsPlaying(true);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <Presentation className="h-4 w-4 mr-2" />
          Feature Highlights
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg p-0 overflow-hidden">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle className="flex items-center gap-2">
            <Presentation className="h-5 w-5 text-primary" />
            Platform Highlights
          </DialogTitle>
        </DialogHeader>

        <div className="relative">
          {/* Progress bar */}
          <Progress value={progress} className="h-1 rounded-none" />

          {/* Slide content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="p-6"
            >
              {/* Header */}
              <div className={cn(
                "rounded-xl p-4 mb-4 bg-gradient-to-br",
                slide.color
              )}>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-background/80">
                    {slide.icon}
                  </div>
                  <div>
                    <Badge variant="outline" className="mb-1">{slide.feature}</Badge>
                    <h3 className="text-lg font-semibold">{slide.title}</h3>
                  </div>
                </div>
              </div>

              {/* Description */}
              <p className="text-muted-foreground mb-4">
                {slide.description}
              </p>

              {/* Benefits */}
              <div className="space-y-2">
                <p className="text-sm font-medium">Key Benefits:</p>
                <ul className="space-y-1.5">
                  {slide.benefits.map((benefit, idx) => (
                    <motion.li
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-center gap-2 text-sm"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {benefit}
                    </motion.li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Controls */}
          <div className="border-t p-4">
            <div className="flex items-center justify-between">
              {/* Slide indicators */}
              <div className="flex gap-1.5">
                {highlights.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setCurrentSlide(idx);
                      setProgress(0);
                    }}
                    className={cn(
                      "h-2 rounded-full transition-all",
                      idx === currentSlide
                        ? "w-6 bg-primary"
                        : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                    )}
                  />
                ))}
              </div>

              {/* Playback controls */}
              <div className="flex items-center gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8"
                  onClick={prevSlide}
                >
                  <SkipBack className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8"
                  onClick={() => setIsPlaying(!isPlaying)}
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8"
                  onClick={nextSlide}
                >
                  <SkipForward className="h-4 w-4" />
                </Button>
              </div>

              {/* Slide counter */}
              <span className="text-sm text-muted-foreground">
                {currentSlide + 1} / {highlights.length}
              </span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

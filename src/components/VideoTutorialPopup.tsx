import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { X, Play, Volume2, VolumeX, Maximize2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TutorialVideo {
  id: string;
  title: string;
  description: string;
  youtubeId: string;
  duration: string;
  feature: string;
}

// Feature-specific tutorial videos
// VIDEO CONTENT OUTLINES (suggested content for each tutorial):
//
// 1. SNAPSHOT (2-3 min)
//    - Intro: What is the Compliance Snapshot & why it matters
//    - Demo: Click through each domain tab (Rights, Health & Safety, etc.)
//    - Demo: Show traffic light rating system (Green/Yellow/Red)
//    - Demo: Complete a sample assessment
//    - Show: Results page with scores and recommendations
//    - Call-to-action: Start your own snapshot
//
// 2. DASHBOARD (2 min)
//    - Intro: Your compliance command center
//    - Tour: Key metrics cards (Snapshot score, Site Prep progress)
//    - Tour: Quick actions panel
//    - Tour: Upcoming deadlines widget
//    - Tip: Customize your dashboard view
//
// 3. CALENDAR (2 min)
//    - Intro: Never miss a compliance deadline
//    - Demo: Add a new event (training, review, certification expiry)
//    - Demo: Set reminders and recurring events
//    - Demo: Filter by event type
//    - Tip: Sync with your phone calendar
//
// 4. SITE PREP (3 min)
//    - Intro: Preparing for your DODD survey visit
//    - Demo: Walk through checklist categories
//    - Demo: Mark items complete with notes
//    - Demo: Assign tasks to team members
//    - Demo: Export PDF checklist for printing
//    - Tip: Start prep 60 days before your visit
//
// 5. TRAINING (2-3 min)
//    - Intro: Track all staff training in one place
//    - Demo: View training matrix grid
//    - Demo: Log completed training with dates
//    - Demo: Set expiration alerts
//    - Demo: Generate training reports
//    - Tip: Bulk import from spreadsheet
//
// 6. CERTIFICATIONS (2 min)
//    - Intro: Manage staff certifications & renewals
//    - Demo: Add staff member and certifications
//    - Demo: Expiration countdown feature
//    - Demo: Set up renewal alerts
//    - Demo: Generate staff ID badges
//
// 7. I WILL GOALS (1-2 min)
//    - Intro: The I WILL framework for leadership commitments
//    - Demo: Create a new "I WILL" goal
//    - Demo: Add accountability partners
//    - Demo: Track progress and updates
//    - Tip: Share goals with your team

// TODO: Replace these placeholder YouTube IDs with your actual training video IDs
// Format: The ID is the part after "v=" in YouTube URLs (e.g., https://youtube.com/watch?v=YOUR_VIDEO_ID)
export const tutorialVideos: Record<string, TutorialVideo> = {
  snapshot: {
    id: "snapshot",
    title: "How to Use Compliance Snapshot",
    description: "Learn how to complete a quick 5-minute self-assessment of your agency's compliance status.",
    youtubeId: "REPLACE_WITH_SNAPSHOT_VIDEO_ID", // Replace with actual video ID
    duration: "2:30",
    feature: "Compliance Snapshot"
  },
  dashboard: {
    id: "dashboard",
    title: "Navigating Your Dashboard",
    description: "See how to use your Command Dashboard to monitor compliance at a glance.",
    youtubeId: "REPLACE_WITH_DASHBOARD_VIDEO_ID", // Replace with actual video ID
    duration: "1:45",
    feature: "Dashboard"
  },
  calendar: {
    id: "calendar",
    title: "Using the Compliance Calendar",
    description: "Never miss a deadline with automated reminders and event tracking.",
    youtubeId: "REPLACE_WITH_CALENDAR_VIDEO_ID", // Replace with actual video ID
    duration: "2:00",
    feature: "Calendar"
  },
  "site-prep": {
    id: "site-prep",
    title: "Site Visit Preparation",
    description: "Get ready for your DODD survey with our comprehensive checklist.",
    youtubeId: "REPLACE_WITH_SITEPREP_VIDEO_ID", // Replace with actual video ID
    duration: "3:15",
    feature: "Site Prep"
  },
  training: {
    id: "training",
    title: "Training Matrix Overview",
    description: "Track staff training requirements and completion status.",
    youtubeId: "REPLACE_WITH_TRAINING_VIDEO_ID", // Replace with actual video ID
    duration: "2:45",
    feature: "Training"
  },
  certifications: {
    id: "certifications",
    title: "Managing Certifications",
    description: "Keep track of staff certifications and get expiration alerts.",
    youtubeId: "REPLACE_WITH_CERTIFICATIONS_VIDEO_ID", // Replace with actual video ID
    duration: "2:15",
    feature: "Certifications"
  },
  iwill: {
    id: "iwill",
    title: "I WILL Goals System",
    description: "Set and track leadership commitments with accountability partners.",
    youtubeId: "REPLACE_WITH_IWILL_VIDEO_ID", // Replace with actual video ID
    duration: "1:30",
    feature: "I WILL Goals"
  }
};

interface VideoTutorialPopupProps {
  videoId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function VideoTutorialPopup({ videoId, open, onOpenChange }: VideoTutorialPopupProps) {
  const video = tutorialVideos[videoId];
  const [isMuted, setIsMuted] = useState(false);

  if (!video) return null;

  const embedUrl = `https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&mute=${isMuted ? 1 : 0}&rel=0&modestbranding=1`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[720px] p-0 overflow-hidden bg-background">
        <DialogHeader className="p-4 pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                {video.duration}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {video.feature}
              </Badge>
            </div>
          </div>
          <DialogTitle className="text-lg">{video.title}</DialogTitle>
          <DialogDescription className="text-sm">
            {video.description}
          </DialogDescription>
        </DialogHeader>
        
        <div className="relative w-full aspect-video bg-muted">
          <iframe
            src={embedUrl}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0"
          />
        </div>

        <div className="p-3 flex items-center justify-between border-t bg-muted/30">
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMuted(!isMuted)}
              className="gap-1.5"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {isMuted ? "Unmute" : "Mute"}
            </Button>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Close Tutorial
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Button to trigger video tutorial
interface WatchTutorialButtonProps {
  videoId: string;
  variant?: "default" | "outline" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}

export function WatchTutorialButton({ 
  videoId, 
  variant = "outline", 
  size = "sm",
  className 
}: WatchTutorialButtonProps) {
  const [open, setOpen] = useState(false);
  const video = tutorialVideos[videoId];

  if (!video) return null;

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setOpen(true)}
        className={cn("gap-1.5", className)}
      >
        <Play className="h-3.5 w-3.5" />
        Watch Tutorial
      </Button>
      <VideoTutorialPopup videoId={videoId} open={open} onOpenChange={setOpen} />
    </>
  );
}

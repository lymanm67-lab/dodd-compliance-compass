import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Star, MessageSquare, Send, X } from "lucide-react";
import { toast } from "sonner";
import { useDemoAnalytics } from "@/hooks/useDemoAnalytics";
import { cn } from "@/lib/utils";

interface DemoFeedbackFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit?: () => void;
}

const FEEDBACK_QUESTIONS = [
  "How easy was it to understand the platform's features?",
  "How likely are you to recommend this to other agencies?",
];

export function DemoFeedbackForm({ open, onOpenChange, onSubmit }: DemoFeedbackFormProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [mostUsefulFeature, setMostUsefulFeature] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { trackFeedbackSubmission, summary } = useDemoAnalytics();

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error("Please provide a rating");
      return;
    }

    setSubmitting(true);
    
    // Track the feedback
    trackFeedbackSubmission(rating, feedback);

    // Simulate submission delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    toast.success("Thank you for your feedback!");
    setSubmitting(false);
    onOpenChange(false);
    onSubmit?.();

    // Reset form
    setRating(0);
    setFeedback("");
    setMostUsefulFeature("");
  };

  const handleSkip = () => {
    onOpenChange(false);
    onSubmit?.();
  };

  const features = [
    "Compliance Calendar",
    "Site Prep Checklist",
    "Certification Tracker",
    "Compliance Snapshot",
    "POC Helper",
    "DODD Updates",
    "Training Library",
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            How was your demo experience?
          </DialogTitle>
          <DialogDescription>
            Your feedback helps us improve the platform for Ohio DODD agencies.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Star Rating */}
          <div className="space-y-2">
            <Label>Overall Experience</Label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="p-1 transition-transform hover:scale-110"
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  onClick={() => setRating(star)}
                >
                  <Star
                    className={cn(
                      "h-8 w-8 transition-colors",
                      (hoveredRating || rating) >= star
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted-foreground/30"
                    )}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm text-muted-foreground">
                {rating > 0 && (
                  <>
                    {rating === 1 && "Needs improvement"}
                    {rating === 2 && "Fair"}
                    {rating === 3 && "Good"}
                    {rating === 4 && "Very good"}
                    {rating === 5 && "Excellent!"}
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Most Useful Feature */}
          <div className="space-y-2">
            <Label>Which feature did you find most useful?</Label>
            <div className="flex flex-wrap gap-2">
              {features.map((feature) => (
                <Button
                  key={feature}
                  type="button"
                  size="sm"
                  variant={mostUsefulFeature === feature ? "default" : "outline"}
                  onClick={() => setMostUsefulFeature(feature)}
                  className="text-xs"
                >
                  {feature}
                </Button>
              ))}
            </div>
          </div>

          {/* Session Stats */}
          {summary && summary.featuresVisited.length > 0 && (
            <div className="rounded-lg bg-muted/50 p-3 text-sm">
              <p className="font-medium text-muted-foreground">Your Demo Session</p>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span>{summary.featuresVisited.length} features explored</span>
                <span>{Math.floor(summary.timeSpentSeconds / 60)} min spent</span>
                {summary.scenariosExplored.length > 0 && (
                  <span>{summary.scenariosExplored.length} scenarios tried</span>
                )}
              </div>
            </div>
          )}

          {/* Feedback Text */}
          <div className="space-y-2">
            <Label htmlFor="feedback">Additional Comments (optional)</Label>
            <Textarea
              id="feedback"
              placeholder="Tell us what you liked, what could be improved, or any questions you have..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={3}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              variant="ghost"
              className="flex-1"
              onClick={handleSkip}
            >
              <X className="mr-2 h-4 w-4" />
              Skip
            </Button>
            <Button
              className="flex-1"
              onClick={handleSubmit}
              disabled={submitting || rating === 0}
            >
              <Send className="mr-2 h-4 w-4" />
              {submitting ? "Submitting..." : "Submit Feedback"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

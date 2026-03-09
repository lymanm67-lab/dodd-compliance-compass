import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Star, Heart, X } from "lucide-react";
import { toast } from "sonner";

const REVIEW_KEY = "focusos_review_prompted";
const POSITIVE_ACTIONS_KEY = "focusos_positive_actions";
const REQUIRED_POSITIVE_ACTIONS = 3;

export function useRateReviewTracker() {
  const trackPositiveAction = useCallback(() => {
    const prompted = localStorage.getItem(REVIEW_KEY);
    if (prompted) return;
    const count = parseInt(localStorage.getItem(POSITIVE_ACTIONS_KEY) || "0", 10);
    localStorage.setItem(POSITIVE_ACTIONS_KEY, String(count + 1));
  }, []);

  return { trackPositiveAction };
}

export function RateReviewPrompt() {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);

  useEffect(() => {
    const prompted = localStorage.getItem(REVIEW_KEY);
    if (prompted) return;

    const check = () => {
      const count = parseInt(localStorage.getItem(POSITIVE_ACTIONS_KEY) || "0", 10);
      if (count >= REQUIRED_POSITIVE_ACTIONS) setOpen(true);
    };

    const interval = setInterval(check, 15000);
    check();
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = () => {
    localStorage.setItem(REVIEW_KEY, "true");
    if (rating >= 4) {
      toast.success("Thank you! Your feedback means a lot to us. ❤️");
    } else {
      toast.info("Thank you for your feedback. We'll work to improve your experience.");
    }
    setOpen(false);
  };

  const handleDismiss = () => {
    localStorage.setItem(REVIEW_KEY, "true");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleDismiss(); }}>
      <DialogContent className="sm:max-w-xs" aria-describedby="rate-desc">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-center justify-center">
            <Heart className="h-5 w-5 text-destructive" aria-hidden="true" />
            Enjoying FocusOS?
          </DialogTitle>
          <DialogDescription id="rate-desc" className="text-center">
            Your rating helps us improve and helps other providers find FocusOS.
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-center gap-2 py-4" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredStar(star)}
              onMouseLeave={() => setHoveredStar(0)}
              className="p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              role="radio"
              aria-checked={rating === star}
            >
              <Star
                className={`h-8 w-8 transition-colors ${
                  star <= (hoveredStar || rating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-muted-foreground"
                }`}
              />
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <Button variant="ghost" className="flex-1" onClick={handleDismiss}>
            Maybe Later
          </Button>
          <Button className="flex-1" onClick={handleSubmit} disabled={rating === 0}>
            Submit
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

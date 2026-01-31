import { useState, useEffect } from "react";
import { Calendar, Clock } from "lucide-react";
import { format } from "date-fns";

export function DateTimeDisplay() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center justify-center gap-4 py-2 px-4 text-sm text-muted-foreground border-b border-border/50 bg-muted/30">
      <div className="flex items-center gap-1.5">
        <Calendar className="w-3.5 h-3.5" />
        <span>{format(currentTime, "EEEE, MMMM d, yyyy")}</span>
      </div>
      <div className="hidden sm:flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5" />
        <span>{format(currentTime, "h:mm a")}</span>
      </div>
    </div>
  );
}

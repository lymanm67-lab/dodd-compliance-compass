import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import AdvancedScheduler from "@/components/scheduling/AdvancedScheduler";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { Button } from "@/components/ui/button";

export default function SchedulingPage() {
  return (
    <div className="container mx-auto py-6 px-4 space-y-6">
      <DemoDataBadge className="mb-4" />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Advanced Scheduling</h1>
          <p className="text-muted-foreground mt-1">
            Drag-and-drop shifts, apply templates, and use AI to auto-fill open positions
          </p>
        </div>
        <Button asChild>
          <Link to="/match">
            <Sparkles className="h-4 w-4" />
            Open AI Caregiver Matcher
          </Link>
        </Button>
      </div>
      <AdvancedScheduler />
    </div>
  );
}

import AdvancedScheduler from "@/components/scheduling/AdvancedScheduler";

export default function SchedulingPage() {
  return (
    <div className="container mx-auto py-6 px-4 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Advanced Scheduling</h1>
        <p className="text-muted-foreground mt-1">
          Drag-and-drop shifts, apply templates, and use AI to auto-fill open positions
        </p>
      </div>
      <AdvancedScheduler />
    </div>
  );
}

import DemoPlayer from "@/components/demos/DemoPlayer";
import { schedulerDemoSteps } from "@/data/roleDemoSteps";

export default function SchedulerDemoPage() {
  return (
    <DemoPlayer
      steps={schedulerDemoSteps}
      title="A Day as the Scheduler / Ops Manager"
      badgeLabel="Cinematic Demo · Scheduler"
      metaTitle="A Day in the Life of a Scheduler | FocusOS Demo"
      metaDescription="Cinematic 10-step walkthrough of a Scheduler / Operations Manager's day on FocusOS — coverage, AI caregiver matching, EVV monitoring, and overtime control."
    />
  );
}

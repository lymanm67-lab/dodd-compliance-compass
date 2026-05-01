import DemoPlayer from "@/components/demos/DemoPlayer";
import { hiringLifecycleSteps } from "@/data/hiringLifecycleSteps";

export default function HiringLifecycleDemoPage() {
  return (
    <DemoPlayer
      steps={hiringLifecycleSteps}
      title="The Hiring Lifecycle on FocusOS"
      badgeLabel="Hiring Demo · Need to Retention"
      metaTitle="Hiring Lifecycle Demo — DSP Recruiting on FocusOS"
      metaDescription="Watch Sarah run a complete DSP hiring cycle on FocusOS — from need identification through onboarding, training, first shift, and 30-day retention."
    />
  );
}

import DemoPlayer from "@/components/demos/DemoPlayer";
import { howToUseFocusOSSteps } from "@/data/howToUseFocusOSSteps";

export default function HowToUseFocusOSDemoPage() {
  return (
    <DemoPlayer
      steps={howToUseFocusOSSteps}
      title="How to Effectively Use FocusOS"
      badgeLabel="Power-User Tour · Sarah's Workflow"
      metaTitle="How to Use FocusOS Daily — Power-User Tour | FocusOS Demo"
      metaDescription="A 10-step cinematic tour of every key feature DODD agency owners use daily on FocusOS — from sign-in to analytics, narrated by Sarah."
    />
  );
}

import DemoPlayer from "@/components/demos/DemoPlayer";
import { nmtDriverDemoSteps } from "@/data/roleDemoSteps";

export default function NMTDriverDemoPage() {
  return (
    <DemoPlayer
      steps={nmtDriverDemoSteps}
      title="A Day Driving N-M-T"
      badgeLabel="Cinematic Demo · NMT Driver"
      metaTitle="A Day in the Life of an NMT Driver | FocusOS Demo"
      metaDescription="Cinematic 10-step walkthrough of a Non-Medical Transportation driver's day on FocusOS — pre-trip inspection, route optimization, EVV, and end-of-shift trip sheet."
    />
  );
}

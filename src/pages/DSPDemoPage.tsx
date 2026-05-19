import DemoPlayer from "@/components/demos/DemoPlayer";
import { dspDemoSteps } from "@/data/roleDemoSteps";

export default function DSPDemoPage() {
  return (
    <DemoPlayer
      steps={dspDemoSteps}
      title="A Day as a Direct Support Professional"
      badgeLabel="Cinematic Demo · DSP"
      metaTitle="A Day in the Life of a DSP | FocusOS Demo"
      metaDescription="Cinematic 10-step walkthrough of a Direct Support Professional's day on FocusOS — EVV, MAR, ISP goals, and end-of-shift documentation."
    />
  );
}

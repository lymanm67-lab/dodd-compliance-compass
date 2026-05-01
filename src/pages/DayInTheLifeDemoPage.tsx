import DemoPlayer from "@/components/demos/DemoPlayer";
import { dayInTheLifeSteps } from "@/data/dayInTheLifeSteps";

export default function DayInTheLifeDemoPage() {
  return (
    <DemoPlayer
      steps={dayInTheLifeSteps}
      title="A Day in the Life of a DODD Agency Owner"
      badgeLabel="Cinematic Demo · Sarah's Day"
      metaTitle="A Day in the Life of a DODD Agency Owner | FocusOS Demo"
      metaDescription="Cinematic 10-step walkthrough of how Sarah, a DODD agency owner, runs her day on FocusOS — from morning compliance to end-of-day wrap-up."
    />
  );
}

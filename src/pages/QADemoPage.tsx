import DemoPlayer from "@/components/demos/DemoPlayer";
import { qaDemoSteps } from "@/data/roleDemoSteps";

export default function QADemoPage() {
  return (
    <DemoPlayer
      steps={qaDemoSteps}
      title="A Day as the QA / Compliance Lead"
      badgeLabel="Cinematic Demo · QA Lead"
      metaTitle="A Day in the Life of a QA / Compliance Lead | FocusOS Demo"
      metaDescription="Cinematic 10-step walkthrough of a QA / Compliance Lead's day on FocusOS — MUI investigations, training audits, EVV review, and mock audits."
    />
  );
}

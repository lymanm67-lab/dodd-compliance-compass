import DemoPlayer from "@/components/demos/DemoPlayer";
import { qidpDemoSteps } from "@/data/roleDemoSteps";

export default function QIDPDemoPage() {
  return (
    <DemoPlayer
      steps={qidpDemoSteps}
      title="A Day as a QIDP"
      badgeLabel="Cinematic Demo · QIDP / Service Coordinator"
      metaTitle="A Day in the Life of a QIDP | FocusOS Demo"
      metaDescription="Cinematic 10-step walkthrough of a QIDP / Service Coordinator's day on FocusOS — ISP reviews, team meetings, county board updates, and OTS tracking."
    />
  );
}

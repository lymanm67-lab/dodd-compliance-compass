import DemoPlayer from "@/components/demos/DemoPlayer";
import { billingDemoSteps } from "@/data/roleDemoSteps";

export default function BillingDemoPage() {
  return (
    <DemoPlayer
      steps={billingDemoSteps}
      title="A Day as the Billing Specialist"
      badgeLabel="Cinematic Demo · Billing / Revenue"
      metaTitle="A Day in the Life of a Billing Specialist | FocusOS Demo"
      metaDescription="Cinematic 10-step walkthrough of a Billing / Revenue Specialist's day on FocusOS — 837P submission, denial prevention, MCO follow-up, and payroll sync."
    />
  );
}

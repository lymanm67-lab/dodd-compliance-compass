import { Award, Download } from "lucide-react";
import { HubTabs } from "@/components/hubs/HubTabs";

/**
 * Achievements hub: certifications you earn + resources you take with you.
 */
export default function CredentialsHubPage() {
  return (
    <HubTabs
      title="Credentials"
      description="Things you earn and things you take with you. Track certifications and download branded resources."
      icon={Award}
      iconAccent="text-yellow-500"
      seoTitle="Credentials — Certifications & Resources | FocusOS"
      seoDescription="Track DSP and provider certifications, download branded templates and resources."
      seoUrl="/credentials"
      tabs={[
        {
          value: "certifications",
          label: "Certifications",
          icon: Award,
          loader: () => import("./CertificationTrackerPage"),
        },
        {
          value: "resources",
          label: "Resources",
          icon: Download,
          loader: () => import("./ResourcesPage"),
        },
      ]}
    />
  );
}

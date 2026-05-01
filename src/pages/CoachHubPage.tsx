import { Award, Users } from "lucide-react";
import { HubTabs } from "@/components/hubs/HubTabs";

/**
 * Live coaching hub: 1:1 + group sessions. Both are scheduled Zoom flows.
 */
export default function CoachHubPage() {
  return (
    <HubTabs
      title="Coach"
      description="Live human help. Book a 1:1 session or join a group cohort — same booking flow, different format."
      icon={Award}
      iconAccent="text-amber-500"
      badge="Live · Zoom"
      seoTitle="Coaching — 1:1 & Group Sessions | FocusOS"
      seoDescription="Book live coaching with FocusOS experts: 1:1 deep dives or group cohorts via Zoom."
      seoUrl="/coach"
      tabs={[
        {
          value: "one-on-one",
          label: "1:1 Coaching",
          icon: Award,
          loader: () => import("./CoachingPortalPage"),
        },
        {
          value: "group",
          label: "Group Coaching",
          icon: Users,
          loader: () => import("./GroupCoachingPage"),
        },
      ]}
    />
  );
}

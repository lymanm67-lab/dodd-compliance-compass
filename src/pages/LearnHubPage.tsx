import { GraduationCap, PlayCircle, Rocket, Film, BookOpen } from "lucide-react";
import { HubTabs } from "@/components/hubs/HubTabs";

/**
 * Self-serve "Learn" hub: walkthroughs, training, onboarding, cinematic demos, knowledge.
 * All async, "teach myself" content unified under tabs.
 */
export default function LearnHubPage() {
  return (
    <HubTabs
      title="Learn"
      description="Self-serve learning. Walkthroughs, training, demos, and the knowledge base — all in one place."
      icon={GraduationCap}
      iconAccent="text-violet-500"
      badge="Self-serve"
      seoTitle="Learn — Walkthroughs, Training & Demos | FocusOS"
      seoDescription="Self-serve learning hub: role walkthroughs, training courses, onboarding, cinematic demos, and waiver knowledge."
      seoUrl="/learn"
      tabs={[
        {
          value: "walkthroughs",
          label: "Walkthroughs",
          icon: GraduationCap,
          loader: () => import("./RoleWalkthroughsHubPage"),
        },
        {
          value: "training",
          label: "Training",
          icon: GraduationCap,
          loader: () => import("./TrainingCoursesPage"),
        },
        {
          value: "onboarding",
          label: "Onboarding",
          icon: Rocket,
          loader: () => import("./DemoTrainingPage"),
        },
        {
          value: "demos",
          label: "Cinematic Demos",
          icon: Film,
          loader: () => import("./DemosPage").catch(() => import("./RoleWalkthroughsHubPage")),
        },
        {
          value: "knowledge",
          label: "Knowledge",
          icon: BookOpen,
          loader: () => import("./WaiverLevelsPage").catch(() => import("./RoleWalkthroughsHubPage")),
        },
      ]}
    />
  );
}

import { GuidedTour, type TourStep } from "@/components/GuidedTour";

const dashboardTourSteps: TourStep[] = [
  {
    target: "[data-tour='command-center']",
    title: "Your Command Center",
    description: "This is your home base. See compliance alerts, upcoming deadlines, and quick actions all in one place.",
    position: "bottom",
  },
  {
    target: "[data-tour='quick-actions']",
    title: "Quick Actions",
    description: "Access your most-used tools instantly — billing, compliance, HR, and more — with a single click.",
    position: "bottom",
  },
  {
    target: "[data-tour='search-trigger']",
    title: "Search Anything (⌘K)",
    description: "Press ⌘K or click here to instantly find any page, tool, or action across the entire platform.",
    position: "bottom",
  },
];

export function DashboardTour() {
  return (
    <GuidedTour
      steps={dashboardTourSteps}
      tourId="dashboard-intro"
      autoStart
    />
  );
}

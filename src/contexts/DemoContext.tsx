import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface DemoData {
  commitments: {
    id: string;
    intent: string;
    why: string;
    implement: string;
    learn: string;
    launch: string;
    progress: number;
    status: string;
    target_date: string;
    created_at: string;
  }[];
  events: {
    id: string;
    title: string;
    description: string;
    event_type: string;
    event_date: string;
    status: string;
  }[];
  partners: {
    id: string;
    partner_name: string;
    partner_email: string;
    status: string;
    commitment_id: string;
  }[];
  certifications: {
    name: string;
    staff_name: string;
    expiration_date: string;
    status: string;
  }[];
}

interface DemoContextType {
  isDemoMode: boolean;
  toggleDemoMode: () => void;
  demoData: DemoData;
}

const demoData: DemoData = {
  commitments: [
    {
      id: "demo-1",
      intent: "Complete DSP Core Competency Training for all new hires within 30 days",
      why: "Ensures staff are properly trained and compliant with DODD requirements before working independently",
      implement: "Schedule weekly training sessions, assign mentor for each new hire, track completion in certification tracker",
      learn: "Review OhioISP training modules, download competency checklists, schedule observation assessments",
      launch: "Starting Monday with orientation schedule",
      progress: 65,
      status: "active",
      target_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "demo-2",
      intent: "Update all Individual Service Plans (ISPs) before annual review deadline",
      why: "ISPs are required to be current for compliance reviews and to ensure quality person-centered care",
      implement: "Create ISP update calendar, assign staff leads for each individual, schedule team meetings",
      learn: "Review OhioISP guidelines, attend ISP writing workshop next week",
      launch: "Begin with 5 ISPs due this month",
      progress: 40,
      status: "active",
      target_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "demo-3",
      intent: "Implement fire drill documentation system across all locations",
      why: "Proper documentation prevents citations and ensures safety protocols are followed",
      implement: "Create digital drill log, train staff on documentation, set monthly reminders",
      learn: "Review fire safety requirements, order emergency equipment",
      launch: "Pilot at main location this week",
      progress: 100,
      status: "completed",
      target_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ],
  events: [
    {
      id: "event-1",
      title: "DODD Annual Site Review",
      description: "Scheduled compliance review - ensure all documentation is current",
      event_type: "review",
      event_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-2",
      title: "CPR Certification Renewal - Staff Team A",
      description: "5 staff members need renewal before expiration",
      event_type: "certification",
      event_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-3",
      title: "Quarterly ISP Reviews Due",
      description: "Complete quarterly progress notes for all individuals",
      event_type: "deadline",
      event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-4",
      title: "Fire Drill - Main Location",
      description: "Monthly fire drill and documentation",
      event_type: "drill",
      event_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-5",
      title: "Background Check Renewal - John Smith",
      description: "BCI/FBI renewal required",
      event_type: "certification",
      event_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
  ],
  partners: [
    {
      id: "partner-1",
      partner_name: "Sarah Johnson",
      partner_email: "sarah.johnson@example.com",
      status: "active",
      commitment_id: "demo-1",
    },
    {
      id: "partner-2",
      partner_name: "Mike Williams",
      partner_email: "mike.williams@example.com",
      status: "active",
      commitment_id: "demo-2",
    },
  ],
  certifications: [
    { name: "First Aid/CPR", staff_name: "Emma Davis", expiration_date: "2025-12-15", status: "valid" },
    { name: "Medication Administration", staff_name: "James Wilson", expiration_date: "2025-12-01", status: "expiring" },
    { name: "DSP Core Competency", staff_name: "Maria Garcia", expiration_date: "2026-03-20", status: "valid" },
    { name: "Background Check (BCI)", staff_name: "Robert Taylor", expiration_date: "2025-11-30", status: "urgent" },
    { name: "Rights & Dignity", staff_name: "Lisa Brown", expiration_date: "2026-01-15", status: "valid" },
  ],
};

const DemoContext = createContext<DemoContextType | undefined>(undefined);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [isDemoMode, setIsDemoMode] = useState(() => {
    return localStorage.getItem("demo-mode") === "true";
  });

  useEffect(() => {
    localStorage.setItem("demo-mode", isDemoMode.toString());
  }, [isDemoMode]);

  const toggleDemoMode = () => setIsDemoMode((prev) => !prev);

  return (
    <DemoContext.Provider value={{ isDemoMode, toggleDemoMode, demoData }}>
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error("useDemo must be used within a DemoProvider");
  }
  return context;
}

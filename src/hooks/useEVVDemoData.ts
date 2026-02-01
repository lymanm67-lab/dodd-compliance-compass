import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

const DEMO_CLIENTS = [
  {
    first_name: "Maria",
    last_name: "Johnson",
    date_of_birth: "1985-03-15",
    medicaid_id: "DEMO-MCD-001",
    address: "123 Oak Street",
    city: "Columbus",
    state: "OH",
    zip_code: "43215",
    phone: "(614) 555-0101",
    emergency_contact_name: "Robert Johnson",
    emergency_contact_phone: "(614) 555-0102",
    service_coordinator: "Sarah Williams",
    status: "active",
    notes: "Prefers morning visits. Allergic to latex.",
  },
  {
    first_name: "James",
    last_name: "Williams",
    date_of_birth: "1972-08-22",
    medicaid_id: "DEMO-MCD-002",
    address: "456 Maple Avenue",
    city: "Cleveland",
    state: "OH",
    zip_code: "44114",
    phone: "(216) 555-0201",
    emergency_contact_name: "Linda Williams",
    emergency_contact_phone: "(216) 555-0202",
    service_coordinator: "Michael Brown",
    status: "active",
    notes: "Requires mobility assistance. Uses wheelchair.",
  },
  {
    first_name: "Patricia",
    last_name: "Davis",
    date_of_birth: "1990-11-30",
    medicaid_id: "DEMO-MCD-003",
    address: "789 Pine Road",
    city: "Cincinnati",
    state: "OH",
    zip_code: "45202",
    phone: "(513) 555-0301",
    emergency_contact_name: "Thomas Davis",
    emergency_contact_phone: "(513) 555-0302",
    service_coordinator: "Jennifer Lee",
    status: "active",
    notes: "Non-verbal communication. Uses communication device.",
  },
  {
    first_name: "Michael",
    last_name: "Anderson",
    date_of_birth: "1968-05-18",
    medicaid_id: "DEMO-MCD-004",
    address: "321 Elm Street",
    city: "Toledo",
    state: "OH",
    zip_code: "43604",
    phone: "(419) 555-0401",
    emergency_contact_name: "Susan Anderson",
    emergency_contact_phone: "(419) 555-0402",
    service_coordinator: "David Martinez",
    status: "active",
    notes: "Diabetic. Medication reminders needed.",
  },
  {
    first_name: "Jennifer",
    last_name: "Taylor",
    date_of_birth: "1995-02-14",
    medicaid_id: "DEMO-MCD-005",
    address: "654 Birch Lane",
    city: "Akron",
    state: "OH",
    zip_code: "44308",
    phone: "(330) 555-0501",
    emergency_contact_name: "Mark Taylor",
    emergency_contact_phone: "(330) 555-0502",
    service_coordinator: "Sarah Williams",
    status: "active",
    notes: "Enjoys art activities. Goals include community integration.",
  },
];

const DEMO_CAREGIVERS = [
  // DD Waiver DSPs
  {
    first_name: "Emily",
    last_name: "Martinez",
    employee_id: "DEMO-EMP-001",
    email: "emily.martinez@demo.com",
    phone: "(614) 555-1001",
    hire_date: "2022-03-15",
    hourly_rate: 16.50,
    certifications: ["CPR", "First Aid", "DODD DSP"],
    status: "active",
  },
  {
    first_name: "David",
    last_name: "Brown",
    employee_id: "DEMO-EMP-002",
    email: "david.brown@demo.com",
    phone: "(614) 555-1002",
    hire_date: "2021-08-01",
    hourly_rate: 18.00,
    certifications: ["CPR", "First Aid", "DODD DSP", "Medication Administration"],
    status: "active",
  },
  {
    first_name: "Sarah",
    last_name: "Wilson",
    employee_id: "DEMO-EMP-003",
    email: "sarah.wilson@demo.com",
    phone: "(216) 555-1003",
    hire_date: "2023-01-10",
    hourly_rate: 15.75,
    certifications: ["CPR", "First Aid", "DODD DSP"],
    status: "active",
  },
  // Home Health Care Staff
  {
    first_name: "Rebecca",
    last_name: "Chen",
    employee_id: "DEMO-EMP-004",
    email: "rebecca.chen@demo.com",
    phone: "(513) 555-1004",
    hire_date: "2020-06-20",
    hourly_rate: 35.00,
    certifications: ["CPR", "First Aid", "RN License", "ACLS", "Wound Care"],
    status: "active",
  },
  {
    first_name: "Marcus",
    last_name: "Thompson",
    employee_id: "DEMO-EMP-005",
    email: "marcus.thompson@demo.com",
    phone: "(419) 555-1005",
    hire_date: "2021-09-15",
    hourly_rate: 28.00,
    certifications: ["CPR", "First Aid", "LPN License", "IV Therapy"],
    status: "active",
  },
  {
    first_name: "Angela",
    last_name: "Rodriguez",
    employee_id: "DEMO-EMP-006",
    email: "angela.rodriguez@demo.com",
    phone: "(330) 555-1006",
    hire_date: "2022-04-10",
    hourly_rate: 18.50,
    certifications: ["CPR", "First Aid", "CNA", "Home Health Aide"],
    status: "active",
  },
  {
    first_name: "Kevin",
    last_name: "Patel",
    employee_id: "DEMO-EMP-007",
    email: "kevin.patel@demo.com",
    phone: "(614) 555-1007",
    hire_date: "2023-02-20",
    hourly_rate: 45.00,
    certifications: ["CPR", "DPT License", "Physical Therapy"],
    status: "active",
  },
];

// Generate visits for the past week
const generateDemoVisits = () => {
  const visits = [];
  // DD Waiver Services
  const ddServiceTypes = [
    "Homemaker/Personal Care", 
    "Adult Day Services", 
    "Residential Habilitation", 
    "Supported Employment"
  ];
  // Home Health Services
  const hhServiceTypes = [
    "G0299 - Skilled Nursing (RN)",
    "G0300 - Skilled Nursing (LPN)",
    "T1019 - Personal Care Services",
    "T1021 - Home Health Aide",
    "97110 - Physical Therapy"
  ];
  const allServiceTypes = [...ddServiceTypes, ...hhServiceTypes];
  const statuses = ["completed", "completed", "completed", "in_progress", "scheduled"];
  const verificationStatuses = ["verified", "verified", "verified", "pending", "pending"];
  
  const today = new Date();
  
  // Generate 20 visits (mix of DD and Home Health)
  for (let i = 0; i < 20; i++) {
    const daysAgo = Math.floor(i / 4);
    const visitDate = new Date(today);
    visitDate.setDate(visitDate.getDate() - daysAgo);
    
    const startHour = 8 + (i % 4) * 2;
    const scheduledStart = new Date(visitDate);
    scheduledStart.setHours(startHour, 0, 0, 0);
    
    // Home health visits are typically shorter (1-2 hours)
    const isHomeHealth = i >= 12;
    const visitDuration = isHomeHealth ? 1 + (i % 2) : 4;
    const scheduledEnd = new Date(scheduledStart);
    scheduledEnd.setHours(startHour + visitDuration, 0, 0, 0);
    
    const status = statuses[i % statuses.length];
    const isCompleted = status === "completed";
    
    const clockInVariance = Math.floor(Math.random() * 10) - 5;
    const clockOutVariance = Math.floor(Math.random() * 15) - 5;
    
    const actualClockIn = isCompleted ? new Date(scheduledStart.getTime() + clockInVariance * 60000) : null;
    const actualClockOut = isCompleted ? new Date(scheduledEnd.getTime() + clockOutVariance * 60000) : null;
    
    // Select service type based on visit index
    const serviceType = isHomeHealth 
      ? hhServiceTypes[(i - 12) % hhServiceTypes.length]
      : ddServiceTypes[i % ddServiceTypes.length];
    
    // Home health tasks vs DD tasks
    const hhTasks = ["Vital signs check", "Wound care", "Medication management", "Patient education", "Documentation"];
    const ddTasks = ["Personal hygiene assistance", "Meal preparation", "Community outing", "Documentation"];
    const tasks = isHomeHealth ? hhTasks : ddTasks;
    
    // Assign appropriate caregiver (indices 0-2 DD, 3-6 Home Health)
    const caregiverIndex = isHomeHealth ? 3 + ((i - 12) % 4) : i % 3;
    
    visits.push({
      service_type: serviceType,
      scheduled_start: scheduledStart.toISOString(),
      scheduled_end: scheduledEnd.toISOString(),
      actual_clock_in: actualClockIn?.toISOString() || null,
      actual_clock_out: actualClockOut?.toISOString() || null,
      clock_in_method: isCompleted ? "gps" : null,
      clock_out_method: isCompleted ? "gps" : null,
      clock_in_latitude: isCompleted ? 39.9612 + (Math.random() * 0.01 - 0.005) : null,
      clock_in_longitude: isCompleted ? -82.9988 + (Math.random() * 0.01 - 0.005) : null,
      clock_out_latitude: isCompleted ? 39.9612 + (Math.random() * 0.01 - 0.005) : null,
      clock_out_longitude: isCompleted ? -82.9988 + (Math.random() * 0.01 - 0.005) : null,
      status,
      verification_status: verificationStatuses[i % verificationStatuses.length],
      billing_status: isCompleted ? "ready" : "pending",
      tasks_completed: isCompleted ? tasks.slice(0, 3 + (i % 2)) : [],
      visit_notes: isCompleted 
        ? isHomeHealth 
          ? `Home health visit completed. Patient stable, vitals within normal limits. Plan of care followed.`
          : `Demo visit completed successfully. Individual was in good spirits and participated in all planned activities.`
        : null,
      client_index: i % DEMO_CLIENTS.length,
      caregiver_index: caregiverIndex,
    });
  }
  
  return visits;
};

export function useEVVDemoData() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoActive, setIsDemoActive] = useState(false);

  const loadDemoData = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to load demo data.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Insert demo clients
      const clientsToInsert = DEMO_CLIENTS.map(client => ({
        ...client,
        user_id: user.id,
        medicaid_id: `demo-${client.medicaid_id}`,
      }));

      const { data: insertedClients, error: clientsError } = await supabase
        .from("evv_clients")
        .insert(clientsToInsert)
        .select("id");

      if (clientsError) throw clientsError;

      // Insert demo caregivers
      const caregiversToInsert = DEMO_CAREGIVERS.map(caregiver => ({
        ...caregiver,
        user_id: user.id,
        employee_id: `demo-${caregiver.employee_id}`,
      }));

      const { data: insertedCaregivers, error: caregiversError } = await supabase
        .from("evv_caregivers")
        .insert(caregiversToInsert)
        .select("id");

      if (caregiversError) throw caregiversError;

      // Generate and insert demo visits
      const demoVisits = generateDemoVisits();
      const visitsToInsert = demoVisits.map(visit => ({
        user_id: user.id,
        client_id: insertedClients?.[visit.client_index]?.id || null,
        caregiver_id: insertedCaregivers?.[visit.caregiver_index]?.id || null,
        service_type: visit.service_type,
        scheduled_start: visit.scheduled_start,
        scheduled_end: visit.scheduled_end,
        actual_clock_in: visit.actual_clock_in,
        actual_clock_out: visit.actual_clock_out,
        clock_in_method: visit.clock_in_method,
        clock_out_method: visit.clock_out_method,
        clock_in_latitude: visit.clock_in_latitude,
        clock_in_longitude: visit.clock_in_longitude,
        clock_out_latitude: visit.clock_out_latitude,
        clock_out_longitude: visit.clock_out_longitude,
        status: visit.status,
        verification_status: visit.verification_status,
        billing_status: visit.billing_status,
        tasks_completed: visit.tasks_completed,
        visit_notes: visit.visit_notes,
      }));

      const { error: visitsError } = await supabase
        .from("evv_visits")
        .insert(visitsToInsert);

      if (visitsError) throw visitsError;

      setIsDemoActive(true);
      toast({
        title: "Demo Data Loaded",
        description: "Sample EVV data (5 clients, 7 staff incl. RN/LPN/PT, 20 visits with DD & Home Health services) has been added.",
      });

      window.location.reload();
    } catch (error) {
      console.error("Error loading demo data:", error);
      toast({
        title: "Error",
        description: "Failed to load demo data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const clearDemoData = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // First, get demo client IDs to delete related visits
      const { data: demoClients } = await supabase
        .from("evv_clients")
        .select("id")
        .eq("user_id", user.id)
        .like("medicaid_id", "demo-%");

      // Get demo caregiver IDs
      const { data: demoCaregivers } = await supabase
        .from("evv_caregivers")
        .select("id")
        .eq("user_id", user.id)
        .like("employee_id", "demo-%");

      // Delete visits associated with demo clients/caregivers
      if (demoClients && demoClients.length > 0) {
        const clientIds = demoClients.map(c => c.id);
        await supabase
          .from("evv_visits")
          .delete()
          .eq("user_id", user.id)
          .in("client_id", clientIds);
      }

      // Delete demo clients
      const { error: clientsError } = await supabase
        .from("evv_clients")
        .delete()
        .eq("user_id", user.id)
        .like("medicaid_id", "demo-%");

      if (clientsError) throw clientsError;

      // Delete demo caregivers
      const { error: caregiversError } = await supabase
        .from("evv_caregivers")
        .delete()
        .eq("user_id", user.id)
        .like("employee_id", "demo-%");

      if (caregiversError) throw caregiversError;

      setIsDemoActive(false);
      toast({
        title: "Demo Data Cleared",
        description: "All sample EVV data has been removed.",
      });

      window.location.reload();
    } catch (error) {
      console.error("Error clearing demo data:", error);
      toast({
        title: "Error",
        description: "Failed to clear demo data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const checkDemoDataExists = async () => {
    if (!user) return false;

    const { data } = await supabase
      .from("evv_clients")
      .select("id")
      .eq("user_id", user.id)
      .like("medicaid_id", "demo-%")
      .limit(1);

    const exists = data && data.length > 0;
    setIsDemoActive(exists);
    return exists;
  };

  return {
    isLoading,
    isDemoActive,
    loadDemoData,
    clearDemoData,
    checkDemoDataExists,
  };
}

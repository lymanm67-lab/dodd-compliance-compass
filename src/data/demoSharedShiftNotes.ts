/**
 * Demo data for the shared Shift Notes view.
 * Illustrates how multiple caregivers logging EVV visits in the same home
 * for the same individuals build a continuous, shareable record of care.
 *
 * Used by ShiftNotesPage when the [Live | Demo] toggle is set to Demo.
 * Pure client-side — no DB writes.
 */

type DemoShiftNote = {
  id: string;
  client_id: string;
  service_date: string;
  service_type: string;
  shift_start: string | null;
  shift_end: string | null;
  caregiver_name: string | null;
  narrative: string;
  goals_worked: string[];
  adls_completed: string[];
  mood: string | null;
  incident_flag: boolean;
  supervisor_review_status: string;
  client: { first_name: string; last_name: string };
};

// Two demo "homes" / individuals served
const CLIENT_A = { id: "demo-client-marcus", first_name: "Marcus", last_name: "Johnson" };
const CLIENT_B = { id: "demo-client-james", first_name: "James", last_name: "Williams" };

// Helper: build an ISO timestamp N days ago at HH:MM local
function ts(daysAgo: number, hh: number, mm = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hh, mm, 0, 0);
  return d.toISOString();
}
function dateOnly(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export const demoSharedShiftNotes: DemoShiftNote[] = [
  // --- Marcus Johnson's home — 3 caregivers across 4 days ---
  {
    id: "demo-sn-1",
    client_id: CLIENT_A.id,
    client: CLIENT_A,
    service_date: dateOnly(0),
    service_type: "Homemaker/Personal Care",
    shift_start: ts(0, 7, 0),
    shift_end: ts(0, 15, 0),
    caregiver_name: "Tasha Bell, DSP",
    narrative:
      "Morning shift went smoothly. Marcus ate full breakfast, took AM meds on time. Walked to mailbox and back — good mobility today. Worked on grocery list using picture cards (ISP goal). Left lunch in fridge labeled for next caregiver.",
    goals_worked: ["Money skills", "Community access"],
    adls_completed: ["Bathing", "Grooming", "Meal prep", "Med reminder"],
    mood: "Engaged",
    incident_flag: false,
    supervisor_review_status: "approved",
  },
  {
    id: "demo-sn-2",
    client_id: CLIENT_A.id,
    client: CLIENT_A,
    service_date: dateOnly(0),
    service_type: "Homemaker/Personal Care",
    shift_start: ts(0, 15, 0),
    shift_end: ts(0, 23, 0),
    caregiver_name: "Devon Price, DSP",
    narrative:
      "Picked up where Tasha left off — lunch was eaten as noted. Marcus seemed a little tired this afternoon, declined community outing. We watched basketball instead and did range-of-motion exercises. PM meds given at 8pm. Heads-up for overnight: he mentioned his left knee felt stiff.",
    goals_worked: ["Self-advocacy"],
    adls_completed: ["Toileting", "Meal prep", "Med reminder"],
    mood: "Tired",
    incident_flag: false,
    supervisor_review_status: "reviewed",
  },
  {
    id: "demo-sn-3",
    client_id: CLIENT_A.id,
    client: CLIENT_A,
    service_date: dateOnly(1),
    service_type: "Homemaker/Personal Care",
    shift_start: ts(1, 7, 0),
    shift_end: ts(1, 15, 0),
    caregiver_name: "Tasha Bell, DSP",
    narrative:
      "Followed up on Devon's note about the stiff knee — Marcus said it felt better this morning. Notified QIDP via portal. Worked on the grocery list goal again, he identified 6/8 items independently (up from 4 last week). Great progress.",
    goals_worked: ["Money skills", "Community access"],
    adls_completed: ["Bathing", "Grooming", "Meal prep"],
    mood: "Happy",
    incident_flag: false,
    supervisor_review_status: "approved",
  },
  {
    id: "demo-sn-4",
    client_id: CLIENT_A.id,
    client: CLIENT_A,
    service_date: dateOnly(2),
    service_type: "Homemaker/Personal Care",
    shift_start: ts(2, 23, 0),
    shift_end: ts(1, 7, 0),
    caregiver_name: "Brianna Cole, DSP",
    narrative:
      "Overnight shift. Marcus slept through the night. No behavioral concerns. Bathroom assist at 3am, returned to sleep without issue. Coffee started for Tasha's arrival.",
    goals_worked: [],
    adls_completed: ["Toileting"],
    mood: "Calm",
    incident_flag: false,
    supervisor_review_status: "approved",
  },
  {
    id: "demo-sn-5",
    client_id: CLIENT_A.id,
    client: CLIENT_A,
    service_date: dateOnly(3),
    service_type: "Homemaker/Personal Care",
    shift_start: ts(3, 15, 0),
    shift_end: ts(3, 23, 0),
    caregiver_name: "Devon Price, DSP",
    narrative:
      "Minor incident: Marcus tripped over the rug edge in the living room — no fall, caught himself on the couch. No injury. Removed the loose rug and placed it in the hall closet. Incident report filed separately. Rest of shift uneventful, dinner eaten well.",
    goals_worked: [],
    adls_completed: ["Meal prep", "Med reminder", "Toileting"],
    mood: "Calm",
    incident_flag: true,
    supervisor_review_status: "flagged",
  },

  // --- James Williams' home — 2 caregivers, recent shifts ---
  {
    id: "demo-sn-6",
    client_id: CLIENT_B.id,
    client: CLIENT_B,
    service_date: dateOnly(0),
    service_type: "Adult Day Support",
    shift_start: ts(0, 9, 0),
    shift_end: ts(0, 14, 0),
    caregiver_name: "Marcus Reed, DSP",
    narrative:
      "James participated in the woodworking group for 90 minutes — sanded 3 birdhouse pieces. Ate lunch with peers, social interaction excellent today. Reminder: dental appointment Friday at 10am, transportation confirmed.",
    goals_worked: ["Vocational skills", "Socialization"],
    adls_completed: ["Meal prep", "Med reminder"],
    mood: "Engaged",
    incident_flag: false,
    supervisor_review_status: "approved",
  },
  {
    id: "demo-sn-7",
    client_id: CLIENT_B.id,
    client: CLIENT_B,
    service_date: dateOnly(1),
    service_type: "Adult Day Support",
    shift_start: ts(1, 9, 0),
    shift_end: ts(1, 14, 0),
    caregiver_name: "Aisha Thompson, DSP",
    narrative:
      "Followed Marcus Reed's note re: dental appointment — added reminder to communication log. James completed assembly on the birdhouse he started yesterday. He was proud and asked to call his sister to tell her about it. Call placed with permission.",
    goals_worked: ["Vocational skills", "Self-advocacy"],
    adls_completed: ["Meal prep"],
    mood: "Happy",
    incident_flag: false,
    supervisor_review_status: "pending",
  },
];

/**
 * Demo acknowledgments — illustrate teammates reading & initialing each other's
 * shift notes. Keyed by shift note id.
 */
export type DemoAck = {
  id: string;
  user_name: string;
  initials: string;
  acknowledged_at: string;
};

export const demoSharedShiftNoteAcks: Record<string, DemoAck[]> = {
  "demo-sn-1": [
    { id: "ack-1a", user_name: "Sarah Mitchell, DSP", initials: "SM", acknowledged_at: ts(2, 14, 5) },
    { id: "ack-1b", user_name: "Jordan Lee, DSP", initials: "JL", acknowledged_at: ts(1, 8, 30) },
  ],
  "demo-sn-2": [
    { id: "ack-2a", user_name: "Aisha Thompson, DSP", initials: "AT", acknowledged_at: ts(1, 9, 10) },
  ],
  "demo-sn-3": [
    { id: "ack-3a", user_name: "Marcus Reed, DSP", initials: "MR", acknowledged_at: ts(0, 7, 45) },
  ],
  "demo-sn-6": [
    { id: "ack-6a", user_name: "Aisha Thompson, DSP", initials: "AT", acknowledged_at: ts(0, 15, 0) },
  ],
};

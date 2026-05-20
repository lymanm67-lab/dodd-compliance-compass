// Starter shift templates for HCBS agencies — covers all standard shift blocks,
// shift lengths, key positions, and a remote pre-background-check trainee template.
export interface SeedTemplate {
  seed_key: string;
  name: string;
  role: string;
  start_time: string; // HH:MM:SS
  end_time: string;
  location: string | null;
  days_of_week: number[]; // 0=Sun … 6=Sat
}

export const SEED_TEMPLATES: SeedTemplate[] = [
  // ---- By shift block ----
  { seed_key: "first_shift_day",      name: "1st Shift – Day",            role: "DSP",     start_time: "07:00:00", end_time: "15:00:00", location: null, days_of_week: [1,2,3,4,5] },
  { seed_key: "second_shift_evening", name: "2nd Shift – Evening",        role: "DSP",     start_time: "15:00:00", end_time: "23:00:00", location: null, days_of_week: [1,2,3,4,5] },
  { seed_key: "third_shift_overnight",name: "3rd Shift – Overnight",      role: "DSP",     start_time: "23:00:00", end_time: "23:59:00", location: null, days_of_week: [0,1,2,3,4,5,6] },
  { seed_key: "weekend_day",          name: "Weekend Day (12hr)",         role: "DSP",     start_time: "07:00:00", end_time: "19:00:00", location: null, days_of_week: [0,6] },
  { seed_key: "weekend_overnight",    name: "Weekend Overnight (12hr)",   role: "DSP",     start_time: "19:00:00", end_time: "23:59:00", location: null, days_of_week: [0,6] },

  // ---- By length ----
  { seed_key: "part_time_am",         name: "Part-Time 4hr – Morning",    role: "DSP",     start_time: "07:00:00", end_time: "11:00:00", location: null, days_of_week: [1,2,3,4,5] },
  { seed_key: "part_time_pm",         name: "Part-Time 4hr – Evening",    role: "DSP",     start_time: "16:00:00", end_time: "20:00:00", location: null, days_of_week: [1,2,3,4,5] },
  { seed_key: "standard_8hr",         name: "Standard 8hr Day",           role: "DSP",     start_time: "08:00:00", end_time: "16:00:00", location: null, days_of_week: [1,2,3,4,5] },
  { seed_key: "compressed_10hr",      name: "Compressed 10hr (4-day)",    role: "DSP",     start_time: "06:00:00", end_time: "16:00:00", location: null, days_of_week: [1,2,3,4] },
  { seed_key: "twelve_day",           name: "12hr Day Shift",             role: "RN",      start_time: "07:00:00", end_time: "19:00:00", location: null, days_of_week: [1,3,5] },
  { seed_key: "twelve_night",         name: "12hr Night Shift",           role: "LPN",     start_time: "19:00:00", end_time: "23:59:00", location: null, days_of_week: [1,3,5] },

  // ---- By role ----
  { seed_key: "qidp_office",          name: "QIDP Office Hours",          role: "QIDP",    start_time: "09:00:00", end_time: "17:00:00", location: "Office", days_of_week: [1,2,3,4,5] },
  { seed_key: "manager_oncall",       name: "Manager On-Call",            role: "Manager", start_time: "08:00:00", end_time: "18:00:00", location: null, days_of_week: [1,2,3,4,5] },
  { seed_key: "driver_split",         name: "Driver / NMT Split Shift",   role: "Driver",  start_time: "06:00:00", end_time: "10:00:00", location: null, days_of_week: [1,2,3,4,5] },

  // ---- Pre-clearance / remote ----
  { seed_key: "trainee_remote",       name: "Remote Training – Pre-Background Check", role: "Trainee", start_time: "09:00:00", end_time: "13:00:00", location: "Remote / LMS only — no client contact", days_of_week: [1,2,3,4,5] },

  // ---- Awake overnight ----
  { seed_key: "awake_overnight",      name: "Awake Overnight (8hr)",       role: "DSP",     start_time: "23:00:00", end_time: "23:59:00", location: "Residential — awake required", days_of_week: [0,1,2,3,4,5,6] },

  // ---- Day program ----
  { seed_key: "ads_day_program",      name: "ADS Day Program (6hr)",       role: "DSP",     start_time: "09:00:00", end_time: "15:00:00", location: "Adult Day Services site", days_of_week: [1,2,3,4,5] },

  // ---- Community / transportation ----
  { seed_key: "nmt_driver_pm",        name: "NMT Driver – Afternoon Route", role: "Driver", start_time: "14:00:00", end_time: "18:00:00", location: "Community / Routes", days_of_week: [1,2,3,4,5] },
];

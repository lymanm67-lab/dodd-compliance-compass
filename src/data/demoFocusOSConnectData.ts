/**
 * Demo data for FocusOS Connect (Card Swap) page
 * Includes sample business cards, scanned contacts, and network connections
 */

export interface DemoBusinessCard {
  id: string;
  user_id: string;
  full_name: string;
  title: string | null;
  company: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  linkedin_url: string | null;
  twitter_handle: string | null;
  bio: string | null;
  is_public: boolean;
  zoom_link: string | null;
  teams_link: string | null;
  whatsapp_number: string | null;
  created_at: string;
  updated_at: string;
}

export interface DemoScannedContact {
  id: string;
  full_name: string;
  title: string | null;
  company: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  scanned_at: string;
  source_user_id: string | null;
}

export interface DemoConnection {
  id: string;
  requester_id: string;
  recipient_id: string;
  status: "pending" | "accepted" | "declined";
  message: string | null;
  created_at: string;
  connected_at: string | null;
  card?: DemoBusinessCard;
}

// Demo user's business card
export const DEMO_USER_BUSINESS_CARD: DemoBusinessCard = {
  id: "demo-card-001",
  user_id: "demo-user-001",
  full_name: "Sarah Mitchell",
  title: "Executive Director",
  company: "Buckeye Care Services LLC",
  email: "sarah.mitchell@buckeyecare.example.com",
  phone: "(614) 555-0147",
  website: "https://buckeyecare.example.com",
  linkedin_url: "https://linkedin.com/in/sarahmitchell",
  twitter_handle: null,
  bio: "15+ years in Ohio DD services. Passionate about person-centered care and staff development.",
  is_public: true,
  zoom_link: "https://zoom.us/j/demo-sarah",
  teams_link: "https://teams.microsoft.com/l/meetup-join/demo-sarah",
  whatsapp_number: "+16145550147",
  created_at: "2024-06-15T10:00:00Z",
  updated_at: "2024-12-01T14:30:00Z",
};

// Demo scanned contacts (people the demo user has scanned)
export const DEMO_SCANNED_CONTACTS: DemoScannedContact[] = [
  {
    id: "contact-001",
    full_name: "Michael Thompson",
    title: "Program Director",
    company: "Ohio Valley Residential Services",
    email: "mthompson@ohiovalley.example.com",
    phone: "(740) 555-0234",
    website: null,
    scanned_at: "2025-01-28T14:30:00Z",
    source_user_id: "user-002",
  },
  {
    id: "contact-002",
    full_name: "Jennifer Rodriguez",
    title: "Quality Assurance Manager",
    company: "Summit DD",
    email: "jrodriguez@summitdd.example.org",
    phone: "(330) 555-0189",
    website: "https://summitdd.example.org",
    scanned_at: "2025-01-28T11:15:00Z",
    source_user_id: "user-003",
  },
  {
    id: "contact-003",
    full_name: "David Chen",
    title: "CEO",
    company: "Heartland Home Health",
    email: "dchen@heartlandhh.example.com",
    phone: "(513) 555-0456",
    website: "https://heartlandhh.example.com",
    scanned_at: "2025-01-27T09:45:00Z",
    source_user_id: null, // External contact (not an app user)
  },
  {
    id: "contact-004",
    full_name: "Amanda Foster",
    title: "SSA Supervisor",
    company: "Franklin County Board of DD",
    email: "afoster@fcbdd.example.org",
    phone: "(614) 555-0321",
    website: null,
    scanned_at: "2025-01-26T16:20:00Z",
    source_user_id: "user-004",
  },
  {
    id: "contact-005",
    full_name: "Robert Williams",
    title: "Training Coordinator",
    company: "DODD Training Academy",
    email: "rwilliams@dodd.example.gov",
    phone: "(614) 555-0567",
    website: "https://dodd.example.gov/training",
    scanned_at: "2025-01-25T13:00:00Z",
    source_user_id: "user-005",
  },
  {
    id: "contact-006",
    full_name: "Lisa Martinez",
    title: "Billing Specialist",
    company: "CareSource Ohio",
    email: "lmartinez@caresource.example.com",
    phone: "(937) 555-0789",
    website: null,
    scanned_at: "2025-01-24T10:30:00Z",
    source_user_id: null,
  },
];

// Demo network connections
export const DEMO_ACCEPTED_CONNECTIONS: DemoConnection[] = [
  {
    id: "conn-001",
    requester_id: "demo-user-001",
    recipient_id: "user-002",
    status: "accepted",
    message: null,
    created_at: "2025-01-15T10:00:00Z",
    connected_at: "2025-01-15T14:30:00Z",
    card: {
      id: "card-002",
      user_id: "user-002",
      full_name: "Michael Thompson",
      title: "Program Director",
      company: "Ohio Valley Residential Services",
      email: "mthompson@ohiovalley.example.com",
      phone: "(740) 555-0234",
      website: null,
      linkedin_url: null,
      twitter_handle: null,
      bio: null,
      is_public: true,
      zoom_link: "https://zoom.us/j/demo-michael",
      teams_link: null,
      whatsapp_number: null,
      created_at: "2024-08-01T10:00:00Z",
      updated_at: "2024-12-15T09:00:00Z",
    },
  },
  {
    id: "conn-002",
    requester_id: "user-003",
    recipient_id: "demo-user-001",
    status: "accepted",
    message: "Great meeting you at the OACB conference!",
    created_at: "2025-01-10T09:00:00Z",
    connected_at: "2025-01-10T12:00:00Z",
    card: {
      id: "card-003",
      user_id: "user-003",
      full_name: "Jennifer Rodriguez",
      title: "Quality Assurance Manager",
      company: "Summit DD",
      email: "jrodriguez@summitdd.example.org",
      phone: "(330) 555-0189",
      website: "https://summitdd.example.org",
      linkedin_url: "https://linkedin.com/in/jrodriguez",
      twitter_handle: null,
      bio: "QA expert focused on compliance excellence",
      is_public: true,
      zoom_link: null,
      teams_link: "https://teams.microsoft.com/l/meetup-join/demo-jennifer",
      whatsapp_number: "+13305550189",
      created_at: "2024-05-20T10:00:00Z",
      updated_at: "2025-01-05T11:00:00Z",
    },
  },
  {
    id: "conn-003",
    requester_id: "demo-user-001",
    recipient_id: "user-005",
    status: "accepted",
    message: null,
    created_at: "2024-12-20T10:00:00Z",
    connected_at: "2024-12-21T08:00:00Z",
    card: {
      id: "card-005",
      user_id: "user-005",
      full_name: "Robert Williams",
      title: "Training Coordinator",
      company: "DODD Training Academy",
      email: "rwilliams@dodd.example.gov",
      phone: "(614) 555-0567",
      website: "https://dodd.example.gov/training",
      linkedin_url: null,
      twitter_handle: null,
      bio: "Helping providers meet training requirements",
      is_public: true,
      zoom_link: null,
      teams_link: "https://teams.microsoft.com/l/meetup-join/demo-robert",
      whatsapp_number: null,
      created_at: "2024-03-15T10:00:00Z",
      updated_at: "2024-11-30T10:00:00Z",
    },
  },
];

export const DEMO_PENDING_RECEIVED: DemoConnection[] = [
  {
    id: "conn-004",
    requester_id: "user-006",
    recipient_id: "demo-user-001",
    status: "pending",
    message: "Would love to connect and discuss shared living best practices!",
    created_at: "2025-02-03T10:00:00Z",
    connected_at: null,
    card: {
      id: "card-006",
      user_id: "user-006",
      full_name: "Patricia Brown",
      title: "Shared Living Coordinator",
      company: "Community First Services",
      email: "pbrown@communityfirst.example.com",
      phone: "(419) 555-0345",
      website: null,
      linkedin_url: null,
      twitter_handle: null,
      bio: null,
      is_public: true,
      zoom_link: null,
      teams_link: null,
      whatsapp_number: "+14195550345",
      created_at: "2024-09-01T10:00:00Z",
      updated_at: "2025-01-20T10:00:00Z",
    },
  },
  {
    id: "conn-005",
    requester_id: "user-007",
    recipient_id: "demo-user-001",
    status: "pending",
    message: "Met you at the regional provider meeting. Let's stay connected!",
    created_at: "2025-02-01T14:00:00Z",
    connected_at: null,
    card: {
      id: "card-007",
      user_id: "user-007",
      full_name: "James Wilson",
      title: "Operations Manager",
      company: "Midwest Adult Day Services",
      email: "jwilson@midwestads.example.com",
      phone: "(216) 555-0678",
      website: "https://midwestads.example.com",
      linkedin_url: "https://linkedin.com/in/jameswilson",
      twitter_handle: null,
      bio: "Focused on adult day programming excellence",
      is_public: true,
      zoom_link: "https://zoom.us/j/demo-james",
      teams_link: null,
      whatsapp_number: null,
      created_at: "2024-07-10T10:00:00Z",
      updated_at: "2025-01-28T10:00:00Z",
    },
  },
];

export const DEMO_PENDING_SENT: DemoConnection[] = [
  {
    id: "conn-006",
    requester_id: "demo-user-001",
    recipient_id: "user-004",
    status: "pending",
    message: "Looking forward to collaborating on referrals!",
    created_at: "2025-01-30T09:00:00Z",
    connected_at: null,
    card: {
      id: "card-004",
      user_id: "user-004",
      full_name: "Amanda Foster",
      title: "SSA Supervisor",
      company: "Franklin County Board of DD",
      email: "afoster@fcbdd.example.org",
      phone: "(614) 555-0321",
      website: null,
      linkedin_url: null,
      twitter_handle: null,
      bio: "Supporting individuals and families in Franklin County",
      is_public: true,
      zoom_link: null,
      teams_link: null,
      whatsapp_number: null,
      created_at: "2024-04-01T10:00:00Z",
      updated_at: "2024-12-10T10:00:00Z",
    },
  },
];

// TTS Scripts
export const TTS_DEMO_ACTIVATION = `Welcome to FocusOS Connect. To explore all features with sample data, activate Demo Mode by clicking the flask icon in the top header.

Look for the chemistry flask icon next to the navigation menu. When Demo Mode is active, you'll see a green banner and pre-populated data including a sample business card, scanned contacts from recent conferences, and network connection requests.

In Demo Mode, you can explore: Your digital business card with QR code generation. A list of contacts you've scanned at events. Your member network with pending and accepted connection requests.

Demo Mode is perfect for learning the interface before creating your real profile. To exit, click the X on the green demo banner. Your exploration won't affect any real data.`;

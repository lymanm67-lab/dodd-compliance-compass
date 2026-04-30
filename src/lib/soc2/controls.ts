// SOC 2 Type II control catalog — 26 controls across 5 Trust Services Criteria
// Each control defines test steps, evidence requirements, and (where possible) an automated check.

export type AutoCheckId =
  | "rls_enabled"
  | "tls_enforced"
  | "audit_logging_active"
  | "mfa_factors_present"
  | "backup_recent"
  | "leaked_password_protection"
  | "input_validation_present";

export interface SOC2Control {
  id: string; // e.g. "SEC-01"
  category: "Security" | "Availability" | "Confidentiality" | "Processing Integrity" | "Privacy";
  name: string;
  description: string;
  testSteps: string[];
  evidenceRequired: string[];
  autoCheck?: AutoCheckId;
}

export const SOC2_CONTROLS: SOC2Control[] = [
  // ────────── Security (7) ──────────
  {
    id: "SEC-01",
    category: "Security",
    name: "Access Control Policies",
    description: "Role-based access restricts data to authorized users.",
    testSteps: [
      "Open the user_roles table in the database admin view.",
      "Confirm at least one admin and one non-admin role exists.",
      "Sign in as a non-admin and confirm restricted pages return 403.",
    ],
    evidenceRequired: ["Screenshot of user_roles table", "Screenshot of restricted page denial"],
    autoCheck: "rls_enabled",
  },
  {
    id: "SEC-02",
    category: "Security",
    name: "Multi-Factor Authentication",
    description: "TOTP or SMS second factor required for sensitive accounts.",
    testSteps: [
      "Go to Profile → Security and enroll in TOTP.",
      "Sign out and sign back in; verify the 6-digit code is requested.",
      "Confirm at least one MFA factor is registered for the account.",
    ],
    evidenceRequired: ["Screenshot of MFA enrollment", "Screenshot of login challenge"],
    autoCheck: "mfa_factors_present",
  },
  {
    id: "SEC-03",
    category: "Security",
    name: "Encryption at Rest",
    description: "Database storage uses AES-256 encryption.",
    testSteps: [
      "Confirm cloud provider documentation states AES-256 for managed Postgres.",
      "Save the provider's encryption attestation to evidence.",
    ],
    evidenceRequired: ["Cloud provider encryption attestation PDF"],
  },
  {
    id: "SEC-04",
    category: "Security",
    name: "Encryption in Transit",
    description: "All connections use TLS 1.2+.",
    testSteps: [
      "Run an SSL Labs scan on your production domain.",
      "Confirm grade A or higher and TLS 1.2/1.3 only.",
    ],
    evidenceRequired: ["SSL Labs report screenshot"],
    autoCheck: "tls_enforced",
  },
  {
    id: "SEC-05",
    category: "Security",
    name: "Vulnerability Scanning",
    description: "Dependency vulnerability scans run regularly.",
    testSteps: [
      "Run `npm audit` (or your scanner) and capture the report.",
      "Document remediation plan for any high/critical findings.",
    ],
    evidenceRequired: ["npm audit JSON output", "Remediation plan note"],
  },
  {
    id: "SEC-06",
    category: "Security",
    name: "Incident Response Plan",
    description: "Documented procedures for security incidents.",
    testSteps: [
      "Open the IR plan document.",
      "Walk through one tabletop exercise scenario and document the response timeline.",
    ],
    evidenceRequired: ["IR plan PDF", "Tabletop exercise notes"],
  },
  {
    id: "SEC-07",
    category: "Security",
    name: "Penetration Testing",
    description: "Annual third-party penetration test completed.",
    testSteps: [
      "Locate most recent pentest report from your security vendor.",
      "Confirm date is within last 12 months.",
      "Document remediation status of any findings.",
    ],
    evidenceRequired: ["Pentest report PDF", "Findings remediation log"],
  },

  // ────────── Availability (4) ──────────
  {
    id: "AVL-01",
    category: "Availability",
    name: "Uptime SLA",
    description: "99.9% uptime maintained over rolling 90 days.",
    testSteps: [
      "Open your status page or uptime monitor.",
      "Capture the 90-day uptime percentage.",
    ],
    evidenceRequired: ["Uptime dashboard screenshot"],
  },
  {
    id: "AVL-02",
    category: "Availability",
    name: "Disaster Recovery Plan",
    description: "Automated backups with documented restore procedure.",
    testSteps: [
      "Verify backup schedule in your cloud console.",
      "Perform a test restore in a staging environment.",
      "Document the time to restore.",
    ],
    evidenceRequired: ["Backup schedule screenshot", "Restore test log"],
    autoCheck: "backup_recent",
  },
  {
    id: "AVL-03",
    category: "Availability",
    name: "Monitoring & Alerting",
    description: "Real-time monitoring with on-call alerting.",
    testSteps: [
      "Trigger a synthetic alert (e.g. simulated 500 error).",
      "Confirm alert fires to designated channel within 5 minutes.",
    ],
    evidenceRequired: ["Alert delivery screenshot"],
  },
  {
    id: "AVL-04",
    category: "Availability",
    name: "Capacity Planning",
    description: "Auto-scaling and load testing performed.",
    testSteps: [
      "Run a load test (e.g. k6, Artillery) at 2x peak traffic.",
      "Confirm system remains responsive without errors.",
    ],
    evidenceRequired: ["Load test report"],
  },

  // ────────── Confidentiality (5) ──────────
  {
    id: "CONF-01",
    category: "Confidentiality",
    name: "Data Classification",
    description: "PHI, PII, and business data classifications documented.",
    testSteps: [
      "Open data classification policy.",
      "Verify each table is labeled with its classification.",
    ],
    evidenceRequired: ["Data classification policy PDF"],
  },
  {
    id: "CONF-02",
    category: "Confidentiality",
    name: "PHI Minimization",
    description: "AI processing strips identifiers before analysis.",
    testSteps: [
      "Submit a sample document containing SSN/Medicaid ID to AI processing.",
      "Inspect the AI request log to confirm identifiers were stripped before being sent.",
    ],
    evidenceRequired: ["Before/after screenshot of payload"],
  },
  {
    id: "CONF-03",
    category: "Confidentiality",
    name: "Data Retention Policies",
    description: "7-year retention per DODD/HIPAA requirements.",
    testSteps: [
      "Open retention policy document.",
      "Confirm retention windows match regulatory requirements.",
    ],
    evidenceRequired: ["Retention policy PDF"],
  },
  {
    id: "CONF-04",
    category: "Confidentiality",
    name: "Data Disposal",
    description: "Secure deletion procedures for expired data.",
    testSteps: [
      "Identify a record past its retention window.",
      "Run the disposal procedure and confirm record is gone from primary + backups.",
    ],
    evidenceRequired: ["Disposal log entry"],
  },
  {
    id: "CONF-05",
    category: "Confidentiality",
    name: "Confidentiality Agreements",
    description: "Employee NDAs and BAAs on file for everyone with PHI access.",
    testSteps: [
      "List all users with admin or PHI-access roles.",
      "Confirm a signed NDA/BAA exists for each.",
    ],
    evidenceRequired: ["Signed agreement PDFs", "Access roster"],
  },

  // ────────── Processing Integrity (5) ──────────
  {
    id: "PI-01",
    category: "Processing Integrity",
    name: "Input Validation",
    description: "Zod or equivalent schema validation on all server inputs.",
    testSteps: [
      "Submit a malformed payload to a known endpoint.",
      "Confirm 400 response with validation error.",
    ],
    evidenceRequired: ["Request/response screenshot"],
    autoCheck: "input_validation_present",
  },
  {
    id: "PI-02",
    category: "Processing Integrity",
    name: "Audit Logging",
    description: "Full audit trail on sensitive data modifications.",
    testSteps: [
      "Modify a record in a sensitive table.",
      "Open audit_logs and confirm the change appears with user and timestamp.",
    ],
    evidenceRequired: ["audit_logs entry screenshot"],
    autoCheck: "audit_logging_active",
  },
  {
    id: "PI-03",
    category: "Processing Integrity",
    name: "Quality Assurance",
    description: "Automated test suite runs on every change.",
    testSteps: [
      "Run the test suite locally or in CI.",
      "Capture pass count and coverage percentage.",
    ],
    evidenceRequired: ["Test suite output"],
  },
  {
    id: "PI-04",
    category: "Processing Integrity",
    name: "Error Handling",
    description: "Structured error responses with logging.",
    testSteps: [
      "Trigger an unhandled error path.",
      "Confirm user sees a generic message and stack trace is logged server-side only.",
    ],
    evidenceRequired: ["Server log screenshot"],
  },
  {
    id: "PI-05",
    category: "Processing Integrity",
    name: "Change Management",
    description: "Formal change control process with approvals.",
    testSteps: [
      "Open the most recent production deployment.",
      "Confirm pull request had at least one reviewer approval before merge.",
    ],
    evidenceRequired: ["PR with approval screenshot"],
  },

  // ────────── Privacy (5) ──────────
  {
    id: "PRIV-01",
    category: "Privacy",
    name: "Privacy Policy",
    description: "Published privacy policy and terms of service.",
    testSteps: [
      "Visit /privacy and /terms on your live site.",
      "Confirm last-updated date is within 12 months.",
    ],
    evidenceRequired: ["Privacy policy URL screenshot"],
  },
  {
    id: "PRIV-02",
    category: "Privacy",
    name: "Consent Management",
    description: "Cookie consent and data opt-in collected.",
    testSteps: [
      "Open the site in incognito.",
      "Confirm cookie banner appears and selection is recorded.",
    ],
    evidenceRequired: ["Cookie banner screenshot"],
  },
  {
    id: "PRIV-03",
    category: "Privacy",
    name: "Data Subject Rights",
    description: "Users can export and delete their data.",
    testSteps: [
      "Submit a data export request as a test user.",
      "Confirm export file is delivered.",
      "Submit deletion request and confirm account is removed.",
    ],
    evidenceRequired: ["Export delivery email", "Deletion confirmation"],
  },
  {
    id: "PRIV-04",
    category: "Privacy",
    name: "Privacy Impact Assessment",
    description: "Formal PIA for new data flows.",
    testSteps: [
      "Open the most recent PIA document.",
      "Confirm it covers the most recent feature launch.",
    ],
    evidenceRequired: ["PIA document PDF"],
  },
  {
    id: "PRIV-05",
    category: "Privacy",
    name: "Third-Party Data Sharing",
    description: "Vendor risk assessments completed for all subprocessors.",
    testSteps: [
      "Open vendor inventory.",
      "Confirm each subprocessor has a current risk assessment and signed BAA/DPA.",
    ],
    evidenceRequired: ["Vendor inventory CSV", "Sample BAA"],
    autoCheck: "leaked_password_protection",
  },
];

export const SOC2_CATEGORIES = ["Security", "Availability", "Confidentiality", "Processing Integrity", "Privacy"] as const;

import { Button } from "@/components/ui/button";
import { Printer, Shield } from "lucide-react";

const SecurityDocumentationPage = () => {
  return (
    <div className="max-w-4xl mx-auto p-8 print:p-4 bg-background text-foreground">
      {/* Print button - hidden in print */}
      <div className="print:hidden mb-6 flex gap-3">
        <Button onClick={() => window.print()} className="gap-2">
          <Printer className="h-4 w-4" /> Save as PDF / Print
        </Button>
      </div>

      {/* Document header */}
      <div className="text-center mb-10 border-b pb-6">
        <Shield className="h-12 w-12 mx-auto mb-3 text-primary print:text-black" />
        <h1 className="text-3xl font-bold mb-2">FocusOS Security & Privacy Documentation</h1>
        <p className="text-muted-foreground">Confidential — Prepared for Gusto Security Review</p>
        <p className="text-sm text-muted-foreground mt-1">Document Version 1.0 — February 2026</p>
      </div>

      {/* Table of Contents */}
      <section className="mb-10">
        <h2 className="text-xl font-bold mb-3 border-b pb-1">Table of Contents</h2>
        <ol className="list-decimal list-inside space-y-1 text-sm">
          <li>Information Security Policy</li>
          <li>Privacy Policy & Data Protection</li>
          <li>Incident Response Plan</li>
          <li>Data Retention & Destruction Policy</li>
          <li>Access Control Policy</li>
          <li>Encryption Standards</li>
          <li>Vulnerability Management</li>
          <li>Third-Party Vendor Management</li>
          <li>Employee Security Practices</li>
          <li>API Security Controls</li>
          <li>Infrastructure & Architecture Overview</li>
          <li>HIPAA Compliance Controls</li>
        </ol>
      </section>

      {/* 1. Information Security Policy */}
      <section className="mb-10 break-inside-avoid">
        <h2 className="text-xl font-bold mb-3 border-b pb-1">1. Information Security Policy</h2>
        <p className="mb-3"><strong>Effective Date:</strong> January 1, 2026</p>
        <p className="mb-3"><strong>Purpose:</strong> This policy establishes the framework for protecting the confidentiality, integrity, and availability of all information assets managed by FocusOS.</p>
        
        <h3 className="font-semibold mt-4 mb-2">1.1 Scope</h3>
        <p className="mb-2">This policy applies to all systems, data, networks, and personnel involved in the development, deployment, and operation of the FocusOS platform, including all integrations with third-party services such as payroll providers.</p>
        
        <h3 className="font-semibold mt-4 mb-2">1.2 Security Principles</h3>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li><strong>Least Privilege:</strong> All access is deny-by-default. Users and systems are granted only the minimum permissions necessary.</li>
          <li><strong>Defense in Depth:</strong> Multiple layers of security controls protect data at rest, in transit, and in use.</li>
          <li><strong>Separation of Duties:</strong> Critical operations require multiple approvals and distinct roles.</li>
          <li><strong>Continuous Monitoring:</strong> All system activities are logged and monitored for anomalies.</li>
        </ul>

        <h3 className="font-semibold mt-4 mb-2">1.3 Data Classification</h3>
        <table className="w-full border-collapse border text-sm mt-2">
          <thead><tr className="bg-muted print:bg-gray-100">
            <th className="border p-2 text-left">Classification</th>
            <th className="border p-2 text-left">Description</th>
            <th className="border p-2 text-left">Controls</th>
          </tr></thead>
          <tbody>
            <tr><td className="border p-2">Restricted</td><td className="border p-2">PHI, SSN fragments, payroll credentials</td><td className="border p-2">AES-256 encryption, RLS, audit logging</td></tr>
            <tr><td className="border p-2">Confidential</td><td className="border p-2">Employee names, sync logs, API tokens</td><td className="border p-2">Encrypted storage, access controls</td></tr>
            <tr><td className="border p-2">Internal</td><td className="border p-2">Compliance checklists, training records</td><td className="border p-2">Authentication required</td></tr>
            <tr><td className="border p-2">Public</td><td className="border p-2">Marketing content, pricing</td><td className="border p-2">No restrictions</td></tr>
          </tbody>
        </table>
      </section>

      {/* 2. Privacy Policy */}
      <section className="mb-10 break-inside-avoid">
        <h2 className="text-xl font-bold mb-3 border-b pb-1">2. Privacy Policy & Data Protection</h2>
        
        <h3 className="font-semibold mt-4 mb-2">2.1 Data Collection</h3>
        <p className="mb-2">FocusOS collects the minimum data necessary to provide compliance management and payroll integration services:</p>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li>User account information (email, name)</li>
          <li>Staff member names and employment details</li>
          <li>EVV visit records and timestamps</li>
          <li>Compliance documentation metadata</li>
          <li>Payroll sync logs (names, hours — no SSNs, bank accounts, or tax data)</li>
        </ul>

        <h3 className="font-semibold mt-4 mb-2">2.2 Data Subject Rights</h3>
        <p className="mb-2">FocusOS supports the following data subject rights in compliance with applicable regulations:</p>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li><strong>Right to Access:</strong> Users can export all their data via the in-app data export feature (GDPR Article 15, CCPA §1798.100)</li>
          <li><strong>Right to Rectification:</strong> Users can update their data directly through the platform</li>
          <li><strong>Right to Erasure:</strong> Account deletion requests processed within 30 days</li>
          <li><strong>Right to Portability:</strong> Data export available in JSON format</li>
          <li><strong>Right to Object:</strong> Users may opt out of non-essential data processing</li>
        </ul>

        <h3 className="font-semibold mt-4 mb-2">2.3 Consent Management</h3>
        <p>All data collection requires explicit user consent. Users must agree to Terms of Service and Privacy Policy before account creation. Consent records are timestamped and stored immutably.</p>

        <h3 className="font-semibold mt-4 mb-2">2.4 International Data Transfers</h3>
        <p>All data is stored and processed within US-based AWS data centers. No data is transferred outside the United States.</p>
      </section>

      {/* 3. Incident Response */}
      <section className="mb-10 break-inside-avoid">
        <h2 className="text-xl font-bold mb-3 border-b pb-1">3. Incident Response Plan</h2>
        
        <h3 className="font-semibold mt-4 mb-2">3.1 Incident Classification</h3>
        <table className="w-full border-collapse border text-sm mt-2">
          <thead><tr className="bg-muted print:bg-gray-100">
            <th className="border p-2 text-left">Severity</th>
            <th className="border p-2 text-left">Description</th>
            <th className="border p-2 text-left">Response SLA</th>
          </tr></thead>
          <tbody>
            <tr><td className="border p-2 font-semibold text-red-600 print:text-red-800">Critical (P1)</td><td className="border p-2">Active data breach, unauthorized access to PHI/PII</td><td className="border p-2">1 hour response, 4 hour containment</td></tr>
            <tr><td className="border p-2 font-semibold text-orange-600 print:text-orange-800">High (P2)</td><td className="border p-2">Suspected breach, credential compromise</td><td className="border p-2">4 hour response, 24 hour containment</td></tr>
            <tr><td className="border p-2 font-semibold text-yellow-600 print:text-yellow-800">Medium (P3)</td><td className="border p-2">Vulnerability discovered, policy violation</td><td className="border p-2">24 hour response</td></tr>
            <tr><td className="border p-2">Low (P4)</td><td className="border p-2">Minor configuration issues, informational</td><td className="border p-2">72 hour response</td></tr>
          </tbody>
        </table>

        <h3 className="font-semibold mt-4 mb-2">3.2 Response Procedures</h3>
        <ol className="list-decimal list-inside space-y-2 ml-4">
          <li><strong>Detection & Identification:</strong> Automated monitoring alerts, user reports, and audit log analysis trigger incident identification. All alerts are triaged within the applicable SLA window.</li>
          <li><strong>Containment:</strong> Affected systems are isolated. Compromised credentials are revoked immediately. API tokens are rotated.</li>
          <li><strong>Eradication:</strong> Root cause analysis performed. Vulnerabilities patched. Malicious access vectors eliminated.</li>
          <li><strong>Recovery:</strong> Systems restored from verified backups. Enhanced monitoring enabled. Functionality verified before returning to production.</li>
          <li><strong>Post-Incident Review:</strong> Lessons learned documented within 5 business days. Policies and controls updated as needed.</li>
        </ol>

        <h3 className="font-semibold mt-4 mb-2">3.3 Customer Notification</h3>
        <p className="mb-2">In the event of a confirmed breach involving customer data:</p>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li>Affected customers notified within <strong>72 hours</strong> of confirmation</li>
          <li>Notification includes: nature of breach, data affected, remediation steps taken, recommended user actions</li>
          <li>Regulatory bodies notified as required by applicable law (HIPAA, state breach notification statutes)</li>
        </ul>
      </section>

      {/* 4. Data Retention */}
      <section className="mb-10 break-inside-avoid">
        <h2 className="text-xl font-bold mb-3 border-b pb-1">4. Data Retention & Destruction Policy</h2>
        
        <h3 className="font-semibold mt-4 mb-2">4.1 Retention Schedules</h3>
        <table className="w-full border-collapse border text-sm mt-2">
          <thead><tr className="bg-muted print:bg-gray-100">
            <th className="border p-2 text-left">Data Category</th>
            <th className="border p-2 text-left">Retention Period</th>
            <th className="border p-2 text-left">Justification</th>
          </tr></thead>
          <tbody>
            <tr><td className="border p-2">Account data</td><td className="border p-2">Duration of account + 90 days</td><td className="border p-2">Service delivery</td></tr>
            <tr><td className="border p-2">Compliance records</td><td className="border p-2">7 years</td><td className="border p-2">Regulatory requirement (OAC)</td></tr>
            <tr><td className="border p-2">EVV visit records</td><td className="border p-2">7 years</td><td className="border p-2">Medicaid audit requirements</td></tr>
            <tr><td className="border p-2">Audit logs</td><td className="border p-2">3 years</td><td className="border p-2">HIPAA compliance</td></tr>
            <tr><td className="border p-2">Payroll sync logs</td><td className="border p-2">3 years</td><td className="border p-2">Financial record keeping</td></tr>
            <tr><td className="border p-2">Session/auth logs</td><td className="border p-2">90 days</td><td className="border p-2">Security monitoring</td></tr>
            <tr><td className="border p-2">Temporary processing data</td><td className="border p-2">24 hours</td><td className="border p-2">Operational only</td></tr>
          </tbody>
        </table>

        <h3 className="font-semibold mt-4 mb-2">4.2 Data Destruction</h3>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li>Data past its retention period is permanently deleted using cryptographic erasure</li>
          <li>Database records are hard-deleted (not soft-deleted) after the retention window</li>
          <li>Backups containing expired data are rotated out within 30 days</li>
          <li>Destruction events are logged in the audit trail</li>
          <li>Upon account deletion request: user data purged within 30 days, anonymized analytics retained</li>
        </ul>
      </section>

      {/* 5. Access Control */}
      <section className="mb-10 break-inside-avoid">
        <h2 className="text-xl font-bold mb-3 border-b pb-1">5. Access Control Policy</h2>
        
        <h3 className="font-semibold mt-4 mb-2">5.1 Authentication</h3>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li>Email/password authentication with email verification required before access</li>
          <li>Passwords hashed using bcrypt with appropriate cost factor</li>
          <li>JWT-based session management with configurable expiry</li>
          <li>Multi-factor authentication available for administrative access</li>
          <li>Account lockout after repeated failed login attempts</li>
        </ul>

        <h3 className="font-semibold mt-4 mb-2">5.2 Authorization</h3>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li><strong>Row-Level Security (RLS):</strong> All database tables enforce RLS policies. Every query is filtered by authenticated user identity (<code>auth.uid()</code>).</li>
          <li><strong>Deny-by-default:</strong> No data is accessible without an explicit policy grant.</li>
          <li><strong>Role-based access:</strong> Admin, owner, team member roles with distinct permissions.</li>
          <li><strong>API-level validation:</strong> Edge Functions verify JWT tokens and ownership before processing requests.</li>
        </ul>

        <h3 className="font-semibold mt-4 mb-2">5.3 Secrets Management</h3>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li>All API keys and tokens stored as encrypted environment secrets</li>
          <li>Payroll integration tokens encrypted with AES-256-GCM before database storage</li>
          <li>Secrets are never exposed in client-side code or logs</li>
          <li>Credentials are rotated on a regular schedule and upon suspected compromise</li>
        </ul>
      </section>

      {/* 6. Encryption */}
      <section className="mb-10 break-inside-avoid">
        <h2 className="text-xl font-bold mb-3 border-b pb-1">6. Encryption Standards</h2>
        
        <h3 className="font-semibold mt-4 mb-2">6.1 Data at Rest</h3>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li>All database storage encrypted using AES-256 at the infrastructure level (AWS managed keys)</li>
          <li>Sensitive fields (payroll API tokens) additionally encrypted at the application layer using AES-256-GCM with 96-bit IV</li>
          <li>Encryption keys derived using SHA-256 key derivation</li>
          <li>File storage buckets encrypted at rest</li>
        </ul>

        <h3 className="font-semibold mt-4 mb-2">6.2 Data in Transit</h3>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li>All communications encrypted using TLS 1.2 or higher</li>
          <li>HTTPS enforced on all endpoints — no plaintext HTTP permitted</li>
          <li>API calls to third-party services (Gusto, etc.) use TLS 1.2+</li>
          <li>Certificate validity monitored and renewed automatically</li>
        </ul>
      </section>

      {/* 7. Vulnerability Management */}
      <section className="mb-10 break-inside-avoid">
        <h2 className="text-xl font-bold mb-3 border-b pb-1">7. Vulnerability Management</h2>
        
        <h3 className="font-semibold mt-4 mb-2">7.1 Scanning & Testing</h3>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li>Automated dependency scanning on every code deployment</li>
          <li>Infrastructure vulnerability scanning performed weekly</li>
          <li>Static application security testing (SAST) integrated into CI/CD pipeline</li>
          <li>Manual security reviews for critical features (authentication, payroll integration, PHI handling)</li>
        </ul>

        <h3 className="font-semibold mt-4 mb-2">7.2 Remediation SLAs</h3>
        <table className="w-full border-collapse border text-sm mt-2">
          <thead><tr className="bg-muted print:bg-gray-100">
            <th className="border p-2 text-left">Severity</th>
            <th className="border p-2 text-left">Remediation Timeline</th>
          </tr></thead>
          <tbody>
            <tr><td className="border p-2">Critical (CVSS 9.0+)</td><td className="border p-2">24 hours</td></tr>
            <tr><td className="border p-2">High (CVSS 7.0–8.9)</td><td className="border p-2">7 days</td></tr>
            <tr><td className="border p-2">Medium (CVSS 4.0–6.9)</td><td className="border p-2">30 days</td></tr>
            <tr><td className="border p-2">Low (CVSS 0.1–3.9)</td><td className="border p-2">90 days</td></tr>
          </tbody>
        </table>

        <h3 className="font-semibold mt-4 mb-2">7.3 Patch Management</h3>
        <p>Dependencies are updated regularly. Critical security patches are applied within 24 hours of release. All patches are tested in a staging environment before production deployment.</p>
      </section>

      {/* 8. Vendor Management */}
      <section className="mb-10 break-inside-avoid">
        <h2 className="text-xl font-bold mb-3 border-b pb-1">8. Third-Party Vendor Management</h2>
        <p className="mb-3">All third-party vendors and sub-processors are evaluated for security posture before onboarding:</p>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li><strong>Pre-onboarding:</strong> Security questionnaire, SOC 2/ISO 27001 certification review, data processing agreement execution</li>
          <li><strong>Ongoing:</strong> Annual security posture reassessment, monitoring of vendor security advisories</li>
          <li><strong>Data minimization:</strong> Vendors receive only the minimum data necessary for their function</li>
        </ul>

        <h3 className="font-semibold mt-4 mb-2">8.1 Current Sub-Processors</h3>
        <table className="w-full border-collapse border text-sm mt-2">
          <thead><tr className="bg-muted print:bg-gray-100">
            <th className="border p-2 text-left">Vendor</th>
            <th className="border p-2 text-left">Purpose</th>
            <th className="border p-2 text-left">Data Processed</th>
            <th className="border p-2 text-left">Certifications</th>
          </tr></thead>
          <tbody>
            <tr><td className="border p-2">AWS</td><td className="border p-2">Infrastructure hosting</td><td className="border p-2">All application data</td><td className="border p-2">SOC 2, ISO 27001, HIPAA</td></tr>
            <tr><td className="border p-2">Gusto</td><td className="border p-2">Payroll integration</td><td className="border p-2">Employee names, hours</td><td className="border p-2">SOC 2 Type 2</td></tr>
          </tbody>
        </table>
      </section>

      {/* 9. Employee Security */}
      <section className="mb-10 break-inside-avoid">
        <h2 className="text-xl font-bold mb-3 border-b pb-1">9. Employee Security Practices</h2>
        <ul className="list-disc list-inside space-y-2 ml-4">
          <li><strong>Background Checks:</strong> All employees undergo background verification prior to hire, including criminal history and identity verification.</li>
          <li><strong>Confidentiality Agreements:</strong> All employees and contractors sign NDAs and confidentiality agreements before accessing any company systems or data.</li>
          <li><strong>Security Training:</strong> Mandatory security awareness training upon hire and annually thereafter, covering phishing recognition, data handling, incident reporting, and secure coding practices.</li>
          <li><strong>Endpoint Security:</strong> All employee devices require encrypted storage, automatic screen lock (5 minutes), endpoint detection and response (EDR) software, and regular OS updates.</li>
          <li><strong>Physical Security:</strong> Access to office spaces requires badge entry. Server infrastructure is hosted in AWS data centers with SOC 2 certified physical security controls including biometric access, 24/7 surveillance, and environmental controls.</li>
          <li><strong>Access Deprovisioning:</strong> Upon termination, all access is revoked within 1 business day. Credentials are rotated for any shared resources.</li>
        </ul>
      </section>

      {/* 10. API Security */}
      <section className="mb-10 break-inside-avoid">
        <h2 className="text-xl font-bold mb-3 border-b pb-1">10. API Security Controls</h2>
        
        <h3 className="font-semibold mt-4 mb-2">10.1 Rate Limiting</h3>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li>All API endpoints enforce rate limits using sliding window counters</li>
          <li>Standard endpoints: 100 requests/minute per client</li>
          <li>Authentication endpoints: 10 attempts/15 minutes per IP</li>
          <li>AI/compute-intensive endpoints: 20 requests/minute</li>
          <li>Rate limit headers (X-RateLimit-Limit, X-RateLimit-Remaining, Retry-After) included in all responses</li>
          <li>HTTP 429 returned when limits exceeded with reset timing</li>
        </ul>

        <h3 className="font-semibold mt-4 mb-2">10.2 Input Validation</h3>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li>All inputs validated server-side using Zod schema validation</li>
          <li>Maximum payload sizes enforced at the infrastructure level</li>
          <li>Query parameters validated for type, length, and allowed values</li>
          <li>Parameterized queries used exclusively — no string interpolation in SQL</li>
          <li>HTML content sanitized with DOMPurify before rendering</li>
          <li>Alphanumeric input validation on sensitive fields to prevent injection</li>
        </ul>

        <h3 className="font-semibold mt-4 mb-2">10.3 OWASP API Security Controls</h3>
        <table className="w-full border-collapse border text-sm mt-2">
          <thead><tr className="bg-muted print:bg-gray-100">
            <th className="border p-2 text-left">OWASP Risk</th>
            <th className="border p-2 text-left">Control Implemented</th>
          </tr></thead>
          <tbody>
            <tr><td className="border p-2">Broken Object Level Auth</td><td className="border p-2">RLS policies validate user ownership on every query</td></tr>
            <tr><td className="border p-2">Broken User Auth</td><td className="border p-2">JWT tokens, bcrypt hashing, email verification, account lockout</td></tr>
            <tr><td className="border p-2">Broken Function Level Auth</td><td className="border p-2">Edge Functions verify JWT + user ownership before processing</td></tr>
            <tr><td className="border p-2">Mass Assignment</td><td className="border p-2">Zod schemas whitelist allowed fields; database columns have defaults</td></tr>
            <tr><td className="border p-2">Rate Limiting</td><td className="border p-2">Sliding window rate limits on all endpoints (see 10.1)</td></tr>
            <tr><td className="border p-2">Injection</td><td className="border p-2">Parameterized queries, DOMPurify sanitization, input validation</td></tr>
            <tr><td className="border p-2">Security Misconfiguration</td><td className="border p-2">Automated security scanning, RLS linting, regular config review</td></tr>
            <tr><td className="border p-2">Insufficient Logging</td><td className="border p-2">Comprehensive audit logs with user ID, action, timestamp, IP</td></tr>
            <tr><td className="border p-2">Improper Assets Management</td><td className="border p-2">Versioned API deployments, deprecated endpoints removed</td></tr>
          </tbody>
        </table>
      </section>

      {/* 11. Infrastructure */}
      <section className="mb-10 break-inside-avoid">
        <h2 className="text-xl font-bold mb-3 border-b pb-1">11. Infrastructure & Architecture Overview</h2>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li><strong>Hosting:</strong> AWS (US regions) via managed cloud platform</li>
          <li><strong>Database:</strong> PostgreSQL with Row-Level Security enforced on all tables</li>
          <li><strong>Compute:</strong> Serverless edge functions (Deno runtime) — no persistent servers to patch</li>
          <li><strong>CDN:</strong> Global CDN with DDoS protection for static assets</li>
          <li><strong>Networking:</strong> All traffic routed through TLS-terminated load balancers. No direct database access from the internet.</li>
          <li><strong>Containerization:</strong> Serverless functions run in isolated containers with resource limits (CPU, memory, execution time)</li>
          <li><strong>Backups:</strong> Automated daily database backups with point-in-time recovery capability</li>
          <li><strong>Environments:</strong> Separate test and production environments. No production data used in testing.</li>
        </ul>
      </section>

      {/* 12. HIPAA */}
      <section className="mb-10 break-inside-avoid">
        <h2 className="text-xl font-bold mb-3 border-b pb-1">12. HIPAA Compliance Controls</h2>
        <p className="mb-3">FocusOS processes Protected Health Information (PHI) for developmental disability service providers and implements the following HIPAA safeguards:</p>
        
        <h3 className="font-semibold mt-4 mb-2">12.1 Administrative Safeguards</h3>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li>Designated security officer responsible for HIPAA compliance</li>
          <li>Workforce security training including PHI handling procedures</li>
          <li>Access management policies with regular access reviews</li>
          <li>Incident response procedures specific to PHI breaches</li>
        </ul>

        <h3 className="font-semibold mt-4 mb-2">12.2 Technical Safeguards</h3>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li>Unique user identification via authenticated sessions</li>
          <li>Automatic logoff after inactivity period</li>
          <li>Comprehensive audit trail: all PHI access logged with user ID, action, timestamp, and IP address via database triggers on ehr_individuals, ehr_assessments, ehr_care_plans, ehr_progress_notes tables</li>
          <li>PHI minimization: AI processing uses anonymized/redacted data tokens</li>
          <li>SSN data limited to last 4 digits only</li>
          <li>Immutable audit logs — no deletion permitted</li>
        </ul>

        <h3 className="font-semibold mt-4 mb-2">12.3 Physical Safeguards</h3>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li>Infrastructure hosted in AWS facilities with SOC 2 certified physical security</li>
          <li>No PHI stored on employee workstations or portable devices</li>
          <li>All data access occurs through authenticated web interface</li>
        </ul>
      </section>

      {/* Footer */}
      <div className="text-center mt-16 pt-6 border-t text-sm text-muted-foreground">
        <p>FocusOS — Security & Privacy Documentation</p>
        <p>Confidential — February 2026</p>
        <p className="mt-2">For questions, contact the Security Team at the incident response email provided in the security questionnaire.</p>
      </div>
    </div>
  );
};

export default SecurityDocumentationPage;

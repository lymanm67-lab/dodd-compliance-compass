import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, FileText, AlertTriangle } from "lucide-react";

const currentYear = new Date().getFullYear();

export function TermsPage() {
  return (
    <Layout>
      <div className="py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
              <FileText className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground">Terms of Use</h1>
              <p className="text-xs sm:text-sm text-muted-foreground">Last updated: {currentYear}</p>
            </div>
          </div>

          <Card>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none pt-6">
              <h2>1. Acceptance of Terms</h2>
              <p>
                By accessing or using FocusOS™ ("the App"), you agree to be bound by these 
                Terms of Use. If you do not agree to these terms, please do not use the App.
              </p>

              <h2>2. Intellectual Property Rights</h2>
              <p>
                The App and all of its contents, features, and functionality are owned by Focused Driven 
                Compliance Advisors, LLC and are protected by United States and international copyright, 
                trademark, and other intellectual property laws.
              </p>
              <p>
                The following are trademarks of Focused Driven Compliance Advisors, LLC:
              </p>
              <ul>
                <li>FocusOS™</li>
                <li>I CAN'T™ Barrier Assessment Framework</li>
                <li>I WILL™ Action Framework</li>
                <li>Bridge to Action™ Methodology</li>
                <li>SCALE Effect™ Blueprint</li>
                <li>SERVE™ Values Framework</li>
              </ul>

              <h2>3. Proprietary Methodologies</h2>
              <p>
                The App contains proprietary methodologies, frameworks, and intellectual property developed 
                by Focused Driven Compliance Advisors, LLC. These include but are not limited to assessment 
                tools, training materials, compliance frameworks, and leadership development resources.
              </p>
              <p>
                You may not copy, reproduce, distribute, transmit, display, perform, publish, license, 
                create derivative works from, transfer, or sell any proprietary content without prior 
                written permission.
              </p>

              <h2>4. Permitted Use</h2>
              <p>You are granted a limited, non-exclusive, non-transferable license to:</p>
              <ul>
                <li>Access and use the App for your personal or organizational compliance purposes</li>
                <li>Generate reports and assessments for internal use</li>
                <li>Share results within your organization for compliance improvement purposes</li>
              </ul>

              <h2>5. Prohibited Activities</h2>
              <p>You may not:</p>
              <ul>
                <li>Reproduce or redistribute the proprietary frameworks for commercial purposes</li>
                <li>Create competing products based on our methodologies</li>
                <li>Remove or alter any trademark, copyright, or proprietary notices</li>
                <li>Use the App to provide consulting services to third parties without authorization</li>
                <li>Reverse engineer or attempt to extract source code from the App</li>
              </ul>

              <h2>6. Disclaimer of Warranties</h2>
              <p>
                THE APP IS PROVIDED "AS IS" WITHOUT WARRANTY OF ANY KIND. WE DO NOT GUARANTEE THAT THE 
                APP WILL ENSURE COMPLIANCE WITH ANY REGULATORY REQUIREMENTS. USERS ARE RESPONSIBLE FOR 
                VERIFYING ALL INFORMATION AND MAKING THEIR OWN COMPLIANCE DECISIONS.
              </p>

              <h2>7. Limitation of Liability</h2>
              <p>
                IN NO EVENT SHALL FOCUSED DRIVEN COMPLIANCE ADVISORS, LLC BE LIABLE FOR ANY INDIRECT, 
                INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING FROM YOUR USE OF THE APP.
              </p>

              <h2>8. Contact Information</h2>
              <p>
                For questions about these Terms of Use, please contact us at{" "}
                <a href="https://focuseddrivencompliance.com" target="_blank" rel="noopener noreferrer">
                  focuseddrivencompliance.com
                </a>
              </p>

              <div className="mt-8 p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  © {currentYear} Focused Driven Compliance Advisors, LLC. All rights reserved.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

export function PrivacyPage() {
  return (
    <Layout>
      <div className="py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground">Privacy Policy</h1>
              <p className="text-xs sm:text-sm text-muted-foreground">Effective Date: February 16, 2026 | Last Updated: February 16, 2026</p>
            </div>
          </div>

          <Card>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none pt-6">
              <p>
                Focused Driven Compliance Advisors, LLC ("Company," "we," "us," or "our") operates the FocusOS™ platform 
                (the "Service"). This Privacy Policy explains how we collect, use, disclose, and safeguard your information 
                when you use our Service. By accessing or using FocusOS™, you agree to this Privacy Policy.
              </p>

              <h2>1. Information We Collect</h2>
              <h3>1.1 Information You Provide</h3>
              <ul>
                <li><strong>Account Information:</strong> Name, email address, phone number, organization name, provider type, and role.</li>
                <li><strong>Compliance Data:</strong> Assessment responses, audit documentation, policy records, and regulatory filings.</li>
                <li><strong>Staff & HR Data:</strong> Employee names, certifications, training records, and credential expiration dates.</li>
                <li><strong>Client/Individual Records:</strong> Names, dates of birth, Medicaid IDs, diagnosis codes, care plans, and progress notes (collectively, "Protected Health Information" or "PHI").</li>
                <li><strong>Electronic Visit Verification (EVV):</strong> Visit timestamps, GPS coordinates, caregiver and client identifiers.</li>
                <li><strong>Payroll Integration Data:</strong> Timesheet hours, pay rates, and employee identifiers synced with third-party payroll providers (e.g., Gusto).</li>
                <li><strong>Payment Information:</strong> Billing details processed through Stripe; we do not store full credit card numbers.</li>
              </ul>

              <h3>1.2 Information Collected Automatically</h3>
              <ul>
                <li><strong>Usage Data:</strong> Pages visited, features used, session duration, and interaction patterns.</li>
                <li><strong>Device Information:</strong> Browser type, operating system, IP address, and device identifiers.</li>
                <li><strong>Cookies & Tracking:</strong> Session cookies for authentication; analytics cookies with your consent.</li>
              </ul>

              <h2>2. How We Use Your Information</h2>
              <ul>
                <li>Provide, operate, and maintain the FocusOS™ platform and its compliance tools.</li>
                <li>Process and manage your account, subscriptions, and billing.</li>
                <li>Generate compliance reports, audit readiness assessments, and regulatory alerts.</li>
                <li>Facilitate payroll integrations with authorized third-party providers.</li>
                <li>Send notifications about compliance deadlines, regulatory changes, and system updates.</li>
                <li>Improve our services through anonymized, aggregated analytics.</li>
                <li>Respond to your inquiries and provide customer support.</li>
                <li>Comply with legal obligations and enforce our Terms of Service.</li>
              </ul>

              <h2>3. HIPAA Compliance</h2>
              <p>
                FocusOS™ processes Protected Health Information (PHI) on behalf of Ohio HCBS provider agencies. 
                We maintain HIPAA compliance through the following safeguards:
              </p>
              <ul>
                <li><strong>Encryption:</strong> AES-256 encryption at rest; TLS 1.2+ encryption in transit for all data.</li>
                <li><strong>Access Controls:</strong> Row-Level Security (RLS) ensures each user can only access their own organization's data. All database queries are scoped to the authenticated user's <code>auth.uid()</code>.</li>
                <li><strong>Audit Logging:</strong> All access to and modifications of PHI (EHR records, assessments, care plans, progress notes) are recorded in immutable audit logs with timestamps, user IDs, and action details.</li>
                <li><strong>Minimum Necessary Standard:</strong> We collect and process only the minimum PHI necessary to provide our services.</li>
                <li><strong>Business Associate Agreements (BAAs):</strong> We execute BAAs with all subprocessors who handle PHI on our behalf.</li>
                <li><strong>SSN Protection:</strong> Social Security Numbers are stored only as the last four digits.</li>
              </ul>

              <h2>4. Data Sharing & Third-Party Integrations</h2>
              <h3>4.1 We Do Not Sell Your Data</h3>
              <p>
                We do not sell, rent, or trade your personal information or PHI to any third party for 
                marketing or advertising purposes.
              </p>

              <h3>4.2 Authorized Third-Party Services</h3>
              <p>We share data with the following categories of service providers, under contract and subject to confidentiality obligations:</p>
              <ul>
                <li><strong>Cloud Infrastructure:</strong> AWS (hosting, compute, storage) — data resides in US regions.</li>
                <li><strong>Authentication & Database:</strong> Supabase (user authentication, PostgreSQL database, edge functions).</li>
                <li><strong>Payment Processing:</strong> Stripe (subscription billing, payment processing) — PCI DSS Level 1 compliant.</li>
                <li><strong>Payroll Integration:</strong> Gusto (timesheet synchronization for authorized provider agencies) — data shared only with explicit user authorization via OAuth 2.0.</li>
                <li><strong>Email Communications:</strong> Transactional emails for account verification, compliance alerts, and system notifications.</li>
              </ul>

              <h3>4.3 Legal Disclosures</h3>
              <p>We may disclose your information if required by law, regulation, legal process, or governmental request, including:</p>
              <ul>
                <li>Compliance with DODD audit requirements or regulatory investigations.</li>
                <li>Response to valid subpoenas, court orders, or law enforcement requests.</li>
                <li>Protection of the rights, safety, or property of our users or the public.</li>
              </ul>

              <h2>5. Data Retention & Destruction</h2>
              <ul>
                <li><strong>Compliance Records:</strong> Retained for 7 years from the date of creation, consistent with Ohio DODD record retention requirements.</li>
                <li><strong>Account Data:</strong> Retained for the duration of your active account plus 90 days after account closure.</li>
                <li><strong>Audit Logs:</strong> Retained for 7 years and are immutable (cannot be modified or deleted).</li>
                <li><strong>Payment Records:</strong> Retained as required by applicable tax and financial regulations.</li>
                <li><strong>Destruction:</strong> Upon expiration of retention periods, data is securely deleted using cryptographic erasure methods.</li>
              </ul>

              <h2>6. Data Security</h2>
              <ul>
                <li><strong>Infrastructure:</strong> Serverless architecture on AWS with automatic scaling and redundancy.</li>
                <li><strong>Input Validation:</strong> Zod schema validation on all API inputs; DOMPurify sanitization to prevent XSS attacks.</li>
                <li><strong>API Security:</strong> Rate limiting, CORS enforcement, and authentication required on all endpoints.</li>
                <li><strong>Payroll Token Security:</strong> OAuth tokens for payroll integrations are encrypted with AES-256-GCM.</li>
                <li><strong>Vulnerability Management:</strong> Regular dependency updates and security reviews of all code changes.</li>
                <li><strong>Incident Response:</strong> Documented incident response procedures with 24-hour notification SLA for PHI breaches.</li>
              </ul>

              <h2>7. Your Rights</h2>
              <p>You have the following rights regarding your personal information:</p>
              <ul>
                <li><strong>Access:</strong> Request a copy of the personal data we hold about you.</li>
                <li><strong>Correction:</strong> Request correction of inaccurate or incomplete data.</li>
                <li><strong>Deletion:</strong> Request deletion of your personal data, subject to legal retention requirements.</li>
                <li><strong>Data Portability:</strong> Export your data in standard formats (CSV, JSON) via the platform's export tools.</li>
                <li><strong>Restriction:</strong> Request restriction of processing in certain circumstances.</li>
                <li><strong>Withdraw Consent:</strong> Withdraw consent for optional data processing at any time.</li>
                <li><strong>HIPAA Rights:</strong> If applicable, exercise your rights under HIPAA including access to PHI, amendment requests, and accounting of disclosures.</li>
              </ul>
              <p>
                To exercise any of these rights, contact us at{" "}
                <a href="mailto:privacy@focusdrivencompliance.com">privacy@focusdrivencompliance.com</a>.
                We will respond within 30 days.
              </p>

              <h2>8. Children's Privacy</h2>
              <p>
                FocusOS™ is not directed to individuals under the age of 18. We do not knowingly collect 
                personal information from children. If we become aware that we have collected personal 
                information from a child, we will take steps to delete it promptly.
              </p>

              <h2>9. Cookies & Tracking Technologies</h2>
              <ul>
                <li><strong>Essential Cookies:</strong> Required for authentication and session management. Cannot be disabled.</li>
                <li><strong>Analytics Cookies:</strong> Used to understand platform usage patterns. Can be disabled via browser settings.</li>
                <li><strong>No Third-Party Advertising Cookies:</strong> We do not use advertising cookies or share data with ad networks.</li>
              </ul>

              <h2>10. Changes to This Policy</h2>
              <p>
                We may update this Privacy Policy from time to time. We will notify you of any material 
                changes by posting the new Privacy Policy on this page and updating the "Last Updated" date. 
                For significant changes affecting PHI handling, we will provide direct notification via email.
              </p>

              <h2>11. Contact Information</h2>
              <p>For questions, concerns, or requests regarding this Privacy Policy:</p>
              <ul>
                <li><strong>Company:</strong> Focused Driven Compliance Advisors, LLC</li>
                <li><strong>Privacy Contact:</strong> <a href="mailto:privacy@focusdrivencompliance.com">privacy@focusdrivencompliance.com</a></li>
                <li><strong>Website:</strong> <a href="https://focusdrivencompliance.com" target="_blank" rel="noopener noreferrer">focusdrivencompliance.com</a></li>
              </ul>

              <div className="mt-8 p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  © {currentYear} Focused Driven Compliance Advisors, LLC. All rights reserved.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

export function DisclaimerPage() {
  return (
    <Layout>
      <div className="py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground">Disclaimer</h1>
              <p className="text-xs sm:text-sm text-muted-foreground">Last updated: {currentYear}</p>
            </div>
          </div>

          <Card>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none pt-6">
              <h2>Professional Disclaimer</h2>
              <p>
                The information provided by FocusOS™ is for general informational 
                and educational purposes only. It is not intended to be and should not be construed as 
                legal, regulatory, or professional compliance advice.
              </p>

              <h2>No Guarantee of Compliance</h2>
              <p>
                While we strive to provide accurate and up-to-date information, Focused Driven Compliance 
                Advisors, LLC makes no representations or warranties of any kind, express or implied, about 
                the completeness, accuracy, reliability, or suitability of the information contained in 
                this App.
              </p>
              <p>
                <strong>Using this App does not guarantee that your organization will pass any audit, 
                survey, or regulatory review.</strong> Users are responsible for verifying all information 
                and making their own compliance decisions.
              </p>

              <h2>Regulatory Changes</h2>
              <p>
                Ohio DODD regulations and requirements are subject to change. While we make efforts to 
                keep our content current, there may be delays in updating information. Always verify 
                current requirements with official DODD sources.
              </p>

              <h2>Proprietary Content</h2>
              <p>
                The methodologies, frameworks, and tools within this App—including but not limited to 
                the I CAN'T™ Framework, I WILL™ Framework, Bridge to Action™ Methodology, SCALE Effect™ 
                Blueprint, and SERVE™ Values Framework—are proprietary intellectual property of Focused 
                Driven Compliance Advisors, LLC.
              </p>

              <h2>Limitation of Liability</h2>
              <p>
                In no event will Focused Driven Compliance Advisors, LLC be liable for any loss or 
                damage including without limitation, indirect or consequential loss or damage, or any 
                loss or damage whatsoever arising from loss of data or profits arising out of, or in 
                connection with, the use of this App.
              </p>

              <h2>External Links</h2>
              <p>
                This App may contain links to external websites. We have no control over the nature, 
                content, and availability of those sites. The inclusion of any links does not necessarily 
                imply a recommendation or endorsement.
              </p>

              <h2>Contact</h2>
              <p>
                If you have questions about this disclaimer, please contact us at{" "}
                <a href="https://focuseddrivencompliance.com" target="_blank" rel="noopener noreferrer">
                  focuseddrivencompliance.com
                </a>
              </p>

              <div className="mt-8 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
                  By using FocusOS™, you acknowledge that you have read, understood, 
                  and agree to this disclaimer.
                </p>
              </div>

              <div className="mt-4 p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  © {currentYear} Focused Driven Compliance Advisors, LLC. All rights reserved.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

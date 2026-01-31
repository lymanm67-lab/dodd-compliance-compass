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
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground whitespace-nowrap">Terms of Use</h1>
              <p className="text-xs sm:text-sm text-muted-foreground">Last updated: {currentYear}</p>
            </div>
          </div>

          <Card>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none pt-6">
              <h2>1. Acceptance of Terms</h2>
              <p>
                By accessing or using the Compliance Compass App™ ("the App"), you agree to be bound by these 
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
                <li>Compliance Compass App™</li>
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
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground whitespace-nowrap">Privacy Policy</h1>
              <p className="text-xs sm:text-sm text-muted-foreground">Last updated: {currentYear}</p>
            </div>
          </div>

          <Card>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none pt-6">
              <h2>1. Information We Collect</h2>
              <p>
                Compliance Compass App™ collects information that you provide directly to us, including:
              </p>
              <ul>
                <li>Account information (name, email address)</li>
                <li>Assessment responses and compliance data</li>
                <li>Journal entries and goal-setting information</li>
                <li>Staff and certification tracking data</li>
              </ul>

              <h2>2. How We Use Your Information</h2>
              <p>We use the information we collect to:</p>
              <ul>
                <li>Provide and maintain the App services</li>
                <li>Send you reminders and notifications you have opted into</li>
                <li>Generate compliance reports and assessments</li>
                <li>Improve our services and develop new features</li>
              </ul>

              <h2>3. Data Storage and Security</h2>
              <p>
                Your data is stored securely using industry-standard encryption and security practices. 
                We use secure cloud infrastructure to protect your information.
              </p>

              <h2>4. Data Sharing</h2>
              <p>
                We do not sell your personal information. We may share your information only in the 
                following circumstances:
              </p>
              <ul>
                <li>With your consent</li>
                <li>To comply with legal obligations</li>
                <li>To protect our rights and property</li>
              </ul>

              <h2>5. Your Rights</h2>
              <p>You have the right to:</p>
              <ul>
                <li>Access your personal data</li>
                <li>Request correction of inaccurate data</li>
                <li>Request deletion of your data</li>
                <li>Opt out of marketing communications</li>
              </ul>

              <h2>6. Contact Us</h2>
              <p>
                For privacy-related inquiries, please contact us at{" "}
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
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground whitespace-nowrap">Disclaimer</h1>
              <p className="text-xs sm:text-sm text-muted-foreground">Last updated: {currentYear}</p>
            </div>
          </div>

          <Card>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none pt-6">
              <h2>Professional Disclaimer</h2>
              <p>
                The information provided by the Compliance Compass App™ is for general informational 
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
                  By using the Compliance Compass App™, you acknowledge that you have read, understood, 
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

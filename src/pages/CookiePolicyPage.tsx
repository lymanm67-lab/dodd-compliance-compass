import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Cookie } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";

const currentYear = new Date().getFullYear();

export default function CookiePolicyPage() {
  return (
    <Layout>
      <SEOHead
        title="Cookie & Tracking Policy"
        description="How FocusOS™ uses cookies, analytics, and tracking technologies."
        url="/cookies"
      />
      <div className="py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
              <Cookie className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground">
                Cookie & Tracking Policy
              </h1>
              <p className="text-xs sm:text-sm text-foreground">Last updated: {currentYear}</p>
            </div>
          </div>

          <Card>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none pt-6">
              <h2>1. What Are Cookies?</h2>
              <p>
                Cookies are small text files placed on your device when you visit FocusOS™. They help us
                keep you signed in, remember preferences, and understand how the platform is used so we can
                improve it.
              </p>

              <h2>2. Categories of Cookies & Trackers We Use</h2>
              <h3>a. Strictly Necessary</h3>
              <p>
                Required for core platform functions: authentication, session management, security,
                CSRF protection, and load balancing. These cannot be disabled.
              </p>
              <h3>b. Functional</h3>
              <p>
                Remember preferences such as theme, sidebar state, last-visited workspace, and demo-mode
                toggles. Disabling these may degrade the user experience.
              </p>
              <h3>c. Analytics</h3>
              <p>
                We use first-party and privacy-respecting analytics to measure feature usage, page
                performance, and error rates. Analytics data is aggregated and does not include PHI.
              </p>
              <h3>d. Marketing & Attribution</h3>
              <p>
                Limited UTM and referral tracking on public marketing pages (e.g.,
                <code> focusosapp.com</code> landing pages) to measure campaign performance. No marketing
                cookies are set inside the authenticated FocusOS™ application.
              </p>

              <h2>3. Third-Party Services That May Set Cookies</h2>
              <ul>
                <li>Lovable Cloud (Supabase) – authentication and session</li>
                <li>Stripe – billing checkout and fraud prevention</li>
                <li>Resend – transactional email link tracking (open / click)</li>
                <li>Zoom – embedded coaching video sessions</li>
              </ul>
              <p>
                A current list of all third parties that may process your data is available on the{" "}
                <a href="/subprocessors">Subprocessor List</a>.
              </p>

              <h2>4. Do Not Track & Browser Controls</h2>
              <p>
                Most browsers allow you to refuse or delete cookies through settings. Blocking strictly
                necessary cookies will prevent you from signing in. We honor browser-level "Do Not Track"
                signals for analytics where technically feasible.
              </p>

              <h2>5. HIPAA & PHI</h2>
              <p>
                No cookies, pixels, or analytics scripts are loaded on pages that render Protected Health
                Information (PHI). Audit, EHR, and client-record screens are excluded from third-party
                tracking by design.
              </p>

              <h2>6. Changes to This Policy</h2>
              <p>
                We may update this policy as our platform evolves. Material changes will be announced
                in-app and via email to account owners.
              </p>

              <h2>7. Contact</h2>
              <p>
                Questions about cookies or tracking? Email{" "}
                <a href="mailto:info@focuseddriven.com">info@focuseddriven.com</a>.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

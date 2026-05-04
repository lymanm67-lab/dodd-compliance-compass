import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2 } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";

const currentYear = new Date().getFullYear();

interface Subprocessor {
  name: string;
  purpose: string;
  dataTypes: string;
  location: string;
  baa: "Yes" | "N/A";
}

const subprocessors: Subprocessor[] = [
  {
    name: "Lovable Cloud (Supabase)",
    purpose: "Primary database, authentication, file storage, edge functions",
    dataTypes: "Account data, agency records, PHI (encrypted at rest)",
    location: "United States",
    baa: "Yes",
  },
  {
    name: "Resend",
    purpose: "Transactional email delivery (notifications, magic links, coaching emails)",
    dataTypes: "Email address, message metadata",
    location: "United States",
    baa: "Yes",
  },
  {
    name: "Stripe",
    purpose: "Subscription billing, payment processing, Stripe Connect for affiliate payouts",
    dataTypes: "Billing contact, last-4 of card, payout banking (affiliates only)",
    location: "United States",
    baa: "N/A",
  },
  {
    name: "Zoom",
    purpose: "Coaching video sessions and group coaching meetings",
    dataTypes: "Meeting metadata, participant email",
    location: "United States",
    baa: "Yes",
  },
  {
    name: "Google AI Studio (Gemini API)",
    purpose: "AI assistance: receipt OCR, business-card OCR, compliance Q&A (FLO assistant)",
    dataTypes: "User-submitted text, optional image content (no PHI by policy)",
    location: "United States",
    baa: "N/A",
  },
  {
    name: "OpenAI",
    purpose: "AI text generation for select compliance and coaching workflows",
    dataTypes: "User-submitted text (no PHI by policy)",
    location: "United States",
    baa: "N/A",
  },
  {
    name: "Twilio",
    purpose: "SMS notifications and outreach (opt-in only)",
    dataTypes: "Phone number, message content",
    location: "United States",
    baa: "Yes",
  },
  {
    name: "InVideo.ai",
    purpose: "Video generation handoff for Studio Agent multimedia output",
    dataTypes: "User-submitted prompts and scripts",
    location: "United States",
    baa: "N/A",
  },
];

export default function SubprocessorsPage() {
  return (
    <Layout>
      <SEOHead
        title="Subprocessor List"
        description="Current list of third-party services that may process FocusOS™ customer data."
        url="/subprocessors"
      />
      <div className="py-8 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground">
                Subprocessor List
              </h1>
              <p className="text-xs sm:text-sm text-foreground">Last updated: {currentYear}</p>
            </div>
          </div>

          <Card className="mb-6">
            <CardContent className="pt-6 prose prose-sm dark:prose-invert max-w-none">
              <p>
                FocusOS™ is operated by Focused Driven Compliance Advisors, LLC. We use a small number of
                vetted third-party services ("subprocessors") to operate the platform. We sign a Business
                Associate Agreement (BAA) with every subprocessor that may process Protected Health
                Information (PHI). Subprocessors marked <strong>N/A</strong> are not used to process PHI by
                policy.
              </p>
              <p>
                We provide at least <strong>30 days' notice</strong> to active customers before adding or
                materially changing a subprocessor that processes PHI. To be notified, email{" "}
                <a href="mailto:info@focuseddriven.com">info@focuseddriven.com</a> with subject
                "Subprocessor Notifications."
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left">
                      <th className="py-3 pr-4 font-semibold">Subprocessor</th>
                      <th className="py-3 pr-4 font-semibold">Purpose</th>
                      <th className="py-3 pr-4 font-semibold">Data Types</th>
                      <th className="py-3 pr-4 font-semibold">Location</th>
                      <th className="py-3 font-semibold">BAA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subprocessors.map((s) => (
                      <tr key={s.name} className="border-b border-border/60 align-top">
                        <td className="py-3 pr-4 font-medium">{s.name}</td>
                        <td className="py-3 pr-4 text-muted-foreground">{s.purpose}</td>
                        <td className="py-3 pr-4 text-muted-foreground">{s.dataTypes}</td>
                        <td className="py-3 pr-4 text-muted-foreground">{s.location}</td>
                        <td className="py-3">
                          <Badge
                            variant="outline"
                            className={
                              s.baa === "Yes"
                                ? "border-emerald-500/40 text-emerald-600"
                                : "border-muted-foreground/30 text-muted-foreground"
                            }
                          >
                            {s.baa}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <p className="text-xs text-muted-foreground mt-4">
            Need this list as a PDF for a vendor security questionnaire? Visit the{" "}
            <a href="/trust" className="underline">
              Trust & Security Center
            </a>{" "}
            and download the Security Summary PDF, which includes this subprocessor list.
          </p>
        </div>
      </div>
    </Layout>
  );
}

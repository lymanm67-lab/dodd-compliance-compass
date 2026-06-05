import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { CheckCircle2, ArrowRight, Calendar, ClipboardList, FolderLock, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ComplianceDisclaimer } from "@/components/pauseWebinar/ComplianceDisclaimer";

const NEXT_STEPS = [
  { icon: Calendar, text: "Check your email for webinar details." },
  { icon: ClipboardList, text: "Complete your Provider Pause Readiness Checklist." },
  { icon: FolderLock, text: "Gather your key documents." },
  { icon: Phone, text: "Book a Provider Pause Readiness Call if you want personal guidance." },
];

export default function WebinarPauseConfirmationPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 text-slate-100">
      <Helmet>
        <title>You're Registered — DODD Provider Pause Readiness Webinar | FocusOS</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <section className="max-w-3xl mx-auto px-4 pt-20 pb-12 text-center">
        <div className="h-16 w-16 rounded-full bg-teal-500/20 text-teal-300 mx-auto flex items-center justify-center mb-4">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-100">You Are Registered</h1>
        <p className="mt-4 text-lg text-slate-300">
          You are now registered for the 90-minute DODD Provider Pause Readiness Webinar. Attend live to unlock the exclusive 3-Day Masterclass offer for attendees.
        </p>
      </section>

      <section className="max-w-3xl mx-auto px-4 pb-12">
        <Card className="bg-slate-900/80 border-teal-500/20">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-slate-100 mb-4">Your next steps</h2>
            <ol className="space-y-3">
              {NEXT_STEPS.map((s, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-full bg-teal-500/15 text-teal-300 flex items-center justify-center text-sm font-bold shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <s.icon className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-200">{s.text}</span>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          <Button size="lg" asChild className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold">
            <Link to="/pause-readiness/checklist">
              Start My Readiness Checklist <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild className="border-teal-400 text-teal-200 hover:bg-slate-800">
            <Link to="/webinars/dodd-pause-readiness/book-call">Book a Readiness Call</Link>
          </Button>
        </div>
      </section>

      <section className="pb-14 max-w-3xl mx-auto px-4">
        <ComplianceDisclaimer />
      </section>
    </div>
  );
}

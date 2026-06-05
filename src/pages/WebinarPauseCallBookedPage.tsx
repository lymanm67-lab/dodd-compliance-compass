import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Calendar, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function WebinarPauseCallBookedPage() {
  const loc = useLocation();
  const state = (loc.state ?? {}) as { when?: string; firstName?: string; topic?: string };
  const whenDate = state.when ? new Date(state.when) : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 text-slate-100">
      <Helmet>
        <title>Call Request Received | FocusOS</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <section className="max-w-3xl mx-auto px-4 pt-20 pb-12 text-center">
        <div className="h-16 w-16 rounded-full bg-teal-500/20 text-teal-300 mx-auto flex items-center justify-center mb-4">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold">
          {state.firstName ? `Thanks, ${state.firstName}!` : "We got your request."}
        </h1>
        <p className="mt-4 text-lg text-slate-300">
          Your Provider Pause Readiness Call request has been saved. We'll confirm the time by email within 1 business day.
        </p>
      </section>

      <section className="max-w-3xl mx-auto px-4 pb-12">
        <Card className="bg-slate-900/80 border-teal-500/20">
          <CardContent className="p-6 space-y-3">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-teal-300" />
              <div>
                <div className="text-xs uppercase tracking-wide text-slate-400">Requested time</div>
                <div className="font-semibold">
                  {whenDate ? format(whenDate, "EEEE, MMMM d, yyyy 'at' h:mm a") : "Time on file"}
                </div>
              </div>
            </div>
            {state.topic && (
              <div className="text-sm text-slate-300">
                <span className="text-slate-400">Topic: </span>{state.topic}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          <Button size="lg" asChild className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold">
            <Link to="/pause-readiness/checklist">
              Start My Readiness Checklist <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild className="border-teal-400 text-teal-200 hover:bg-slate-800">
            <Link to="/webinars/dodd-pause-readiness">Back to the webinar</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

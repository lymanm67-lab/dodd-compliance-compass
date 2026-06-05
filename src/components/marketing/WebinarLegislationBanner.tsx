import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { HOMEPAGE_WEBINAR_BANNER } from "@/config/pauseWebinar";

/**
 * Homepage banner for the DODD Provider Pause Readiness Webinar Series.
 * Calm-urgency tone; routes to the webinar landing page registration anchor.
 */
export function WebinarLegislationBanner() {
  return (
    <section
      aria-label="DODD Provider Pause Readiness Webinar"
      className="w-full bg-gradient-to-r from-amber-50 via-white to-amber-50 border-b border-amber-200"
    >
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-start md:items-center gap-3 md:gap-6">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="h-10 w-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm md:text-base font-bold text-slate-900 leading-snug">
              {HOMEPAGE_WEBINAR_BANNER.headline}
            </p>
            <p className="text-xs md:text-sm text-slate-700 mt-0.5 leading-snug">
              {HOMEPAGE_WEBINAR_BANNER.body}
            </p>
          </div>
        </div>
        <Link
          to={HOMEPAGE_WEBINAR_BANNER.href}
          className="inline-flex items-center gap-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 shadow-sm"
        >
          {HOMEPAGE_WEBINAR_BANNER.cta}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}

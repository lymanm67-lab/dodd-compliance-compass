import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Play, Sunrise, LayoutDashboard, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Helmet } from "react-helmet-async";

import dayCover from "@/assets/day-life/sarah-01-morning.jpg";
import tourCover from "@/assets/focusos-tour/sarah-02-dashboard.jpg";
import hiringCover from "@/assets/hiring-lifecycle/sarah-04-interview.jpg";

const DEMOS = [
  {
    id: "day-in-the-life",
    title: "A Day in the Life",
    subtitle: "Cinematic narrative · 10 chapters",
    description: "Follow Sarah through a real day running her DODD agency on FocusOS — from morning compliance to end-of-day wrap-up. Best for prospects, investors, and county boards.",
    href: "/demo/day-in-the-life",
    cover: dayCover,
    Icon: Sunrise,
    accent: "#f97316",
    audience: "For prospects & stakeholders",
  },
  {
    id: "how-to-use",
    title: "How to Use FocusOS",
    subtitle: "Power-user tour · 10 features",
    description: "A guided walkthrough of every key feature you'll use daily — dashboard, scheduling, compliance, billing, HR, and analytics. Best for new subscribers and team training.",
    href: "/demo/how-to-use-focusos",
    cover: tourCover,
    Icon: LayoutDashboard,
    accent: "#8b5cf6",
    audience: "For new subscribers & teams",
  },
  {
    id: "hiring-lifecycle",
    title: "The Hiring Lifecycle",
    subtitle: "Recruiting demo · 10 stages",
    description: "Watch a complete DSP hiring cycle — from identifying the need through interview, background checks, onboarding, training, and 30-day retention. Best for HR leaders.",
    href: "/demo/hiring-lifecycle",
    cover: hiringCover,
    Icon: UserPlus,
    accent: "#ec4899",
    audience: "For HR & operations leaders",
  },
];

export default function DemosHubPage() {
  return (
    <>
      <Helmet>
        <title>FocusOS Interactive Demos — See It in Action</title>
        <meta name="description" content="Three cinematic demos of FocusOS for DODD agency owners: a day in the life, the daily power-user tour, and the complete DSP hiring lifecycle." />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
        <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-20">
          <div className="text-center mb-12 md:mb-16">
            <Badge className="mb-4 bg-gradient-to-r from-orange-500 to-pink-500 text-white border-0">
              <Sparkles className="w-3 h-3 mr-1" /> Cinematic Demos
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight bg-gradient-to-br from-slate-900 to-slate-600 bg-clip-text text-transparent">
              See FocusOS in Action
            </h1>
            <p className="mt-4 text-lg md:text-xl text-slate-600 max-w-2xl mx-auto">
              Three narrated walkthroughs starring Sarah — pick the one that fits your audience.
            </p>
          </div>

          <div className="grid gap-6 md:gap-8 md:grid-cols-3">
            {DEMOS.map((demo, i) => (
              <motion.div
                key={demo.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  to={demo.href}
                  className="group block rounded-3xl overflow-hidden bg-white shadow-xl ring-1 ring-slate-200 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                  style={{ boxShadow: `0 20px 50px -20px ${demo.accent}40` }}
                >
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={demo.cover}
                      alt={demo.title}
                      loading="lazy"
                      width={1280}
                      height={832}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 mix-blend-multiply opacity-40" style={{ background: `linear-gradient(135deg, ${demo.accent}, transparent)` }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    <div className="absolute top-4 left-4">
                      <div className="p-2.5 rounded-xl backdrop-blur-md ring-1 ring-white/30 shadow-lg" style={{ background: `${demo.accent}cc` }}>
                        <demo.Icon className="w-5 h-5 text-white" />
                      </div>
                    </div>

                    <div className="absolute bottom-4 right-4">
                      <div className="w-12 h-12 rounded-full bg-white/95 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 text-slate-900 ml-0.5" fill="currentColor" />
                      </div>
                    </div>

                    <div className="absolute bottom-4 left-4">
                      <Badge className="bg-white/15 text-white border-white/30 backdrop-blur-md">
                        {demo.subtitle}
                      </Badge>
                    </div>
                  </div>

                  <div className="p-6">
                    <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: demo.accent }}>
                      {demo.audience}
                    </p>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2 group-hover:text-slate-700">
                      {demo.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">
                      {demo.description}
                    </p>
                    <div className="flex items-center text-sm font-semibold" style={{ color: demo.accent }}>
                      Watch demo
                      <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="mt-16 max-w-2xl mx-auto">
            <Link
              to="/learn?tab=onboarding"
              className="group flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-5 text-white shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-white/80">Next step</p>
                <p className="text-lg font-bold">Ready to set up your agency?</p>
                <p className="text-sm text-white/85">Jump into Onboarding — guided setup in 7 steps.</p>
              </div>
              <ArrowRight className="w-6 h-6 shrink-0 group-hover:translate-x-1 transition-transform" />
            </Link>
            <p className="mt-6 text-center text-sm text-slate-500">
              All demos include narrated audio (mute anytime), keyboard shortcuts, and a presenter mode for live screenings.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

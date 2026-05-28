import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Smartphone, MapPin, Camera, CheckCircle2, Clock, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { ZIONS_AGENCY } from "@/lib/zions/agencyProfile";

const STEPS = [
  { icon: Smartphone, title: "Open FocusOS on your phone", body: "Tap the home-screen icon. Sign in once — magic link keeps you logged in for 30 days." },
  { icon: Clock,      title: `Pick ${ZIONS_AGENCY.individuals[0].name}`, body: "Your scheduled clients appear first. Tap the green CLOCK IN button on the active shift." },
  { icon: MapPin,     title: "Verify location (EVV)", body: "Phone confirms you're at the service address. One tap to approve." },
  { icon: Camera,     title: "Selfie verify", body: "Quick selfie — proves it's you, not someone clocking in for you. Saved with the visit." },
  { icon: CheckCircle2, title: "Clock OUT at end of shift", body: "Add a 1-line note (or voice-to-text). Units calculate automatically. Done." },
];

export function ZionsClockInWalkthrough() {
  const [step, setStep] = useState(0);
  const S = STEPS[step];
  return (
    <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-sky-50">
      <CardContent className="p-6 grid md:grid-cols-2 gap-6 items-center">
        <div className="space-y-4">
          <div className="text-sm font-semibold text-blue-700">Step {step + 1} of {STEPS.length}</div>
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-blue-600 text-white p-3"><S.icon className="h-6 w-6" /></div>
                <h3 className="text-xl font-bold text-slate-900">{S.title}</h3>
              </div>
              <p className="text-slate-700">{S.body}</p>
            </motion.div>
          </AnimatePresence>
          <div className="flex gap-2 pt-2">
            <Button variant="outline" disabled={step === 0} onClick={() => setStep(s => s - 1)}>Back</Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={() => setStep(s => s + 1)} className="bg-blue-600 hover:bg-blue-700">
                Next <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Link to="/scheduling"><Button className="bg-blue-600 hover:bg-blue-700">Try it in Scheduling →</Button></Link>
            )}
          </div>
        </div>
        {/* Phone mock */}
        <div className="mx-auto w-[240px] h-[460px] rounded-[36px] bg-slate-900 p-3 shadow-2xl">
          <div className="h-full rounded-[28px] bg-white overflow-hidden flex flex-col">
            <div className="bg-blue-600 text-white text-center text-xs py-2 font-semibold">Zion's Caregivers</div>
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                className="flex-1 flex flex-col items-center justify-center p-4 gap-3 text-center"
              >
                <S.icon className="h-12 w-12 text-blue-600" />
                <div className="text-sm font-semibold text-slate-900">{S.title}</div>
                {step === 1 && <div className="rounded-lg bg-blue-50 text-blue-900 px-3 py-2 text-xs">{ZIONS_AGENCY.individuals[0].name}<br/>HPC · 9:00 AM</div>}
                {step === 2 && <div className="text-xs text-slate-500">📍 50 Cotter Ave · matched</div>}
                {step === 4 && <div className="rounded bg-emerald-100 text-emerald-800 text-xs px-2 py-1">✓ 8 units logged</div>}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

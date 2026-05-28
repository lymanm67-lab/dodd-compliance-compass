import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Smartphone, MapPin, Camera, CheckCircle2, Clock, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { ZIONS_AGENCY } from "@/lib/zions/agencyProfile";

import walkOpen from "@/assets/zions/walk-1-open.jpg";
import walkPick from "@/assets/zions/walk-2-pick.jpg";
import walkLocation from "@/assets/zions/walk-3-location.jpg";
import walkSelfie from "@/assets/zions/walk-4-selfie.jpg";
import walkClockout from "@/assets/zions/walk-5-clockout.jpg";

const STEPS = [
  { icon: Smartphone, image: walkOpen,     title: "Open FocusOS on your phone", body: "Tap the home-screen icon. Sign in once — magic link keeps you logged in for 30 days." },
  { icon: Clock,      image: walkPick,     title: `Pick ${ZIONS_AGENCY.individuals[0].name}`, body: "Your scheduled clients appear first. Tap the green CLOCK IN button on the active shift." },
  { icon: MapPin,     image: walkLocation, title: "Verify location (EVV)", body: "Phone confirms you're at the service address. One tap to approve." },
  { icon: Camera,     image: walkSelfie,   title: "Selfie verify", body: "Quick selfie — proves it's you, not someone clocking in for you. Saved with the visit." },
  { icon: CheckCircle2, image: walkClockout, title: "Clock OUT at end of shift", body: "Add a 1-line note (or voice-to-text). Units calculate automatically. Done." },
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
        {/* Phone photo */}
        <div className="mx-auto w-full max-w-[280px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="rounded-2xl overflow-hidden shadow-2xl bg-slate-100"
            >
              <img
                src={S.image}
                alt={S.title}
                loading="lazy"
                width={768}
                height={1024}
                className="w-full h-auto object-cover"
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
}

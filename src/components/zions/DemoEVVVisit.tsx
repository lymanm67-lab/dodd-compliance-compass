import { useState } from "react";
import { MapPin, CheckCircle2, Clock, User, Stethoscope, Navigation, FileText, Sparkles, MessageSquare, ShieldCheck } from "lucide-react";

type Step = "select" | "clockedIn" | "clockedOut";

const DEMO_VISIT = {
  client: "Marcus Johnson",
  service: "Homemaker/Personal Care (HPC) — T1019",
  address: "1428 Maple Ave, Columbus, OH 43215",
  scheduled: "9:00 AM – 12:00 PM",
  payer: "Ohio Medicaid (CareSource MyCare)",
  authNumber: "AUTH-2025-884217",
  unitsAuthorized: 12,
  unitsUsed: 8,
};

export function DemoEVVVisit() {
  const [step, setStep] = useState<Step>("select");
  const [clockInTime, setClockInTime] = useState<string>("");
  const [clockOutTime, setClockOutTime] = useState<string>("");
  const [note, setNote] = useState(
    "Assisted Marcus with morning ADLs (bathing, dressing, grooming). Prepared breakfast. Light housekeeping in kitchen and bathroom. Marcus was in good spirits and engaged in conversation about his weekend."
  );

  // Prior shift note (from the overnight caregiver) the current employee must acknowledge before delivering care
  const priorNote = {
    author: "Sarah Mitchell, DSP",
    shift: "Last night · 8:00 PM – 6:00 AM",
    body:
      "Marcus slept well (lights out 10:15 PM, woke 6:05 AM). Took evening meds at 9 PM with water. Mentioned mild knee soreness after PT — applied ice 15 min, no further complaint. Reminder: PCP follow-up scheduled Thursday 2 PM.",
  };

  // Acknowledgments already on the prior note from other team members
  const [priorAcks, setPriorAcks] = useState([
    { name: "Jordan Lee, DSP", initials: "JL", at: "6:42 AM" },
  ]);
  const [ackInitials, setAckInitials] = useState("");
  const [ackChecked, setAckChecked] = useState(false);
  const [ackedByMe, setAckedByMe] = useState(false);

  const handleAcknowledge = () => {
    if (!ackInitials.trim() || !ackChecked) return;
    setPriorAcks((a) => [
      ...a,
      { name: "You (Demo DSP)", initials: ackInitials.trim().toUpperCase().slice(0, 4), at: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
    ]);
    setAckedByMe(true);
  };

  const handleClockIn = () => {
    setClockInTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    setStep("clockedIn");
  };
  const handleClockOut = () => {
    setClockOutTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    setStep("clockedOut");
  };
  const reset = () => {
    setStep("select");
    setClockInTime("");
    setClockOutTime("");
    setAckInitials("");
    setAckChecked(false);
    setAckedByMe(false);
    setPriorAcks([{ name: "Jordan Lee, DSP", initials: "JL", at: "6:42 AM" }]);
  };

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-2.5 flex items-center gap-2 text-xs text-amber-900">
        <Sparkles className="h-3.5 w-3.5 flex-shrink-0" />
        <span>
          <strong>Demo EVV visit</strong> — explore the full flow with sample data. No records
          are saved. Toggle <strong>Live</strong> in the header to do a real GPS-verified visit.
        </span>
      </div>

      {/* Visit card */}
      <div className="rounded-xl border border-emerald-200 bg-white p-4 shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="rounded-lg bg-emerald-600 text-white p-2 flex-shrink-0">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">
                Scheduled EVV visit
              </div>
              <div className="text-base font-semibold text-slate-900">{DEMO_VISIT.client}</div>
              <div className="text-xs text-slate-600">{DEMO_VISIT.scheduled}</div>
            </div>
          </div>
          {step !== "select" && (
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
              step === "clockedIn" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"
            }`}>
              {step === "clockedIn" ? "● VISIT IN PROGRESS" : "✓ COMPLETED"}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <Row icon={Stethoscope} label="Service" value={DEMO_VISIT.service} />
          <Row icon={Navigation} label="Address" value={DEMO_VISIT.address} />
          <Row icon={User} label="Payer" value={DEMO_VISIT.payer} />
          <Row icon={FileText} label="Auth #" value={`${DEMO_VISIT.authNumber} (${DEMO_VISIT.unitsUsed}/${DEMO_VISIT.unitsAuthorized} units used)`} />
        </div>

        {/* GPS panel */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <Navigation className="h-3.5 w-3.5 text-emerald-600" />
            GPS verification (simulated)
          </div>
          <div className="text-slate-600">
            📍 39.9612° N, 82.9988° W · <span className="text-emerald-700 font-medium">12 ft from client address ✓</span>
          </div>
          <div className="text-slate-500">Method: GPS · Device: iPhone 15 · Accuracy: high</div>
        </div>

        {/* Timeline */}
        {step !== "select" && (
          <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs space-y-1.5">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span className="font-medium text-slate-700">Clocked in:</span>
              <span className="text-slate-900">{clockInTime}</span>
              <span className="text-slate-400">· GPS verified</span>
            </div>
            {step === "clockedOut" && (
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span className="font-medium text-slate-700">Clocked out:</span>
                <span className="text-slate-900">{clockOutTime}</span>
                <span className="text-slate-400">· Note saved</span>
              </div>
            )}
          </div>
        )}

        {/* Action */}
        {step === "select" && (
          <button
            onClick={handleClockIn}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition shadow-sm"
          >
            <Clock className="h-4 w-4" /> Clock In to this visit
          </button>
        )}

        {step === "clockedIn" && (
          <div className="space-y-3">
            {/* Prior shift note hand-off + acknowledgment */}
            <div className="rounded-lg border border-indigo-200 bg-indigo-50/60 p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-900">
                <MessageSquare className="h-3.5 w-3.5" /> Prior shift note — hand-off from teammate
              </div>
              <div className="rounded-md bg-white border border-indigo-100 p-2.5 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">{priorNote.author}</span>
                  <span className="text-slate-500">{priorNote.shift}</span>
                </div>
                <p className="text-slate-700 leading-relaxed">{priorNote.body}</p>
              </div>

              {/* Existing acknowledgments from other teammates */}
              <div className="space-y-1">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-indigo-900/80">
                  Acknowledged by ({priorAcks.length})
                </div>
                <ul className="space-y-1">
                  {priorAcks.map((a, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-slate-700">
                      <span className="inline-flex items-center justify-center h-5 w-7 rounded bg-indigo-600 text-white text-[10px] font-bold">
                        {a.initials}
                      </span>
                      <span className="font-medium text-slate-900">{a.name}</span>
                      <span className="text-slate-500">· {a.at}</span>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 ml-auto" />
                    </li>
                  ))}
                </ul>
              </div>

              {/* Acknowledge form */}
              {!ackedByMe ? (
                <div className="rounded-md border border-indigo-200 bg-white p-2.5 space-y-2">
                  <div className="text-[11px] font-semibold text-indigo-900">
                    Acknowledge this hand-off before delivering care
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={ackInitials}
                      onChange={(e) => setAckInitials(e.target.value)}
                      placeholder="Your initials"
                      maxLength={4}
                      className="w-28 text-sm border border-slate-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 uppercase"
                    />
                    <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ackChecked}
                        onChange={(e) => setAckChecked(e.target.checked)}
                        className="h-3.5 w-3.5 accent-indigo-600"
                      />
                      I have read and understood this shift note
                    </label>
                  </div>
                  <button
                    onClick={handleAcknowledge}
                    disabled={!ackInitials.trim() || !ackChecked}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-semibold py-2 rounded-md flex items-center justify-center gap-1.5 transition"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" /> Acknowledge hand-off
                  </button>
                </div>
              ) : (
                <div className="rounded-md bg-emerald-50 border border-emerald-200 p-2 text-xs text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Hand-off acknowledged — your initials are now on the audit trail.
                </div>
              )}
            </div>

            <label className="block text-xs font-medium text-slate-700">Your shift note (required at clock-out)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
            />
            <button
              onClick={handleClockOut}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition shadow-sm"
            >
              <Clock className="h-4 w-4" /> Clock Out & save note
            </button>
          </div>
        )}

        {step === "clockedOut" && (
          <div className="space-y-2">
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
              <div className="font-semibold mb-1 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" /> Visit complete — what just happened
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-emerald-800/90">
                <li>Visit submitted to <strong>state EVV aggregator</strong> (Sandata) within 60 seconds</li>
                <li>Hours pushed to <strong>payroll</strong> for the next pay cycle</li>
                <li>Billable units sent to <strong>837P claim builder</strong> (drops on next billing run)</li>
                <li>Shift note shared with <strong>team members</strong> in this individual's home</li>
                <li><strong>Teammates can acknowledge</strong> they've read this note with their initials — see the hand-off trail on the Shift Notes page</li>
              </ul>
            </div>
            <button
              onClick={reset}
              className="w-full border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-2 rounded-lg text-sm"
            >
              ↻ Run demo again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-1.5">
      <Icon className="h-3.5 w-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold">{label}</div>
        <div className="text-slate-800 truncate">{value}</div>
      </div>
    </div>
  );
}

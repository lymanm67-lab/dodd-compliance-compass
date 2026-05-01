import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { TaskKind } from "@/data/roleWalkthroughs";

interface SandboxTaskProps {
  taskKind: TaskKind;
  onComplete: () => void;
}

/**
 * Permissive sandbox: accepts any input, never blocks. Stores nothing remote.
 * Each task ends with a celebratory confirmation to reinforce the action.
 */
export function SandboxTask({ taskKind, onComplete }: SandboxTaskProps) {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (message: string) => {
    setSubmitted(true);
    toast.success(message, { icon: <Sparkles className="h-4 w-4" /> });
    onComplete();
  };

  if (submitted) {
    return (
      <Card className="border-emerald-200 bg-emerald-50">
        <CardContent className="p-6 text-center space-y-3">
          <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
          <h3 className="text-lg font-semibold text-emerald-900">Nice — you've got the hang of it.</h3>
          <p className="text-sm text-emerald-800">
            Nothing was saved to the live system. When you're ready, sign in to do this for real.
          </p>
        </CardContent>
      </Card>
    );
  }

  switch (taskKind) {
    case "owner-revenue-goal":
      return <OwnerRevenueTask onSubmit={handleSubmit} />;
    case "qa-mock-score":
      return <QAMockScoreTask onSubmit={handleSubmit} />;
    case "dsp-clock-in":
      return <DSPClockInTask onSubmit={handleSubmit} />;
    case "nmt-trip-log":
      return <NMTTripLogTask onSubmit={handleSubmit} />;
    case "vochab-job-session":
      return <VocHabSessionTask onSubmit={handleSubmit} />;
    case "dayservices-group-note":
      return <DayServicesGroupTask onSubmit={handleSubmit} />;
    default:
      return null;
  }
}

type SubmitFn = (message: string) => void;

function OwnerRevenueTask({ onSubmit }: { onSubmit: SubmitFn }) {
  const [goal, setGoal] = useState("50000");
  return (
    <TaskShell title="Set this month's revenue goal">
      <Label htmlFor="goal">Monthly target ($)</Label>
      <Input id="goal" type="number" value={goal} onChange={(e) => setGoal(e.target.value)} />
      <Button onClick={() => onSubmit(`Goal set: $${Number(goal || 0).toLocaleString()}`)}>
        Set Goal
      </Button>
    </TaskShell>
  );
}

function QAMockScoreTask({ onSubmit }: { onSubmit: SubmitFn }) {
  const [score, setScore] = useState<string>("");
  return (
    <TaskShell title='OAC 5123-2-09: "Are MUI reports filed within 24 hours?"'>
      <Label>Your honest answer</Label>
      <Select value={score} onValueChange={setScore}>
        <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="pass">Pass — we always file on time</SelectItem>
          <SelectItem value="needs-work">Needs Work — sometimes late</SelectItem>
          <SelectItem value="fail">Fail — no system in place</SelectItem>
        </SelectContent>
      </Select>
      <Button disabled={!score} onClick={() => onSubmit("Scored. Real audits feel just like that.")}>
        Submit Score
      </Button>
    </TaskShell>
  );
}

function DSPClockInTask({ onSubmit }: { onSubmit: SubmitFn }) {
  const [time, setTime] = useState(new Date().toTimeString().slice(0, 5));
  const [note, setNote] = useState("");
  return (
    <TaskShell title="Clock in for a mock shift">
      <Label htmlFor="time">Arrival time</Label>
      <Input id="time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
      <Label htmlFor="note">Quick service note</Label>
      <Textarea
        id="note"
        rows={3}
        placeholder="e.g., Assisted with morning routine and breakfast prep."
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <Button onClick={() => onSubmit(`Clocked in at ${time}. Note saved (sandbox).`)}>
        Clock In
      </Button>
    </TaskShell>
  );
}

function NMTTripLogTask({ onSubmit }: { onSubmit: SubmitFn }) {
  const [pickup, setPickup] = useState(new Date().toTimeString().slice(0, 5));
  const [odoStart, setOdoStart] = useState("45000");
  const [odoEnd, setOdoEnd] = useState("45012");
  const [destination, setDestination] = useState("");
  const miles = Math.max(0, Number(odoEnd) - Number(odoStart));
  return (
    <TaskShell title="Log one Non-Medical Transportation trip">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="pickup">Pickup time</Label>
          <Input id="pickup" type="time" value={pickup} onChange={(e) => setPickup(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="dest">Destination</Label>
          <Input id="dest" placeholder="Day program" value={destination} onChange={(e) => setDestination(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="oStart">Odometer (start)</Label>
          <Input id="oStart" type="number" value={odoStart} onChange={(e) => setOdoStart(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="oEnd">Odometer (end)</Label>
          <Input id="oEnd" type="number" value={odoEnd} onChange={(e) => setOdoEnd(e.target.value)} />
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        Billable miles: <strong>{miles}</strong>
      </p>
      <Button onClick={() => onSubmit(`Trip logged: ${miles} billable miles.`)}>
        Log Trip
      </Button>
    </TaskShell>
  );
}

function VocHabSessionTask({ onSubmit }: { onSubmit: SubmitFn }) {
  const [site, setSite] = useState("");
  const [goal, setGoal] = useState("");
  const [note, setNote] = useState("");
  return (
    <TaskShell title="Document one billable Voc Hab session">
      <Label htmlFor="site">Job site</Label>
      <Input id="site" placeholder="e.g., Community food pantry" value={site} onChange={(e) => setSite(e.target.value)} />
      <Label htmlFor="goal">ISP goal worked on</Label>
      <Input id="goal" placeholder="e.g., Cash handling — Goal #2" value={goal} onChange={(e) => setGoal(e.target.value)} />
      <Label htmlFor="note">Session note</Label>
      <Textarea
        id="note"
        rows={3}
        placeholder="Tie the activity to the goal in 1–2 sentences."
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <Button onClick={() => onSubmit("Session documented — that's a billable note.")}>
        Save Note
      </Button>
    </TaskShell>
  );
}

function DayServicesGroupTask({ onSubmit }: { onSubmit: SubmitFn }) {
  const [activity, setActivity] = useState("Art class");
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");
  const [p3, setP3] = useState("");
  return (
    <TaskShell title="Build a group activity with 3 individual notes">
      <Label htmlFor="act">Group activity</Label>
      <Input id="act" value={activity} onChange={(e) => setActivity(e.target.value)} />
      <Label>Per-person goal note</Label>
      <Input placeholder="Person 1 — e.g., Practiced fine motor skills" value={p1} onChange={(e) => setP1(e.target.value)} />
      <Input placeholder="Person 2 — e.g., Worked on color identification" value={p2} onChange={(e) => setP2(e.target.value)} />
      <Input placeholder="Person 3 — e.g., Practiced turn-taking" value={p3} onChange={(e) => setP3(e.target.value)} />
      <Button onClick={() => onSubmit(`Group "${activity}" documented for 3 individuals.`)}>
        Save Group Note
      </Button>
    </TaskShell>
  );
}

function TaskShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="p-6 space-y-3">
        <h3 className="text-base font-semibold">{title}</h3>
        {children}
      </CardContent>
    </Card>
  );
}

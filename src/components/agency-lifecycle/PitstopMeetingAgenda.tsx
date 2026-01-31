import { useState } from "react";
import { Users, MessageCircle, Target, TrendingUp, Shield, Copy, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface PitstopQuestion {
  id: string;
  question: string;
  purpose: string;
  icon: React.ReactNode;
  focus: "consistency" | "engagement" | "results";
}

const PITSTOP_QUESTIONS: PitstopQuestion[] = [
  {
    id: "wins",
    question: "What's one win from this week we should celebrate?",
    purpose: "Builds morale and reinforces positive behaviors",
    icon: <TrendingUp className="w-4 h-4" />,
    focus: "engagement",
  },
  {
    id: "blockers",
    question: "What's blocking you from doing your best work right now?",
    purpose: "Surfaces issues early before they become compliance gaps",
    icon: <Shield className="w-4 h-4" />,
    focus: "consistency",
  },
  {
    id: "support",
    question: "What does your team need from leadership this week?",
    purpose: "Creates accountability and shows you're listening",
    icon: <Users className="w-4 h-4" />,
    focus: "engagement",
  },
  {
    id: "focus",
    question: "What's the ONE thing we must accomplish before next week?",
    purpose: "Drives focus and measurable weekly progress",
    icon: <Target className="w-4 h-4" />,
    focus: "results",
  },
  {
    id: "individuals",
    question: "How are our individuals doing - any concerns to address?",
    purpose: "Keeps person-centered care at the forefront",
    icon: <MessageCircle className="w-4 h-4" />,
    focus: "results",
  },
];

const FOCUS_COLORS = {
  consistency: "bg-blue-500/10 text-blue-600 border-blue-500/30",
  engagement: "bg-purple-500/10 text-purple-600 border-purple-500/30",
  results: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
};

export function PitstopMeetingAgenda() {
  const [copied, setCopied] = useState(false);

  const copyAgenda = () => {
    const agendaText = PITSTOP_QUESTIONS.map((q, i) => 
      `${i + 1}. ${q.question}\n   Purpose: ${q.purpose}`
    ).join("\n\n");
    
    const fullText = `WEEKLY PITSTOP MEETING AGENDA\n${"=".repeat(30)}\n\n${agendaText}\n\n---\nTip: Keep meetings under 15 minutes. Focus on answers, not updates.`;
    
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    toast.success("Agenda copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="w-5 h-5 text-primary" />
            Weekly Pitstop Meeting Agenda
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">15 min max</Badge>
            <Button variant="outline" size="sm" onClick={copyAgenda} className="gap-1.5">
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          5 critical questions to build consistency, engagement, and results with your team
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {PITSTOP_QUESTIONS.map((item, index) => (
          <div
            key={item.id}
            className="flex items-start gap-3 p-3 rounded-lg bg-card border"
          >
            <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary/10 text-primary font-bold text-sm shrink-0">
              {index + 1}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium text-sm">{item.question}</p>
                <Badge variant="outline" className={`text-[10px] shrink-0 ${FOCUS_COLORS[item.focus]}`}>
                  {item.focus}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                {item.icon}
                {item.purpose}
              </p>
            </div>
          </div>
        ))}
        
        <div className="pt-2 border-t text-xs text-muted-foreground">
          <strong>Pro Tip:</strong> Rotate who leads the pitstop each week to build ownership and engagement across your team.
        </div>
      </CardContent>
    </Card>
  );
}

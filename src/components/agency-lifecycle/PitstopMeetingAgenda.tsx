import { useState } from "react";
import { Users, TrendingUp, Shield, Copy, Check, ThumbsUp, ThumbsDown, Video, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface PitstopQuestion {
  id: string;
  question: string;
  purpose: string;
  icon: React.ReactNode;
  focus: "consistency" | "engagement" | "results";
  exampleGood: string;
  exampleBad: string;
  optional?: boolean;
}

const PITSTOP_QUESTIONS: PitstopQuestion[] = [
  {
    id: "progress",
    question: "How are your specific projects or tasks going?",
    purpose: "Gets a quick status update on current priorities and deliverables",
    icon: <TrendingUp className="w-4 h-4" />,
    focus: "results",
    exampleGood: "The ISP updates for John and Maria are 80% complete—I'll have both finalized by Thursday. The staff training binder is on track for Friday's deadline.",
    exampleBad: "Good. Fine. Everything's okay.",
  },
  {
    id: "barriers",
    question: "Are there any barriers or issues with your project or task(s)?",
    purpose: "Surfaces obstacles early before they derail deadlines or compliance",
    icon: <Shield className="w-4 h-4" />,
    focus: "consistency",
    exampleGood: "I'm waiting on the physician's signature for Marcus's annual physical—I've called twice and will follow up again tomorrow morning.",
    exampleBad: "No. Not really. I'm fine.",
  },
  {
    id: "support",
    question: "How can I best support you to ensure the deadline is met?",
    purpose: "Shows leadership commitment and removes roadblocks proactively",
    icon: <Users className="w-4 h-4" />,
    focus: "engagement",
    exampleGood: "If you could cover the 2pm med pass on Wednesday, I can use that time to finish the quarterly fire drill documentation before the deadline.",
    exampleBad: "Nothing. I'm good. Whatever.",
  },
  {
    id: "wellbeing",
    question: "How are you doing personally—anything affecting your wellbeing?",
    purpose: "Shows you care about the whole person, not just their output",
    icon: <TrendingUp className="w-4 h-4" />,
    focus: "engagement",
    exampleGood: "I've been feeling stretched thin covering extra shifts. A day off next week would help me recharge and come back stronger.",
    exampleBad: "Fine. I'm okay. No complaints.",
    optional: true,
  },
  {
    id: "resources",
    question: "Do you need any resources or supplies to do your job better?",
    purpose: "Ensures staff have what they need to deliver quality care",
    icon: <Shield className="w-4 h-4" />,
    focus: "consistency",
    exampleGood: "We're running low on incident report forms and could use a second blood pressure cuff for the upstairs unit—the current one takes too long to share.",
    exampleBad: "Nope. We're good. Nothing.",
    optional: true,
  },
];

const FOCUS_COLORS = {
  consistency: "bg-blue-500/10 text-blue-600 border-blue-500/30",
  engagement: "bg-purple-500/10 text-purple-600 border-purple-500/30",
  results: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
};

export function PitstopMeetingAgenda() {
  const [copied, setCopied] = useState(false);
  const [meetingLink, setMeetingLink] = useState("");

  const copyAgenda = () => {
    const agendaText = PITSTOP_QUESTIONS.map((q, i) => 
      `${i + 1}. ${q.question}\n   Purpose: ${q.purpose}\n   ✓ Good: "${q.exampleGood}"\n   ✗ Avoid: "${q.exampleBad}"`
    ).join("\n\n");
    
    const meetingSection = meetingLink ? `\nMeeting Link: ${meetingLink}\n` : "";
    const fullText = `WEEKLY HUDDLE AGENDA\n${"=".repeat(20)}${meetingSection}\n\n${agendaText}\n\n---\nTip: Keep huddles to 15-30 minutes. Encourage specific responses—avoid one-word answers like "good," "fine," or "okay."`;
    
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    toast.success("Agenda copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleJoinMeeting = () => {
    if (!meetingLink) {
      toast.error("Please enter a meeting link first");
      return;
    }
    
    // Ensure the link has a protocol
    let url = meetingLink.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    
    window.open(url, '_blank', 'noopener,noreferrer');
    toast.success("Opening meeting...");
  };
  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="w-5 h-5 text-primary" />
            Weekly Huddle Agenda
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">15-30 min</Badge>
            <Button variant="outline" size="sm" onClick={copyAgenda} className="gap-1.5">
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          3 essential questions + 2 optional wellness check-ins for your team
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Meeting Link Section */}
        <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-primary">
            <Video className="w-4 h-4" />
            Meeting Link
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Paste Zoom, Teams, or Google Meet link..."
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              className="flex-1 text-sm"
            />
            <Button 
              size="sm" 
              onClick={handleJoinMeeting}
              disabled={!meetingLink.trim()}
              className="gap-1.5 shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Join
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Add your Zoom, Teams, or Meet link for one-click access during huddles
          </p>
        </div>

        {PITSTOP_QUESTIONS.map((item, index) => (
          <div
            key={item.id}
            className="p-3 rounded-lg bg-card border space-y-2"
          >
            <div className="flex items-start gap-3">
              <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary/10 text-primary font-bold text-sm shrink-0">
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-sm">{item.question}</p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.optional && (
                      <Badge variant="outline" className="text-[10px] bg-muted/50 text-muted-foreground border-muted-foreground/30">
                        optional
                      </Badge>
                    )}
                    <Badge variant="outline" className={`text-[10px] ${FOCUS_COLORS[item.focus]}`}>
                      {item.focus}
                    </Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                  {item.icon}
                  {item.purpose}
                </p>
              </div>
            </div>
            
            {/* Example Responses */}
            <div className="ml-10 space-y-1.5 text-xs">
              <div className="flex items-start gap-2 p-2 rounded bg-emerald-500/10 border border-emerald-500/20">
                <ThumbsUp className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-emerald-700">Good response:</span>
                  <p className="text-muted-foreground italic">"{item.exampleGood}"</p>
                </div>
              </div>
              <div className="flex items-start gap-2 p-2 rounded bg-red-500/10 border border-red-500/20">
                <ThumbsDown className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-red-700">Avoid:</span>
                  <p className="text-muted-foreground italic">"{item.exampleBad}"</p>
                </div>
              </div>
            </div>
          </div>
        ))}
        
        <div className="pt-2 border-t text-xs text-muted-foreground">
          <strong>Pro Tip:</strong> Encourage specifics! Generic responses like "good," "fine," or "okay" don't surface real issues. Rotate who leads the huddle each week. Ideal is 15 minutes; never exceed 30.
        </div>
      </CardContent>
    </Card>
  );
}

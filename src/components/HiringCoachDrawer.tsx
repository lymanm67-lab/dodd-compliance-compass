import { useState, useEffect, useRef } from "react";
import { Sparkles, Send, Loader2, X, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { getRoleByKey } from "@/constants/doddHiringRoles";

type ChatMsg = { role: "user" | "assistant"; content: string };

interface HiringCoachDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  applicant: {
    id: string;
    headline: string | null;
    location: string | null;
    role_key: string | null;
    lifecycle_stage: string;
    fit_score: number | null;
    certifications: string[] | null;
    years_experience: number | null;
  } | null;
}

const QUICK_PROMPTS = [
  { label: "Screening questions", prompt: "Draft 8 phone-screen questions tailored to this role and candidate." },
  { label: "Interview rubric", prompt: "Generate a scoring rubric (1-5) covering 5 competencies for the in-person interview." },
  { label: "Fit summary", prompt: "Summarize this candidate's fit: strengths, gaps, and red flags. Keep it under 150 words." },
  { label: "Next step + forms", prompt: "What's the recommended next step in their lifecycle, and which forms must be completed before moving forward?" },
  { label: "Onboarding checklist", prompt: "Draft a Day 1 / Week 1 onboarding checklist specific to this role." },
  { label: "30/60/90 plan", prompt: "Create a 30/60/90-day training and performance plan for this hire." },
];

export function HiringCoachDrawer({ open, onOpenChange, applicant }: HiringCoachDrawerProps) {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Reset chat when applicant changes
  useEffect(() => {
    setMessages([]);
    setInput("");
  }, [applicant?.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: ChatMsg = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const role = applicant?.role_key ? getRoleByKey(applicant.role_key) : null;
      const { data, error } = await supabase.functions.invoke("applicant-sourcing-ai", {
        body: {
          messages: newMessages,
          applicantContext: applicant ? {
            headline: applicant.headline ?? undefined,
            location: applicant.location ?? undefined,
            role_key: applicant.role_key ?? undefined,
            role_label: role?.label,
            lifecycle_stage: applicant.lifecycle_stage,
            fit_score: applicant.fit_score ?? undefined,
            certifications: applicant.certifications ?? undefined,
            years_experience: applicant.years_experience ?? undefined,
            required_certs: role?.requiredCerts,
          } : undefined,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      const reply = data?.message || "No response.";
      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "AI request failed";
      toast.error(msg);
      setMessages([...newMessages, { role: "assistant", content: `⚠️ ${msg}` }]);
    } finally {
      setLoading(false);
    }
  };

  const role = applicant?.role_key ? getRoleByKey(applicant.role_key) : null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg flex flex-col p-0">
        <SheetHeader className="p-4 border-b bg-gradient-to-r from-violet-50 to-fuchsia-50">
          <SheetTitle className="flex items-center gap-2 text-base">
            <Wand2 className="h-4 w-4 text-violet-600" />
            Hiring Coach
          </SheetTitle>
          <SheetDescription className="text-xs">
            {applicant?.headline ? (
              <>
                <span className="font-medium">{applicant.headline}</span>
                {role && <Badge variant="outline" className="ml-2 text-[10px]">{role.label}</Badge>}
                <Badge variant="outline" className="ml-1 text-[10px] capitalize">{applicant.lifecycle_stage.replace(/_/g, " ")}</Badge>
              </>
            ) : "Select an applicant to start"}
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1 p-4" ref={scrollRef as any}>
          {messages.length === 0 ? (
            <div className="space-y-2">
              <p className="text-xs text-slate-500 mb-3">Quick prompts:</p>
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q.label}
                  onClick={() => send(q.prompt)}
                  disabled={!applicant || loading}
                  className="w-full text-left p-3 rounded-lg border border-violet-200 bg-white hover:bg-violet-50 transition text-sm disabled:opacity-50"
                >
                  <div className="font-medium text-violet-900">{q.label}</div>
                  <div className="text-xs text-slate-600 mt-0.5">{q.prompt}</div>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-lg text-sm ${
                    m.role === "user"
                      ? "bg-violet-600 text-white ml-8"
                      : "bg-slate-100 text-slate-900 mr-8"
                  }`}
                >
                  {m.role === "assistant" ? (
                    <div className="prose prose-sm max-w-none prose-slate">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  ) : (
                    m.content
                  )}
                </div>
              ))}
              {loading && (
                <div className="bg-slate-100 p-3 rounded-lg mr-8 flex items-center gap-2 text-sm text-slate-600">
                  <Loader2 className="h-4 w-4 animate-spin" /> Thinking...
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        <div className="border-t p-3 bg-white">
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder={applicant ? "Ask about this candidate..." : "Select an applicant first"}
              rows={2}
              disabled={!applicant || loading}
              className="resize-none text-sm"
            />
            <Button
              size="icon"
              onClick={() => send(input)}
              disabled={!applicant || loading || !input.trim()}
              className="bg-violet-600 hover:bg-violet-700 shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

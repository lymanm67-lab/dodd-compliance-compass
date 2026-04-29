import { useState, FormEvent } from "react";
import { Search, Sparkles, Loader2, BookOpen } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const SUGGESTED_QUESTIONS = [
  "What are the OAC 5123 staff training requirements?",
  "How do I report a Major Unusual Incident (MUI)?",
  "What documentation is required for an ISP?",
  "What are the medication administration rules?",
  "What system do I use to bill non-medical transportation vs NEMT?",
];

export function DODDSearch() {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const ask = async (question: string) => {
    if (!question.trim()) return;
    setLoading(true);
    setAnswer(null);
    try {
      const scopedQuestion = `SCOPE: Answer ONLY if this question relates to Ohio DODD (Department of Developmental Disabilities), OAC 5123 rules, DODD waivers (Level 1, SELF, IO), DSP/QIDP requirements, MUI/UI reporting, ISP/Outcome Tracking, DODD provider certification, DODD billing/EVV, or related Ohio DD compliance topics.

If the question is NOT about Ohio DODD or DD services, respond with exactly:
"This DODD Search is scoped to Ohio DODD and OAC 5123 topics only. Please rephrase your question to focus on DODD compliance, waivers, DSP requirements, MUI reporting, ISPs, or related DD topics."

Do not answer general HR, payroll, home health/Medicare, ODM Medicaid (non-DODD), or unrelated business questions here.

QUESTION: ${question}`;

      const { data, error } = await supabase.functions.invoke("compliance-ai", {
        body: {
          type: "chat",
          messages: [{ role: "user", content: scopedQuestion }],
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setAnswer(data?.content || "No answer returned.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Search failed";
      toast.error(msg);
      setAnswer(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(query);
  };

  return (
    <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 via-background to-blue-500/5">
      <CardContent className="py-5 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-md shadow-purple-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Ask a DODD Question</h3>
            <p className="text-xs text-muted-foreground">
              AI-powered answers grounded in OAC 5123 & DODD guidance
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. How often must DSPs renew CPR certification?"
              className="pl-9"
              disabled={loading}
            />
          </div>
          <Button type="submit" disabled={loading || !query.trim()}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Ask"}
          </Button>
        </form>

        {!answer && !loading && (
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_QUESTIONS.map((q) => (
              <Badge
                key={q}
                variant="outline"
                className="cursor-pointer hover:bg-purple-500/10 hover:border-purple-500/40 text-xs font-normal"
                onClick={() => {
                  setQuery(q);
                  ask(q);
                }}
              >
                {q}
              </Badge>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 text-sm text-muted-foreground py-3"
            >
              <Loader2 className="w-4 h-4 animate-spin" />
              Searching DODD guidance...
            </motion.div>
          )}

          {answer && !loading && (
            <motion.div
              key="answer"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-lg border border-purple-500/20 bg-background/60 p-4"
            >
              <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
                <BookOpen className="w-3.5 h-3.5" />
                <span>AI Compliance Answer</span>
              </div>
              <div className="prose prose-sm max-w-none dark:prose-invert prose-headings:text-foreground prose-p:text-foreground prose-li:text-foreground prose-strong:text-foreground">
                <ReactMarkdown>{answer}</ReactMarkdown>
              </div>
              <p className="text-[10px] text-muted-foreground mt-3 italic">
                AI-generated. Verify against official OAC and DODD guidance before acting.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usePollResults } from "@/hooks/useLivePolls";
import { PollResultsChart } from "./PollResultsChart";
import { DEMO_VOTES_POLL_1, DEMO_VOTES_WORD_CLOUD } from "@/data/demoPollData";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  Play,
  Pause,
  Users,
  QrCode,
  Link as LinkIcon,
  Copy,
  CheckCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import type { LivePoll, PollResults } from "@/hooks/useLivePolls";

interface PollPresenterViewProps {
  poll: LivePoll;
  isDemo: boolean;
  onClose: () => void;
  onActivate: () => void;
  onClosePoll: () => void;
}

export function PollPresenterView({ poll, isDemo, onClose, onActivate, onClosePoll }: PollPresenterViewProps) {
  const { results: liveResults } = usePollResults(isDemo ? null : poll.id);
  const [copied, setCopied] = useState(false);
  const [demoVoteIndex, setDemoVoteIndex] = useState(0);
  const [demoResults, setDemoResults] = useState<PollResults>({ total: 0 });

  // Demo mode: simulate votes trickling in
  useEffect(() => {
    if (!isDemo || poll.status !== "active") return;

    const votes = poll.id === "demo-poll-1" ? DEMO_VOTES_POLL_1 :
                  poll.id === "demo-poll-3" ? DEMO_VOTES_WORD_CLOUD : [];
    if (votes.length === 0) return;

    const interval = setInterval(() => {
      setDemoVoteIndex((prev) => {
        const next = Math.min(prev + 1, votes.length);
        const slice = votes.slice(0, next);

        const counts: PollResults = { total: slice.length };
        const wordMap = new Map<string, number>();

        slice.forEach((v) => {
          if (v.option_index !== null) {
            counts[v.option_index] = (counts[v.option_index] || 0) + 1;
          }
          if (v.text_response) {
            const word = v.text_response.trim().toLowerCase();
            wordMap.set(word, (wordMap.get(word) || 0) + 1);
          }
        });

        if (wordMap.size > 0) {
          counts.wordCloud = Array.from(wordMap.entries())
            .map(([text, count]) => ({ text, count }))
            .sort((a, b) => b.count - a.count);
        }

        setDemoResults(counts);
        return next;
      });
    }, 800);

    return () => clearInterval(interval);
  }, [isDemo, poll.id, poll.status]);

  const results = isDemo ? demoResults : liveResults;

  const pollUrl = `${window.location.origin}/poll/${poll.code}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(pollUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-[80vh] flex flex-col">
      {/* Top Bar */}
      <div className="flex items-center justify-between p-4 border-b">
        <Button variant="ghost" size="sm" onClick={onClose}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Polls
        </Button>
        <div className="flex items-center gap-2">
          {poll.status === "active" ? (
            <Badge className="bg-primary text-primary-foreground animate-pulse flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-primary-foreground animate-ping" />
              LIVE
            </Badge>
          ) : poll.status === "closed" ? (
            <Badge variant="secondary">Closed</Badge>
          ) : (
            <Badge variant="outline">Draft</Badge>
          )}
          {poll.status === "draft" && (
            <Button size="sm" onClick={onActivate} className="bg-primary hover:bg-primary/90">
              <Play className="h-3.5 w-3.5 mr-1" /> Go Live
            </Button>
          )}
          {poll.status === "active" && (
            <Button size="sm" variant="destructive" onClick={onClosePoll}>
              <Pause className="h-3.5 w-3.5 mr-1" /> Close Poll
            </Button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 flex flex-col lg:flex-row gap-8">
        {/* Results Area */}
        <div className="flex-1 flex flex-col items-center justify-center">
          <motion.h2
            className="text-2xl lg:text-3xl font-bold text-center mb-8"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {poll.question}
          </motion.h2>

          <div className="w-full max-w-xl">
            <PollResultsChart
              results={results}
              options={(poll.options as string[]) || []}
              pollType={poll.poll_type}
            />
          </div>

          <motion.div
            className="flex items-center gap-2 mt-6 text-muted-foreground"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Users className="h-4 w-4" />
            <span className="text-sm">{results.total} response{results.total !== 1 ? "s" : ""}</span>
          </motion.div>
        </div>

        {/* QR + URL Panel */}
        {(poll.status === "active" || poll.status === "draft") && (
          <div className="lg:w-72 flex flex-col items-center gap-4 lg:border-l lg:pl-8">
            <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider">
              Join & Vote
            </h3>

            <div className="bg-white p-4 rounded-xl shadow-md">
              <QRCodeSVG value={pollUrl} size={180} level="M" />
            </div>

            <div className="text-center">
              <p className="font-mono text-3xl font-bold tracking-wider text-primary">
                {poll.code}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Poll Code</p>
            </div>

            <div className="w-full">
              <div className="flex items-center gap-2 p-2 rounded-md bg-muted/50 text-xs">
                <LinkIcon className="h-3.5 w-3.5 flex-shrink-0" />
                <span className="truncate flex-1">{pollUrl}</span>
                <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={handleCopy}>
                  {copied ? <CheckCircle className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
                </Button>
              </div>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              Scan the QR code or visit the URL to vote from any device
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

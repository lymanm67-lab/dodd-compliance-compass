import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePollVoting } from "@/hooks/useLivePolls";
import { CheckCircle, Vote, Send, Loader2, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";

export default function PollVotePage() {
  const { code } = useParams<{ code: string }>();
  const { poll, loading, hasVoted, error, vote } = usePollVoting(code || "");
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [textResponse, setTextResponse] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleVote = async () => {
    setSubmitting(true);
    if (poll?.poll_type === "word_cloud") {
      await vote(undefined, textResponse);
    } else {
      await vote(selectedOption ?? undefined);
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Vote | Live Poll</title>
      </Helmet>
      <div className="min-h-screen bg-gradient-to-b from-background via-primary/5 to-background flex flex-col">
        <header className="border-b bg-background/80 backdrop-blur-sm p-4">
          <div className="max-w-lg mx-auto flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <span className="font-bold text-sm">Focused Driven Compliance</span>
            </Link>
            <Badge variant="outline" className="font-mono">{code?.toUpperCase()}</Badge>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg shadow-xl">
            <CardContent className="pt-8 pb-8">
              <AnimatePresence mode="wait">
                {error && !poll ? (
                  <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-8">
                    <Vote className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h2 className="text-xl font-bold mb-2">Poll Not Found</h2>
                    <p className="text-muted-foreground">{error}</p>
                  </motion.div>
                ) : hasVoted ? (
                  <motion.div key="voted" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-8">
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }}>
                      <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                    </motion.div>
                    <h2 className="text-2xl font-bold mb-2">Vote Received!</h2>
                    <p className="text-muted-foreground">Thank you for participating.</p>
                    {poll?.show_results_to_audience && (
                      <p className="text-sm text-muted-foreground mt-4">
                        Results are being shown on the presenter's screen.
                      </p>
                    )}
                  </motion.div>
                ) : poll ? (
                  <motion.div key="vote" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="text-center mb-6">
                      <Vote className="h-8 w-8 text-primary mx-auto mb-2" />
                      <h2 className="text-xl font-bold">{poll.question}</h2>
                    </div>

                    {poll.poll_type === "word_cloud" ? (
                      <div className="space-y-4">
                        <Input
                          placeholder="Type your response..."
                          value={textResponse}
                          onChange={(e) => setTextResponse(e.target.value)}
                          className="h-12 text-lg"
                          maxLength={50}
                          autoFocus
                        />
                        <Button
                          className="w-full h-12"
                          onClick={handleVote}
                          disabled={!textResponse.trim() || submitting}
                        >
                          {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                          Submit Response
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {(poll.options as string[]).map((option, i) => (
                          <motion.button
                            key={i}
                            whileTap={{ scale: 0.97 }}
                            className={`w-full p-4 rounded-lg border-2 text-left font-medium transition-all ${
                              selectedOption === i
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border hover:border-primary/50 hover:bg-accent/50"
                            }`}
                            onClick={() => setSelectedOption(i)}
                          >
                            <span className="flex items-center gap-3">
                              <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                                selectedOption === i ? "border-primary bg-primary" : "border-muted-foreground"
                              }`}>
                                {selectedOption === i && (
                                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-2.5 h-2.5 rounded-full bg-primary-foreground" />
                                )}
                              </span>
                              {option}
                            </span>
                          </motion.button>
                        ))}
                        <Button
                          className="w-full h-12 mt-4"
                          onClick={handleVote}
                          disabled={selectedOption === null || submitting}
                        >
                          {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                          Submit Vote
                        </Button>
                      </div>
                    )}
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </CardContent>
          </Card>
        </main>
      </div>
    </>
  );
}

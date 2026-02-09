import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { useLivePolls, usePollResults } from "@/hooks/useLivePolls";
import { PollResultsChart } from "@/components/polls/PollResultsChart";
import { PollPresenterView } from "@/components/polls/PollPresenterView";
import { PollInstructions } from "@/components/polls/PollInstructions";
import { DEMO_POLLS, DEMO_VOTES_POLL_1, DEMO_VOTES_WORD_CLOUD } from "@/data/demoPollData";
import {
  Plus,
  Play,
  Pause,
  RotateCcw,
  Trash2,
  Maximize2,
  Vote,
  BarChart3,
  MessageSquare,
  CircleDot,
  BookOpen,
  Loader2,
} from "lucide-react";
import type { LivePoll } from "@/hooks/useLivePolls";

export default function LivePollsPage() {
  const { isDemoMode: isDemo } = useDemo();
  const { polls: livePolls, loading, createPoll, activatePoll, closePoll, resetPoll, deletePoll } = useLivePolls();
  const [activeTab, setActiveTab] = useState("polls");
  const [createOpen, setCreateOpen] = useState(false);
  const [presenterPollId, setPresenterPollId] = useState<string | null>(null);
  const [newQuestion, setNewQuestion] = useState("");
  const [newType, setNewType] = useState("multiple_choice");
  const [newOptions, setNewOptions] = useState("Option 1\nOption 2\nOption 3");
  const { toast } = useToast();

  const polls = isDemo ? DEMO_POLLS : livePolls;

  const handleCreate = async () => {
    if (!newQuestion.trim()) return;
    const options = newType === "word_cloud" ? [] :
      newType === "yes_no" ? ["Yes", "No"] :
      newOptions.split("\n").map((o) => o.trim()).filter(Boolean);

    if (newType === "multiple_choice" && options.length < 2) {
      toast({ title: "Need at least 2 options", variant: "destructive" });
      return;
    }

    if (isDemo) {
      toast({ title: "Demo Mode", description: "Polls are read-only in demo mode" });
      setCreateOpen(false);
      return;
    }

    const poll = await createPoll(newQuestion, newType, options);
    if (poll) {
      toast({ title: "Poll created!", description: `Code: ${poll.code}` });
      setCreateOpen(false);
      setNewQuestion("");
      setNewOptions("Option 1\nOption 2\nOption 3");
    }
  };

  const getPollIcon = (type: string) => {
    switch (type) {
      case "word_cloud": return <MessageSquare className="h-4 w-4" />;
      case "yes_no": return <CircleDot className="h-4 w-4" />;
      default: return <BarChart3 className="h-4 w-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active": return <Badge className="bg-primary text-primary-foreground animate-pulse">Live</Badge>;
      case "closed": return <Badge variant="secondary">Closed</Badge>;
      default: return <Badge variant="outline">Draft</Badge>;
    }
  };

  if (presenterPollId) {
    const poll = polls.find((p) => p.id === presenterPollId);
    if (poll) {
      return (
        <PollPresenterView
          poll={poll}
          isDemo={isDemo}
          onClose={() => setPresenterPollId(null)}
          onActivate={() => !isDemo && activatePoll(poll.id)}
          onClosePoll={() => !isDemo && closePoll(poll.id)}
        />
      );
    }
  }

  return (
    <>
      <Helmet>
        <title>Live Polls | Focused Driven Compliance</title>
      </Helmet>

      <div className="space-y-6">
        {/* Demo Mode Activation Tip */}
        <DemoModeActivationTip
          description="sample polls and audience engagement data"
          className="mb-0"
        />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Vote className="h-6 w-6 text-primary" />
              Live Polls
            </h1>
            <p className="text-muted-foreground text-sm">
              Engage your audience with real-time interactive polls
            </p>
          </div>

          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Poll
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create a New Poll</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="text-sm font-medium">Poll Type</label>
                  <Select value={newType} onValueChange={setNewType}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="multiple_choice">
                        <span className="flex items-center gap-2"><BarChart3 className="h-4 w-4" /> Multiple Choice</span>
                      </SelectItem>
                      <SelectItem value="word_cloud">
                        <span className="flex items-center gap-2"><MessageSquare className="h-4 w-4" /> Word Cloud</span>
                      </SelectItem>
                      <SelectItem value="yes_no">
                        <span className="flex items-center gap-2"><CircleDot className="h-4 w-4" /> Yes / No</span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Question</label>
                  <Input
                    placeholder="What's your biggest compliance challenge?"
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                  />
                </div>
                {newType === "multiple_choice" && (
                  <div>
                    <label className="text-sm font-medium">Options (one per line)</label>
                    <Textarea
                      value={newOptions}
                      onChange={(e) => setNewOptions(e.target.value)}
                      rows={5}
                      placeholder="Option 1&#10;Option 2&#10;Option 3"
                    />
                  </div>
                )}
                <Button className="w-full" onClick={handleCreate}>
                  Create Poll
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="polls">My Polls</TabsTrigger>
            <TabsTrigger value="instructions">
              <BookOpen className="h-4 w-4 mr-1" />
              How to Use
            </TabsTrigger>
          </TabsList>

          <TabsContent value="polls" className="space-y-4 mt-4">
            {loading && !isDemo ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : polls.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Vote className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-bold text-lg mb-2">No Polls Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first poll to engage your audience in real-time.
                  </p>
                  <Button onClick={() => setCreateOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" /> Create Your First Poll
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {polls.map((poll) => (
                  <PollCard
                    key={poll.id}
                    poll={poll}
                    isDemo={isDemo}
                    onPresent={() => setPresenterPollId(poll.id)}
                    onActivate={() => !isDemo && activatePoll(poll.id)}
                    onClose={() => !isDemo && closePoll(poll.id)}
                    onReset={() => !isDemo && resetPoll(poll.id)}
                    onDelete={() => !isDemo && deletePoll(poll.id)}
                    getPollIcon={getPollIcon}
                    getStatusBadge={getStatusBadge}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="instructions" className="mt-4">
            <PollInstructions />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

function PollCard({
  poll,
  isDemo,
  onPresent,
  onActivate,
  onClose,
  onReset,
  onDelete,
  getPollIcon,
  getStatusBadge,
}: {
  poll: LivePoll;
  isDemo: boolean;
  onPresent: () => void;
  onActivate: () => void;
  onClose: () => void;
  onReset: () => void;
  onDelete: () => void;
  getPollIcon: (type: string) => React.ReactNode;
  getStatusBadge: (status: string) => React.ReactNode;
}) {
  const { results } = usePollResults(
    isDemo ? null : (poll.status !== "draft" ? poll.id : null)
  );

  // Use demo data for results in demo mode
  const demoResults = isDemo && poll.id === "demo-poll-1"
    ? { 0: 15, 1: 12, 2: 9, 3: 7, 4: 4, total: 47 }
    : isDemo && poll.id === "demo-poll-3"
    ? {
        total: 16,
        wordCloud: [
          { text: "stressful", count: 5 },
          { text: "overwhelming", count: 3 },
          { text: "paperwork", count: 2 },
          { text: "confusing", count: 2 },
          { text: "tedious", count: 1 },
          { text: "necessary", count: 1 },
          { text: "time-consuming", count: 1 },
          { text: "improving", count: 1 },
        ],
      }
    : results;

  const displayResults = isDemo ? demoResults : results;
  const hasResults = displayResults.total > 0;

  return (
    <Card className={poll.status === "active" ? "border-green-500/50 shadow-green-500/10 shadow-lg" : ""}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {getPollIcon(poll.poll_type)}
              <CardTitle className="text-base truncate">{poll.question}</CardTitle>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {getStatusBadge(poll.status)}
              <Badge variant="outline" className="font-mono text-xs">{poll.code}</Badge>
              <span className="text-xs text-muted-foreground capitalize">{poll.poll_type.replace("_", " ")}</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {hasResults && (
          <PollResultsChart
            results={displayResults}
            options={(poll.options as string[]) || []}
            pollType={poll.poll_type}
          />
        )}

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={onPresent}>
            <Maximize2 className="h-3.5 w-3.5 mr-1" /> Present
          </Button>
          {poll.status === "draft" && (
            <Button size="sm" onClick={onActivate} className="bg-primary hover:bg-primary/90">
              <Play className="h-3.5 w-3.5 mr-1" /> Activate
            </Button>
          )}
          {poll.status === "active" && (
            <Button size="sm" variant="destructive" onClick={onClose}>
              <Pause className="h-3.5 w-3.5 mr-1" /> Close
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={onReset}>
            <RotateCcw className="h-3.5 w-3.5 mr-1" /> Reset
          </Button>
          <Button size="sm" variant="ghost" className="text-destructive" onClick={onDelete}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

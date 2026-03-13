import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { IWillCommitmentTTS } from "@/components/IWillCommitmentTTS";
import { useIWillCommitments, IWillCommitment } from "@/hooks/useIWillCommitments";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
import {
  Target,
  Heart,
  CheckCircle2,
  Brain,
  Sparkles,
  Calendar,
  Bell,
  Trash2,
  TrendingUp,
  Award,
  MessageCircle,
  Save,
  Plus,
  FlaskConical,
} from "lucide-react";
import { format, parseISO, differenceInDays, isPast } from "date-fns";
import { cn } from "@/lib/utils";

const IWILL_STEPS = [
  { key: "intent", letter: "I", word: "Intent", icon: Target, color: "from-blue-500 to-blue-600", placeholder: "What specific outcome do I want to achieve?", floPrompt: "Help me write a clear intent statement for improving compliance at my DODD agency." },
  { key: "why", letter: "W", word: "Why", icon: Heart, color: "from-pink-500 to-rose-600", placeholder: "Why does this matter to me and my team?", floPrompt: "Help me articulate why this commitment matters to my team and individuals we serve." },
  { key: "implement", letter: "I", word: "Implement", icon: CheckCircle2, color: "from-green-500 to-emerald-600", placeholder: "What specific actions will I take?", floPrompt: "What specific implementation steps should I take to achieve my goal?" },
  { key: "learn", letter: "L", word: "Learn", icon: Brain, color: "from-purple-500 to-violet-600", placeholder: "What resources or support do I need?", floPrompt: "What learning resources and support would help me achieve this commitment?" },
  { key: "launch", letter: "L", word: "Launch", icon: Sparkles, color: "from-amber-500 to-orange-600", placeholder: "When will I start? Set a date and first action.", floPrompt: "Help me set a launch date and define my first action step." },
] as const;

interface IWillTrackerProps {
  showCreateForm?: boolean;
}

export function IWillTracker({ showCreateForm = true }: IWillTrackerProps) {
  const { user } = useAuth();
  const { isDemoMode, demoData } = useDemo();
  const { settings } = useDemoSettings();
  const {
    activeCommitments: realActiveCommitments,
    completedCommitments: realCompletedCommitments,
    loading,
    createCommitment,
    updateProgress,
    deleteCommitment,
  } = useIWillCommitments();

  // Use demo data when in demo mode and showCommitments is enabled
  const { activeCommitments, completedCommitments } = useMemo(() => {
    if (isDemoMode && settings.showCommitments && demoData.commitments.length > 0) {
      const demoActive = demoData.commitments
        .filter(c => c.status === "active")
        .map(c => ({
          id: c.id,
          user_id: "demo-user",
          intent: c.intent,
          why: c.why,
          implement: c.implement,
          learn: c.learn,
          launch: c.launch,
          progress: c.progress,
          status: c.status,
          target_date: c.target_date,
          created_at: c.created_at,
          updated_at: c.created_at,
          reminder_frequency: "weekly",
          last_reminder_sent: null,
        })) as IWillCommitment[];
      
      const demoCompleted = demoData.commitments
        .filter(c => c.status === "completed")
        .map(c => ({
          id: c.id,
          user_id: "demo-user",
          intent: c.intent,
          why: c.why,
          implement: c.implement,
          learn: c.learn,
          launch: c.launch,
          progress: c.progress,
          status: c.status,
          target_date: c.target_date,
          created_at: c.created_at,
          updated_at: c.created_at,
          reminder_frequency: "weekly",
          last_reminder_sent: null,
        })) as IWillCommitment[];
      
      return {
        activeCommitments: realActiveCommitments.length > 0 ? realActiveCommitments : demoActive,
        completedCommitments: realCompletedCommitments.length > 0 ? realCompletedCommitments : demoCompleted,
      };
    }
    return {
      activeCommitments: realActiveCommitments,
      completedCommitments: realCompletedCommitments,
    };
  }, [isDemoMode, settings.showCommitments, demoData.commitments, realActiveCommitments, realCompletedCommitments]);

  const [showNewCommitment, setShowNewCommitment] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({
    intent: "",
    why: "",
    implement: "",
    learn: "",
    launch: "",
    target_date: "",
    reminder_frequency: "weekly",
  });
  const [saving, setSaving] = useState(false);

  const openFloWithPrompt = (prompt: string) => {
    window.dispatchEvent(new CustomEvent('open-flo-assistant', { detail: { prompt } }));
  };

  const handleSave = async () => {
    if (!formData.intent.trim()) return;

    setSaving(true);
    await createCommitment({
      intent: formData.intent,
      why: formData.why,
      implement: formData.implement,
      learn: formData.learn,
      launch: formData.launch,
      target_date: formData.target_date || undefined,
      reminder_frequency: formData.reminder_frequency,
    });
    
    setFormData({
      intent: "",
      why: "",
      implement: "",
      learn: "",
      launch: "",
      target_date: "",
      reminder_frequency: "weekly",
    });
    setShowNewCommitment(false);
    setSaving(false);
  };

  const getTimeStatus = (targetDate: string | null) => {
    if (!targetDate) return null;
    const target = parseISO(targetDate);
    if (isPast(target)) return { label: "Overdue", color: "text-traffic-red bg-traffic-red/10", urgent: true };
    const days = differenceInDays(target, new Date());
    if (days <= 3) return { label: `${days}d left`, color: "text-traffic-yellow bg-traffic-yellow/10", urgent: true };
    if (days <= 7) return { label: `${days}d left`, color: "text-traffic-yellow bg-traffic-yellow/10", urgent: false };
    return { label: `${days}d left`, color: "text-traffic-green bg-traffic-green/10", urgent: false };
  };

  if (!user) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Sign In to Track Commitments</h3>
          <p className="text-muted-foreground">
            Create an account to save and track your I WILL™ commitments.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      {(activeCommitments.length > 0 || completedCommitments.length > 0) && (
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <Target className="h-6 w-6 text-blue-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{activeCommitments.length}</p>
              <p className="text-xs text-muted-foreground">Active</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Award className="h-6 w-6 text-green-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{completedCommitments.length}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <TrendingUp className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold">
                {activeCommitments.length + completedCommitments.length > 0
                  ? Math.round(
                      (completedCommitments.length /
                        (activeCommitments.length + completedCommitments.length)) *
                        100
                    )
                  : 0}%
              </p>
              <p className="text-xs text-muted-foreground">Success Rate</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* New Commitment Button */}
      {showCreateForm && !showNewCommitment && (
        <Button
          onClick={() => setShowNewCommitment(true)}
          className="w-full bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600"
          data-demo="add-commitment"
        >
          <Plus className="h-4 w-4 mr-2" />
          New I WILL™ Commitment
        </Button>
      )}

      {/* Create New Commitment Form */}
      {showNewCommitment && (
        <Card className="border-2 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              New I WILL™ Commitment
              {isDemoMode && (
                <Badge variant="outline" className="border-amber-500/50 text-amber-600 bg-amber-500/10 text-xs ml-2">
                  <FlaskConical className="h-3 w-3 mr-1" />
                  Demo
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              Use the I WILL™ framework to capture your commitment. Ask FLO for help!
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* TTS Instructions */}
            <IWillCommitmentTTS />
            
            {IWILL_STEPS.map((step) => (
              <div key={step.key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2">
                    <div className={cn("w-6 h-6 rounded-full bg-gradient-to-r flex items-center justify-center text-white text-xs font-bold", step.color)}>
                      {step.letter}
                    </div>
                    {step.word}
                    {step.key === "intent" && <span className="text-destructive">*</span>}
                  </Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openFloWithPrompt(step.floPrompt)}
                    className="gap-1 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Ask FLO
                  </Button>
                </div>
                <Textarea
                  value={formData[step.key] || ""}
                  onChange={(e) => setFormData((prev) => ({ ...prev, [step.key]: e.target.value }))}
                  placeholder={step.placeholder}
                  rows={2}
                />
              </div>
            ))}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Target Date
                </Label>
                <Input
                  type="date"
                  value={formData.target_date}
                  onChange={(e) => setFormData((prev) => ({ ...prev, target_date: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Reminder Frequency
                </Label>
                <Select
                  value={formData.reminder_frequency}
                  onValueChange={(v) => setFormData((prev) => ({ ...prev, reminder_frequency: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="biweekly">Bi-weekly</SelectItem>
                    <SelectItem value="none">No reminders</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowNewCommitment(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={!formData.intent.trim() || saving}
                className="gap-2"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Commitment"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Commitments */}
      {activeCommitments.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-500" />
            Active Commitments
          </h3>
          {activeCommitments.map((commitment) => (
            <CommitmentCard
              key={commitment.id}
              commitment={commitment}
              onUpdateProgress={updateProgress}
              onDelete={deleteCommitment}
              getTimeStatus={getTimeStatus}
            />
          ))}
        </div>
      )}

      {/* Completed Commitments */}
      {completedCommitments.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Award className="h-5 w-5 text-green-500" />
            Completed ({completedCommitments.length})
          </h3>
          {completedCommitments.slice(0, 3).map((commitment) => (
            <CommitmentCard
              key={commitment.id}
              commitment={commitment}
              onUpdateProgress={updateProgress}
              onDelete={deleteCommitment}
              getTimeStatus={getTimeStatus}
              compact
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && activeCommitments.length === 0 && completedCommitments.length === 0 && !showNewCommitment && (
        <Card>
          <CardContent className="py-12 text-center">
            <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Commitments Yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first I WILL™ commitment to start tracking your leadership growth.
            </p>
            <Button onClick={() => setShowNewCommitment(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Commitment
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

interface CommitmentCardProps {
  commitment: IWillCommitment;
  onUpdateProgress: (id: string, progress: number) => void;
  onDelete: (id: string) => void;
  getTimeStatus: (date: string | null) => { label: string; color: string; urgent: boolean } | null;
  compact?: boolean;
}

function CommitmentCard({ commitment, onUpdateProgress, onDelete, getTimeStatus, compact }: CommitmentCardProps) {
  const timeStatus = getTimeStatus(commitment.target_date);
  const [showDetails, setShowDetails] = useState(false);

  return (
    <Card 
      className={cn(
        "transition-all",
        commitment.status === "completed" && "opacity-80",
        timeStatus?.urgent && commitment.status !== "completed" && "animate-blink-urgent"
      )}
      data-demo="commitment-card"
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <h4 className="font-medium line-clamp-1">{commitment.intent}</h4>
              {commitment.status === "completed" && (
                <Badge variant="outline" className="text-green-500 border-green-500">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Completed
                </Badge>
              )}
              {timeStatus && commitment.status !== "completed" && (
                <Badge variant="outline" className={timeStatus.color}>
                  {timeStatus.label}
                </Badge>
              )}
            </div>

            {!compact && commitment.why && (
              <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                <span className="font-medium">Why:</span> {commitment.why}
              </p>
            )}

            <div className="flex items-center gap-2">
              <Progress value={commitment.progress} className="flex-1 h-2" />
              <span className="text-sm font-medium">{commitment.progress}%</span>
            </div>

            {commitment.status !== "completed" && (
              <div className="flex gap-2 mt-3">
                {[25, 50, 75, 100].map((val) => (
                  <Button
                    key={val}
                    variant={commitment.progress >= val ? "default" : "outline"}
                    size="sm"
                    onClick={() => onUpdateProgress(commitment.id, val)}
                    className="text-xs px-2"
                  >
                    {val}%
                  </Button>
                ))}
              </div>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-destructive flex-shrink-0"
            onClick={() => onDelete(commitment.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        {!compact && (
          <>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2 text-xs"
              onClick={() => setShowDetails(!showDetails)}
            >
              {showDetails ? "Hide Details" : "Show Details"}
            </Button>

            {showDetails && (
              <div className="mt-3 space-y-2 text-sm">
                {commitment.implement && (
                  <p><span className="font-medium">Implement:</span> {commitment.implement}</p>
                )}
                {commitment.learn && (
                  <p><span className="font-medium">Learn:</span> {commitment.learn}</p>
                )}
                {commitment.launch && (
                  <p><span className="font-medium">Launch:</span> {commitment.launch}</p>
                )}
                <p className="text-muted-foreground text-xs">
                  Created {format(parseISO(commitment.created_at), "MMM d, yyyy")}
                </p>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
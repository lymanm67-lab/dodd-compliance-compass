import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { 
  Bot, FileText, Megaphone, Share2, Loader2, CheckCircle, 
  Clock, Archive, Pencil, Trash2, Eye, Sparkles, Send,
  TrendingUp, Flame, Zap
} from "lucide-react";

type ContentType = "blog" | "press_release" | "social_media";
type ContentStatus = "draft" | "approved" | "published" | "archived";

interface SocialMediaPack {
  linkedin?: string;
  twitter?: string;
  facebook?: string;
  [key: string]: unknown;
}

interface ContentDraft {
  id: string;
  content_type: ContentType;
  title: string;
  slug: string | null;
  content: string;
  excerpt: string | null;
  meta_description: string | null;
  meta_keywords: string | null;
  target_keyword: string | null;
  platform: string | null;
  status: ContentStatus;
  published_at: string | null;
  ai_model: string | null;
  ai_prompt: string | null;
  created_at: string;
  updated_at: string;
  virality_score: number | null;
  trend_reasoning: string | null;
  social_media_pack: SocialMediaPack | null;
}

interface TrendSuggestion {
  topic: string;
  content_type: ContentType;
  virality_score: number;
  reasoning: string;
  target_keyword: string;
}

const STATUS_ICONS: Record<ContentStatus, React.ReactNode> = {
  draft: <Clock className="h-3 w-3" />,
  approved: <CheckCircle className="h-3 w-3" />,
  published: <Send className="h-3 w-3" />,
  archived: <Archive className="h-3 w-3" />,
};

const STATUS_COLORS: Record<ContentStatus, string> = {
  draft: "bg-yellow-500/10 text-yellow-700 border-yellow-500/20",
  approved: "bg-blue-500/10 text-blue-700 border-blue-500/20",
  published: "bg-green-500/10 text-green-700 border-green-500/20",
  archived: "bg-muted text-muted-foreground border-muted",
};

const TYPE_ICONS: Record<ContentType, React.ReactNode> = {
  blog: <FileText className="h-4 w-4" />,
  press_release: <Megaphone className="h-4 w-4" />,
  social_media: <Share2 className="h-4 w-4" />,
};

const TYPE_LABELS: Record<ContentType, string> = {
  blog: "Blog Post",
  press_release: "Press Release",
  social_media: "Social Media",
};

export default function ContentAgentPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("generate");
  const [contentType, setContentType] = useState<ContentType>("blog");
  const [topic, setTopic] = useState("");
  const [platform, setPlatform] = useState("");
  const [additionalContext, setAdditionalContext] = useState("");
  const [previewDraft, setPreviewDraft] = useState<ContentDraft | null>(null);
  const [editingDraft, setEditingDraft] = useState<ContentDraft | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [trendSuggestions, setTrendSuggestions] = useState<TrendSuggestion[]>([]);
  const [scheduledFor, setScheduledFor] = useState("");

  // Fetch all drafts
  const { data: drafts = [], isLoading: loadingDrafts } = useQuery({
    queryKey: ["content-drafts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_drafts")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as ContentDraft[];
    },
    enabled: !!user,
  });

  // Generate content mutation
  const generateMutation = useMutation({
    mutationFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-content`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            content_type: contentType,
            topic,
            platform: contentType === "social_media" ? platform : undefined,
            additional_context: additionalContext || undefined,
          }),
        }
      );

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Generation failed");
      }
      return response.json();
    },
    onSuccess: (data) => {
      toast.success("Content generated successfully!");
      queryClient.invalidateQueries({ queryKey: ["content-drafts"] });
      setTopic("");
      setAdditionalContext("");
      setActiveTab("drafts");
      setPreviewDraft(data.draft);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  // Update status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ContentStatus }) => {
      const updateData: Record<string, unknown> = { status };
      if (status === "published") updateData.published_at = new Date().toISOString();
      const { error } = await supabase.from("content_drafts").update(updateData).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Status updated!");
      queryClient.invalidateQueries({ queryKey: ["content-drafts"] });
    },
  });

  // Update content mutation
  const updateContentMutation = useMutation({
    mutationFn: async ({ id, title, content }: { id: string; title: string; content: string }) => {
      const { error } = await supabase.from("content_drafts").update({ title, content }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Content updated!");
      queryClient.invalidateQueries({ queryKey: ["content-drafts"] });
      setEditingDraft(null);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("content_drafts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Draft deleted");
      queryClient.invalidateQueries({ queryKey: ["content-drafts"] });
    },
  });

  // Suggest trending topics mutation
  const suggestTrendsMutation = useMutation({
    mutationFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-content`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ content_type: "suggest_topics" }),
        }
      );

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to get suggestions");
      }
      return response.json();
    },
    onSuccess: (data) => {
      setTrendSuggestions(data.suggestions || []);
      toast.success("Trending topics loaded!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const getViralityColor = (score: number) => {
    if (score >= 80) return "text-red-500";
    if (score >= 60) return "text-orange-500";
    if (score >= 40) return "text-yellow-600";
    return "text-muted-foreground";
  };

  const getViralityIcon = (score: number) => {
    if (score >= 80) return <Flame className="h-3.5 w-3.5" />;
    if (score >= 60) return <TrendingUp className="h-3.5 w-3.5" />;
    return <Zap className="h-3.5 w-3.5" />;
  };

  const filteredDrafts = (type?: ContentType, status?: ContentStatus) =>
    drafts.filter((d) => (!type || d.content_type === type) && (!status || d.status === status));

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-6xl mx-auto">
      <PageSEOConfig page="contentAgent" />

      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-primary/10">
          <Bot className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">AI Content Agent</h1>
          <p className="text-muted-foreground text-sm">
            Your SEO specialist, PR writer &amp; social media manager
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {(["draft", "approved", "published", "archived"] as ContentStatus[]).map((s) => (
          <Card key={s} className="p-3">
            <div className="flex items-center gap-2">
              {STATUS_ICONS[s]}
              <span className="text-sm capitalize font-medium">{s}</span>
            </div>
            <p className="text-2xl font-bold mt-1">{filteredDrafts(undefined, s).length}</p>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="generate" className="gap-2">
            <Sparkles className="h-4 w-4" /> Generate
          </TabsTrigger>
          <TabsTrigger value="drafts" className="gap-2">
            <FileText className="h-4 w-4" /> Content Queue
          </TabsTrigger>
        </TabsList>

        {/* Generate Tab */}
        <TabsContent value="generate" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Generate New Content</CardTitle>
              <CardDescription>Tell the AI agent what to create</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Content Type</label>
                  <Select value={contentType} onValueChange={(v) => setContentType(v as ContentType)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="blog">📝 Blog Post (SEO-optimized)</SelectItem>
                      <SelectItem value="press_release">📢 Press Release</SelectItem>
                      <SelectItem value="social_media">📱 Social Media Post</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {contentType === "social_media" && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Platform</label>
                    <Select value={platform} onValueChange={setPlatform}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select platform" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="linkedin">LinkedIn</SelectItem>
                        <SelectItem value="twitter">Twitter / X</SelectItem>
                        <SelectItem value="facebook">Facebook</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Topic / Subject</label>
                <Input
                  placeholder={
                    contentType === "blog"
                      ? "e.g., How to prepare for a DODD certification audit in 2026"
                      : contentType === "press_release"
                      ? "e.g., FocusOS launches AI-powered Digital Labor module"
                      : "e.g., Tips for DSP retention in Ohio"
                  }
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Additional Context (optional)</label>
                <Textarea
                  placeholder="Any specific angles, keywords, or details to include..."
                  value={additionalContext}
                  onChange={(e) => setAdditionalContext(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Schedule Publish (optional)</label>
                <Input
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  min={new Date().toISOString().slice(0, 16)}
                />
                {scheduledFor && (
                  <p className="text-xs text-muted-foreground">
                    Will be scheduled for: {new Date(scheduledFor).toLocaleString()}
                  </p>
                )}
              </div>

              <Button
                onClick={() => generateMutation.mutate()}
                disabled={!topic.trim() || generateMutation.isPending}
                className="w-full gap-2"
              >
                {generateMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Generate Content
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* AI Trend Suggestions */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" /> Trending Topic Suggestions
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => suggestTrendsMutation.mutate()}
                disabled={suggestTrendsMutation.isPending}
                className="gap-1.5"
              >
                {suggestTrendsMutation.isPending ? (
                  <><Loader2 className="h-3 w-3 animate-spin" /> Analyzing...</>
                ) : (
                  <><Flame className="h-3 w-3" /> Get Trending Topics</>
                )}
              </Button>
            </CardHeader>
            <CardContent>
              {trendSuggestions.length > 0 ? (
                <div className="space-y-3">
                  {trendSuggestions.map((suggestion, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 cursor-pointer transition-colors"
                      onClick={() => {
                        setTopic(suggestion.topic);
                        setContentType(suggestion.content_type);
                      }}
                    >
                      <div className={`flex items-center gap-1 font-bold text-sm min-w-[52px] ${getViralityColor(suggestion.virality_score)}`}>
                        {getViralityIcon(suggestion.virality_score)}
                        {suggestion.virality_score}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{suggestion.topic}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{suggestion.reasoning}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <Badge variant="outline" className="text-[10px]">
                            {TYPE_LABELS[suggestion.content_type]}
                          </Badge>
                          <Badge variant="secondary" className="text-[10px]">
                            🎯 {suggestion.target_keyword}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {[
                    "DODD audit preparation checklist for 2026",
                    "DSP wage trends in Ohio — what providers need to know",
                    "How FocusOS reduces audit prep time by 70%",
                    "5 common compliance gaps Ohio providers miss",
                    "New DODD rule changes impacting providers",
                    "Why EVV compliance matters more than ever",
                  ].map((suggestion) => (
                    <Button
                      key={suggestion}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() => {
                        setTopic(suggestion);
                        setContentType("blog");
                      }}
                    >
                      {suggestion}
                    </Button>
                  ))}
                  <p className="text-xs text-muted-foreground w-full mt-2">
                    Click "Get Trending Topics" for AI-powered suggestions with virality scores
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Drafts Tab */}
        <TabsContent value="drafts" className="space-y-4 mt-4">
          {loadingDrafts ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : drafts.length === 0 ? (
            <Card className="p-8 text-center">
              <Bot className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No content yet. Generate your first piece!</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {drafts.map((draft) => (
                <Card key={draft.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        {TYPE_ICONS[draft.content_type]}
                        <span className="text-xs text-muted-foreground">
                          {TYPE_LABELS[draft.content_type]}
                        </span>
                        {draft.platform && (
                          <Badge variant="outline" className="text-xs capitalize">
                            {draft.platform}
                          </Badge>
                        )}
                        <Badge className={`text-xs ${STATUS_COLORS[draft.status]}`}>
                          <span className="flex items-center gap-1">
                            {STATUS_ICONS[draft.status]} {draft.status}
                          </span>
                        </Badge>
                        {draft.virality_score != null && (
                          <span className={`flex items-center gap-0.5 text-xs font-semibold ${getViralityColor(draft.virality_score)}`} title={draft.trend_reasoning || "Virality score"}>
                            {getViralityIcon(draft.virality_score)} {draft.virality_score}
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold truncate">{draft.title}</h3>
                      {draft.excerpt && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                          {draft.excerpt}
                        </p>
                      )}
                      {draft.target_keyword && (
                        <p className="text-xs text-primary mt-1">🎯 <span className="font-medium">Target:</span> {draft.target_keyword}</p>
                      )}
                      {draft.meta_keywords && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {draft.meta_keywords.split(",").map((kw, i) => (
                            <Badge key={i} variant="secondary" className="text-[10px] px-1.5 py-0">
                              {kw.trim()}
                            </Badge>
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(draft.created_at).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {/* Preview */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setPreviewDraft(draft)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>{draft.title}</DialogTitle>
                          </DialogHeader>
                          <div className="prose prose-sm max-w-none dark:prose-invert mt-4">
                            <div className="whitespace-pre-wrap">{draft.content}</div>
                          </div>
                          {draft.meta_description && (
                            <div className="mt-4 p-3 rounded bg-muted text-sm">
                              <strong>Meta:</strong> {draft.meta_description}
                            </div>
                          )}
                          {/* Social Media Pack */}
                          {draft.social_media_pack && (
                            <div className="mt-6 space-y-3">
                              <h4 className="font-semibold text-sm flex items-center gap-2">
                                <Share2 className="h-4 w-4" /> Social Media Pack
                              </h4>
                              {(["linkedin", "twitter", "facebook"] as const).map((p) => {
                                const text = draft.social_media_pack?.[p];
                                if (!text) return null;
                                const blogUrl = draft.slug ? `https://focusdrivencompliance.com/blog/${draft.slug}` : "";
                                const shareUrl =
                                  p === "linkedin"
                                    ? `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(blogUrl)}`
                                    : p === "twitter"
                                    ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(String(text))}&url=${encodeURIComponent(blogUrl)}`
                                    : `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(blogUrl)}&quote=${encodeURIComponent(String(text))}`;
                                const labels = { linkedin: "LinkedIn", twitter: "𝕏 / Twitter", facebook: "Facebook" };
                                return (
                                  <div key={p} className="p-3 rounded-lg border bg-muted/50">
                                    <div className="flex items-center justify-between mb-1.5">
                                      <span className="text-xs font-semibold">{labels[p]}</span>
                                      <div className="flex gap-1">
                                        <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => { navigator.clipboard.writeText(String(text)); toast.success(`${labels[p]} post copied!`); }}>Copy</Button>
                                        <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => window.open(shareUrl, "_blank", "width=600,height=400")}><Share2 className="h-3 w-3" /> Share</Button>
                                      </div>
                                    </div>
                                    <p className="text-xs text-muted-foreground whitespace-pre-wrap">{String(text)}</p>
                                  </div>
                                );
                              })}
                              {/* Instagram */}
                              <div className="p-3 rounded-lg border bg-muted/50">
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-xs font-semibold">📸 Instagram</span>
                                  <div className="flex gap-1">
                                    <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => { const blogUrl = draft.slug ? `https://focusdrivencompliance.com/blog/${draft.slug}` : ""; navigator.clipboard.writeText(blogUrl); toast.success("Link copied! Paste in your Instagram story or bio."); }}>Copy Link</Button>
                                    <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => window.open("https://instagram.com/focusos", "_blank")}><Share2 className="h-3 w-3" /> Follow Us</Button>
                                  </div>
                                </div>
                                <p className="text-xs text-muted-foreground">Copy the blog link above and paste it into your Instagram story or bio to share with your audience.</p>
                              </div>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>

                      {/* Edit */}
                      <Dialog
                        open={editingDraft?.id === draft.id}
                        onOpenChange={(open) => {
                          if (open) {
                            setEditingDraft(draft);
                            setEditTitle(draft.title);
                            setEditContent(draft.content);
                          } else {
                            setEditingDraft(null);
                          }
                        }}
                      >
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Edit Content</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-3 mt-4">
                            <Input
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              placeholder="Title"
                            />
                            <Textarea
                              value={editContent}
                              onChange={(e) => setEditContent(e.target.value)}
                              rows={15}
                              className="font-mono text-sm"
                            />
                            <Button
                              onClick={() =>
                                updateContentMutation.mutate({
                                  id: draft.id,
                                  title: editTitle,
                                  content: editContent,
                                })
                              }
                              disabled={updateContentMutation.isPending}
                            >
                              Save Changes
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>

                      {/* Status actions */}
                      {draft.status === "draft" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-primary"
                          onClick={() =>
                            updateStatusMutation.mutate({ id: draft.id, status: "approved" })
                          }
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      )}
                      {draft.status === "approved" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-primary"
                          onClick={() =>
                            updateStatusMutation.mutate({ id: draft.id, status: "published" })
                          }
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      )}

                      {/* Delete */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => {
                          if (confirm("Delete this draft?")) deleteMutation.mutate(draft.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

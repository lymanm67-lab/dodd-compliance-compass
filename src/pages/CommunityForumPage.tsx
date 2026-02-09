import { useState, useCallback } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
  MessageSquare,
  Plus,
  ThumbsUp,
  Eye,
  Clock,
  Search,
  Users,
  BookOpen,
  HelpCircle,
  Lightbulb,
  Pin,
  ChevronDown,
  ChevronUp,
  Volume2,
  VolumeX,
  Reply,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { forumTopics, ForumTopic, ForumReply, FORUM_TTS_SCRIPT } from "@/data/communityForumData";
import { speakText, stopSpeaking } from "@/lib/speechUtils";

const categories = [
  { id: "all", label: "All Topics", icon: MessageSquare },
  { id: "compliance", label: "Compliance Q&A", icon: HelpCircle },
  { id: "resources", label: "Resources", icon: BookOpen },
  { id: "discussion", label: "Discussion", icon: Users },
  { id: "tips", label: "Tips & Tricks", icon: Lightbulb },
];

const categoryBadgeColor: Record<string, string> = {
  compliance: "bg-blue-500/20 text-blue-400",
  resources: "bg-emerald-500/20 text-emerald-400",
  discussion: "bg-purple-500/20 text-purple-400",
  tips: "bg-amber-500/20 text-amber-400",
};

export default function CommunityForumPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [newPostOpen, setNewPostOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [newCategory, setNewCategory] = useState("discussion");
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [userReplies, setUserReplies] = useState<Record<string, ForumReply[]>>({});
  const [topicLikes, setTopicLikes] = useState<Record<string, number>>({});
  const [topicViews, setTopicViews] = useState<Record<string, number>>({});
  const [replyLikes, setReplyLikes] = useState<Record<string, number>>({});

  // Merge mock + user replies
  const topicsWithUserReplies = forumTopics.map((t) => ({
    ...t,
    likes: t.likes + (topicLikes[t.id] || 0),
    views: t.views + (topicViews[t.id] || 0),
    replies: [...t.replies, ...(userReplies[t.id] || [])].map((r) => ({
      ...r,
      likes: r.likes + (replyLikes[r.id] || 0),
    })),
  }));

  const filtered = topicsWithUserReplies.filter((t) => {
    const matchesCategory = activeCategory === "all" || t.category === activeCategory;
    const matchesSearch = !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.body.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const pinned = filtered.filter((t) => t.pinned);
  const regular = filtered.filter((t) => !t.pinned);

  const handlePost = () => {
    if (!newTitle.trim()) return toast.error("Please enter a title");
    toast.success("Post published!");
    setNewPostOpen(false);
    setNewTitle("");
    setNewBody("");
  };

  const handleTTS = useCallback(() => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      speakText(FORUM_TTS_SCRIPT);
      // Listen for speech end
      const checkSpeaking = setInterval(() => {
        if (!window.speechSynthesis.speaking) {
          setIsSpeaking(false);
          clearInterval(checkSpeaking);
        }
      }, 500);
    }
  }, [isSpeaking]);

  const handleAddReply = useCallback((topicId: string, body: string) => {
    const newReply: ForumReply = {
      id: `user-${Date.now()}`,
      author: user?.email?.split("@")[0] || "You",
      body,
      likes: 0,
      createdAt: new Date().toISOString(),
    };
    setUserReplies((prev) => ({
      ...prev,
      [topicId]: [...(prev[topicId] || []), newReply],
    }));
  }, [user]);

  const handleLikeTopic = useCallback((topicId: string) => {
    setTopicLikes((prev) => ({ ...prev, [topicId]: (prev[topicId] || 0) + 1 }));
  }, []);

  const handleLikeReply = useCallback((replyId: string) => {
    setReplyLikes((prev) => ({ ...prev, [replyId]: (prev[replyId] || 0) + 1 }));
  }, []);

  const handleViewTopic = useCallback((topicId: string) => {
    setTopicViews((prev) => {
      if (prev[topicId] !== undefined) return prev;
      return { ...prev, [topicId]: 1 };
    });
  }, []);

  const totalReplies = forumTopics.reduce((a, t) => a + t.replies.length, 0);

  return (
    <Layout>
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="flex items-start justify-between mb-6 gap-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 shadow-lg shrink-0">
                <MessageSquare className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Provider Community</h1>
                <p className="text-sm text-muted-foreground">Peer Q&A, resources & shared knowledge for Ohio I/DD providers</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={isSpeaking ? "default" : "outline"}
                    size="sm"
                    onClick={handleTTS}
                    className="gap-1.5"
                  >
                    {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    <span className="hidden sm:inline">{isSpeaking ? "Stop" : "How It Works"}</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{isSpeaking ? "Stop audio" : "Listen to forum instructions"}</TooltipContent>
              </Tooltip>
              <Dialog open={newPostOpen} onOpenChange={setNewPostOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-1.5" size="sm">
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">New Post</span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create a Post</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-3">
                    <Input placeholder="Title..." value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
                    <Textarea placeholder="Share your question or insight..." value={newBody} onChange={(e) => setNewBody(e.target.value)} rows={4} />
                    <div className="flex flex-wrap gap-2">
                      {categories.filter((c) => c.id !== "all").map((c) => (
                        <Button key={c.id} variant={newCategory === c.id ? "default" : "outline"} size="sm" onClick={() => setNewCategory(c.id)}>
                          {c.label}
                        </Button>
                      ))}
                    </div>
                    <Button onClick={handlePost} className="w-full">Publish Post</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search topics..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <div className="flex gap-1 overflow-x-auto">
              {categories.map((c) => (
                <Button key={c.id} variant={activeCategory === c.id ? "default" : "ghost"} size="sm" onClick={() => setActiveCategory(c.id)} className="gap-1 whitespace-nowrap text-xs">
                  <c.icon className="h-3 w-3" /> {c.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <Card className="border-0 shadow-sm">
              <CardContent className="py-3 text-center">
                <p className="text-xl font-bold text-foreground">{forumTopics.length}</p>
                <p className="text-xs text-muted-foreground">Topics</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="py-3 text-center">
                <p className="text-xl font-bold text-foreground">{totalReplies}</p>
                <p className="text-xs text-muted-foreground">Replies</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="py-3 text-center">
                <p className="text-xl font-bold text-foreground">127</p>
                <p className="text-xs text-muted-foreground">Members</p>
              </CardContent>
            </Card>
          </div>

          {/* Topics */}
          <div className="space-y-3">
            {pinned.map((topic) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                expanded={expandedTopic === topic.id}
                onToggle={() => { setExpandedTopic(expandedTopic === topic.id ? null : topic.id); handleViewTopic(topic.id); }}
                onAddReply={handleAddReply}
                onLikeTopic={handleLikeTopic}
                onLikeReply={handleLikeReply}
                pinned
              />
            ))}
            {regular.map((topic) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                expanded={expandedTopic === topic.id}
                onToggle={() => { setExpandedTopic(expandedTopic === topic.id ? null : topic.id); handleViewTopic(topic.id); }}
                onAddReply={handleAddReply}
                onLikeTopic={handleLikeTopic}
                onLikeReply={handleLikeReply}
              />
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <MessageSquare className="h-10 w-10 mx-auto mb-2 opacity-50" />
                <p>No topics found. Be the first to post!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

function TopicCard({
  topic,
  pinned,
  expanded,
  onToggle,
  onAddReply,
  onLikeTopic,
  onLikeReply,
}: {
  topic: ForumTopic;
  pinned?: boolean;
  expanded: boolean;
  onToggle: () => void;
  onAddReply: (topicId: string, body: string) => void;
  onLikeTopic: (topicId: string) => void;
  onLikeReply: (replyId: string) => void;
}) {
  const [replyText, setReplyText] = useState("");
  const [showReplyInput, setShowReplyInput] = useState(false);

  const handleTopicLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    onLikeTopic(topic.id);
    toast.success("Liked!");
  };

  const handleSubmitReply = () => {
    if (!replyText.trim()) return toast.error("Please enter a reply");
    onAddReply(topic.id, replyText.trim());
    setReplyText("");
    setShowReplyInput(false);
    toast.success("Reply posted!");
  };

  return (
    <Card className={`border-0 shadow-md hover:shadow-lg transition-all ${expanded ? "ring-1 ring-primary/30" : ""}`}>
      <CardContent className="py-4">
        {/* Topic Header — clickable */}
        <div className="cursor-pointer select-none" onClick={onToggle} role="button" tabIndex={0}>
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                {pinned && <Pin className="h-3 w-3 text-primary shrink-0" />}
                <Badge className={`text-[10px] ${categoryBadgeColor[topic.category] || ""}`}>{topic.category}</Badge>
                <Badge variant="outline" className="text-[10px] gap-1">
                  <MessageSquare className="h-2.5 w-2.5" /> {topic.replies.length} {topic.replies.length === 1 ? "reply" : "replies"}
                </Badge>
              </div>
              <h3 className="text-sm font-semibold text-foreground mb-1">{topic.title}</h3>
              {!expanded && <p className="text-xs text-muted-foreground line-clamp-2">{topic.body}</p>}
              <div className="flex items-center gap-4 mt-2 text-[11px] text-muted-foreground flex-wrap">
                <span className="flex items-center gap-1"><Users className="h-3 w-3" />{topic.author}</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{formatDistanceToNow(new Date(topic.createdAt), { addSuffix: true })}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
              <button onClick={handleTopicLike} className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-primary transition-colors">
                <ThumbsUp className="h-3 w-3" />{topic.likes}
              </button>
              <span className="flex items-center gap-1 text-[11px] text-muted-foreground"><Eye className="h-3 w-3" />{topic.views}</span>
            </div>
          </div>
        </div>

        {/* Expanded Thread */}
        {expanded && (
          <div className="mt-4 pt-4 border-t border-border space-y-3">
            {/* Full body */}
            <p className="text-sm text-foreground leading-relaxed">{topic.body}</p>

            {/* Replies */}
            <div className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {topic.replies.length} {topic.replies.length === 1 ? "Reply" : "Replies"}
              </p>
              {topic.replies.map((reply) => (
                <div key={reply.id} className="ml-3 pl-3 border-l-2 border-primary/20">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-foreground">{reply.author}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{reply.body}</p>
                  <button onClick={() => { onLikeReply(reply.id); toast.success("Liked!"); }} className="flex items-center gap-1 mt-1.5 text-[10px] text-muted-foreground hover:text-primary transition-colors">
                    <ThumbsUp className="h-2.5 w-2.5" /> {reply.likes}
                  </button>
                </div>
              ))}
            </div>

            {/* Reply input */}
            {showReplyInput ? (
              <div className="space-y-2 pt-2">
                <Textarea
                  placeholder="Write your reply..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={3}
                  className="text-sm"
                  autoFocus
                />
                <div className="flex gap-2 justify-end">
                  <Button variant="ghost" size="sm" onClick={() => { setShowReplyInput(false); setReplyText(""); }}>
                    Cancel
                  </Button>
                  <Button size="sm" className="gap-1.5" onClick={handleSubmitReply}>
                    <Reply className="h-3 w-3" /> Post Reply
                  </Button>
                </div>
              </div>
            ) : (
              <Button variant="outline" size="sm" className="gap-1.5 text-xs mt-2" onClick={() => setShowReplyInput(true)}>
                <Reply className="h-3 w-3" /> Reply to Thread
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

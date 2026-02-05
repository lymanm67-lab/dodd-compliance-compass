import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  MessageSquare,
  Plus,
  ThumbsUp,
  Eye,
  Clock,
  Search,
  Tag,
  Users,
  BookOpen,
  HelpCircle,
  Lightbulb,
  TrendingUp,
  Pin,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

// Demo data for forum posts
const demoTopics = [
  {
    id: "1",
    title: "Best practices for EVV compliance in rural Ohio counties?",
    body: "We serve clients in Appalachian counties where GPS signals can be unreliable. What workarounds have you found for EVV clock-in verification?",
    category: "compliance",
    author: "Provider_OH_42",
    replies: 12,
    likes: 24,
    views: 156,
    pinned: true,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "2",
    title: "DODD survey prep — what are surveyors really looking for in 2025?",
    body: "Just had our recertification survey. Sharing what they focused on: staff training documentation, incident reporting timelines, and ISP goal alignment.",
    category: "resources",
    author: "ComplianceQueen",
    replies: 8,
    likes: 31,
    views: 203,
    pinned: true,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "3",
    title: "DSP retention strategies that actually work",
    body: "We reduced turnover by 40% with flexible scheduling and quarterly bonuses. What's working for your agency?",
    category: "discussion",
    author: "AgencyOwner_CLE",
    replies: 15,
    likes: 42,
    views: 312,
    pinned: false,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "4",
    title: "Has anyone integrated FocusOS with their existing payroll?",
    body: "Looking at QuickBooks and Gusto integrations. Would love to hear real experiences before we set it up.",
    category: "tips",
    author: "NewProvider2025",
    replies: 6,
    likes: 18,
    views: 94,
    pinned: false,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "5",
    title: "MUI reporting — how quickly are you filing?",
    body: "Our county board wants reporting within 24 hours. Is that standard across Ohio or is it county-specific?",
    category: "compliance",
    author: "QualityMgr_OH",
    replies: 9,
    likes: 15,
    views: 127,
    pinned: false,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const categories = [
  { id: "all", label: "All Topics", icon: MessageSquare },
  { id: "compliance", label: "Compliance Q&A", icon: HelpCircle },
  { id: "resources", label: "Resources", icon: BookOpen },
  { id: "discussion", label: "Discussion", icon: Users },
  { id: "tips", label: "Tips & Tricks", icon: Lightbulb },
];

export default function CommunityForumPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [newPostOpen, setNewPostOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [newCategory, setNewCategory] = useState("discussion");

  const filtered = demoTopics.filter((t) => {
    const matchesCategory = activeCategory === "all" || t.category === activeCategory;
    const matchesSearch = !search || t.title.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const pinned = filtered.filter((t) => t.pinned);
  const regular = filtered.filter((t) => !t.pinned);

  const handlePost = () => {
    if (!newTitle.trim()) return toast.error("Please enter a title");
    toast.success("Post published! (Demo mode — community posts coming soon)");
    setNewPostOpen(false);
    setNewTitle("");
    setNewBody("");
  };

  const categoryBadgeColor: Record<string, string> = {
    compliance: "bg-blue-500/20 text-blue-400",
    resources: "bg-emerald-500/20 text-emerald-400",
    discussion: "bg-purple-500/20 text-purple-400",
    tips: "bg-amber-500/20 text-amber-400",
  };

  return (
    <Layout>
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 shadow-lg">
                <MessageSquare className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Provider Community</h1>
                <p className="text-sm text-muted-foreground">Peer Q&A, resources & shared knowledge</p>
              </div>
            </div>
            <Dialog open={newPostOpen} onOpenChange={setNewPostOpen}>
              <DialogTrigger asChild>
                <Button className="gap-1.5">
                  <Plus className="h-4 w-4" /> New Post
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create a Post</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  <Input placeholder="Title..." value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
                  <Textarea placeholder="Share your question or insight..." value={newBody} onChange={(e) => setNewBody(e.target.value)} rows={4} />
                  <div className="flex gap-2">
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
            <Card className="border-0 shadow-sm"><CardContent className="py-3 text-center"><p className="text-xl font-bold text-foreground">{demoTopics.length}</p><p className="text-xs text-muted-foreground">Topics</p></CardContent></Card>
            <Card className="border-0 shadow-sm"><CardContent className="py-3 text-center"><p className="text-xl font-bold text-foreground">{demoTopics.reduce((a, t) => a + t.replies, 0)}</p><p className="text-xs text-muted-foreground">Replies</p></CardContent></Card>
            <Card className="border-0 shadow-sm"><CardContent className="py-3 text-center"><p className="text-xl font-bold text-foreground">127</p><p className="text-xs text-muted-foreground">Members</p></CardContent></Card>
          </div>

          {/* Topics */}
          <div className="space-y-3">
            {pinned.map((topic) => (
              <TopicCard key={topic.id} topic={topic} badgeColor={categoryBadgeColor} pinned />
            ))}
            {regular.map((topic) => (
              <TopicCard key={topic.id} topic={topic} badgeColor={categoryBadgeColor} />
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

function TopicCard({ topic, badgeColor, pinned }: { topic: typeof demoTopics[0]; badgeColor: Record<string, string>; pinned?: boolean }) {
  return (
    <Card className="border-0 shadow-md hover:shadow-lg transition-shadow cursor-pointer">
      <CardContent className="py-4">
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {pinned && <Pin className="h-3 w-3 text-primary" />}
              <Badge className={`text-[10px] ${badgeColor[topic.category] || ""}`}>{topic.category}</Badge>
            </div>
            <h3 className="text-sm font-semibold text-foreground mb-1">{topic.title}</h3>
            <p className="text-xs text-muted-foreground line-clamp-2">{topic.body}</p>
            <div className="flex items-center gap-4 mt-2 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1"><Users className="h-3 w-3" />{topic.author}</span>
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{formatDistanceToNow(new Date(topic.createdAt), { addSuffix: true })}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" />{topic.replies}</span>
            <span className="flex items-center gap-1"><ThumbsUp className="h-3 w-3" />{topic.likes}</span>
            <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{topic.views}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

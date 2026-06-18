import { useState, useEffect } from "react";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, Calendar, Image, MessageSquare, Send, Plus, User, Clock, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

type Update = {
  id: string;
  individualId: string;
  type: "visit" | "photo" | "message" | "milestone";
  date: string;
  author: string;
  title: string;
  body: string;
};

type Individual = {
  id: string;
  name: string;
  relationship: string;
  primaryStaff: string;
};

const STORAGE_KEY = "focusos:family-portal";

const seedIndividuals: Individual[] = [
  { id: "ind-1", name: "Jordan M.", relationship: "Son", primaryStaff: "Maria K. (DSP)" },
  { id: "ind-2", name: "Alex R.", relationship: "Daughter", primaryStaff: "Devon B. (DSP)" },
];

const seedUpdates: Update[] = [
  {
    id: "u-1",
    individualId: "ind-1",
    type: "visit",
    date: new Date(Date.now() - 86400000).toISOString(),
    author: "Maria K.",
    title: "Morning Community Outing",
    body: "Jordan visited the library this morning and checked out 2 books on space. Great mood, engaged with the librarian, ate full lunch.",
  },
  {
    id: "u-2",
    individualId: "ind-1",
    type: "milestone",
    date: new Date(Date.now() - 3 * 86400000).toISOString(),
    author: "Care Team",
    title: "ISP Goal Progress: Independent Cooking",
    body: "Jordan successfully prepared a full meal with 2 verbal prompts (down from 5 last month). On track for quarterly goal.",
  },
  {
    id: "u-3",
    individualId: "ind-2",
    type: "visit",
    date: new Date(Date.now() - 2 * 86400000).toISOString(),
    author: "Devon B.",
    title: "Vocational Hab Day",
    body: "Alex completed a 4-hour shift at the volunteer site. Earned positive feedback from supervisor.",
  },
];

const typeMeta: Record<Update["type"], { label: string; color: string; icon: typeof Calendar }> = {
  visit: { label: "Visit Note", color: "bg-blue-500/10 text-blue-600", icon: Calendar },
  photo: { label: "Photo", color: "bg-pink-500/10 text-pink-600", icon: Image },
  message: { label: "Message", color: "bg-emerald-500/10 text-emerald-600", icon: MessageSquare },
  milestone: { label: "Milestone", color: "bg-amber-500/10 text-amber-700", icon: CheckCircle2 },
};

export default function FamilyPortalPage() {
  const [individuals, setIndividuals] = useState<Individual[]>(seedIndividuals);
  const [updates, setUpdates] = useState<Update[]>(seedUpdates);
  const [selectedId, setSelectedId] = useState<string>(seedIndividuals[0].id);
  const [inviteEmail, setInviteEmail] = useState("");
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.individuals) setIndividuals(parsed.individuals);
        if (parsed.updates) setUpdates(parsed.updates);
      } catch {
        // ignore
      }
    }
  }, []);

  const save = (next: { individuals: Individual[]; updates: Update[] }) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const selected = individuals.find((i) => i.id === selectedId);
  const filteredUpdates = updates
    .filter((u) => u.individualId === selectedId)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));

  const sendInvite = () => {
    if (!inviteEmail.includes("@")) {
      toast.error("Enter a valid email");
      return;
    }
    toast.success(`Invite sent to ${inviteEmail}`, {
      description: "They'll receive a magic-link to view updates for this individual.",
    });
    setInviteEmail("");
  };

  const sendMessage = () => {
    if (!newMessage.trim()) return;
    const update: Update = {
      id: `u-${Date.now()}`,
      individualId: selectedId,
      type: "message",
      date: new Date().toISOString(),
      author: "Family Reply",
      title: "Family Message",
      body: newMessage.trim(),
    };
    const next = { individuals, updates: [update, ...updates] };
    setUpdates(next.updates);
    save(next);
    setNewMessage("");
    toast.success("Message sent to care team");
  };

  return (
    <>
      <SEOHead
        title="Family Portal | FocusOS"
        description="Secure, read-only updates for families: visit notes, photos, and care milestones from the FocusOS care team."
      />

      <div className="container max-w-6xl py-8 space-y-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Heart className="h-6 w-6 text-rose-500" />
              <Badge variant="secondary">Family Portal</Badge>
            </div>
            <h1 className="text-3xl font-bold">Stay connected to your loved one's care</h1>
            <p className="text-muted-foreground mt-1">
              Secure read-only updates from the FocusOS care team — visit notes, photos, and care milestones.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-[280px_1fr] gap-6">
          {/* Sidebar: Individuals */}
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Your Individuals</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {individuals.map((ind) => (
                  <button
                    key={ind.id}
                    onClick={() => setSelectedId(ind.id)}
                    className={`w-full text-left p-3 rounded-lg border transition ${
                      selectedId === ind.id
                        ? "bg-primary/10 border-primary"
                        : "bg-card hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">{ind.name}</div>
                        <div className="text-xs text-muted-foreground truncate">{ind.relationship}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Plus className="h-4 w-4" /> Invite Family
                </CardTitle>
                <CardDescription className="text-xs">
                  Share secure access via magic-link
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Input
                  type="email"
                  placeholder="family@email.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
                <Button onClick={sendInvite} className="w-full" size="sm">
                  <Send className="h-3 w-3 mr-2" /> Send Invite
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Main feed */}
          <div className="space-y-4">
            {selected && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <CardTitle>{selected.name}</CardTitle>
                      <CardDescription>Primary staff: {selected.primaryStaff}</CardDescription>
                    </div>
                    <Badge variant="outline">Read-only view</Badge>
                  </div>
                </CardHeader>
              </Card>
            )}

            <Tabs defaultValue="timeline">
              <TabsList>
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
                <TabsTrigger value="message">Message Care Team</TabsTrigger>
              </TabsList>

              <TabsContent value="timeline" className="space-y-3 mt-4">
                {filteredUpdates.length === 0 && (
                  <Card>
                    <CardContent className="py-8 text-center text-sm text-muted-foreground">
                      No updates yet. The care team will post visit notes here.
                    </CardContent>
                  </Card>
                )}
                {filteredUpdates.map((u, i) => {
                  const meta = typeMeta[u.type];
                  const Icon = meta.icon;
                  return (
                    <motion.div
                      key={u.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Card>
                        <CardContent className="pt-4">
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-lg ${meta.color}`}>
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center justify-between flex-wrap gap-2">
                                <div className="font-medium text-sm">{u.title}</div>
                                <Badge variant="outline" className="text-xs">{meta.label}</Badge>
                              </div>
                              <p className="text-sm text-foreground/80">{u.body}</p>
                              <div className="flex items-center gap-3 text-xs text-muted-foreground pt-1">
                                <span className="flex items-center gap-1">
                                  <User className="h-3 w-3" /> {u.author}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {new Date(u.date).toLocaleString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </TabsContent>

              <TabsContent value="message" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Send a message to the care team</CardTitle>
                    <CardDescription>
                      Replies appear on the timeline and notify the primary DSP.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Label htmlFor="msg">Your message</Label>
                    <Textarea
                      id="msg"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Share questions, preferences, or appreciation..."
                      rows={5}
                    />
                    <Button onClick={sendMessage} disabled={!newMessage.trim()}>
                      <Send className="h-3 w-3 mr-2" /> Send to Care Team
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </>
  );
}

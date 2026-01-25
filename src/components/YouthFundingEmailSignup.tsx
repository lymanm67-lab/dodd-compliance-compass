import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Bell, Mail, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

const NOTIFICATION_TOPICS = [
  { id: "funding-changes", label: "Funding Amount Changes", description: "Rate updates for Bridges, ILOH, Housing Trust Fund" },
  { id: "new-programs", label: "New Program Announcements", description: "New youth housing initiatives and pilots" },
  { id: "application-deadlines", label: "Application Deadlines", description: "Grant cycles and RFP due dates" },
  { id: "policy-updates", label: "Policy & Regulation Changes", description: "ODJFS, OHFA, and DODD rule changes" },
  { id: "training-opportunities", label: "Training Opportunities", description: "Workshops and certification programs" },
];

export function YouthFundingEmailSignup() {
  const { user } = useAuth();
  const [email, setEmail] = useState(user?.email || "");
  const [name, setName] = useState("");
  const [selectedTopics, setSelectedTopics] = useState<string[]>(["funding-changes", "new-programs"]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const toggleTopic = (topicId: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topicId) ? prev.filter((t) => t !== topicId) : [...prev, topicId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }
    
    if (selectedTopics.length === 0) {
      toast.error("Please select at least one notification topic");
      return;
    }

    setIsSubmitting(true);

    // Simulate API call - in production this would save to database
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Store in localStorage for demo purposes
    const subscription = {
      email,
      name,
      topics: selectedTopics,
      subscribedAt: new Date().toISOString(),
    };
    localStorage.setItem("youth-funding-subscription", JSON.stringify(subscription));

    setIsSubmitting(false);
    setIsSubscribed(true);
    toast.success("You're subscribed to youth housing funding updates!");
  };

  if (isSubscribed) {
    return (
      <Card className="bg-[hsl(var(--traffic-green))]/5 border-[hsl(var(--traffic-green))]/30">
        <CardContent className="pt-6 text-center">
          <CheckCircle2 className="h-12 w-12 text-[hsl(var(--traffic-green))] mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">You're Subscribed!</h3>
          <p className="text-muted-foreground mb-4">
            We'll send updates about youth housing funding changes to <strong>{email}</strong>
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {selectedTopics.map((topicId) => {
              const topic = NOTIFICATION_TOPICS.find((t) => t.id === topicId);
              return topic ? (
                <Badge key={topicId} variant="secondary" className="text-xs">
                  {topic.label}
                </Badge>
              ) : null;
            })}
          </div>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setIsSubscribed(false)}
          >
            Update Preferences
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-primary/5 to-heart/5 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          Get Youth Housing Funding Alerts
        </CardTitle>
        <CardDescription>
          Stay informed about funding changes, new programs, and application deadlines for youth housing providers
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Your Name (Optional)</Label>
              <Input
                id="name"
                type="text"
                placeholder="Maria Rodriguez"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@agency.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label>What updates would you like to receive?</Label>
            <div className="grid md:grid-cols-2 gap-3">
              {NOTIFICATION_TOPICS.map((topic) => (
                <div
                  key={topic.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedTopics.includes(topic.id)
                      ? "bg-primary/10 border-primary/30"
                      : "bg-muted/50 border-muted hover:border-primary/20"
                  }`}
                  onClick={() => toggleTopic(topic.id)}
                >
                  <Checkbox
                    id={topic.id}
                    checked={selectedTopics.includes(topic.id)}
                    onCheckedChange={() => toggleTopic(topic.id)}
                    className="mt-0.5"
                  />
                  <div className="flex-1">
                    <label
                      htmlFor={topic.id}
                      className="text-sm font-medium cursor-pointer"
                    >
                      {topic.label}
                    </label>
                    <p className="text-xs text-muted-foreground">{topic.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Mail className="h-3 w-3" />
              We respect your inbox—only important updates, no spam.
            </p>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Subscribing...
                </>
              ) : (
                <>
                  <Bell className="h-4 w-4 mr-2" />
                  Subscribe to Updates
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

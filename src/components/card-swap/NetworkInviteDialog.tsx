import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import {
  Mail,
  MessageSquare,
  Send,
  UserPlus,
  Copy,
  Check,
  Sparkles,
} from "lucide-react";

const INVITE_TEMPLATES = [
  {
    id: "conference",
    label: "Conference Connect",
    icon: "🤝",
    description: "For colleagues you met at a conference or training event",
    subject: "Let's connect on FocusOS Connect!",
    body: `Hi {{name}},

It was great meeting you at the recent event! I'd love to stay connected through FocusOS Connect — it's a professional networking tool built specifically for Ohio DD providers.

You can join and connect with me here:
{{link}}

Looking forward to staying in touch!

Best,
{{sender}}`,
  },
  {
    id: "referral",
    label: "Peer Referral",
    icon: "⭐",
    description: "Recommend FocusOS Connect to a peer in the DD provider community",
    subject: "Join the FocusOS Connect provider network",
    body: `Hi {{name}},

I've been using FocusOS Connect to network with other DD providers across Ohio, and I thought you'd find it valuable too. It makes it easy to exchange digital business cards and build your professional network.

Sign up and connect with me here:
{{link}}

Let me know if you have any questions!

Best,
{{sender}}`,
  },
  {
    id: "follow-up",
    label: "Follow-Up",
    icon: "📋",
    description: "Follow up after a meeting or phone call",
    subject: "Following up — let's connect on FocusOS",
    body: `Hi {{name}},

Thanks for the great conversation! As I mentioned, FocusOS Connect is a simple way for DD providers to stay connected and share contact info digitally.

Here's the link to join:
{{link}}

Once you're set up, we can connect directly through the member network. Looking forward to it!

Best,
{{sender}}`,
  },
];

interface NetworkInviteDialogProps {
  senderName?: string;
  isDemoMode?: boolean;
}

export function NetworkInviteDialog({ senderName = "", isDemoMode }: NetworkInviteDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(INVITE_TEMPLATES[0]);
  const [recipientName, setRecipientName] = useState("");
  const [recipientContact, setRecipientContact] = useState("");
  const [contactMethod, setContactMethod] = useState<"email" | "text">("email");
  const [messageBody, setMessageBody] = useState(INVITE_TEMPLATES[0].body);
  const [copied, setCopied] = useState(false);

  const inviteLink = typeof window !== "undefined"
    ? `${window.location.origin}/card-swap`
    : "/card-swap";

  const resolveTemplate = (template: string) => {
    return template
      .replace(/\{\{name\}\}/g, recipientName || "there")
      .replace(/\{\{sender\}\}/g, senderName || "A FocusOS Connect member")
      .replace(/\{\{link\}\}/g, inviteLink);
  };

  const handleSelectTemplate = (template: typeof INVITE_TEMPLATES[0]) => {
    setSelectedTemplate(template);
    setMessageBody(template.body);
  };

  const handleCopyMessage = () => {
    const resolved = resolveTemplate(messageBody);
    navigator.clipboard.writeText(resolved);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Copied!", description: "Message copied to clipboard." });
  };

  const handleSend = () => {
    const resolved = resolveTemplate(messageBody);
    const resolvedSubject = resolveTemplate(selectedTemplate.subject);

    if (contactMethod === "email") {
      if (!recipientContact.includes("@")) {
        toast({ title: "Invalid email", description: "Please enter a valid email address.", variant: "destructive" });
        return;
      }
      const mailtoUrl = `mailto:${encodeURIComponent(recipientContact)}?subject=${encodeURIComponent(resolvedSubject)}&body=${encodeURIComponent(resolved)}`;
      window.open(mailtoUrl, "_blank");
      toast({ title: "Email client opened", description: "Your invitation is ready to send." });
    } else {
      const digits = recipientContact.replace(/\D/g, "");
      if (digits.length < 10) {
        toast({ title: "Invalid number", description: "Please enter a valid phone number.", variant: "destructive" });
        return;
      }
      const smsUrl = `sms:${digits}?body=${encodeURIComponent(resolved)}`;
      window.open(smsUrl, "_blank");
      toast({ title: "Messaging app opened", description: "Your invitation is ready to send." });
    }

    setOpen(false);
    setRecipientName("");
    setRecipientContact("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Send className="h-4 w-4 mr-2" />
          Invite to Network
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Invite Someone to FocusOS Connect
          </DialogTitle>
          <DialogDescription>
            Can't scan in person? Send an invite via email or text message.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {/* Template Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Choose a template</Label>
            <div className="grid gap-2">
              {INVITE_TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => handleSelectTemplate(t)}
                  className={`flex items-start gap-3 p-3 rounded-lg border text-left transition-colors ${
                    selectedTemplate.id === t.id
                      ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                      : "border-border hover:bg-accent/50"
                  }`}
                >
                  <span className="text-xl mt-0.5">{t.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{t.label}</span>
                      {selectedTemplate.id === t.id && (
                        <Badge variant="secondary" className="text-xs">
                          <Sparkles className="h-3 w-3 mr-1" />
                          Selected
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{t.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Contact Method Toggle */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Send via</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant={contactMethod === "email" ? "default" : "outline"}
                onClick={() => setContactMethod("email")}
                className="flex-1"
              >
                <Mail className="h-4 w-4 mr-2" />
                Email
              </Button>
              <Button
                type="button"
                size="sm"
                variant={contactMethod === "text" ? "default" : "outline"}
                onClick={() => setContactMethod("text")}
                className="flex-1"
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Text Message
              </Button>
            </div>
          </div>

          {/* Recipient Info */}
          <div className="grid gap-3">
            <div>
              <Label htmlFor="recipientName" className="text-sm">Recipient name</Label>
              <Input
                id="recipientName"
                placeholder="e.g. Sarah Johnson"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="recipientContact" className="text-sm">
                {contactMethod === "email" ? "Email address" : "Phone number"}
              </Label>
              <Input
                id="recipientContact"
                type={contactMethod === "email" ? "email" : "tel"}
                placeholder={contactMethod === "email" ? "sarah@example.com" : "(555) 555-1234"}
                value={recipientContact}
                onChange={(e) => setRecipientContact(e.target.value)}
              />
            </div>
          </div>

          {/* Message Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Message</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleCopyMessage}
                className="h-7 text-xs"
              >
                {copied ? (
                  <><Check className="h-3 w-3 mr-1" /> Copied</>
                ) : (
                  <><Copy className="h-3 w-3 mr-1" /> Copy</>
                )}
              </Button>
            </div>
            <Textarea
              value={resolveTemplate(messageBody)}
              onChange={(e) => setMessageBody(e.target.value)}
              rows={8}
              className="text-sm font-mono"
            />
          </div>

          {/* Send Button */}
          <Button
            onClick={handleSend}
            className="w-full"
            disabled={!recipientContact}
          >
            <Send className="h-4 w-4 mr-2" />
            {contactMethod === "email" ? "Open Email Client" : "Open Messaging App"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

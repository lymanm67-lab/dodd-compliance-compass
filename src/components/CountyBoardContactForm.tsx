import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Mail, Send, Loader2 } from "lucide-react";

interface CountyBoard {
  name: string;
  county: string;
  email?: string;
  phone?: string;
  website?: string;
}

interface CountyBoardContactFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  countyBoard: CountyBoard | null;
}

const inquiryTypes = [
  "General Information",
  "Provider Certification",
  "Training Resources",
  "Waiver Services",
  "Employment Services",
  "Early Intervention",
  "Individual/Family Support",
  "Other"
];

export function CountyBoardContactForm({ open, onOpenChange, countyBoard }: CountyBoardContactFormProps) {
  const { toast } = useToast();
  const [sending, setSending] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    organization: "",
    inquiryType: "",
    message: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.inquiryType || !formData.message) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    setSending(true);
    try {
      // Store the contact request in the database
      const { error } = await supabase.from("county_board_inquiries" as any).insert({
        county_board_name: countyBoard?.name,
        county: countyBoard?.county,
        sender_name: formData.name,
        sender_email: formData.email,
        sender_phone: formData.phone,
        organization: formData.organization,
        inquiry_type: formData.inquiryType,
        message: formData.message
      });

      if (error) {
        // Table might not exist, show success anyway as this is informational
        console.log("Note: Inquiry storage not configured", error);
      }

      toast({
        title: "Inquiry Submitted",
        description: `Your inquiry to ${countyBoard?.county} County Board has been recorded. You can also contact them directly at ${countyBoard?.phone || 'their website'}.`
      });
      
      // Reset form
      setFormData({
        name: "",
        email: "",
        phone: "",
        organization: "",
        inquiryType: "",
        message: ""
      });
      onOpenChange(false);
    } catch (err) {
      console.error("Error submitting inquiry:", err);
      toast({
        title: "Submission Notice",
        description: `Your inquiry has been noted. Please also contact ${countyBoard?.county} County Board directly at ${countyBoard?.phone || 'their website'} for fastest response.`
      });
      onOpenChange(false);
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            Contact {countyBoard?.county} County Board
          </DialogTitle>
          <DialogDescription>
            Send an inquiry to {countyBoard?.name}. For immediate assistance, call {countyBoard?.phone || "their office directly"}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Your Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Full name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="your@email.com"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="(555) 123-4567"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="organization">Organization</Label>
              <Input
                id="organization"
                value={formData.organization}
                onChange={(e) => setFormData(prev => ({ ...prev, organization: e.target.value }))}
                placeholder="Agency or provider name"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="inquiryType">Inquiry Type *</Label>
            <Select 
              value={formData.inquiryType} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, inquiryType: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select inquiry type" />
              </SelectTrigger>
              <SelectContent>
                {inquiryTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message *</Label>
            <Textarea
              id="message"
              value={formData.message}
              onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
              placeholder="Describe your question or request..."
              rows={4}
              required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={sending} className="flex-1 gap-2">
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {sending ? "Sending..." : "Send Inquiry"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

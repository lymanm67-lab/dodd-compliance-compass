import { useState } from "react";
import { motion } from "framer-motion";
import { Users, Mail, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const PROVIDER_TYPES = [
  { value: "group-home", label: "Group Home (Residential)" },
  { value: "shared-living", label: "Shared Living" },
  { value: "independent", label: "Independent Provider" },
  { value: "agency", label: "Agency Provider (Non-Medical)" },
  { value: "icf", label: "ICF/IID" },
  { value: "home-health", label: "Home Health" },
  { value: "nemt", label: "Medical Transportation (NEMT)" },
  { value: "adult-day", label: "Adult Day Services" },
  { value: "money-manager", label: "Money Manager/Rep Payee" },
  { value: "youth-housing", label: "Youth Housing" },
  { value: "exploring", label: "Still Exploring Options" },
];

const PHASES = [
  { value: "pre-launch", label: "Pre-Launch (Getting Started)" },
  { value: "day-1-30", label: "First 30 Days (Just Started)" },
  { value: "ongoing", label: "Ongoing Operations" },
  { value: "audit-ready", label: "Preparing for Survey" },
];

export function GroupCoachingSignup() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [providerType, setProviderType] = useState("");
  const [currentPhase, setCurrentPhase] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast({
        title: "Email required",
        description: "Please enter your email address to join the waitlist.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('group_coaching_signups')
        .insert({
          email,
          name: name || null,
          provider_type: providerType || null,
          current_phase: currentPhase || null,
          source_page: 'paperwork-playbook'
        });

      if (error) throw error;

      setIsSubmitted(true);
      toast({
        title: "You're on the list! 🎉",
        description: "We'll notify you when the Focus OS Group Coaching launches.",
      });
    } catch (error: any) {
      console.error('Signup error:', error);
      toast({
        title: "Something went wrong",
        description: error.message || "Please try again later.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <Card className="border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 to-teal-500/5">
          <CardContent className="py-12 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/20 flex items-center justify-center"
            >
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </motion.div>
            <h3 className="text-xl font-semibold text-emerald-700 mb-2">You're on the Waitlist!</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              We'll reach out when the Focus OS Group Coaching program launches. 
              In the meantime, explore the Paperwork Playbook to get organized!
            </p>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-purple-500/5">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/20">
            <Users className="h-6 w-6 text-primary" />
          </div>
          <div>
            <CardTitle className="text-xl">Join Focus OS Group Coaching</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Get hands-on guidance navigating Ohio HCBS compliance together
            </p>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="grid md:grid-cols-2 gap-6">
          {/* Benefits */}
          <div className="space-y-4">
            <h4 className="font-medium text-sm text-muted-foreground">What You'll Get:</h4>
            <ul className="space-y-3">
              {[
                "Weekly group calls with fellow agency owners",
                "Direct access to a former HCBS provider",
                "Real-time answers to compliance questions",
                "Accountability partners in your cohort",
                "Templates and workflows reviewed live",
                "Early access to new FocusOS features"
              ].map((benefit, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-2 text-sm"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                  <span>{benefit}</span>
                </motion.li>
              ))}
            </ul>
          </div>
          
          {/* Signup Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Email *</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="you@agency.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-1.5 block">Your Name</label>
              <Input
                type="text"
                placeholder="Optional"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            
            <div>
              <label className="text-sm font-medium mb-1.5 block">Provider Type</label>
              <Select value={providerType} onValueChange={setProviderType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your provider type" />
                </SelectTrigger>
                <SelectContent>
                  {PROVIDER_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-1.5 block">Current Phase</label>
              <Select value={currentPhase} onValueChange={setCurrentPhase}>
                <SelectTrigger>
                  <SelectValue placeholder="Where are you in your journey?" />
                </SelectTrigger>
                <SelectContent>
                  {PHASES.map((phase) => (
                    <SelectItem key={phase.value} value={phase.value}>
                      {phase.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <Button 
              type="submit" 
              className="w-full" 
              size="lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Joining...
                </>
              ) : (
                <>
                  Join the Waitlist
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
            
            <p className="text-xs text-muted-foreground text-center">
              We'll only email you about group coaching updates. No spam, ever.
            </p>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}

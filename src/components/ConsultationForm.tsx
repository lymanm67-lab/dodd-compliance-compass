import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Calendar, Loader2, Phone, Mail, Building2, MapPin, Briefcase, AlertCircle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { validateEmailDomain } from "@/lib/emailValidator";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { TextToSpeech } from "@/components/TextToSpeech";

const consultationSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be less than 100 characters")
    .trim(),
  title: z
    .string()
    .min(1, "Title/Role is required")
    .max(100, "Title must be less than 100 characters")
    .trim(),
  email: z
    .string()
    .min(1, "Email is required")
    .max(255, "Email must be less than 255 characters")
    .email("Please enter a valid email address")
    .trim(),
  phone: z
    .string()
    .min(1, "Phone number is required")
    .max(20, "Phone must be less than 20 characters")
    .regex(/^[\d\s\-\(\)\+]+$/, "Please enter a valid phone number"),
  agencyName: z
    .string()
    .min(1, "Agency/Organization name is required")
    .max(200, "Agency name must be less than 200 characters")
    .trim(),
  city: z
    .string()
    .min(1, "City is required")
    .max(100, "City must be less than 100 characters")
    .trim(),
  state: z
    .string()
    .min(1, "State is required")
    .max(50, "State must be less than 50 characters"),
  primaryNeed: z
    .string()
    .min(1, "Please select your primary need"),
  workedWithConsultant: z
    .string()
    .min(1, "Please indicate your previous consultant experience"),
  timeline: z
    .string()
    .min(1, "Please select your timeline"),
  budgetRange: z
    .string()
    .min(1, "Please select an investment level"),
  message: z
    .string()
    .max(5000, "Message must be less than 5000 characters")
    .optional()
    .or(z.literal("")),
});

type ConsultationFormData = z.infer<typeof consultationSchema>;

interface ConsultationFormProps {
  variant?: "default" | "hero";
  /** Show only the icon without text */
  iconOnly?: boolean;
  /** Render as sidebar-compatible element (icon + text, no button) */
  sidebarMode?: boolean;
}

const primaryNeeds = [
  { value: "survey-prep", label: "Upcoming Survey Preparation" },
  { value: "policy-review", label: "Policy & Procedure Review" },
  { value: "staff-training", label: "Staff Training & Development" },
  { value: "documentation", label: "Documentation Systems" },
  { value: "certification", label: "Certification & Credentialing" },
  { value: "new-agency", label: "New Agency Setup" },
  { value: "crisis-response", label: "Citation Response / POC Help" },
  { value: "leadership", label: "Leadership Development" },
  { value: "general", label: "General Compliance Support" },
  { value: "other", label: "Other (please describe below)" },
];

const timelineOptions = [
  { value: "exploring", label: "Just exploring options for now" },
  { value: "3-months", label: "Looking to start within 3 months" },
  { value: "soon", label: "Ready to begin as soon as possible" },
  { value: "budget-next-year", label: "Planning for next fiscal year" },
  { value: "not-sure", label: "Not sure yet - need guidance first" },
];

const budgetRanges = [
  { value: "under-1k", label: "Under $1,000", description: "Basic consultation or single-topic training" },
  { value: "1k-3k", label: "$1,000 - $3,000", description: "Targeted support or short-term engagement" },
  { value: "3k-5k", label: "$3,000 - $5,000", description: "Comprehensive assessment or multi-week project" },
  { value: "5k-10k", label: "$5,000 - $10,000", description: "Extended partnership or survey preparation" },
  { value: "10k-plus", label: "$10,000+", description: "Full-service compliance transformation" },
  { value: "discuss", label: "Prefer to discuss", description: "Let's talk about what fits your needs" },
];

const ohioStates = [
  "Ohio",
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", 
  "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", 
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", 
  "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", 
  "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Oklahoma", 
  "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", 
  "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"
];

export function ConsultationForm({ variant = "default", iconOnly = false, sidebarMode = false }: ConsultationFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ConsultationFormData>({
    resolver: zodResolver(consultationSchema),
    defaultValues: {
      name: "",
      title: "",
      email: "",
      phone: "",
      agencyName: "",
      city: "",
      state: "Ohio",
      primaryNeed: "",
      workedWithConsultant: "",
      timeline: "",
      budgetRange: "",
      message: "",
    },
  });

  // Track analytics when form is submitted
  const trackAnalytics = async (data: ConsultationFormData) => {
    try {
      await supabase.from('consultation_analytics').insert({
        primary_need: data.primaryNeed,
        budget_range: data.budgetRange,
        timeline: data.timeline,
        worked_with_consultant: data.workedWithConsultant,
        state: data.state,
      });
    } catch (error) {
      console.error('Analytics tracking error:', error);
      // Don't fail the form submission if analytics fails
    }
  };

  const onSubmit = async (data: ConsultationFormData) => {
    setIsSubmitting(true);

    try {
      // Track analytics first (non-blocking)
      trackAnalytics(data);
      
      const { error } = await supabase.functions.invoke("consultation-request", {
        body: {
          ...data,
          primaryNeed: primaryNeeds.find(n => n.value === data.primaryNeed)?.label || data.primaryNeed,
          timeline: timelineOptions.find(t => t.value === data.timeline)?.label || data.timeline,
          budgetRange: budgetRanges.find(b => b.value === data.budgetRange)?.label || data.budgetRange,
          description: data.message, // Save message as description in leads
        },
      });

      if (error) throw error;

      toast({
        title: "Request Sent!",
        description: "We'll get back to you within 1-2 business days.",
      });
      
      setIsOpen(false);
      form.reset();
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to send request. Please try again.";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {sidebarMode ? (
          <div className="flex items-center gap-2 w-full cursor-pointer">
            <Calendar className="h-4 w-4 text-cyan-400" />
            <span>Request Consultation</span>
          </div>
        ) : (
          <Button 
            variant={iconOnly ? "ghost" : (variant === "hero" ? "secondary" : "default")} 
            size={iconOnly ? "icon" : (variant === "hero" ? "xl" : "sm")}
            className={iconOnly 
              ? "h-8 w-8 sm:h-9 sm:w-9 text-white/70 hover:text-white hover:bg-white/10"
              : variant === "hero" 
                ? "gap-2 bg-white text-primary hover:bg-white/90 font-bold" 
                : "gap-1 sm:gap-2 text-xs sm:text-sm px-2 sm:px-3 h-8 sm:h-9"
            }
            title="Request Consultation"
          >
            <Calendar className={iconOnly ? "h-4 w-4 sm:h-5 sm:w-5 text-cyan-400" : "h-3 w-3 sm:h-4 sm:w-4"} />
            {!iconOnly && (
              <>
                <span className="hidden sm:inline">Request Consultation</span>
                <span className="sm:hidden">Consult</span>
              </>
            )}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] p-0">
        <DialogHeader className="px-6 pt-6 pb-2">
          <DialogTitle className="text-navy">Request a Consultation</DialogTitle>
          <DialogDescription>
            Get personalized compliance guidance from our experts. We'll reach out within 1-2 business days.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-120px)] px-6 pb-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-2">
              {/* Name and Title */}
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Your name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title/Role *</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input 
                            placeholder="Executive Director" 
                            className="pl-10" 
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Email and Phone */}
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email *</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input 
                            type="email" 
                            placeholder="you@agency.com" 
                            className="pl-10" 
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone *</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input 
                            type="tel" 
                            placeholder="(555) 123-4567" 
                            className="pl-10" 
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Agency Name */}
              <FormField
                control={form.control}
                name="agencyName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Agency/Organization Name *</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                          placeholder="Your agency or organization" 
                          className="pl-10" 
                          {...field} 
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* City and State */}
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City *</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input 
                            placeholder="Columbus" 
                            className="pl-10" 
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="state"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background">
                            <SelectValue placeholder="Select state" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background z-50">
                          {ohioStates.map((state) => (
                            <SelectItem key={state} value={state}>
                              {state}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Primary Need Dropdown */}
              <FormField
                control={form.control}
                name="primaryNeed"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>What brings you to us today? *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Select your primary need" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-background z-50">
                        {primaryNeeds.map((need) => (
                          <SelectItem key={need.value} value={need.value}>
                            {need.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Worked with Consultant Before */}
              <FormField
                control={form.control}
                name="workedWithConsultant"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Have you worked with a compliance consultant or coach before? *</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-wrap gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="consultant-yes" />
                          <Label htmlFor="consultant-yes" className="cursor-pointer">Yes</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="consultant-no" />
                          <Label htmlFor="consultant-no" className="cursor-pointer">No, this would be my first time</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Timeline - Tactful budget/readiness question */}
              <FormField
                control={form.control}
                name="timeline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>When are you hoping to get started? *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Select your timeline" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-background z-50">
                        {timelineOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">
                      This helps us tailor our recommendations to your situation.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Budget Range */}
              <FormField
                control={form.control}
                name="budgetRange"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>What investment level feels right for your needs? *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Select a range" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-background z-50">
                        {budgetRanges.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            <div className="flex flex-col">
                              <span>{option.label}</span>
                              <span className="text-xs text-muted-foreground">{option.description}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">
                      This helps us recommend the right services. No pressure - we'll work with any budget.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Message */}
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Anything else you'd like us to know?</FormLabel>
                      <div className="flex items-center gap-1">
                        <VoiceRecorder 
                          onTranscript={(text) => field.onChange(field.value ? `${field.value} ${text}` : text)}
                        />
                        {field.value && (
                          <TextToSpeech text={field.value} />
                        )}
                      </div>
                    </div>
                    <FormControl>
                      <Textarea
                        placeholder="Share any additional details about your compliance needs, challenges, or questions..."
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="bg-muted/50 p-4 rounded-lg text-sm text-muted-foreground">
                <p>
                  <strong>What to expect:</strong> A compliance advisor will review your request and reach out to schedule a call or provide initial guidance via email.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  variant="default"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Sending...
                    </>
                  ) : (
                    "Send Request"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
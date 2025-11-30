import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { EventSchema } from "@/components/seo/StructuredData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { 
  Loader2, 
  Phone, 
  Mail, 
  Building2, 
  User,
  CheckCircle2,
  Shield,
  Clock,
  Star,
  ArrowRight
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const consultationSchema = z.object({
  firstName: z
    .string()
    .min(1, "First name is required")
    .max(50, "First name must be less than 50 characters")
    .trim(),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .max(50, "Last name must be less than 50 characters")
    .trim(),
  email: z
    .string()
    .min(1, "Email is required")
    .max(255, "Email must be less than 255 characters")
    .email("Please enter a valid email address")
    .trim(),
  phone: z
    .string()
    .max(20, "Phone must be less than 20 characters")
    .regex(/^[\d\s\-\(\)\+]*$/, "Please enter a valid phone number")
    .optional()
    .or(z.literal("")),
  agencyName: z
    .string()
    .min(1, "Agency name is required")
    .max(200, "Agency name must be less than 200 characters")
    .trim(),
  jobTitle: z
    .string()
    .max(100, "Job title must be less than 100 characters")
    .optional()
    .or(z.literal("")),
  budgetRange: z
    .string()
    .min(1, "Please select a budget range"),
  previousConsultant: z
    .string()
    .min(1, "Please answer this question"),
  primaryConcern: z
    .string()
    .min(1, "Please select your primary concern"),
  message: z
    .string()
    .max(5000, "Message must be less than 5000 characters")
    .optional()
    .or(z.literal("")),
});

type ConsultationFormData = z.infer<typeof consultationSchema>;

const budgetOptions = [
  { value: "tier-1", label: "$500 - $1,000", description: "Compliance Quick Start" },
  { value: "tier-2", label: "$1,000 - $2,500", description: "Guided Improvement Plan" },
  { value: "tier-3", label: "$2,500 - $5,000", description: "Compliance Overhaul" },
  { value: "tier-4", label: "$5,000+", description: "Full-Service Implementation" },
];

const concernOptions = [
  { value: "survey-prep", label: "Upcoming Survey Preparation" },
  { value: "policy-review", label: "Policy & Procedure Review" },
  { value: "staff-training", label: "Staff Training & Compliance" },
  { value: "documentation", label: "Documentation Systems" },
  { value: "certification", label: "Certification Tracking" },
  { value: "general", label: "General Compliance Support" },
];

export default function ConsultationPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Get saved qualifying answers from localStorage
  const savedQualifying = localStorage.getItem("qualifyingAnswers");
  const qualifyingAnswers = savedQualifying ? JSON.parse(savedQualifying) : null;

  const form = useForm<ConsultationFormData>({
    resolver: zodResolver(consultationSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      agencyName: "",
      jobTitle: "",
      budgetRange: qualifyingAnswers?.budgetTier || "",
      previousConsultant: qualifyingAnswers?.workedWithConsultant || "",
      primaryConcern: "",
      message: "",
    },
  });

  const onSubmit = async (data: ConsultationFormData) => {
    setIsSubmitting(true);

    try {
      // Save to leads table
      const { error: leadError } = await supabase.from("leads").insert({
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
        phone: data.phone || null,
        agency_name: data.agencyName,
        job_title: data.jobTitle || null,
      });

      if (leadError) throw leadError;

      // Send consultation request email
      const { error: emailError } = await supabase.functions.invoke("consultation-request", {
        body: {
          name: `${data.firstName} ${data.lastName}`,
          email: data.email,
          phone: data.phone,
          agencyName: data.agencyName,
          jobTitle: data.jobTitle,
          budgetRange: budgetOptions.find(b => b.value === data.budgetRange)?.label || data.budgetRange,
          previousConsultant: data.previousConsultant === "yes" ? "Yes" : "No",
          primaryConcern: concernOptions.find(c => c.value === data.primaryConcern)?.label || data.primaryConcern,
          message: data.message,
        },
      });

      if (emailError) {
        console.error("Email error:", emailError);
        // Don't throw - lead was saved, just notify about email issue
      }

      setIsSubmitted(true);
      toast.success("Application submitted successfully!");
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to submit application. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success view
  if (isSubmitted) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        
        <main className="flex-grow py-12 px-4">
          <div className="container mx-auto max-w-2xl text-center">
            <div className="w-20 h-20 rounded-full bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-10 w-10 text-[hsl(var(--traffic-green))]" />
            </div>
            
            <h1 className="text-3xl font-display font-bold text-foreground mb-4">
              Application Received!
            </h1>
            
            <p className="text-lg text-muted-foreground mb-8">
              Thank you for your interest in working with Focused Driven Compliance. 
              Our team will review your application and reach out within 1-2 business days.
            </p>

            <Card className="mb-8 text-left">
              <CardHeader>
                <CardTitle className="text-lg">What Happens Next?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">1</span>
                  </div>
                  <div>
                    <p className="font-medium">Application Review</p>
                    <p className="text-sm text-muted-foreground">Our team reviews your information and snapshot results</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">2</span>
                  </div>
                  <div>
                    <p className="font-medium">Discovery Call</p>
                    <p className="text-sm text-muted-foreground">We'll schedule a call to discuss your specific needs</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">3</span>
                  </div>
                  <div>
                    <p className="font-medium">Custom Proposal</p>
                    <p className="text-sm text-muted-foreground">Receive a tailored compliance improvement plan</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild variant="outline">
                <Link to="/">
                  Return to Dashboard
                </Link>
              </Button>
              <Button asChild>
                <Link to="/snapshot">
                  Take Another Snapshot
                </Link>
              </Button>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PageSEOConfig page="consultation" />
      <EventSchema 
        name="Free Compliance Consultation" 
        description="Schedule a free consultation with Ohio DODD compliance experts to discuss your agency's specific compliance needs."
        startDate={new Date().toISOString()}
        eventType="BusinessEvent"
      />
      <Header />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-display font-bold text-foreground mb-2">
              Start Your Compliance Improvement Journey
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Complete this application to connect with our compliance experts. We'll review your 
              information along with your snapshot results to provide personalized recommendations.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Application Form</CardTitle>
                  <CardDescription>
                    All information is kept confidential and secure.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      {/* Personal Info */}
                      <div className="space-y-4">
                        <h3 className="font-medium text-foreground flex items-center gap-2">
                          <User className="h-4 w-4 text-primary" />
                          Contact Information
                        </h3>
                        
                        <div className="grid sm:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="firstName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>First Name *</FormLabel>
                                <FormControl>
                                  <Input placeholder="John" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="lastName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Last Name *</FormLabel>
                                <FormControl>
                                  <Input placeholder="Smith" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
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
                                      placeholder="john@agency.com" 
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
                                <FormLabel>Phone</FormLabel>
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
                      </div>

                      {/* Agency Info */}
                      <div className="space-y-4 pt-4 border-t">
                        <h3 className="font-medium text-foreground flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-primary" />
                          Agency Information
                        </h3>
                        
                        <div className="grid sm:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="agencyName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Agency Name *</FormLabel>
                                <FormControl>
                                  <Input placeholder="ABC Care Services" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="jobTitle"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Your Role/Title</FormLabel>
                                <FormControl>
                                  <Input placeholder="Executive Director" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      {/* Qualifying Questions */}
                      <div className="space-y-4 pt-4 border-t">
                        <h3 className="font-medium text-foreground flex items-center gap-2">
                          <Shield className="h-4 w-4 text-primary" />
                          Compliance Needs
                        </h3>
                        
                        <FormField
                          control={form.control}
                          name="primaryConcern"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Primary Area of Concern *</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select your primary concern" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {concernOptions.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                      {option.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="previousConsultant"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Have you worked with a compliance consultant before? *</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select an option" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="yes">Yes, I have experience</SelectItem>
                                  <SelectItem value="no">No, this would be my first time</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="budgetRange"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Investment Range *</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select your budget range" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {budgetOptions.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                      {option.label} - {option.description}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Additional Info */}
                      <div className="space-y-4 pt-4 border-t">
                        <FormField
                          control={form.control}
                          name="message"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Additional Information</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Tell us more about your compliance challenges, upcoming surveys, or specific areas where you need support..."
                                  rows={4}
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Submit */}
                      <div className="pt-4">
                        <Button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                          size="lg"
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              Submitting...
                            </>
                          ) : (
                            <>
                              Submit Application
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Why Work With Us */}
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Star className="h-5 w-5 text-accent" />
                    Why Focused Driven?
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[hsl(var(--traffic-green))] mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-sm">Ohio DODD Specialists</p>
                      <p className="text-xs text-muted-foreground">Deep expertise in Ohio regulations</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[hsl(var(--traffic-green))] mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-sm">Proven Track Record</p>
                      <p className="text-xs text-muted-foreground">Hundreds of agencies supported</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[hsl(var(--traffic-green))] mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-sm">Personalized Approach</p>
                      <p className="text-xs text-muted-foreground">Solutions tailored to your agency</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Contact Alternative */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    Prefer to Talk?
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Reach out directly if you'd prefer to speak with someone right away.
                  </p>
                  <div className="space-y-2">
                    <a 
                      href="mailto:info@focuseddriven.com"
                      className="flex items-center gap-2 text-sm text-primary hover:underline"
                    >
                      <Mail className="h-4 w-4" />
                      info@focuseddriven.com
                    </a>
                  </div>
                </CardContent>
              </Card>

              {/* Security Note */}
              <div className="text-center text-xs text-muted-foreground">
                <Shield className="h-4 w-4 mx-auto mb-1" />
                <p>Your information is secure and will never be shared.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
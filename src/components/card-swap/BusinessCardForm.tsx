import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useBusinessCard, BusinessCardInput } from "@/hooks/useBusinessCard";
import { User, Building2, Mail, Phone, Globe, Linkedin, Twitter, FileText, Loader2, Save, Video, MonitorSmartphone, MessageCircle, Instagram } from "lucide-react";
import { DemoBusinessCard } from "@/data/demoFocusOSConnectData";

const formSchema = z.object({
  full_name: z.string().min(1, "Name is required").max(100),
  title: z.string().max(100).optional(),
  company: z.string().max(100).optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().max(20).optional(),
  website: z.string().url("Invalid URL").optional().or(z.literal("")),
  linkedin_url: z.string().url("Invalid URL").optional().or(z.literal("")),
  twitter_handle: z.string().max(50).optional(),
  bio: z.string().max(500).optional(),
  is_public: z.boolean().default(true),
  zoom_link: z.string().url("Invalid URL").optional().or(z.literal("")),
  teams_link: z.string().url("Invalid URL").optional().or(z.literal("")),
  whatsapp_number: z.string().max(20).optional(),
  instagram_url: z.string().url("Invalid URL").optional().or(z.literal("")),
});

type FormData = z.infer<typeof formSchema>;

interface BusinessCardFormProps {
  isDemoMode?: boolean;
  demoCard?: DemoBusinessCard;
}

export function BusinessCardForm({ isDemoMode, demoCard }: BusinessCardFormProps) {
  const { businessCard: realCard, isLoading, saveCard, isSaving } = useBusinessCard();
  
  // Use demo card in demo mode
  const businessCard = isDemoMode && demoCard ? demoCard : realCard;
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    values: {
      full_name: businessCard?.full_name || "",
      title: businessCard?.title || "",
      company: businessCard?.company || "",
      email: businessCard?.email || "",
      phone: businessCard?.phone || "",
      website: businessCard?.website || "",
      linkedin_url: businessCard?.linkedin_url || "",
      twitter_handle: businessCard?.twitter_handle || "",
      bio: businessCard?.bio || "",
      is_public: businessCard?.is_public ?? true,
      zoom_link: (businessCard as any)?.zoom_link || "",
      teams_link: (businessCard as any)?.teams_link || "",
      whatsapp_number: (businessCard as any)?.whatsapp_number || "",
      instagram_url: (businessCard as any)?.instagram_url || "",
    },
  });

  const onSubmit = (data: FormData) => {
    if (isDemoMode) return; // Disable saving in demo mode
    
    const input: BusinessCardInput = {
      full_name: data.full_name,
      title: data.title || undefined,
      company: data.company || undefined,
      email: data.email || undefined,
      phone: data.phone || undefined,
      website: data.website || undefined,
      linkedin_url: data.linkedin_url || undefined,
      twitter_handle: data.twitter_handle || undefined,
      bio: data.bio || undefined,
      is_public: data.is_public,
      zoom_link: data.zoom_link || undefined,
      teams_link: data.teams_link || undefined,
      whatsapp_number: data.whatsapp_number || undefined,
      instagram_url: data.instagram_url || undefined,
    };
    saveCard(input);
  };

  if (!isDemoMode && isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          My Digital Card
        </CardTitle>
        <CardDescription>
          Create your digital business card to share via QR code
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="full_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name *</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input placeholder="John Smith" className="pl-9" {...field} />
                      </div>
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
                    <FormLabel>Job Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Senior Consultant" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="company"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input placeholder="Acme Corp" className="pl-9" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input type="email" placeholder="john@example.com" className="pl-9" {...field} />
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
                        <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input placeholder="(555) 123-4567" className="pl-9" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input placeholder="https://example.com" className="pl-9" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="linkedin_url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>LinkedIn</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Linkedin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input placeholder="https://linkedin.com/in/username" className="pl-9" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="twitter_handle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Twitter/X</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Twitter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input placeholder="@username" className="pl-9" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Communication Platform Links */}
            <div className="space-y-4">
              <p className="text-xs font-medium text-muted-foreground mt-2">Communication Platforms</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="zoom_link"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Zoom Meeting Link</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Video className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-500" />
                          <Input placeholder="https://zoom.us/j/..." className="pl-9" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="teams_link"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>MS Teams Link</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <MonitorSmartphone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-500" />
                          <Input placeholder="https://teams.microsoft.com/..." className="pl-9" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="whatsapp_number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>WhatsApp Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <MessageCircle className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-green-500" />
                          <Input placeholder="+1 (555) 123-4567" className="pl-9" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="instagram_url"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Instagram</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Instagram className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pink-500" />
                          <Input placeholder="https://instagram.com/username" className="pl-9" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bio</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="A brief description about yourself..." 
                      className="resize-none"
                      rows={3}
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    {(field.value?.length || 0)}/500 characters
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="is_public"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Public Card</FormLabel>
                    <FormDescription>
                      Allow others to view your card when they scan your QR code
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isSaving || isDemoMode} className="w-full sm:w-auto">
              {isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              {isDemoMode ? "Demo Mode" : "Save Card"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

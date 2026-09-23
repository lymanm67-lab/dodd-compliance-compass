import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  Mail, 
  Bell, 
  Shield, 
  BookOpen, 
  Loader2, 
  CheckCircle,
  AlertCircle,
  ArrowLeft
} from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";

interface EmailPreferences {
  marketing_emails: boolean;
  product_updates: boolean;
  compliance_alerts: boolean;
  weekly_digest: boolean;
  unsubscribed_all: boolean;
}

export default function EmailPreferencesPage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const unsubscribeToken = searchParams.get("token");
  const emailFromUrl = searchParams.get("email");
  
  const [email, setEmail] = useState(emailFromUrl || user?.email || "");
  const [preferences, setPreferences] = useState<EmailPreferences>({
    marketing_emails: true,
    product_updates: true,
    compliance_alerts: true,
    weekly_digest: true,
    unsubscribed_all: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFound, setIsFound] = useState(false);

  useEffect(() => {
    if (email || unsubscribeToken) {
      loadPreferences();
    }
  }, [email, unsubscribeToken]);

  const loadPreferences = async () => {
    setIsLoading(true);
    try {
      let query = supabase
        .from("email_preferences")
        .select("*");
      
      if (unsubscribeToken) {
        query = query.eq("unsubscribe_token", unsubscribeToken);
      } else if (email) {
        query = query.eq("email", email);
      }

      const { data, error } = await query.single();

      if (error && error.code !== "PGRST116") {
        console.error("Error loading preferences:", error);
        return;
      }

      if (data) {
        setIsFound(true);
        setEmail(data.email);
        setPreferences({
          marketing_emails: data.marketing_emails ?? true,
          product_updates: data.product_updates ?? true,
          compliance_alerts: data.compliance_alerts ?? true,
          weekly_digest: data.weekly_digest ?? true,
          unsubscribed_all: data.unsubscribed_all ?? false,
        });
      }
    } catch (error) {
      console.error("Error loading preferences:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }

    setIsSaving(true);
    try {
      const { data, error } = await supabase.functions.invoke("save-email-preferences", {
        body: { email, token: unsubscribeToken, preferences },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const saved = data?.preferences as EmailPreferences | undefined;
      const rejected =
        saved &&
        (Object.keys(preferences) as (keyof EmailPreferences)[]).some(
          (k) => saved[k] !== preferences[k]
        );

      if (saved) setPreferences(saved);

      if (rejected) {
        toast.warning(
          "We couldn't turn emails back on from this page. Use the link in one of our emails, or sign in with this address, to re-subscribe."
        );
      } else {
        toast.success("Your email preferences have been saved!");
      }
      setIsFound(true);

    } catch (error) {
      console.error("Error saving preferences:", error);
      toast.error("Failed to save preferences. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUnsubscribeAll = async () => {
    setPreferences(prev => ({
      ...prev,
      marketing_emails: false,
      product_updates: false,
      compliance_alerts: false,
      weekly_digest: false,
      unsubscribed_all: true,
    }));
  };

  const handleResubscribeAll = () => {
    setPreferences({
      marketing_emails: true,
      product_updates: true,
      compliance_alerts: true,
      weekly_digest: true,
      unsubscribed_all: false,
    });
  };

  const preferenceOptions = [
    {
      key: "marketing_emails" as keyof EmailPreferences,
      icon: Mail,
      title: "Marketing Emails",
      description: "Product announcements, tips, and promotional content",
      color: "text-violet-400",
      bgColor: "from-violet-500/10 to-purple-500/10",
    },
    {
      key: "product_updates" as keyof EmailPreferences,
      icon: Bell,
      title: "Product Updates",
      description: "New features, improvements, and platform changes",
      color: "text-blue-400",
      bgColor: "from-blue-500/10 to-indigo-500/10",
    },
    {
      key: "compliance_alerts" as keyof EmailPreferences,
      icon: Shield,
      title: "Compliance Alerts",
      description: "DODD regulatory changes and urgent compliance updates",
      color: "text-emerald-400",
      bgColor: "from-emerald-500/10 to-teal-500/10",
    },
    {
      key: "weekly_digest" as keyof EmailPreferences,
      icon: BookOpen,
      title: "Weekly Digest",
      description: "Weekly summary of compliance news and deadlines",
      color: "text-amber-400",
      bgColor: "from-amber-500/10 to-orange-500/10",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-primary/5 to-background">
      <div className="container max-w-2xl px-4 py-12">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-border/50 overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-primary via-accent to-amber-500" />
            <CardHeader className="text-center pb-2">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8 text-accent" />
              </div>
              <CardTitle className="text-2xl font-display">Email Preferences</CardTitle>
              <CardDescription>
                Manage your email subscription settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <>
                  {/* Email input */}
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@agency.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={!!unsubscribeToken}
                    />
                    {isFound && (
                      <p className="text-sm text-foreground flex items-center gap-1">
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                        Preferences loaded for this email
                      </p>
                    )}
                  </div>

                  <Separator />

                  {/* Unsubscribe all banner */}
                  {preferences.unsubscribed_all && (
                    <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-amber-400 mt-0.5" />
                        <div>
                          <p className="font-medium text-foreground">You're unsubscribed from all emails</p>
                          <p className="text-sm text-foreground mt-1">
                            You won't receive any emails from us.
                          </p>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="mt-3"
                            onClick={handleResubscribeAll}
                          >
                            Resubscribe to all emails
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Preference toggles */}
                  <div className="space-y-4">
                    {preferenceOptions.map((option) => (
                      <div
                        key={option.key}
                        className={`p-4 rounded-lg bg-gradient-to-r ${option.bgColor} border border-border/50 transition-opacity ${preferences.unsubscribed_all ? 'opacity-50' : ''}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-lg bg-background/50`}>
                              <option.icon className={`w-5 h-5 ${option.color}`} />
                            </div>
                            <div>
                              <Label className="font-medium text-foreground">
                                {option.title}
                              </Label>
                              <p className="text-sm text-foreground mt-0.5">
                                {option.description}
                              </p>
                            </div>
                          </div>
                          <Switch
                            checked={preferences[option.key] as boolean}
                            onCheckedChange={(checked) =>
                              setPreferences((prev) => ({
                                ...prev,
                                [option.key]: checked,
                                unsubscribed_all: false,
                              }))
                            }
                            disabled={preferences.unsubscribed_all}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button 
                      onClick={handleSave} 
                      disabled={isSaving || !email}
                      className="flex-1 bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90"
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Save Preferences
                        </>
                      )}
                    </Button>
                    {!preferences.unsubscribed_all && (
                      <Button
                        variant="outline"
                        onClick={handleUnsubscribeAll}
                        className="text-destructive hover:text-destructive"
                      >
                        Unsubscribe from all
                      </Button>
                    )}
                  </div>

                  <p className="text-xs text-center text-muted-foreground">
                    You can update these preferences at any time. We respect your inbox.
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

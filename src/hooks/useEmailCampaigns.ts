import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface EmailCampaign {
  id: string;
  user_id: string;
  name: string;
  subject: string;
  body_html: string;
  template_type: string;
  audience_type: string;
  audience_config: Record<string, unknown>;
  status: string;
  scheduled_for: string | null;
  sent_at: string | null;
  total_recipients: number;
  total_sent: number;
  total_delivered: number;
  total_opened: number;
  total_clicked: number;
  total_bounced: number;
  created_at: string;
  updated_at: string;
}

export interface CampaignRecipient {
  id: string;
  campaign_id: string;
  email: string;
  name: string | null;
  merge_data: Record<string, unknown>;
  status: string;
  sent_at: string | null;
  opened_at: string | null;
  clicked_at: string | null;
  bounced_at: string | null;
  error_message: string | null;
}

export function useEmailCampaigns() {
  const [campaigns, setCampaigns] = useState<EmailCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchCampaigns = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("email_campaigns")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching campaigns:", error);
    } else {
      setCampaigns((data as unknown as EmailCampaign[]) || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const createCampaign = async (campaign: Partial<EmailCampaign>) => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return null;

    const { data, error } = await supabase
      .from("email_campaigns")
      .insert({
        ...campaign,
        user_id: userData.user.id,
      } as never)
      .select()
      .single();

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return null;
    }
    toast({ title: "Campaign created" });
    fetchCampaigns();
    return data as unknown as EmailCampaign;
  };

  const updateCampaign = async (id: string, updates: Partial<EmailCampaign>) => {
    const { error } = await supabase
      .from("email_campaigns")
      .update(updates as never)
      .eq("id", id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    fetchCampaigns();
    return true;
  };

  const deleteCampaign = async (id: string) => {
    const { error } = await supabase
      .from("email_campaigns")
      .delete()
      .eq("id", id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    toast({ title: "Campaign deleted" });
    fetchCampaigns();
    return true;
  };

  const addRecipients = async (campaignId: string, recipients: { email: string; name?: string; merge_data?: Record<string, unknown> }[]) => {
    const rows = recipients.map(r => ({
      campaign_id: campaignId,
      email: r.email,
      name: r.name || null,
      merge_data: r.merge_data || {},
      status: "pending",
    }));

    const { error } = await supabase
      .from("email_campaign_recipients")
      .insert(rows as never[]);

    if (error) {
      toast({ title: "Error adding recipients", description: error.message, variant: "destructive" });
      return false;
    }

    await supabase
      .from("email_campaigns")
      .update({ total_recipients: recipients.length } as never)
      .eq("id", campaignId);

    return true;
  };

  const getRecipients = async (campaignId: string) => {
    const { data, error } = await supabase
      .from("email_campaign_recipients")
      .select("*")
      .eq("campaign_id", campaignId)
      .order("created_at", { ascending: true });

    if (error) return [];
    return (data as unknown as CampaignRecipient[]) || [];
  };

  const parseEmails = (s: string): string[] =>
    s.split(/[,;\s]+/).map(e => e.trim()).filter(Boolean);

  const sendCampaign = async (campaignId: string, opts?: { cc?: string; bcc?: string }) => {
    try {
      const { data, error } = await supabase.functions.invoke("send-campaign", {
        body: {
          campaignId,
          cc: opts?.cc ? parseEmails(opts.cc) : undefined,
          bcc: opts?.bcc ? parseEmails(opts.bcc) : undefined,
        },
      });

      if (error) throw error;

      toast({ title: "Campaign sending started", description: "Emails are being sent in batches." });
      fetchCampaigns();
      return true;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to send campaign";
      toast({ title: "Error", description: message, variant: "destructive" });
      return false;
    }
  };

  const sendTestEmail = async (params: {
    testEmail: string;
    subject: string;
    body_html: string;
    fromName?: string;
    cc?: string;
    bcc?: string;
  }) => {
    try {
      const { data, error } = await supabase.functions.invoke("send-campaign", {
        body: {
          testEmail: params.testEmail,
          subject: params.subject,
          body_html: params.body_html,
          fromName: params.fromName,
          cc: params.cc ? parseEmails(params.cc) : undefined,
          bcc: params.bcc ? parseEmails(params.bcc) : undefined,
        },
      });
      if (error) throw error;
      toast({ title: "Test email sent", description: `Delivered to ${params.testEmail}` });
      return true;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to send test email";
      toast({ title: "Test send failed", description: message, variant: "destructive" });
      return false;
    }
  };

  return {
    campaigns,
    loading,
    fetchCampaigns,
    createCampaign,
    updateCampaign,
    deleteCampaign,
    addRecipients,
    getRecipients,
    sendCampaign,
    sendTestEmail,
  };
}

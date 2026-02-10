import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface EmailContact {
  id: string;
  user_id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  company: string | null;
  city: string | null;
  state: string | null;
  tags: string[];
  score: number;
  source: string;
  status: string;
  subscribed: boolean;
  last_engaged_at: string | null;
  custom_fields: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface ContactActivity {
  id: string;
  contact_id: string;
  activity_type: string;
  description: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export function useEmailContacts() {
  const [contacts, setContacts] = useState<EmailContact[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchContacts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("email_contacts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching contacts:", error);
    } else {
      setContacts((data as unknown as EmailContact[]) || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const createContact = async (contact: Partial<EmailContact>) => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return null;

    const { data, error } = await supabase
      .from("email_contacts")
      .insert({ ...contact, user_id: userData.user.id } as never)
      .select()
      .single();

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return null;
    }
    fetchContacts();
    return data as unknown as EmailContact;
  };

  const updateContact = async (id: string, updates: Partial<EmailContact>) => {
    const { error } = await supabase
      .from("email_contacts")
      .update(updates as never)
      .eq("id", id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    fetchContacts();
    return true;
  };

  const deleteContact = async (id: string) => {
    const { error } = await supabase
      .from("email_contacts")
      .delete()
      .eq("id", id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    fetchContacts();
    return true;
  };

  const importContacts = async (rows: Partial<EmailContact>[]) => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return false;

    const withUser = rows.map(r => ({ ...r, user_id: userData.user!.id }));
    const { error } = await supabase
      .from("email_contacts")
      .upsert(withUser as never[], { onConflict: "user_id,email" });

    if (error) {
      toast({ title: "Import error", description: error.message, variant: "destructive" });
      return false;
    }
    toast({ title: `${rows.length} contacts imported` });
    fetchContacts();
    return true;
  };

  const getActivities = async (contactId: string) => {
    const { data } = await supabase
      .from("email_contact_activities")
      .select("*")
      .eq("contact_id", contactId)
      .order("created_at", { ascending: false })
      .limit(50);
    return (data as unknown as ContactActivity[]) || [];
  };

  const addTag = async (id: string, tag: string) => {
    const contact = contacts.find(c => c.id === id);
    if (!contact) return;
    const newTags = [...new Set([...contact.tags, tag])];
    await updateContact(id, { tags: newTags } as Partial<EmailContact>);
  };

  const removeTag = async (id: string, tag: string) => {
    const contact = contacts.find(c => c.id === id);
    if (!contact) return;
    const newTags = contact.tags.filter(t => t !== tag);
    await updateContact(id, { tags: newTags } as Partial<EmailContact>);
  };

  return {
    contacts,
    loading,
    fetchContacts,
    createContact,
    updateContact,
    deleteContact,
    importContacts,
    getActivities,
    addTag,
    removeTag,
  };
}

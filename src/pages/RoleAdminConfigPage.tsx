import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useRolePageConfig } from "@/hooks/useRolePageConfig";
import { toast } from "sonner";
import { Loader2, Save, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";

interface ConfigField {
  key: string;
  label: string;
  placeholder: string;
  type?: "url" | "text" | "textarea";
}

const fields: ConfigField[] = [
  { key: "webhook_url", label: "Webhook URL", placeholder: "https://hooks.your-email-platform.com/...", type: "url" },
  { key: "headline", label: "Main Headline", placeholder: "Quick question so I send you..." },
  { key: "subheadline", label: "Subheadline", placeholder: "Pick the option that best fits..." },
  { key: "owner_button_title", label: "Owner Button Title", placeholder: "I own or run a DODD agency" },
  { key: "owner_button_desc", label: "Owner Button Description", placeholder: "Get the Audit Ready Clinic invite..." },
  { key: "admin_button_title", label: "Admin Button Title", placeholder: "I am an admin or manager" },
  { key: "admin_button_desc", label: "Admin Button Description", placeholder: "Get workflows, tracking tools..." },
  { key: "staff_button_title", label: "Staff Button Title", placeholder: "I am staff (DSP, QIDP, trainer, etc.)" },
  { key: "staff_button_desc", label: "Staff Button Description", placeholder: "Get practical training resources..." },
  { key: "owner_primary_cta_url", label: "Owner: Booking Link URL", placeholder: "https://calendly.com/...", type: "url" },
  { key: "owner_secondary_cta_url", label: "Owner: Checklist Link URL", placeholder: "/resources/checklist or https://...", type: "url" },
  { key: "admin_primary_cta_url", label: "Admin: Workflow Kit URL", placeholder: "/resources/workflow-kit or https://...", type: "url" },
  { key: "staff_primary_cta_url", label: "Staff: Training Resources URL", placeholder: "/resources/training or https://...", type: "url" },
  { key: "default_share_message", label: "Staff Share Message", placeholder: "Check out FocusOS..." },
];

const resourceFields: ConfigField[] = [
  { key: "resource_checklist_headline", label: "Checklist Page: Headline", placeholder: "The Fix It This Week Checklist" },
  { key: "resource_checklist_subheadline", label: "Checklist Page: Subheadline", placeholder: "Five high-impact compliance fixes..." },
  { key: "resource_workflow_headline", label: "Workflow Kit Page: Headline", placeholder: "The Compliance Workflow Kit" },
  { key: "resource_workflow_subheadline", label: "Workflow Kit Page: Subheadline", placeholder: "Tracking templates, audit prep workflows..." },
  { key: "resource_training_headline", label: "Training Page: Headline", placeholder: "Practical Training Resources" },
  { key: "resource_training_subheadline", label: "Training Page: Subheadline", placeholder: "Documentation tips, shift checklists..." },
];

export default function RoleAdminConfigPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { data: config, isLoading, refetch } = useRolePageConfig();
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (config) setValues({ ...config });
  }, [config]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/auth" replace />;
  if (!isAdmin) return <Navigate to="/admin/auth" replace />;

  async function handleSave() {
    setSaving(true);
    try {
      const allFields = [...fields, ...resourceFields];
      for (const field of allFields) {
        const val = values[field.key];
        if (val !== undefined && val !== config?.[field.key as keyof typeof config]) {
          await supabase
            .from("role_page_config")
            .update({ config_value: val, updated_by: user!.id })
            .eq("config_key", field.key);
        }
      }
      await refetch();
      toast.success("Configuration saved!");
    } catch {
      toast.error("Failed to save configuration");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Helmet>
        <title>Role Page Config | Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="min-h-screen bg-background py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <Link to="/role" className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Role Page Configuration</h1>
              <p className="text-muted-foreground text-sm">Edit landing page copy, links, and webhook settings.</p>
            </div>
          </div>

          <div className="space-y-5">
            {fields.map((field) => (
              <div key={field.key}>
                <label className="text-sm font-medium text-foreground block mb-1.5">
                  {field.label}
                </label>
                <Input
                  type={field.type === "url" ? "url" : "text"}
                  value={values[field.key] || ""}
                  onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  placeholder={field.placeholder}
                  className="h-11"
                />
              </div>
            ))}
          </div>

          <div className="mt-10 mb-5">
            <h2 className="text-lg font-semibold text-foreground">Resource Page Content</h2>
            <p className="text-muted-foreground text-sm">Edit headlines and descriptions for lead-magnet pages.</p>
          </div>

          <div className="space-y-5">
            {resourceFields.map((field) => (
              <div key={field.key}>
                <label className="text-sm font-medium text-foreground block mb-1.5">
                  {field.label}
                </label>
                <Input
                  type="text"
                  value={values[field.key] || ""}
                  onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  placeholder={field.placeholder}
                  className="h-11"
                />
              </div>
            ))}
          </div>

          <div className="mt-8 flex gap-3">
            <Button onClick={handleSave} disabled={saving} size="lg" className="min-w-[160px]">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/role">Preview Page</Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

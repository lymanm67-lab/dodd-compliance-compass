import { useState, lazy, Suspense } from "react";
import { EmailMarketingSidebar, EmailMarketingView } from "@/components/email-marketing/EmailMarketingSidebar";
import { EmailDashboardView } from "@/components/email-marketing/EmailDashboardView";
import { CampaignsListView } from "@/components/email-marketing/CampaignsListView";
import { CampaignWizard } from "@/components/email-marketing/CampaignWizard";
import { CampaignStats } from "@/components/email-marketing/CampaignStats";
import { ContactsManager } from "@/components/email-marketing/ContactsManager";
import { AutomationBuilder } from "@/components/email-marketing/AutomationBuilder";
import { EmailListsManager } from "@/components/email-marketing/EmailListsManager";
import { EmailReportsView } from "@/components/email-marketing/EmailReportsView";
import { TagManager } from "@/components/email-marketing/TagManager";
import { EmailTemplatesManager } from "@/components/email-marketing/EmailTemplatesManager";
import { WebinarRegistrationTracker } from "@/components/admin/WebinarRegistrationTracker";
import { useEmailCampaigns, EmailCampaign } from "@/hooks/useEmailCampaigns";
import { useEmailContacts } from "@/hooks/useEmailContacts";
import { useEmailAutomations } from "@/hooks/useEmailAutomations";


const AdvancedEmailAnalytics = lazy(() => import("@/pages/AdminEmailAnalyticsPage"));

export default function EmailMarketingPage() {
  const { campaigns, loading, deleteCampaign, sendCampaign, fetchCampaigns } = useEmailCampaigns();
  const { contacts, fetchContacts } = useEmailContacts();
  const { automations, fetchAutomations } = useEmailAutomations();

  const [view, setView] = useState<EmailMarketingView>("dashboard");
  const [subView, setSubView] = useState<"list" | "wizard" | "stats">("list");
  const [editingCampaign, setEditingCampaign] = useState<EmailCampaign | null>(null);
  const [statsCampaign, setStatsCampaign] = useState<EmailCampaign | null>(null);

  const [templatePreset, setTemplatePreset] = useState<{ name: string; subject: string; template: string } | null>(null);

  const handleNewCampaign = () => {
    setEditingCampaign(null);
    setTemplatePreset(null);
    setView("campaigns");
    setSubView("wizard");
  };

  const handleUseTemplate = (data: { name: string; subject: string; template: string }) => {
    setEditingCampaign(null);
    setTemplatePreset(data);
    setView("campaigns");
    setSubView("wizard");
  };

  const handleEdit = (campaign: EmailCampaign) => {
    setEditingCampaign(campaign);
    setView("campaigns");
    setSubView("wizard");
  };

  const handleViewStats = (campaign: EmailCampaign) => {
    setStatsCampaign(campaign);
    setView("campaigns");
    setSubView("stats");
  };

  const handleCloseWizard = () => {
    setSubView("list");
    setEditingCampaign(null);
    setStatsCampaign(null);
    setTemplatePreset(null);
    fetchCampaigns();
  };

  const handleSend = async (id: string) => {
    if (confirm("Send this campaign now? This action cannot be undone.")) {
      await sendCampaign(id);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete this campaign?")) {
      await deleteCampaign(id);
    }
  };

  // Campaign wizard/stats take over the full content area
  if (view === "campaigns" && subView === "wizard") {
    return (
      <div className="h-[calc(100vh-64px)] flex flex-col md:flex-row">
        <EmailMarketingSidebar
          activeView={view}
          onViewChange={(v) => { setView(v); setSubView("list"); }}
          campaignCount={campaigns.length}
          contactCount={contacts.length}
          automationCount={automations.length}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
          <CampaignWizard editingCampaign={editingCampaign} templatePreset={templatePreset} onClose={handleCloseWizard} />
        </div>
      </div>
    );
  }

  if (view === "campaigns" && subView === "stats" && statsCampaign) {
    return (
      <div className="h-[calc(100vh-64px)] flex flex-col md:flex-row">
        <EmailMarketingSidebar
          activeView={view}
          onViewChange={(v) => { setView(v); setSubView("list"); }}
          campaignCount={campaigns.length}
          contactCount={contacts.length}
          automationCount={automations.length}
        />
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <CampaignStats campaign={statsCampaign} onBack={handleCloseWizard} />
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col md:flex-row">
      <EmailMarketingSidebar
        activeView={view}
        onViewChange={setView}
        campaignCount={campaigns.length}
        contactCount={contacts.length}
        automationCount={automations.length}
      />
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        {view === "dashboard" && (
          <EmailDashboardView
            campaigns={campaigns}
            contacts={contacts}
            automations={automations}
            onNavigate={setView}
            onNewCampaign={handleNewCampaign}
          />
        )}
        {view === "campaigns" && (
          <CampaignsListView
            campaigns={campaigns}
            loading={loading}
            onNewCampaign={handleNewCampaign}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSend={handleSend}
            onViewStats={handleViewStats}
            onUseTemplate={handleUseTemplate}
          />
        )}
        {view === "contacts" && (
          <ContactsManager contacts={contacts} onRefresh={fetchContacts} />
        )}
        {view === "lists" && (
          <EmailListsManager />
        )}
        {view === "templates" && (
          <EmailTemplatesManager onUseTemplate={handleUseTemplate} />
        )}
        {view === "tags" && (
          <TagManager contacts={contacts} onRefresh={fetchContacts} />
        )}
        {view === "automations" && (
          <AutomationBuilder automations={automations} onRefresh={fetchAutomations} />
        )}
        {view === "reports" && (
          <EmailReportsView campaigns={campaigns} />
        )}
        {view === "webinar" && (
          <WebinarRegistrationTracker />
        )}
        {view === "analytics" && (
          <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Loading advanced analytics…</div>}>
            <AdvancedEmailAnalytics />
          </Suspense>
        )}
      </div>
    </div>
  );
}

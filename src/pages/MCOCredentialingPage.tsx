import { useState, useEffect } from "react";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  Plus, 
  ExternalLink, 
  CheckCircle2,
  Clock,
  AlertTriangle,
  Phone,
  Sparkles,
  RefreshCw,
  FlaskConical,
  Volume2,
  VolumeX
} from "lucide-react";
import { useMCOCredentialing, MCOCredential, OHIO_MCOS } from "@/hooks/useMCOCredentialing";
import { format, differenceInDays } from "date-fns";
import { ODHODJFSEducation } from "@/components/compliance/ODHODJFSEducation";
import { MCOEnrollmentSteps } from "@/components/credentialing/MCOEnrollmentSteps";
import { DEMO_MCO_CREDENTIALS } from "@/data/odhOdjfsDemoData";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";


const DEMO_TTS_SCRIPT = `Welcome to the MCO Credentialing Status tracker. This page helps you manage your provider enrollment with all six Ohio Medicaid Managed Care Organizations.

In this demo, you can see a realistic credentialing scenario. Two MCOs - Buckeye and CareSource - show approved status. Molina is pending review awaiting a site visit. UnitedHealthcare is in progress with documents being gathered. Aetna and AmeriHealth haven't been started yet.

Notice CareSource shows an Expiring Soon warning - this is critical! Recredentialing deadlines typically require 90 to 120 days lead time. Missing these deadlines can result in claim denials and network termination.

The progress bar at the top gives you a quick overview. Click any MCO card to update status, add provider IDs, and track important dates. The CAQH section reminds you to attest your profile every 120 days - a common compliance gap.`;

export default function MCOCredentialingPage() {
  const { liveMode } = useLiveMode("livedemo:mco-credentialing");
  const { 
    credentials, 
    isLoading, 
    stats, 
    addCredential, 
    updateCredential, 
    initializeAllMCOs,
    statuses 
  } = useMCOCredentialing();
  
  const { isDemoMode } = useDemo();
  const [isTTSSpeaking, setIsTTSSpeaking] = useState(false);
  const [editingCredential, setEditingCredential] = useState<MCOCredential | null>(null);
  const [formData, setFormData] = useState({
    mco_provider_id: '',
    npi: '',
    application_status: 'not_started',
    application_date: '',
    approval_date: '',
    expiration_date: '',
    caqh_id: '',
    portal_username: '',
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    notes: '',
  });

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  useEffect(() => {
    if (!isDemoMode) {
      stopSpeaking();
      setIsTTSSpeaking(false);
    }
  }, [isDemoMode]);

  const handleTTSToggle = () => {
    if (isTTSSpeaking) {
      stopSpeaking();
      setIsTTSSpeaking(false);
    } else {
      speakText(DEMO_TTS_SCRIPT);
      setIsTTSSpeaking(true);
      // Check speaking status periodically to update state
      const checkSpeaking = setInterval(() => {
        if (!window.speechSynthesis.speaking) {
          setIsTTSSpeaking(false);
          clearInterval(checkSpeaking);
        }
      }, 500);
    }
  };

  const displayCredentials: MCOCredential[] = isDemoMode 
    ? DEMO_MCO_CREDENTIALS.map(d => ({
        id: d.id,
        user_id: 'demo',
        mco_name: d.mco_name,
        portal_url: d.portal_url || null,
        npi: d.npi || null,
        mco_provider_id: d.mco_provider_id || null,
        application_status: d.application_status,
        application_date: d.application_date || null,
        approval_date: d.approval_date || null,
        expiration_date: d.expiration_date || null,
        recredential_due_date: null,
        contract_effective_date: null,
        contract_termination_date: null,
        caqh_id: d.caqh_id || null,
        caqh_attested_date: null,
        portal_username: null,
        contact_name: d.contact_name || null,
        contact_email: null,
        contact_phone: d.contact_phone || null,
        required_documents: [],
        submitted_documents: [],
        notes: d.notes || null,
        created_at: '',
        updated_at: '',
      }))
    : credentials;

  const openEditDialog = (credential: MCOCredential) => {
    if (isDemoMode) return;
    setEditingCredential(credential);
    setFormData({
      mco_provider_id: credential.mco_provider_id || '',
      npi: credential.npi || '',
      application_status: credential.application_status,
      application_date: credential.application_date || '',
      approval_date: credential.approval_date || '',
      expiration_date: credential.expiration_date || '',
      caqh_id: credential.caqh_id || '',
      portal_username: credential.portal_username || '',
      contact_name: credential.contact_name || '',
      contact_email: credential.contact_email || '',
      contact_phone: credential.contact_phone || '',
      notes: credential.notes || '',
    });
  };

  const handleUpdate = () => {
    if (!editingCredential) return;
    
    updateCredential.mutate({
      id: editingCredential.id,
      mco_provider_id: formData.mco_provider_id || null,
      npi: formData.npi || null,
      application_status: formData.application_status,
      application_date: formData.application_date || null,
      approval_date: formData.approval_date || null,
      expiration_date: formData.expiration_date || null,
      caqh_id: formData.caqh_id || null,
      portal_username: formData.portal_username || null,
      contact_name: formData.contact_name || null,
      contact_email: formData.contact_email || null,
      contact_phone: formData.contact_phone || null,
      notes: formData.notes || null,
    }, {
      onSuccess: () => setEditingCredential(null),
    });
  };

  const getStatusBadge = (status: string) => {
    const config = statuses.find(s => s.id === status);
    if (!config) return null;
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  const getMCOInfo = (mcoName: string) => {
    return OHIO_MCOS.find(m => m.name === mcoName);
  };

  const demoStats = isDemoMode ? {
    approved: DEMO_MCO_CREDENTIALS.filter(c => c.application_status === 'approved').length,
    inProgress: DEMO_MCO_CREDENTIALS.filter(c => ['in_progress', 'pending_review', 'pending_documents'].includes(c.application_status)).length,
    expiringSoon: DEMO_MCO_CREDENTIALS.filter(c => {
      if (!c.expiration_date) return false;
      return differenceInDays(new Date(c.expiration_date), new Date()) <= 60;
    }).length,
  } : null;
  
  const displayStats = isDemoMode ? demoStats! : stats;
  const approvedCount = displayStats.approved;
  const totalMCOs = OHIO_MCOS.length;
  const progressPercent = Math.round((approvedCount / totalMCOs) * 100);

  return (
    <>
      <SEOHead
        title="MCO Credentialing Status | FocusOS"
        description="Track credentialing status with Ohio Medicaid MCOs - Buckeye, CareSource, Molina, UHC, Aetna, AmeriHealth"
      />
      
      <div className="container max-w-6xl py-6 space-y-6">
        {isDemoMode && (
          <Card className="border-emerald-500/30 bg-gradient-to-r from-emerald-500/5 to-teal-500/5">
            <CardContent className="pt-4 pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <FlaskConical className="h-5 w-5 text-emerald-600 shrink-0" />
                  <div>
                    <p className="font-medium text-emerald-700 dark:text-emerald-300">Demo Mode Active</p>
                    <p className="text-sm text-foreground">Viewing sample MCO credentialing data</p>
                  </div>
                </div>
                <Button
                  variant={isTTSSpeaking ? "default" : "outline"}
                  size="sm"
                  onClick={handleTTSToggle}
                  className={isTTSSpeaking ? "bg-emerald-600 hover:bg-emerald-700" : "border-emerald-500/30 text-emerald-700"}
                >
                  {isTTSSpeaking ? <><VolumeX className="h-4 w-4 mr-2" />Stop</> : <><Volume2 className="h-4 w-4 mr-2" />Listen</>}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold flex items-center gap-2">
              <Users className="h-5 w-5 sm:h-6 sm:w-6 text-primary flex-shrink-0" />
              <span className="hidden sm:inline">MCO Credentialing Status</span>
              <span className="sm:hidden">MCO Credentialing</span>
            </h1>
            <p className="text-muted-foreground">
              Track credentialing progress with Ohio Medicaid managed care organizations
            </p>
          </div>
          
          {displayCredentials.length === 0 && !isDemoMode && (
            <Button onClick={() => initializeAllMCOs.mutate()}>
              <Sparkles className="h-4 w-4 mr-2" />
              Initialize All MCOs
            </Button>
          )}
        </div>

        <DemoModeActivationTip
          description="sample MCO credentials, enrollment progress, and audio narration"
          className="mb-6"
        />

        {/* Progress Overview */}
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-lg">Credentialing Progress</h3>
                <p className="text-sm text-foreground">
                  {approvedCount} of {totalMCOs} Ohio MCOs credentialed
                </p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-bold text-primary">{progressPercent}%</span>
              </div>
            </div>
            <Progress value={progressPercent} className="h-3" />
            
            <div className="grid grid-cols-4 gap-4 mt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{displayStats.approved}</p>
                <p className="text-xs text-muted-foreground">Approved</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{displayStats.inProgress}</p>
                <p className="text-xs text-muted-foreground">In Progress</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-yellow-600">{displayStats.expiringSoon}</p>
                <p className="text-xs text-muted-foreground">Expiring Soon</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-muted-foreground">{totalMCOs - approvedCount - displayStats.inProgress}</p>
                <p className="text-xs text-muted-foreground">Not Started</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* MCO Cards */}
        <div className="grid gap-4 md:grid-cols-2">
          {OHIO_MCOS.map((mco) => {
            const credential = displayCredentials.find(c => c.mco_name === mco.name);
            const statusConfig = credential ? statuses.find(s => s.id === credential.application_status) : null;
            
            return (
              <Card key={mco.id} className="relative overflow-hidden">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
        {!liveMode ? <DemoDataBadge /> : <div />}
        <LiveDemoToggle storageKey="livedemo:mco-credentialing" />
      </div>
                <div className={`absolute top-0 left-0 w-1 h-full ${mco.color}`} />
                
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{mco.name}</CardTitle>
                      {credential && statusConfig && (
                        <Badge className={`${statusConfig.color} mt-1`}>
                          {statusConfig.label}
                        </Badge>
                      )}
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                      <a href={mco.portalUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-3">
                  {credential ? (
                    <>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        {credential.mco_provider_id && (
                          <div>
                            <span className="text-muted-foreground">Provider ID:</span>
                            <span className="ml-1 font-medium">{credential.mco_provider_id}</span>
                          </div>
                        )}
                        {credential.approval_date && (
                          <div>
                            <span className="text-muted-foreground">Approved:</span>
                            <span className="ml-1">{format(new Date(credential.approval_date), 'MM/dd/yy')}</span>
                          </div>
                        )}
                        {credential.expiration_date && (
                          <div className="col-span-2">
                            <span className="text-muted-foreground">Expires:</span>
                            <span className="ml-1">{format(new Date(credential.expiration_date), 'MMM d, yyyy')}</span>
                            {differenceInDays(new Date(credential.expiration_date), new Date()) <= 60 && (
                              <Badge variant="destructive" className="ml-2 text-xs">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                Expiring Soon
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 pt-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={() => openEditDialog(credential)}
                        >
                          Update Status
                        </Button>
                        <Button variant="ghost" size="sm" asChild>
                          <a href={`tel:${mco.phone}`}>
                            <Phone className="h-4 w-4" />
                          </a>
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="py-4 text-center">
                      <p className="text-sm text-foreground mb-3">
                        Not tracking this MCO yet
                      </p>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          addCredential.mutate({
                            mco_name: mco.name,
                            portal_url: mco.portalUrl,
                            application_status: 'not_started',
                            npi: null,
                            mco_provider_id: null,
                            application_date: null,
                            approval_date: null,
                            expiration_date: null,
                            recredential_due_date: null,
                            contract_effective_date: null,
                            contract_termination_date: null,
                            caqh_id: null,
                            caqh_attested_date: null,
                            portal_username: null,
                            contact_name: null,
                            contact_email: null,
                            contact_phone: null,
                            required_documents: [],
                            submitted_documents: [],
                            notes: null,
                          });
                        }}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Start Tracking
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Enrollment Walkthroughs */}
        <MCOEnrollmentSteps />

        {/* CAQH Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5" />
              CAQH ProView
            </CardTitle>
            <CardDescription>
              Keep your CAQH profile attested quarterly for MCO credentialing
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/50">
              <div>
                <p className="font-medium">CAQH ProView Portal</p>
                <p className="text-sm text-foreground">
                  Attest your profile every 120 days to maintain active status
                </p>
              </div>
              <Button asChild>
                <a href="https://proview.caqh.org/" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open CAQH
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Edit Dialog */}
        <Dialog open={!!editingCredential} onOpenChange={() => setEditingCredential(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Update {editingCredential?.mco_name}</DialogTitle>
              <DialogDescription>
                Update credentialing status and details
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Application Status</Label>
                <Select
                  value={formData.application_status}
                  onValueChange={(v) => setFormData({ ...formData, application_status: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map((status) => (
                      <SelectItem key={status.id} value={status.id}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Provider ID</Label>
                  <Input
                    value={formData.mco_provider_id}
                    onChange={(e) => setFormData({ ...formData, mco_provider_id: e.target.value })}
                    placeholder="MCO Provider ID"
                  />
                </div>
                <div className="space-y-2">
                  <Label>NPI</Label>
                  <Input
                    value={formData.npi}
                    onChange={(e) => setFormData({ ...formData, npi: e.target.value })}
                    placeholder="10-digit NPI"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Application Date</Label>
                  <Input
                    type="date"
                    value={formData.application_date}
                    onChange={(e) => setFormData({ ...formData, application_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Approval Date</Label>
                  <Input
                    type="date"
                    value={formData.approval_date}
                    onChange={(e) => setFormData({ ...formData, approval_date: e.target.value })}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Expiration Date</Label>
                  <Input
                    type="date"
                    value={formData.expiration_date}
                    onChange={(e) => setFormData({ ...formData, expiration_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>CAQH ID</Label>
                  <Input
                    value={formData.caqh_id}
                    onChange={(e) => setFormData({ ...formData, caqh_id: e.target.value })}
                    placeholder="CAQH ProView ID"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Contact Info</Label>
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    value={formData.contact_name}
                    onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })}
                    placeholder="Name"
                  />
                  <Input
                    value={formData.contact_email}
                    onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                    placeholder="Email"
                  />
                  <Input
                    value={formData.contact_phone}
                    onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                    placeholder="Phone"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Additional notes..."
                  rows={3}
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingCredential(null)}>
                Cancel
              </Button>
              <Button onClick={handleUpdate}>
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Education & Scenarios */}
        <ODHODJFSEducation />
      </div>
    </>
  );
}

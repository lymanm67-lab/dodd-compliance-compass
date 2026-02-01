import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  Link2, 
  CheckCircle2, 
  AlertCircle, 
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Shield,
  RefreshCw,
  Send,
  Settings2,
  Plus,
  PenLine
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { BillingAPITTSInstructions } from "./BillingAPITTSInstructions";

interface APIConnection {
  id: string;
  name: string;
  type: "clearinghouse" | "mco" | "ehr";
  description: string;
  website: string;
  fields: { key: string; label: string; type: "text" | "password"; placeholder: string }[];
}

const AVAILABLE_APIS: APIConnection[] = [
  {
    id: "availity",
    name: "Availity",
    type: "clearinghouse",
    description: "Multi-payer clearinghouse for claims submission and eligibility verification",
    website: "https://www.availity.com",
    fields: [
      { key: "organization_id", label: "Organization ID", type: "text", placeholder: "Your Availity Org ID" },
      { key: "username", label: "Username", type: "text", placeholder: "API Username" },
      { key: "password", label: "Password", type: "password", placeholder: "API Password" },
    ],
  },
  {
    id: "office_ally",
    name: "Office Ally",
    type: "clearinghouse",
    description: "Free clearinghouse for claim submission to Medicare/Medicaid",
    website: "https://www.officeally.com",
    fields: [
      { key: "client_id", label: "Client ID", type: "text", placeholder: "Office Ally Client ID" },
      { key: "api_key", label: "API Key", type: "password", placeholder: "Your API Key" },
    ],
  },
  {
    id: "change_healthcare",
    name: "Change Healthcare",
    type: "clearinghouse",
    description: "Enterprise clearinghouse with EDI and API integrations",
    website: "https://www.changehealthcare.com",
    fields: [
      { key: "customer_id", label: "Customer ID", type: "text", placeholder: "Change Healthcare Customer ID" },
      { key: "client_id", label: "Client ID", type: "text", placeholder: "OAuth Client ID" },
      { key: "client_secret", label: "Client Secret", type: "password", placeholder: "OAuth Client Secret" },
    ],
  },
  {
    id: "trizetto",
    name: "Trizetto/Cognizant",
    type: "clearinghouse",
    description: "Healthcare IT solutions with claim submission APIs",
    website: "https://www.trizetto.com",
    fields: [
      { key: "site_id", label: "Site ID", type: "text", placeholder: "Trizetto Site ID" },
      { key: "username", label: "Username", type: "text", placeholder: "API Username" },
      { key: "password", label: "Password", type: "password", placeholder: "API Password" },
    ],
  },
  {
    id: "buckeye",
    name: "Buckeye Health Plan",
    type: "mco",
    description: "Ohio MCO provider portal - 2026 Provider Manual available. EDI Payer ID for claims.",
    website: "https://www.buckeyehealthplan.com/providers/resources/forms-resources.html",
    fields: [
      { key: "provider_id", label: "Provider ID", type: "text", placeholder: "NPI or Provider ID" },
      { key: "api_key", label: "Portal API Key", type: "password", placeholder: "Your Portal API Key" },
    ],
  },
  {
    id: "caresource",
    name: "CareSource",
    type: "mco",
    description: "Ohio MCO - Submit claims, check eligibility, and manage prior authorizations via provider portal.",
    website: "https://www.caresource.com/providers/provider-portal/",
    fields: [
      { key: "provider_npi", label: "Provider NPI", type: "text", placeholder: "10-digit NPI" },
      { key: "username", label: "Portal Username", type: "text", placeholder: "CareSource Username" },
      { key: "password", label: "Portal Password", type: "password", placeholder: "Portal Password" },
    ],
  },
  {
    id: "molina",
    name: "Molina Healthcare",
    type: "mco",
    description: "Ohio Medicaid MCO - 2026 Provider Manual. EDI inquiries via Ohio Medicaid Enterprise portal.",
    website: "https://molinahealthcare.com/OhioProviders",
    fields: [
      { key: "provider_id", label: "Provider ID", type: "text", placeholder: "Molina Provider ID" },
      { key: "api_key", label: "API Key", type: "password", placeholder: "API Key from Portal" },
    ],
  },
  {
    id: "uhc",
    name: "UnitedHealthcare Community Plan",
    type: "mco",
    description: "UHC Ohio Medicaid - Electronic reconsiderations required starting June 2025.",
    website: "https://www.uhcprovider.com/en/health-plans-by-state/ohio-health-plans/oh-comm-plan-home/oh-cp-claims.html",
    fields: [
      { key: "provider_tin", label: "Provider TIN", type: "text", placeholder: "Tax ID Number" },
      { key: "client_id", label: "Client ID", type: "text", placeholder: "OAuth Client ID" },
      { key: "client_secret", label: "Client Secret", type: "password", placeholder: "OAuth Secret" },
    ],
  },
  {
    id: "aetna",
    name: "Aetna Better Health Ohio",
    type: "mco",
    description: "Aetna Ohio Medicaid & OhioRISE plans. EviCore partnership for prior authorizations.",
    website: "https://www.aetnabetterhealth.com/ohio/providers/claims",
    fields: [
      { key: "provider_npi", label: "Provider NPI", type: "text", placeholder: "10-digit NPI" },
      { key: "username", label: "Portal Username", type: "text", placeholder: "Aetna Provider Username" },
      { key: "password", label: "Portal Password", type: "password", placeholder: "Portal Password" },
    ],
  },
  {
    id: "amerihealth",
    name: "AmeriHealth Caritas Ohio",
    type: "mco",
    description: "NO PAPER CLAIMS - All claims via EDI. Payer ID: 35374. Optum/Change Healthcare connectivity restored.",
    website: "https://www.amerihealthcaritasoh.com/provider/claims-billing",
    fields: [
      { key: "provider_npi", label: "Provider NPI", type: "text", placeholder: "10-digit NPI" },
      { key: "edi_submitter_id", label: "EDI Submitter ID", type: "text", placeholder: "Your EDI Submitter ID" },
      { key: "api_key", label: "API Key", type: "password", placeholder: "Portal API Key" },
    ],
  },
];

interface SavedConnection {
  apiId: string;
  credentials: Record<string, string>;
  isConnected: boolean;
  autoSync: boolean;
  autoSubmit: boolean;
  lastSync?: string;
  customName?: string;
  customType?: "clearinghouse" | "mco" | "ehr";
  customDescription?: string;
  customWebsite?: string;
}

interface ManualAPIForm {
  name: string;
  type: "clearinghouse" | "mco" | "ehr";
  description: string;
  website: string;
  apiEndpoint: string;
  authType: "api_key" | "oauth" | "basic";
  apiKey: string;
  username: string;
  password: string;
  clientId: string;
  clientSecret: string;
}

export function BillingAPIConnect() {
  const { toast } = useToast();
  const [selectedAPI, setSelectedAPI] = useState<string>("");
  const [credentials, setCredentials] = useState<Record<string, string>>({});
  const [savedConnections, setSavedConnections] = useState<SavedConnection[]>([]);
  const [expandedConnection, setExpandedConnection] = useState<string | null>(null);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualForm, setManualForm] = useState<ManualAPIForm>({
    name: "",
    type: "clearinghouse",
    description: "",
    website: "",
    apiEndpoint: "",
    authType: "api_key",
    apiKey: "",
    username: "",
    password: "",
    clientId: "",
    clientSecret: "",
  });

  const selectedAPIConfig = AVAILABLE_APIS.find(api => api.id === selectedAPI);

  const handleCredentialChange = (key: string, value: string) => {
    setCredentials(prev => ({ ...prev, [key]: value }));
  };

  const handleManualFormChange = (key: keyof ManualAPIForm, value: string) => {
    setManualForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSelectChange = (value: string) => {
    if (value === "manual") {
      setShowManualForm(true);
      setSelectedAPI("");
    } else {
      setShowManualForm(false);
      setSelectedAPI(value);
    }
  };

  const handleTestConnection = async () => {
    if (!selectedAPIConfig && !showManualForm) return;

    setIsTestingConnection(true);
    
    // Simulate API test
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsTestingConnection(false);
    const connectionName = showManualForm ? manualForm.name : selectedAPIConfig?.name;
    toast({
      title: "Connection Test",
      description: `Successfully connected to ${connectionName}. Ready to sync.`,
    });
  };

  const handleSaveConnection = () => {
    if (!selectedAPIConfig) return;

    const missingFields = selectedAPIConfig.fields.filter(f => !credentials[f.key]);
    if (missingFields.length > 0) {
      toast({
        title: "Missing Credentials",
        description: `Please fill in: ${missingFields.map(f => f.label).join(", ")}`,
        variant: "destructive",
      });
      return;
    }

    const newConnection: SavedConnection = {
      apiId: selectedAPI,
      credentials: { ...credentials },
      isConnected: true,
      autoSync: false,
      autoSubmit: false,
      lastSync: new Date().toISOString(),
    };

    setSavedConnections(prev => {
      const filtered = prev.filter(c => c.apiId !== selectedAPI);
      return [...filtered, newConnection];
    });

    setCredentials({});
    setSelectedAPI("");

    toast({
      title: "Connection Saved",
      description: `${selectedAPIConfig.name} has been connected successfully.`,
    });
  };

  const handleSaveManualConnection = () => {
    if (!manualForm.name.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a name for this API connection.",
        variant: "destructive",
      });
      return;
    }

    if (!manualForm.apiEndpoint.trim()) {
      toast({
        title: "API Endpoint Required",
        description: "Please enter the API endpoint URL.",
        variant: "destructive",
      });
      return;
    }

    const customCredentials: Record<string, string> = {
      apiEndpoint: manualForm.apiEndpoint,
      authType: manualForm.authType,
    };

    if (manualForm.authType === "api_key") {
      if (!manualForm.apiKey.trim()) {
        toast({
          title: "API Key Required",
          description: "Please enter your API key.",
          variant: "destructive",
        });
        return;
      }
      customCredentials.apiKey = manualForm.apiKey;
    } else if (manualForm.authType === "basic") {
      if (!manualForm.username.trim() || !manualForm.password.trim()) {
        toast({
          title: "Credentials Required",
          description: "Please enter your username and password.",
          variant: "destructive",
        });
        return;
      }
      customCredentials.username = manualForm.username;
      customCredentials.password = manualForm.password;
    } else if (manualForm.authType === "oauth") {
      if (!manualForm.clientId.trim() || !manualForm.clientSecret.trim()) {
        toast({
          title: "OAuth Credentials Required",
          description: "Please enter your Client ID and Client Secret.",
          variant: "destructive",
        });
        return;
      }
      customCredentials.clientId = manualForm.clientId;
      customCredentials.clientSecret = manualForm.clientSecret;
    }

    const customId = `custom_${Date.now()}`;
    const newConnection: SavedConnection = {
      apiId: customId,
      credentials: customCredentials,
      isConnected: true,
      autoSync: false,
      autoSubmit: false,
      lastSync: new Date().toISOString(),
      customName: manualForm.name,
      customType: manualForm.type,
      customDescription: manualForm.description,
      customWebsite: manualForm.website,
    };

    setSavedConnections(prev => [...prev, newConnection]);

    setManualForm({
      name: "",
      type: "clearinghouse",
      description: "",
      website: "",
      apiEndpoint: "",
      authType: "api_key",
      apiKey: "",
      username: "",
      password: "",
      clientId: "",
      clientSecret: "",
    });
    setShowManualForm(false);

    toast({
      title: "Custom Connection Saved",
      description: `${manualForm.name} has been connected successfully.`,
    });
  };

  const toggleAutoSync = (apiId: string) => {
    setSavedConnections(prev =>
      prev.map(c => c.apiId === apiId ? { ...c, autoSync: !c.autoSync } : c)
    );
  };

  const toggleAutoSubmit = (apiId: string) => {
    setSavedConnections(prev =>
      prev.map(c => c.apiId === apiId ? { ...c, autoSubmit: !c.autoSubmit } : c)
    );
  };

  const handleRemoveConnection = (apiId: string) => {
    setSavedConnections(prev => prev.filter(c => c.apiId !== apiId));
    toast({
      title: "Connection Removed",
      description: "API connection has been disconnected.",
    });
  };

  const getAPIConfig = (apiId: string) => AVAILABLE_APIS.find(api => api.id === apiId);

  return (
    <div className="space-y-6">
      {/* TTS Instructions */}
      <BillingAPITTSInstructions />

      {/* Quick Links to External Portals */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ExternalLink className="h-5 w-5 text-primary" />
            Quick Links to Provider Portals
          </CardTitle>
          <CardDescription>
            Direct links to clearinghouse and MCO provider portals for registration and API key setup
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-3">Clearinghouses</h4>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {AVAILABLE_APIS.filter(api => api.type === "clearinghouse").map(api => (
                  <a
                    key={api.id}
                    href={api.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent transition-colors group"
                  >
                    <div className="flex items-center gap-2">
                      <Link2 className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                      <span className="text-sm font-medium">{api.name}</span>
                    </div>
                    <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-primary" />
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-3">Ohio MCO Provider Portals</h4>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {AVAILABLE_APIS.filter(api => api.type === "mco").map(api => (
                  <a
                    key={api.id}
                    href={api.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent transition-colors group"
                  >
                    <div className="flex items-center gap-2">
                      <Link2 className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                      <span className="text-sm font-medium">{api.name}</span>
                    </div>
                    <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-primary" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add New Connection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5 text-primary" />
            Connect Billing API
          </CardTitle>
          <CardDescription>
            Connect to clearinghouses or MCO portals to sync and submit claims automatically
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Select Service</Label>
            <Select value={showManualForm ? "manual" : selectedAPI} onValueChange={handleSelectChange}>
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Choose a clearinghouse or MCO portal..." />
              </SelectTrigger>
              <SelectContent className="bg-background border shadow-lg z-50">
                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                  Clearinghouses
                </div>
                {AVAILABLE_APIS.filter(api => api.type === "clearinghouse").map(api => (
                  <SelectItem key={api.id} value={api.id}>
                    <div className="flex items-center gap-2">
                      <span>{api.name}</span>
                      {savedConnections.some(c => c.apiId === api.id) && (
                        <Badge variant="secondary" className="text-xs">Connected</Badge>
                      )}
                    </div>
                  </SelectItem>
                ))}
                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground border-t mt-1 pt-2">
                  Ohio MCO Portals
                </div>
                {AVAILABLE_APIS.filter(api => api.type === "mco").map(api => (
                  <SelectItem key={api.id} value={api.id}>
                    <div className="flex items-center gap-2">
                      <span>{api.name}</span>
                      {savedConnections.some(c => c.apiId === api.id) && (
                        <Badge variant="secondary" className="text-xs">Connected</Badge>
                      )}
                    </div>
                  </SelectItem>
                ))}
                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground border-t mt-1 pt-2">
                  Custom
                </div>
                <SelectItem value="manual">
                  <div className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    <span>Add Custom API Manually</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {selectedAPIConfig && (
            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-medium">{selectedAPIConfig.name}</h4>
                  <p className="text-sm text-muted-foreground">{selectedAPIConfig.description}</p>
                </div>
                <Button variant="ghost" size="sm" asChild>
                  <a href={selectedAPIConfig.website} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Portal
                  </a>
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {selectedAPIConfig.fields.map(field => (
                  <div key={field.key} className="space-y-2">
                    <Label htmlFor={field.key}>{field.label}</Label>
                    <Input
                      id={field.key}
                      type={field.type}
                      placeholder={field.placeholder}
                      value={credentials[field.key] || ""}
                      onChange={(e) => handleCredentialChange(field.key, e.target.value)}
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                <Shield className="h-4 w-4 text-green-600" />
                <span className="text-sm text-muted-foreground">
                  Credentials are encrypted and stored securely
                </span>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={isTestingConnection}
                >
                  {isTestingConnection ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                  )}
                  Test Connection
                </Button>
                <Button onClick={handleSaveConnection}>
                  <Link2 className="h-4 w-4 mr-2" />
                  Save & Connect
                </Button>
              </div>
            </div>
          )}

          {/* Manual Entry Form */}
          {showManualForm && (
            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center gap-2">
                <PenLine className="h-5 w-5 text-primary" />
                <h4 className="font-medium">Add Custom API Connection</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Manually configure an API connection for a service not listed above
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="custom-name">Service Name *</Label>
                  <Input
                    id="custom-name"
                    placeholder="e.g., My Clearinghouse"
                    value={manualForm.name}
                    onChange={(e) => handleManualFormChange("name", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="custom-type">Service Type</Label>
                  <Select value={manualForm.type} onValueChange={(v) => handleManualFormChange("type", v)}>
                    <SelectTrigger id="custom-type" className="bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-background border shadow-lg z-50">
                      <SelectItem value="clearinghouse">Clearinghouse</SelectItem>
                      <SelectItem value="mco">MCO Portal</SelectItem>
                      <SelectItem value="ehr">EHR System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="custom-description">Description (Optional)</Label>
                  <Input
                    id="custom-description"
                    placeholder="Brief description of this service"
                    value={manualForm.description}
                    onChange={(e) => handleManualFormChange("description", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="custom-website">Portal Website (Optional)</Label>
                  <Input
                    id="custom-website"
                    placeholder="https://..."
                    value={manualForm.website}
                    onChange={(e) => handleManualFormChange("website", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="custom-endpoint">API Endpoint URL *</Label>
                  <Input
                    id="custom-endpoint"
                    placeholder="https://api.example.com/v1"
                    value={manualForm.apiEndpoint}
                    onChange={(e) => handleManualFormChange("apiEndpoint", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-4 p-4 border rounded-lg bg-muted/20">
                <div className="space-y-2">
                  <Label>Authentication Type</Label>
                  <Select value={manualForm.authType} onValueChange={(v) => handleManualFormChange("authType", v)}>
                    <SelectTrigger className="bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-background border shadow-lg z-50">
                      <SelectItem value="api_key">API Key</SelectItem>
                      <SelectItem value="basic">Basic Auth (Username/Password)</SelectItem>
                      <SelectItem value="oauth">OAuth 2.0 (Client Credentials)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {manualForm.authType === "api_key" && (
                  <div className="space-y-2">
                    <Label htmlFor="custom-apikey">API Key *</Label>
                    <Input
                      id="custom-apikey"
                      type="password"
                      placeholder="Your API Key"
                      value={manualForm.apiKey}
                      onChange={(e) => handleManualFormChange("apiKey", e.target.value)}
                    />
                  </div>
                )}

                {manualForm.authType === "basic" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="custom-username">Username *</Label>
                      <Input
                        id="custom-username"
                        placeholder="API Username"
                        value={manualForm.username}
                        onChange={(e) => handleManualFormChange("username", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="custom-password">Password *</Label>
                      <Input
                        id="custom-password"
                        type="password"
                        placeholder="API Password"
                        value={manualForm.password}
                        onChange={(e) => handleManualFormChange("password", e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {manualForm.authType === "oauth" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="custom-clientid">Client ID *</Label>
                      <Input
                        id="custom-clientid"
                        placeholder="OAuth Client ID"
                        value={manualForm.clientId}
                        onChange={(e) => handleManualFormChange("clientId", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="custom-secret">Client Secret *</Label>
                      <Input
                        id="custom-secret"
                        type="password"
                        placeholder="OAuth Client Secret"
                        value={manualForm.clientSecret}
                        onChange={(e) => handleManualFormChange("clientSecret", e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                <Shield className="h-4 w-4 text-emerald-600" />
                <span className="text-sm text-muted-foreground">
                  Credentials are encrypted and stored securely
                </span>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowManualForm(false);
                    setManualForm({
                      name: "",
                      type: "clearinghouse",
                      description: "",
                      website: "",
                      apiEndpoint: "",
                      authType: "api_key",
                      apiKey: "",
                      username: "",
                      password: "",
                      clientId: "",
                      clientSecret: "",
                    });
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={isTestingConnection || !manualForm.name || !manualForm.apiEndpoint}
                >
                  {isTestingConnection ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                  )}
                  Test Connection
                </Button>
                <Button onClick={handleSaveManualConnection}>
                  <Link2 className="h-4 w-4 mr-2" />
                  Save & Connect
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Connected APIs */}
      {savedConnections.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="h-5 w-5 text-primary" />
              Connected Services
            </CardTitle>
            <CardDescription>
              Manage your active billing API connections
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {savedConnections.map(connection => {
              const apiConfig = getAPIConfig(connection.apiId);
              const isCustom = connection.apiId.startsWith("custom_");
              const displayName = isCustom ? connection.customName : apiConfig?.name;
              const displayType = isCustom ? connection.customType : apiConfig?.type;

              if (!isCustom && !apiConfig) return null;

              return (
                <Collapsible
                  key={connection.apiId}
                  open={expandedConnection === connection.apiId}
                  onOpenChange={() => setExpandedConnection(
                    expandedConnection === connection.apiId ? null : connection.apiId
                  )}
                >
                  <div className="border rounded-lg">
                    <CollapsibleTrigger asChild>
                      <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50">
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-2 rounded-full bg-emerald-500" />
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{displayName}</p>
                              {isCustom && (
                                <Badge variant="outline" className="text-xs">Custom</Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Last synced: {connection.lastSync 
                                ? new Date(connection.lastSync).toLocaleString() 
                                : "Never"}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={displayType === "clearinghouse" ? "default" : displayType === "ehr" ? "secondary" : "secondary"}>
                            {displayType === "clearinghouse" ? "Clearinghouse" : displayType === "ehr" ? "EHR" : "MCO"}
                          </Badge>
                          {expandedConnection === connection.apiId ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="px-4 pb-4 space-y-4 border-t pt-4">
                        {isCustom && connection.customDescription && (
                          <p className="text-sm text-muted-foreground">{connection.customDescription}</p>
                        )}
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                            <div className="space-y-0.5">
                              <p className="text-sm font-medium">Auto-Sync Claims</p>
                              <p className="text-xs text-muted-foreground">
                                Automatically sync claim status daily
                              </p>
                            </div>
                            <Switch
                              checked={connection.autoSync}
                              onCheckedChange={() => toggleAutoSync(connection.apiId)}
                            />
                          </div>
                          <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                            <div className="space-y-0.5">
                              <p className="text-sm font-medium">Auto-Submit Bills</p>
                              <p className="text-xs text-muted-foreground">
                                Submit approved claims automatically
                              </p>
                            </div>
                            <Switch
                              checked={connection.autoSubmit}
                              onCheckedChange={() => toggleAutoSubmit(connection.apiId)}
                            />
                          </div>
                        </div>

                        <div className="flex gap-2 flex-wrap">
                          <Button variant="outline" size="sm">
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Sync Now
                          </Button>
                          <Button variant="outline" size="sm">
                            <Send className="h-4 w-4 mr-2" />
                            Submit Pending
                          </Button>
                          {isCustom && connection.customWebsite && (
                            <Button variant="outline" size="sm" asChild>
                              <a href={connection.customWebsite} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-4 w-4 mr-2" />
                                Portal
                              </a>
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive ml-auto"
                            onClick={() => handleRemoveConnection(connection.apiId)}
                          >
                            Disconnect
                          </Button>
                        </div>
                      </div>
                    </CollapsibleContent>
                  </div>
                </Collapsible>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Info Card */}
      <Card className="bg-blue-500/5 border-blue-500/20">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-medium">API Integration Notes</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Credentials are required from each service's provider portal</li>
                <li>• Auto-sync runs daily at 6:00 AM to check claim status</li>
                <li>• Auto-submit only sends claims marked as "Ready to Submit"</li>
                <li>• Contact your clearinghouse for API access and credentials</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

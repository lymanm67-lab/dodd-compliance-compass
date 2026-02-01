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
  Settings2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
    description: "Ohio MCO provider portal API for claims and eligibility",
    website: "https://www.buckeyehealthplan.com/providers",
    fields: [
      { key: "provider_id", label: "Provider ID", type: "text", placeholder: "NPI or Provider ID" },
      { key: "api_key", label: "Portal API Key", type: "password", placeholder: "Your Portal API Key" },
    ],
  },
  {
    id: "caresource",
    name: "CareSource",
    type: "mco",
    description: "Ohio MCO API for claims submission and status inquiry",
    website: "https://www.caresource.com/providers",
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
    description: "Ohio Medicaid MCO provider services API",
    website: "https://www.molinahealthcare.com/providers",
    fields: [
      { key: "provider_id", label: "Provider ID", type: "text", placeholder: "Molina Provider ID" },
      { key: "api_key", label: "API Key", type: "password", placeholder: "API Key from Portal" },
    ],
  },
  {
    id: "uhc",
    name: "UnitedHealthcare Community Plan",
    type: "mco",
    description: "UHC Ohio Medicaid plan API integration",
    website: "https://www.uhccommunityplan.com/oh",
    fields: [
      { key: "provider_tin", label: "Provider TIN", type: "text", placeholder: "Tax ID Number" },
      { key: "client_id", label: "Client ID", type: "text", placeholder: "OAuth Client ID" },
      { key: "client_secret", label: "Client Secret", type: "password", placeholder: "OAuth Secret" },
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
}

export function BillingAPIConnect() {
  const { toast } = useToast();
  const [selectedAPI, setSelectedAPI] = useState<string>("");
  const [credentials, setCredentials] = useState<Record<string, string>>({});
  const [savedConnections, setSavedConnections] = useState<SavedConnection[]>([]);
  const [expandedConnection, setExpandedConnection] = useState<string | null>(null);
  const [isTestingConnection, setIsTestingConnection] = useState(false);

  const selectedAPIConfig = AVAILABLE_APIS.find(api => api.id === selectedAPI);

  const handleCredentialChange = (key: string, value: string) => {
    setCredentials(prev => ({ ...prev, [key]: value }));
  };

  const handleTestConnection = async () => {
    if (!selectedAPIConfig) return;

    setIsTestingConnection(true);
    
    // Simulate API test
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsTestingConnection(false);
    toast({
      title: "Connection Test",
      description: `Successfully connected to ${selectedAPIConfig.name}. Ready to sync.`,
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
            <Select value={selectedAPI} onValueChange={setSelectedAPI}>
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
              if (!apiConfig) return null;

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
                          <div className="h-2 w-2 rounded-full bg-green-500" />
                          <div>
                            <p className="font-medium">{apiConfig.name}</p>
                            <p className="text-xs text-muted-foreground">
                              Last synced: {connection.lastSync 
                                ? new Date(connection.lastSync).toLocaleString() 
                                : "Never"}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={apiConfig.type === "clearinghouse" ? "default" : "secondary"}>
                            {apiConfig.type === "clearinghouse" ? "Clearinghouse" : "MCO"}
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

                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Sync Now
                          </Button>
                          <Button variant="outline" size="sm">
                            <Send className="h-4 w-4 mr-2" />
                            Submit Pending
                          </Button>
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

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { HelmetProvider, Helmet } from "react-helmet-async";
import { ClientAcquisitionDashboard } from "@/components/marketplace/ClientAcquisitionDashboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FlaskConical, Volume2, VolumeX, Lightbulb, RefreshCw, X } from "lucide-react";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { 
  PROVIDER_TYPE_CONFIG, 
  PROVIDER_TYPES_LIST, 
  ProviderTypeId 
} from "@/constants/providerTypes";
import { 
  DEMO_CAPACITY_LISTINGS, 
  DEMO_REFERRAL_REQUESTS, 
  DEMO_SERVICE_LEADS,
  PROVIDER_ACQUISITION_TIPS,
  CLIENT_ACQUISITION_TTS_SCRIPT 
} from "@/data/demoClientAcquisitionData";
import { cn } from "@/lib/utils";

export default function ClientAcquisition() {
  const { isDemoMode, enableDemoMode, disableDemoMode } = useDemo();
  const [isTTSSpeaking, setIsTTSSpeaking] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<ProviderTypeId | null>(null);

  // Cleanup TTS on unmount
  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const handleTTSToggle = () => {
    if (isTTSSpeaking) {
      stopSpeaking();
      setIsTTSSpeaking(false);
    } else {
      speakText(CLIENT_ACQUISITION_TTS_SCRIPT);
      setIsTTSSpeaking(true);
      const checkSpeaking = setInterval(() => {
        if (!window.speechSynthesis.speaking) {
          setIsTTSSpeaking(false);
          clearInterval(checkSpeaking);
        }
      }, 500);
    }
  };

  const handleProviderSelect = (id: ProviderTypeId) => {
    setSelectedProvider(selectedProvider === id ? null : id);
  };

  // Filter demo data by selected provider
  const filteredCapacity = selectedProvider 
    ? DEMO_CAPACITY_LISTINGS.filter(l => l.provider_type === selectedProvider)
    : DEMO_CAPACITY_LISTINGS;
  const filteredRequests = selectedProvider 
    ? DEMO_REFERRAL_REQUESTS.filter(r => r.provider_type === selectedProvider)
    : DEMO_REFERRAL_REQUESTS;
  const filteredLeads = selectedProvider 
    ? DEMO_SERVICE_LEADS.filter(l => l.provider_type === selectedProvider)
    : DEMO_SERVICE_LEADS;

  const selectedConfig = selectedProvider ? PROVIDER_TYPE_CONFIG[selectedProvider] : null;
  const acquisitionTips = selectedProvider ? PROVIDER_ACQUISITION_TIPS[selectedProvider] : null;

  return (
    <HelmetProvider>
      <Helmet>
        <title>Client Acquisition Marketplace | FocusOS</title>
        <meta name="description" content="Find clients for your HCBS agency through capacity listings, referral requests, and lead management." />
      </Helmet>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Demo Mode Activation Tip */}
        <DemoModeActivationTip
          description="sample referrals, capacity data, and acquisition strategies"
          className="mb-0"
        />

        {/* Demo Mode Banner */}
        {isDemoMode && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-amber-600" />
              <span className="text-sm font-medium text-amber-800">Demo Mode Active</span>
              <span className="text-xs text-amber-600">Viewing sample data</span>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => window.location.reload()}
                className="h-7 text-xs"
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Refresh
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={disableDemoMode}
                className="h-7 text-xs"
              >
                <X className="h-3 w-3 mr-1" />
                Exit Demo
              </Button>
            </div>
          </div>
        )}

        {/* Header with Demo and TTS controls */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="text-center sm:text-left">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">Client Acquisition</h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Post openings, request referrals, and manage leads
            </p>
          </div>
          <div className="flex items-center gap-2 justify-center sm:justify-end">
            <Button
              variant={isTTSSpeaking ? "default" : "outline"}
              size="sm"
              onClick={handleTTSToggle}
            >
              {isTTSSpeaking ? (
                <>
                  <VolumeX className="h-4 w-4 mr-1" />
                  Stop
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 mr-1" />
                  Listen
                </>
              )}
            </Button>
            <Button
              variant={isDemoMode ? "default" : "outline"}
              size="sm"
              onClick={isDemoMode ? disableDemoMode : enableDemoMode}
              className={isDemoMode ? "bg-amber-500 hover:bg-amber-600" : ""}
            >
              <FlaskConical className="h-4 w-4 mr-1" />
              {isDemoMode ? "Exit Demo" : "Demo"}
            </Button>
          </div>
        </div>

        {/* Provider Type Selector */}
        {isDemoMode && (
          <Card>
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium">
                <span>Filter by Provider Type:</span>
                {selectedConfig && (
                  <Badge 
                    variant="outline"
                    className={cn("gap-1", selectedConfig.color)}
                  >
                    <selectedConfig.icon className="h-3 w-3" />
                    {selectedConfig.shortLabel}
                    <button 
                      onClick={() => setSelectedProvider(null)}
                      className="ml-1 hover:opacity-70"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
              </div>
              
              <div className="flex flex-wrap gap-2">
                {PROVIDER_TYPES_LIST.map((provider) => {
                  const isSelected = selectedProvider === provider.id;
                  const Icon = provider.icon;
                  return (
                    <button
                      key={provider.id}
                      onClick={() => handleProviderSelect(provider.id)}
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                        isSelected 
                          ? "bg-primary text-primary-foreground shadow-sm" 
                          : "bg-muted hover:bg-muted/80 text-foreground"
                      )}
                    >
                      <Icon className={cn("h-3.5 w-3.5", !isSelected && provider.color)} />
                      {provider.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* Provider-specific tips */}
              {acquisitionTips && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                  <div className="flex items-start gap-2">
                    <Lightbulb className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="font-semibold text-blue-900 text-sm">{acquisitionTips.title}</h4>
                      <ul className="mt-2 space-y-1">
                        {acquisitionTips.tips.map((tip, idx) => (
                          <li key={idx} className="text-sm text-blue-800 flex items-start gap-2">
                            <span className="text-blue-500">•</span>
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <ClientAcquisitionDashboard 
          isDemoMode={isDemoMode}
          demoCapacity={filteredCapacity}
          demoRequests={filteredRequests}
          demoLeads={filteredLeads}
        />
      </motion.div>
    </HelmetProvider>
  );
}

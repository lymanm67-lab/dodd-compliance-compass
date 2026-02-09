import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QRCodeSVG } from "qrcode.react";
import { 
  BusinessCardForm, 
  BusinessCardQR, 
  QRScanner, 
  ScannedContactsList,
  MemberNetwork,
  CommunityDirectory,
} from "@/components/card-swap";
import { useAuth } from "@/hooks/useAuth";
import { useTierAccess, FeatureGate } from "@/components/FeatureGate";
import { QrCode, ScanLine, Users, Network, CreditCard, Volume2, VolumeX, Lock, Sparkles, MessageSquare, Globe, Download } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { speakText, stopSpeaking, createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { 
  DEMO_USER_BUSINESS_CARD,
  DEMO_SCANNED_CONTACTS,
  DEMO_ACCEPTED_CONNECTIONS,
  DEMO_PENDING_RECEIVED,
  DEMO_PENDING_SENT,
  TTS_DEMO_ACTIVATION,
} from "@/data/demoFocusOSConnectData";

const TTS_INTRO = `FocusOS Connect is your professional networking powerhouse for the Ohio DD provider community. 
At conferences, training events, and networking meetings, you'll exchange contact information instantly via QR codes 
instead of fumbling with paper business cards. Here's why FocusOS Connect matters: 

First, Conference Efficiency. Scan a QR code in 2 seconds versus typing contact info manually. You'll collect 10 times more connections at your next OACB conference.

Second, Quick Connect. Tap to open a Zoom call, Microsoft Teams meeting, or WhatsApp chat with any contact, whether they're a FocusOS user or not.

Third, Community Directory. Discover other Ohio I DD agency owners by region and provider type. Find peers facing the same challenges and connect instantly.

Fourth, Best Practices Forum. Share knowledge, ask questions, and learn from fellow providers in our dedicated discussion board.

To use FocusOS Connect: Start by creating your digital business card with your contact info, Zoom link, and Teams link. At events, show your QR code for others to scan, or scan theirs. Your contacts sync automatically to your account.`;

export default function CardSwapPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const hasGrowthAccess = useTierAccess("growth");
  const activeTab = searchParams.get("tab") || "scan";
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isDemoInstructionSpeaking, setIsDemoInstructionSpeaking] = useState(false);

  // In demo mode, treat as if user has growth access
  const effectiveGrowthAccess = isDemoMode || hasGrowthAccess;

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
  };

  const handleTTSToggle = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      speakText(TTS_INTRO);
      setIsSpeaking(true);
    }
  };

  const speakDemoInstruction = async () => {
    if (!window.speechSynthesis) return;

    if (isDemoInstructionSpeaking) {
      window.speechSynthesis.cancel();
      setIsDemoInstructionSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    await waitForVoices();

    const text = addNaturalPauses(TTS_DEMO_ACTIVATION);
    const utterance = createNaturalUtterance(text);

    utterance.onstart = () => setIsDemoInstructionSpeaking(true);
    utterance.onend = () => setIsDemoInstructionSpeaking(false);
    utterance.onerror = () => setIsDemoInstructionSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Tier-gated upgrade prompt component
  const UpgradePrompt = ({ feature }: { feature: string }) => (
    <Card className="border-dashed border-2 border-primary/25 bg-gradient-to-br from-primary/5 to-primary/10">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 p-4 rounded-full bg-primary/10">
          <Lock className="h-8 w-8 text-primary" />
        </div>
        <CardTitle className="text-xl">Unlock {feature} with Growth Plan</CardTitle>
        <CardDescription className="text-base">
          Upgrade to Growth ($69/month) to create digital cards, save contacts, and build your professional network.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <div className="flex flex-wrap justify-center gap-2 text-sm text-muted-foreground">
          <span className="px-3 py-1 bg-muted rounded-full">✓ Digital Business Card</span>
          <span className="px-3 py-1 bg-muted rounded-full">✓ Unlimited Contacts</span>
          <span className="px-3 py-1 bg-muted rounded-full">✓ Member Network</span>
        </div>
        <Link to="/pricing">
          <Button size="lg" className="gap-2">
            <Sparkles className="h-4 w-4" />
            View Plans
          </Button>
        </Link>
      </CardContent>
    </Card>
  );

  return (
    <>
      <SEOHead
        title="FocusOS Connect - Professional Networking for DD Providers"
        description="Create and share your digital business card via QR code. Connect with Ohio DD providers via Zoom, Teams, and WhatsApp. Build your professional network instantly."
      />
      
      <div className="container mx-auto py-6 px-4 max-w-4xl">
        {/* Demo Mode Activation Tip */}
        <DemoModeActivationTip
          description="sample business cards, contacts, Zoom/Teams/WhatsApp links, and networking features"
          className="mb-6"
        />
        <div className="mb-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
                  <Network className="h-7 w-7 text-pink-500" />
                  FocusOS Connect
                </h1>
                {isDemoMode && <DemoDataBadge />}
                <span className="text-sm font-normal text-muted-foreground hidden sm:inline">
                  Professional Networking Hub
                </span>
              </div>
              <p className="text-muted-foreground mt-1">
                Exchange cards, connect via Zoom/Teams/WhatsApp, and discover fellow providers
              </p>
              {/* Demo Mode TTS Instruction - shows when NOT in demo mode */}
              {!isDemoMode && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={speakDemoInstruction}
                      className="gap-1.5 text-xs mt-2"
                    >
                      {isDemoInstructionSpeaking ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">How to Activate Demo</span>
                          <span className="sm:hidden">Demo Guide</span>
                        </>
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {isDemoInstructionSpeaking 
                      ? "Click to stop audio" 
                      : "Listen to instructions on activating Demo Mode"}
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
            <Button
              variant={isSpeaking ? "default" : "outline"}
              size="sm"
              onClick={handleTTSToggle}
              className="gap-2 shrink-0"
            >
              <Volume2 className={`h-4 w-4 ${isSpeaking ? "animate-pulse" : ""}`} />
              <span className="hidden sm:inline">{isSpeaking ? "Stop" : "Listen"}</span>
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="grid w-full grid-cols-3 sm:grid-cols-6 mb-6">
            <TabsTrigger value="scan" className="gap-1.5 text-xs sm:text-sm">
              <ScanLine className="h-4 w-4" />
              <span className="hidden sm:inline">Scan</span>
            </TabsTrigger>
            <TabsTrigger value="card" className="gap-1.5 text-xs sm:text-sm">
              <QrCode className="h-4 w-4" />
              <span className="hidden sm:inline">My Card</span>
              {!effectiveGrowthAccess && <Lock className="h-3 w-3 ml-0.5 text-muted-foreground" />}
            </TabsTrigger>
            <TabsTrigger value="contacts" className="gap-1.5 text-xs sm:text-sm">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Contacts</span>
              {!effectiveGrowthAccess && <Lock className="h-3 w-3 ml-0.5 text-muted-foreground" />}
            </TabsTrigger>
            <TabsTrigger value="network" className="gap-1.5 text-xs sm:text-sm">
              <Network className="h-4 w-4" />
              <span className="hidden sm:inline">Network</span>
              {!effectiveGrowthAccess && <Lock className="h-3 w-3 ml-0.5 text-muted-foreground" />}
            </TabsTrigger>
            <TabsTrigger value="directory" className="gap-1.5 text-xs sm:text-sm">
              <Globe className="h-4 w-4" />
              <span className="hidden sm:inline">Directory</span>
            </TabsTrigger>
            <TabsTrigger value="forum" className="gap-1.5 text-xs sm:text-sm">
              <MessageSquare className="h-4 w-4" />
              <span className="hidden sm:inline">Forum</span>
            </TabsTrigger>
          </TabsList>

          {/* Scanning is FREE for all users */}
          <TabsContent value="scan" className="space-y-6">
            <QRScanner />

            {/* Install App QR Code */}
            <Card className="bg-gradient-to-br from-accent/5 to-accent/10 border-accent/20">
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-base flex items-center justify-center gap-2">
                  <Download className="h-4 w-4 text-accent" />
                  Install FocusOS on Your Phone
                </CardTitle>
                <CardDescription className="text-xs">
                  Scan this QR code to install the app on any mobile device
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center pb-4">
                <div className="bg-white p-3 rounded-xl shadow-md">
                  <QRCodeSVG
                    value="https://dodd-compliance-compass.lovable.app/install"
                    size={140}
                    level="H"
                  />
                </div>
                <Link to="/install" className="mt-3">
                  <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                    <Download className="h-3.5 w-3.5" />
                    View Install Guide
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Card Creation requires Growth tier (or demo mode) */}
          <TabsContent value="card" className="space-y-6">
            {!user && !isDemoMode ? (
              <div className="text-center py-12">
                <QrCode className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">Sign in to create your card</h2>
                <p className="text-muted-foreground mb-4">
                  Create a digital business card with Zoom, Teams & WhatsApp links
                </p>
                <Link to="/">
                  <Button size="lg">Sign In</Button>
                </Link>
              </div>
            ) : effectiveGrowthAccess ? (
              <div className="grid gap-6 lg:grid-cols-2">
                <BusinessCardForm isDemoMode={isDemoMode} demoCard={DEMO_USER_BUSINESS_CARD} />
                <BusinessCardQR isDemoMode={isDemoMode} demoCard={DEMO_USER_BUSINESS_CARD} />
              </div>
            ) : (
              <UpgradePrompt feature="Digital Business Card" />
            )}
          </TabsContent>

          {/* Contacts requires Growth tier (or demo mode) */}
          <TabsContent value="contacts" className="space-y-6">
            {!user && !isDemoMode ? (
              <div className="text-center py-12">
                <Users className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">Sign in to view contacts</h2>
                <p className="text-muted-foreground mb-4">
                  Save and manage your scanned contacts
                </p>
                <Link to="/">
                  <Button size="lg">Sign In</Button>
                </Link>
              </div>
            ) : effectiveGrowthAccess ? (
              <ScannedContactsList isDemoMode={isDemoMode} demoContacts={DEMO_SCANNED_CONTACTS} />
            ) : (
              <UpgradePrompt feature="Contact Management" />
            )}
          </TabsContent>

          {/* Network requires Growth tier (or demo mode) */}
          <TabsContent value="network" className="space-y-6">
            {!user && !isDemoMode ? (
              <div className="text-center py-12">
                <Network className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">Sign in to access your network</h2>
                <p className="text-muted-foreground mb-4">
                  Connect with other providers and build your professional network
                </p>
                <Link to="/">
                  <Button size="lg">Sign In</Button>
                </Link>
              </div>
            ) : effectiveGrowthAccess ? (
              <MemberNetwork 
                isDemoMode={isDemoMode} 
                demoAccepted={DEMO_ACCEPTED_CONNECTIONS}
                demoPendingReceived={DEMO_PENDING_RECEIVED}
                demoPendingSent={DEMO_PENDING_SENT}
              />
            ) : (
              <UpgradePrompt feature="Member Network" />
            )}
          </TabsContent>

          {/* Community Directory — open to all */}
          <TabsContent value="directory" className="space-y-6">
            <CommunityDirectory />
          </TabsContent>

          {/* Forum — links to community forum */}
          <TabsContent value="forum" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Best Practices Forum
                </CardTitle>
                <CardDescription>
                  Share knowledge, ask questions, and learn from fellow Ohio I/DD providers
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center py-8 space-y-4">
                <p className="text-sm text-muted-foreground">
                  Access our full community forum with compliance Q&A, resource sharing, DSP retention strategies, and peer discussions.
                </p>
                <Link to="/community-forum">
                  <Button className="gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Open Provider Community Forum
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

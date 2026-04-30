import { useState, useCallback } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QRCodeSVG } from "qrcode.react";
import { 
  BusinessCardForm, 
  BusinessCardQR, 
  BusinessCardScanner,
  QRScanner, 
  ScannedContactsList,
  MemberNetwork,
  CommunityDirectory,
} from "@/components/card-swap";
import { MeetingSchedulerSettings } from "@/components/card-swap/MeetingSchedulerSettings";
import { useAuth } from "@/hooks/useAuth";
import { useTierAccess, FeatureGate } from "@/components/FeatureGate";
import { QrCode, ScanLine, Users, Network, CreditCard, Volume2, VolumeX, Lock, Sparkles, MessageSquare, Globe, Download, CalendarClock } from "lucide-react";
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

const TAB_TTS_SCRIPTS: Record<string, string> = {
  scan: `The Scan tab is your conference companion. Use your device's camera to scan another provider's QR code and instantly save their contact information. No typing required.

To get started: Tap "Start Scanner" to open your camera. Point it at any FocusOS QR code and the contact will be captured automatically. You can also scan regular business card QR codes.

Pro tip: At conferences, have your QR code ready on the "My Card" tab, and use this tab to scan others. You'll build your network 10 times faster than exchanging paper cards.

Below the scanner, you'll also find a QR code to install FocusOS as a mobile app on your phone for even faster access at events.`,

  card: `The My Card tab is where you create and manage your digital business card. This is what other providers will scan to connect with you.

To get started: Fill in your name, title, company, email, and phone number. Then add your communication platform links like Zoom, Microsoft Teams, and WhatsApp so contacts can reach you with one tap.

Once saved, your QR code is generated automatically. Show it at conferences, print it on your materials, or share it digitally. Anyone who scans it gets your full contact info instantly.

This feature requires a Growth plan subscription, or you can try it in Demo Mode.`,

  contacts: `The Contacts tab stores everyone you've connected with through QR code scanning. Think of it as your conference contact book.

Each contact shows their name, title, company, and all their communication links. Tap the Zoom, Teams, or WhatsApp icons to instantly connect with any contact.

To get started: Scan QR codes on the Scan tab, and they'll appear here automatically. You can search and filter your contacts to find specific people.

This feature requires a Growth plan subscription, or you can try it in Demo Mode to see sample contacts.`,

  network: `The Network tab shows your mutual connections, meaning providers who have both scanned each other's QR codes. This creates a verified, two-way professional relationship.

You'll see three sections: Accepted connections who are part of your verified network, Pending requests you've received from other providers, and Requests you've sent that are awaiting acceptance.

To get started: After scanning someone's QR code, they'll receive a connection request. Once they scan yours back, you become mutual connections. This builds trust and makes introductions easier.

This feature requires a Growth plan subscription, or you can try it in Demo Mode.`,

  directory: `The Community Directory helps you discover Ohio I DD agency owners and providers beyond your immediate network. Browse by region and provider type to find peers facing similar challenges.

To get started: Use the search bar to find specific providers, or filter by region like Northeast, Central, or Southwest Ohio. You can also filter by provider type such as Group Home, Shared Living, or Home Health.

The directory shows each provider's name, company, region, and provider type. Tap "Connect" to send them a networking request.

This is a community-powered resource. The more providers who join, the more valuable it becomes for everyone.`,

  forum: `The Best Practices Forum is your space to share knowledge, ask questions, and learn from fellow Ohio I DD providers. It's organized into discussion categories covering compliance, DSP retention, billing, and more.

To get started: Click "Open Provider Community Forum" to access the full forum. Browse existing discussions, ask your own questions, or share a tip that helped your agency.

Popular topics include: How to handle MUI reporting, DSP recruitment strategies, EVV best practices, and DODD audit preparation. Your experience could help another provider avoid costly mistakes.`,
};

function TabTTSButton({ tabId }: { tabId: string }) {
  const [playing, setPlaying] = useState(false);

  const handleToggle = useCallback(async () => {
    if (playing) {
      stopSpeaking();
      setPlaying(false);
      return;
    }
    stopSpeaking();
    await waitForVoices();
    const script = TAB_TTS_SCRIPTS[tabId];
    if (!script) return;
    const text = addNaturalPauses(script);
    const utterance = createNaturalUtterance(text);
    utterance.onstart = () => setPlaying(true);
    utterance.onend = () => setPlaying(false);
    utterance.onerror = () => setPlaying(false);
    window.speechSynthesis.speak(utterance);
  }, [playing, tabId]);

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleToggle}
      className="gap-1.5 text-xs h-7 px-2 shrink-0"
    >
      {playing ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
      <span className="hidden sm:inline">{playing ? "Stop" : "How it works"}</span>
    </Button>
  );
}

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
    stopSpeaking(); // Stop any tab TTS when switching tabs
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
          Upgrade to Growth ($627/quarter, or $2,006/year — save 20%) to create digital cards, save contacts, and build your professional network.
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
          <TabsList className="h-auto flex flex-wrap w-full lg:grid lg:grid-cols-7 mb-6 gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <TabsTrigger value="scan" className="gap-1.5 text-xs sm:text-sm">
                  <ScanLine className="h-4 w-4" />
                  <span className="hidden sm:inline">Scan</span>
                </TabsTrigger>
              </TooltipTrigger>
              <TooltipContent className="sm:hidden">Scan</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <TabsTrigger value="card" className="gap-1.5 text-xs sm:text-sm">
                  <QrCode className="h-4 w-4" />
                  <span className="hidden sm:inline">My Card</span>
                  {!effectiveGrowthAccess && <Lock className="h-3 w-3 ml-0.5 text-muted-foreground" />}
                </TabsTrigger>
              </TooltipTrigger>
              <TooltipContent className="sm:hidden">My Card</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <TabsTrigger value="contacts" className="gap-1.5 text-xs sm:text-sm">
                  <Users className="h-4 w-4" />
                  <span className="hidden sm:inline">Contacts</span>
                  {!effectiveGrowthAccess && <Lock className="h-3 w-3 ml-0.5 text-muted-foreground" />}
                </TabsTrigger>
              </TooltipTrigger>
              <TooltipContent className="sm:hidden">Contacts</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <TabsTrigger value="network" className="gap-1.5 text-xs sm:text-sm">
                  <Network className="h-4 w-4" />
                  <span className="hidden sm:inline">Network</span>
                  {!effectiveGrowthAccess && <Lock className="h-3 w-3 ml-0.5 text-muted-foreground" />}
                </TabsTrigger>
              </TooltipTrigger>
              <TooltipContent className="sm:hidden">Network</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <TabsTrigger value="directory" className="gap-1.5 text-xs sm:text-sm">
                  <Globe className="h-4 w-4" />
                  <span className="hidden sm:inline">Directory</span>
                </TabsTrigger>
              </TooltipTrigger>
              <TooltipContent className="sm:hidden">Directory</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <TabsTrigger value="forum" className="gap-1.5 text-xs sm:text-sm">
                  <MessageSquare className="h-4 w-4" />
                  <span className="hidden sm:inline">Forum</span>
                </TabsTrigger>
              </TooltipTrigger>
              <TooltipContent className="sm:hidden">Forum</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <TabsTrigger value="scheduler" className="gap-1.5 text-xs sm:text-sm">
                  <CalendarClock className="h-4 w-4" />
                  <span className="hidden sm:inline">Scheduler</span>
                  {!effectiveGrowthAccess && <Lock className="h-3 w-3 ml-0.5 text-muted-foreground" />}
                </TabsTrigger>
              </TooltipTrigger>
              <TooltipContent className="sm:hidden">Scheduler</TooltipContent>
            </Tooltip>
          </TabsList>

          {/* Scanning is FREE for all users */}
          <TabsContent value="scan" className="space-y-6">
            <div className="flex justify-end">
              <TabTTSButton tabId="scan" />
            </div>
            <BusinessCardScanner />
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
            <div className="flex justify-end">
              <TabTTSButton tabId="card" />
            </div>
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
            <div className="flex justify-end">
              <TabTTSButton tabId="contacts" />
            </div>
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
            <div className="flex justify-end">
              <TabTTSButton tabId="network" />
            </div>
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
            <div className="flex justify-end">
              <TabTTSButton tabId="directory" />
            </div>
            <CommunityDirectory />
          </TabsContent>

          {/* Forum — links to community forum */}
          <TabsContent value="forum" className="space-y-6">
            <div className="flex justify-end">
              <TabTTSButton tabId="forum" />
            </div>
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

          {/* Meeting Scheduler requires Growth tier */}
          <TabsContent value="scheduler" className="space-y-6">
            {!user && !isDemoMode ? (
              <div className="text-center py-12">
                <CalendarClock className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">Sign in to set up your scheduler</h2>
                <p className="text-muted-foreground mb-4">
                  Let others book meetings with you via Zoom or Teams
                </p>
                <Link to="/">
                  <Button size="lg">Sign In</Button>
                </Link>
              </div>
            ) : effectiveGrowthAccess ? (
              <MeetingSchedulerSettings />
            ) : (
              <UpgradePrompt feature="Meeting Scheduler" />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

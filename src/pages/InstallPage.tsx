import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Smartphone, 
  Tablet, 
  Monitor, 
  Download, 
  Share, 
  Plus, 
  MoreVertical,
  CheckCircle2,
  ArrowLeft,
  Apple,
  Chrome,
  Zap,
  Wifi,
  Bell,
  Shield,
  PlayCircle,
  Volume2,
  QrCode
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import fdcLogo from "@/assets/fdc-app-logo.png";
import { motion, AnimatePresence } from "framer-motion";
import { InstallWalkthrough } from "@/components/InstallWalkthrough";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallPage() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [platform, setPlatform] = useState<'ios' | 'android' | 'desktop' | 'unknown'>('unknown');
  const [showWalkthrough, setShowWalkthrough] = useState<'ios' | 'android' | null>(null);

  useEffect(() => {
    // Detect platform
    const userAgent = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(userAgent)) {
      setPlatform('ios');
    } else if (/android/.test(userAgent)) {
      setPlatform('android');
    } else {
      setPlatform('desktop');
    }

    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    // Listen for install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  };

  const features = [
    { icon: Zap, title: "Lightning Fast", description: "Instant loading with offline support" },
    { icon: Wifi, title: "Works Offline", description: "Access your data without internet" },
    { icon: Bell, title: "Push Notifications", description: "Stay updated on compliance deadlines" },
    { icon: Shield, title: "Secure & Private", description: "Your data stays on your device" },
  ];

  const appUrl = "https://dodd-compliance-compass.lovable.app/install";
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary/95 to-primary/90">
      {/* Header */}
      <header className="p-4">
        <Link to="/" className="inline-flex items-center gap-2 text-primary-foreground/70 hover:text-primary-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </header>

      <main className="container px-4 py-8 max-w-4xl mx-auto">
        {/* Hero */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <img 
            src={fdcLogo} 
            alt="Focused Driven Compliance" 
            className="h-24 w-auto mx-auto mb-6"
          />
          <h1 className="text-3xl md:text-4xl font-display font-bold text-primary-foreground mb-4">
            Install the App
          </h1>
          <p className="text-lg text-primary-foreground/80 max-w-xl mx-auto">
            Get the full experience with our installable app. Access compliance tools instantly from your home screen.
          </p>
          
          {isInstalled && (
            <Badge className="mt-4 bg-green-500/20 text-green-300 border-green-500/30">
              <CheckCircle2 className="h-4 w-4 mr-1" />
              App Installed
            </Badge>
          )}
        </motion.div>

        {/* Install Button (if available) */}
        {deferredPrompt && !isInstalled && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center mb-12"
          >
            <Button 
              size="lg" 
              onClick={handleInstallClick}
              className="bg-accent text-accent-foreground hover:bg-accent/90 text-lg px-8 py-6"
            >
              <Download className="h-5 w-5 mr-2" />
              Install Now
            </Button>
          </motion.div>
        )}

        {/* Features Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
        >
          {features.map((feature, index) => (
            <Card key={index} className="bg-white/10 border-white/20 text-center">
              <CardContent className="pt-6">
                <feature.icon className="h-8 w-8 text-accent mx-auto mb-3" />
                <h3 className="font-semibold text-primary-foreground text-sm mb-1">{feature.title}</h3>
                <p className="text-xs text-primary-foreground/70">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Installation Instructions */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* iOS Instructions */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className={`h-full ${platform === 'ios' ? 'ring-2 ring-accent' : ''}`}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-800 to-black flex items-center justify-center">
                    <Apple className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      iPhone & iPad
                      {platform === 'ios' && (
                        <Badge variant="secondary" className="text-xs">Your Device</Badge>
                      )}
                    </CardTitle>
                    <CardDescription>Safari Browser</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Walkthrough Button */}
                <Button 
                  onClick={() => setShowWalkthrough('ios')}
                  className="w-full gap-2 bg-gradient-to-r from-primary to-primary/80 mb-4"
                >
                  <PlayCircle className="h-5 w-5" />
                  Start Guided Walkthrough
                  <Badge variant="secondary" className="ml-1 bg-white/20 text-white border-0 text-[10px]">
                    <Volume2 className="h-3 w-3 mr-1" />
                    Voice
                  </Badge>
                </Button>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-accent">1</span>
                  </div>
                  <div>
                    <p className="font-medium">Open in Safari</p>
                    <p className="text-sm text-muted-foreground">Make sure you're using Safari browser</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-accent">2</span>
                  </div>
                  <div>
                    <p className="font-medium flex items-center gap-2">
                      Tap the Share button
                      <Share className="h-4 w-4 text-muted-foreground" />
                    </p>
                    <p className="text-sm text-muted-foreground">Located at the bottom of the screen</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-accent">3</span>
                  </div>
                  <div>
                    <p className="font-medium flex items-center gap-2">
                      Tap "Add to Home Screen"
                      <Plus className="h-4 w-4 text-muted-foreground" />
                    </p>
                    <p className="text-sm text-muted-foreground">Scroll down if you don't see it</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  </div>
                  <div>
                    <p className="font-medium">Tap "Add" to confirm</p>
                    <p className="text-sm text-muted-foreground">The app icon will appear on your home screen</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Android Instructions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className={`h-full ${platform === 'android' ? 'ring-2 ring-accent' : ''}`}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center">
                    <Chrome className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      Android
                      {platform === 'android' && (
                        <Badge variant="secondary" className="text-xs">Your Device</Badge>
                      )}
                    </CardTitle>
                    <CardDescription>Chrome Browser</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Walkthrough Button */}
                <Button 
                  onClick={() => setShowWalkthrough('android')}
                  className="w-full gap-2 bg-gradient-to-r from-green-600 to-green-700 mb-4"
                >
                  <PlayCircle className="h-5 w-5" />
                  Start Guided Walkthrough
                  <Badge variant="secondary" className="ml-1 bg-white/20 text-white border-0 text-[10px]">
                    <Volume2 className="h-3 w-3 mr-1" />
                    Voice
                  </Badge>
                </Button>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-accent">1</span>
                  </div>
                  <div>
                    <p className="font-medium">Open in Chrome</p>
                    <p className="text-sm text-muted-foreground">Make sure you're using Chrome browser</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-accent">2</span>
                  </div>
                  <div>
                    <p className="font-medium flex items-center gap-2">
                      Tap the menu button
                      <MoreVertical className="h-4 w-4 text-muted-foreground" />
                    </p>
                    <p className="text-sm text-muted-foreground">Three dots in the top right corner</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-accent">3</span>
                  </div>
                  <div>
                    <p className="font-medium flex items-center gap-2">
                      Tap "Install app" or "Add to Home Screen"
                      <Download className="h-4 w-4 text-muted-foreground" />
                    </p>
                    <p className="text-sm text-muted-foreground">Look for the install option in the menu</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  </div>
                  <div>
                    <p className="font-medium">Tap "Install" to confirm</p>
                    <p className="text-sm text-muted-foreground">The app will be installed automatically</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Desktop Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6"
        >
          <Card className={platform === 'desktop' ? 'ring-2 ring-accent' : ''}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                  <Monitor className="h-7 w-7 text-white" />
                </div>
                <div>
                  <CardTitle className="flex items-center gap-2">
                    Desktop (Windows, Mac, Linux)
                    {platform === 'desktop' && (
                      <Badge variant="secondary" className="text-xs">Your Device</Badge>
                    )}
                  </CardTitle>
                  <CardDescription>Chrome, Edge, or other Chromium browsers</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                    <span className="text-sm font-bold text-accent">1</span>
                  </div>
                  <p className="text-sm">Look for the install icon in the address bar</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                    <span className="text-sm font-bold text-accent">2</span>
                  </div>
                  <p className="text-sm">Click "Install" when prompted</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  </div>
                  <p className="text-sm">App opens in its own window</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* QR Code Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mt-6"
        >
          <Card className="bg-gradient-to-br from-accent/5 to-accent/10 border-accent/20">
            <CardHeader className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <QrCode className="h-5 w-5 text-accent" />
                <CardTitle className="text-lg">Scan to Install</CardTitle>
              </div>
              <CardDescription>
                Scan this QR code with your phone camera to open the install page
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <div className="bg-white p-4 rounded-xl shadow-lg">
                <QRCodeSVG 
                  value={appUrl}
                  size={180}
                  level="H"
                  includeMargin={false}
                  imageSettings={{
                    src: fdcLogo,
                    height: 40,
                    width: 40,
                    excavate: true,
                  }}
                />
              </div>
              <p className="text-sm text-muted-foreground mt-4 text-center max-w-xs">
                Point your phone&apos;s camera at this QR code to quickly access the app on your mobile device
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Device Icons */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex justify-center gap-8 mt-12 text-primary-foreground/50"
        >
          <div className="text-center">
            <Smartphone className="h-8 w-8 mx-auto mb-2" />
            <span className="text-xs">Phone</span>
          </div>
          <div className="text-center">
            <Tablet className="h-8 w-8 mx-auto mb-2" />
            <span className="text-xs">Tablet</span>
          </div>
          <div className="text-center">
            <Monitor className="h-8 w-8 mx-auto mb-2" />
            <span className="text-xs">Desktop</span>
          </div>
        </motion.div>

        {/* Native App Development Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="mt-12"
        >
          <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20">
            <CardHeader className="text-center">
              <Badge className="w-fit mx-auto mb-2 bg-purple-500/20 text-purple-300 border-purple-500/30">
                Coming Q1 2026
              </Badge>
              <CardTitle className="text-xl flex items-center justify-center gap-2">
                <Apple className="h-5 w-5" />
                Native App (iOS & Android)
              </CardTitle>
              <CardDescription>
                True native mobile app with full device capabilities
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-background/50 border">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Apple className="h-4 w-4" />
                    iOS Features
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Face ID / Touch ID authentication</li>
                    <li>• Push notifications</li>
                    <li>• Offline EVV with GPS sync</li>
                    <li>• Apple Watch companion app</li>
                  </ul>
                </div>
                <div className="p-4 rounded-lg bg-background/50 border">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Chrome className="h-4 w-4" />
                    Android Features
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Biometric authentication</li>
                    <li>• Background location tracking</li>
                    <li>• Home screen widgets</li>
                    <li>• NFC time clock support</li>
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-lg border border-dashed border-muted-foreground/30">
                <h4 className="font-semibold mb-3">For Developers: Build Native App</h4>
                <div className="space-y-3 text-sm">
                  <p className="text-muted-foreground">
                    FocusOS uses Capacitor for native builds. To compile your own native app:
                  </p>
                  <div className="bg-muted/50 p-3 rounded font-mono text-xs overflow-x-auto">
                    <div className="text-green-400"># Clone and setup</div>
                    <div>git clone [your-repo]</div>
                    <div>npm install</div>
                    <div className="text-green-400 mt-2"># Add native platforms</div>
                    <div>npx cap add ios</div>
                    <div>npx cap add android</div>
                    <div className="text-green-400 mt-2"># Build and sync</div>
                    <div>npm run build</div>
                    <div>npx cap sync</div>
                    <div className="text-green-400 mt-2"># Open in IDE</div>
                    <div>npx cap open ios   # Requires Xcode on Mac</div>
                    <div>npx cap open android   # Requires Android Studio</div>
                  </div>
                  <p className="text-muted-foreground text-xs">
                    <strong>Note:</strong> iOS builds require a Mac with Xcode. Android builds require Android Studio.
                  </p>
                </div>
              </div>

              <div className="text-center pt-2">
                <Button variant="outline" size="sm" asChild>
                  <a href="https://capacitorjs.com/docs" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2">
                    <PlayCircle className="h-4 w-4" />
                    Read Capacitor Docs
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="p-6 text-center">
        <p className="text-sm text-primary-foreground/50">
          © {new Date().getFullYear()} FocusOS
        </p>
      </footer>

      {/* Walkthrough Modal */}
      <AnimatePresence>
        {showWalkthrough && (
          <InstallWalkthrough
            platform={showWalkthrough}
            onClose={() => setShowWalkthrough(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

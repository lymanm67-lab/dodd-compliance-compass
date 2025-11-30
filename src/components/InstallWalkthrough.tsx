import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Volume2, 
  VolumeX, 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight, 
  X,
  Share,
  Plus,
  MoreVertical,
  Download,
  CheckCircle2,
  Smartphone,
  RotateCcw,
  Apple,
  Chrome
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface WalkthroughStep {
  id: string;
  title: string;
  description: string;
  voiceText: string;
  icon: React.ElementType;
  illustration: React.ReactNode;
  tip?: string;
}

const iosSteps: WalkthroughStep[] = [
  {
    id: "ios-1",
    title: "Open Safari Browser",
    description: "Make sure you're viewing this page in Safari, not Chrome or another browser.",
    voiceText: "Step 1: Make sure you're using Safari browser on your iPhone or iPad. The app can only be installed from Safari. If you're using Chrome or another browser, please open this page in Safari first.",
    icon: Apple,
    illustration: (
      <div className="relative w-48 h-80 mx-auto bg-gradient-to-b from-gray-800 to-gray-900 rounded-[2.5rem] p-2 shadow-2xl">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-b-2xl" />
        <div className="w-full h-full bg-white rounded-[2rem] flex flex-col overflow-hidden">
          <div className="h-8 bg-gray-100 flex items-center justify-center border-b">
            <div className="flex items-center gap-1 text-[10px] text-gray-600">
              <span className="px-2 py-0.5 bg-white rounded text-gray-800 font-medium">Safari</span>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
            <div className="text-center">
              <Apple className="h-12 w-12 text-primary mx-auto mb-2" />
              <p className="text-xs font-medium text-primary">Open in Safari</p>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "ios-2",
    title: "Tap the Share Button",
    description: "Look for the share icon at the bottom of the screen (square with an arrow pointing up).",
    voiceText: "Step 2: Now look at the bottom of your screen in Safari. You'll see a share button - it looks like a square with an arrow pointing upward. Tap on that share button to open the sharing menu.",
    icon: Share,
    illustration: (
      <div className="relative w-48 h-80 mx-auto bg-gradient-to-b from-gray-800 to-gray-900 rounded-[2.5rem] p-2 shadow-2xl">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-b-2xl" />
        <div className="w-full h-full bg-white rounded-[2rem] flex flex-col overflow-hidden">
          <div className="h-8 bg-gray-100 flex items-center px-3 border-b">
            <div className="w-full h-4 bg-gray-200 rounded-full" />
          </div>
          <div className="flex-1 bg-gradient-to-br from-primary/10 to-primary/5" />
          <div className="h-12 bg-gray-100 flex items-center justify-around border-t">
            <ChevronLeft className="h-5 w-5 text-gray-400" />
            <ChevronRight className="h-5 w-5 text-gray-400" />
            <motion.div 
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="p-2 bg-primary rounded-lg"
            >
              <Share className="h-5 w-5 text-white" />
            </motion.div>
            <div className="h-5 w-5 bg-gray-300 rounded" />
          </div>
        </div>
      </div>
    ),
    tip: "The share button is at the bottom center of your screen",
  },
  {
    id: "ios-3",
    title: "Find 'Add to Home Screen'",
    description: "Scroll down in the share menu and tap 'Add to Home Screen'.",
    voiceText: "Step 3: A menu will pop up from the bottom. Scroll down in this menu until you find 'Add to Home Screen'. It has a plus icon next to it. Tap on 'Add to Home Screen' to continue.",
    icon: Plus,
    illustration: (
      <div className="relative w-48 h-80 mx-auto bg-gradient-to-b from-gray-800 to-gray-900 rounded-[2.5rem] p-2 shadow-2xl">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-b-2xl" />
        <div className="w-full h-full bg-white rounded-[2rem] flex flex-col overflow-hidden">
          <div className="flex-1 bg-gray-100/80" />
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            className="bg-white rounded-t-2xl shadow-lg p-3 space-y-2"
          >
            <div className="w-8 h-1 bg-gray-300 rounded-full mx-auto mb-3" />
            <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                <Share className="h-4 w-4 text-gray-500" />
              </div>
              <span className="text-xs">Copy</span>
            </div>
            <motion.div 
              animate={{ backgroundColor: ["#fff", "#f0fdf4", "#fff"] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="flex items-center gap-3 p-2 rounded-lg border-2 border-primary"
            >
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <Plus className="h-4 w-4 text-primary" />
              </div>
              <span className="text-xs font-medium text-primary">Add to Home Screen</span>
            </motion.div>
            <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                <Download className="h-4 w-4 text-gray-500" />
              </div>
              <span className="text-xs">Save to Files</span>
            </div>
          </motion.div>
        </div>
      </div>
    ),
    tip: "You may need to scroll down to see this option",
  },
  {
    id: "ios-4",
    title: "Tap 'Add' to Confirm",
    description: "Review the app name and tap 'Add' in the top right corner.",
    voiceText: "Step 4: You'll see a preview of the app. The name will be shown along with the icon. In the top right corner, tap 'Add' to confirm and install the app to your home screen.",
    icon: CheckCircle2,
    illustration: (
      <div className="relative w-48 h-80 mx-auto bg-gradient-to-b from-gray-800 to-gray-900 rounded-[2.5rem] p-2 shadow-2xl">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-b-2xl" />
        <div className="w-full h-full bg-white rounded-[2rem] flex flex-col overflow-hidden">
          <div className="h-10 bg-gray-100 flex items-center justify-between px-3 border-b">
            <button className="text-xs text-primary">Cancel</button>
            <span className="text-xs font-semibold">Add to Home Screen</span>
            <motion.button 
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="text-xs text-primary font-bold"
            >
              Add
            </motion.button>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center p-4 bg-gray-50">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-3 shadow-lg">
              <Smartphone className="h-8 w-8 text-white" />
            </div>
            <p className="text-sm font-medium text-center">Compliance Compass</p>
            <p className="text-[10px] text-gray-500 text-center mt-1">dodd-compliance-compass.lovable.app</p>
          </div>
          <div className="p-4 bg-white border-t">
            <p className="text-[10px] text-gray-500 text-center">
              This website will be added to your Home Screen as an app
            </p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "ios-5",
    title: "Installation Complete!",
    description: "The app is now on your home screen. Tap the icon to open it anytime.",
    voiceText: "Congratulations! The app has been installed successfully. You can now find the Compliance Compass app icon on your home screen. Tap it anytime to open the app directly, just like any other app on your phone. Enjoy using the app!",
    icon: CheckCircle2,
    illustration: (
      <div className="relative w-48 h-80 mx-auto bg-gradient-to-b from-gray-800 to-gray-900 rounded-[2.5rem] p-2 shadow-2xl">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-b-2xl" />
        <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 rounded-[2rem] flex flex-col overflow-hidden p-4">
          <div className="grid grid-cols-4 gap-3 mt-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="aspect-square bg-gray-200/60 rounded-2xl" />
            ))}
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: "spring" }}
              className="aspect-square bg-primary rounded-2xl flex items-center justify-center shadow-lg"
            >
              <Smartphone className="h-6 w-6 text-white" />
            </motion.div>
            {[...Array(3)].map((_, i) => (
              <div key={i + 9} className="aspect-square bg-gray-200/60 rounded-2xl" />
            ))}
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mt-auto text-center"
          >
            <CheckCircle2 className="h-10 w-10 text-green-500 mx-auto mb-2" />
            <p className="text-xs font-medium text-green-700">App Installed!</p>
          </motion.div>
        </div>
      </div>
    ),
  },
];

const androidSteps: WalkthroughStep[] = [
  {
    id: "android-1",
    title: "Open Chrome Browser",
    description: "Make sure you're viewing this page in Chrome browser.",
    voiceText: "Step 1: Make sure you're using Chrome browser on your Android device. The app installs best from Chrome. If you're using a different browser, please open this page in Chrome first.",
    icon: Chrome,
    illustration: (
      <div className="relative w-48 h-80 mx-auto bg-gradient-to-b from-gray-800 to-gray-900 rounded-[2rem] p-2 shadow-2xl">
        <div className="w-full h-full bg-white rounded-[1.5rem] flex flex-col overflow-hidden">
          <div className="h-6 bg-gray-800 flex items-center justify-center gap-1">
            <div className="w-2 h-2 rounded-full bg-gray-600" />
          </div>
          <div className="h-10 bg-white flex items-center px-3 border-b gap-2">
            <div className="flex-1 h-6 bg-gray-100 rounded-full px-3 flex items-center">
              <span className="text-[8px] text-gray-400 truncate">dodd-compliance-compass...</span>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100">
            <div className="text-center">
              <Chrome className="h-12 w-12 text-green-600 mx-auto mb-2" />
              <p className="text-xs font-medium text-green-700">Open in Chrome</p>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "android-2",
    title: "Tap the Menu Button",
    description: "Look for the three dots in the top right corner of Chrome.",
    voiceText: "Step 2: Now look at the top right corner of your Chrome browser. You'll see three vertical dots - this is the menu button. Tap on those three dots to open the Chrome menu.",
    icon: MoreVertical,
    illustration: (
      <div className="relative w-48 h-80 mx-auto bg-gradient-to-b from-gray-800 to-gray-900 rounded-[2rem] p-2 shadow-2xl">
        <div className="w-full h-full bg-white rounded-[1.5rem] flex flex-col overflow-hidden">
          <div className="h-6 bg-gray-800 flex items-center justify-center gap-1">
            <div className="w-2 h-2 rounded-full bg-gray-600" />
          </div>
          <div className="h-10 bg-white flex items-center px-3 border-b gap-2">
            <div className="flex-1 h-6 bg-gray-100 rounded-full" />
            <motion.div 
              animate={{ scale: [1, 1.3, 1], backgroundColor: ["#fff", "#dcfce7", "#fff"] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="p-1 rounded-full"
            >
              <MoreVertical className="h-5 w-5 text-gray-700" />
            </motion.div>
          </div>
          <div className="flex-1 bg-gradient-to-br from-primary/5 to-primary/10" />
        </div>
      </div>
    ),
    tip: "The menu is three dots stacked vertically",
  },
  {
    id: "android-3",
    title: "Tap 'Install app' or 'Add to Home Screen'",
    description: "Find the install option in the menu.",
    voiceText: "Step 3: A menu will appear. Look for an option that says 'Install app' or 'Add to Home Screen'. It might have a download icon or a plus icon next to it. Tap on that option to continue.",
    icon: Download,
    illustration: (
      <div className="relative w-48 h-80 mx-auto bg-gradient-to-b from-gray-800 to-gray-900 rounded-[2rem] p-2 shadow-2xl">
        <div className="w-full h-full bg-white rounded-[1.5rem] flex flex-col overflow-hidden">
          <div className="h-6 bg-gray-800" />
          <div className="h-10 bg-white flex items-center px-3 border-b gap-2">
            <div className="flex-1 h-6 bg-gray-100 rounded-full" />
            <MoreVertical className="h-5 w-5 text-gray-700" />
          </div>
          <div className="relative flex-1 bg-gray-50">
            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              className="absolute right-2 top-2 w-40 bg-white rounded-lg shadow-xl border overflow-hidden"
            >
              <div className="p-2 text-[10px] text-gray-600 border-b">New tab</div>
              <div className="p-2 text-[10px] text-gray-600 border-b">New incognito tab</div>
              <div className="p-2 text-[10px] text-gray-600 border-b">Bookmarks</div>
              <motion.div 
                animate={{ backgroundColor: ["#fff", "#dcfce7", "#fff"] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="p-2 text-[10px] text-green-700 font-medium border-b flex items-center gap-2"
              >
                <Download className="h-3 w-3" />
                Install app
              </motion.div>
              <div className="p-2 text-[10px] text-gray-600 border-b">Desktop site</div>
              <div className="p-2 text-[10px] text-gray-600">Settings</div>
            </motion.div>
          </div>
        </div>
      </div>
    ),
    tip: "The option might also appear as a banner at the bottom",
  },
  {
    id: "android-4",
    title: "Tap 'Install' to Confirm",
    description: "A dialog will appear asking you to confirm the installation.",
    voiceText: "Step 4: A dialog box will pop up asking if you want to install the app. You'll see the app name and icon. Tap the 'Install' button to confirm and add the app to your device.",
    icon: CheckCircle2,
    illustration: (
      <div className="relative w-48 h-80 mx-auto bg-gradient-to-b from-gray-800 to-gray-900 rounded-[2rem] p-2 shadow-2xl">
        <div className="w-full h-full bg-white rounded-[1.5rem] flex flex-col overflow-hidden">
          <div className="h-6 bg-gray-800" />
          <div className="flex-1 bg-gray-100/50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-full bg-white rounded-2xl shadow-2xl p-4"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                  <Smartphone className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium">Install app?</p>
                  <p className="text-[10px] text-gray-500">Compliance Compass</p>
                </div>
              </div>
              <p className="text-[10px] text-gray-500 mb-4">
                This site can be installed as an app. It will appear on your home screen.
              </p>
              <div className="flex gap-2">
                <button className="flex-1 py-2 text-xs text-gray-600">Cancel</button>
                <motion.button 
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="flex-1 py-2 text-xs bg-primary text-white rounded-lg font-medium"
                >
                  Install
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "android-5",
    title: "Installation Complete!",
    description: "The app is now on your home screen. Tap the icon to open it anytime.",
    voiceText: "Congratulations! The app has been installed successfully. You can now find the Compliance Compass app icon on your home screen or in your app drawer. Tap it anytime to open the app directly, just like any other app. Enjoy!",
    icon: CheckCircle2,
    illustration: (
      <div className="relative w-48 h-80 mx-auto bg-gradient-to-b from-gray-800 to-gray-900 rounded-[2rem] p-2 shadow-2xl">
        <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 rounded-[1.5rem] flex flex-col overflow-hidden">
          <div className="h-6 bg-gray-800/20" />
          <div className="flex-1 p-4">
            <div className="grid grid-cols-4 gap-3 mt-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="aspect-square bg-white/60 rounded-2xl" />
              ))}
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: "spring" }}
                className="aspect-square bg-primary rounded-2xl flex items-center justify-center shadow-lg"
              >
                <Smartphone className="h-6 w-6 text-white" />
              </motion.div>
              {[...Array(3)].map((_, i) => (
                <div key={i + 9} className="aspect-square bg-white/60 rounded-2xl" />
              ))}
            </div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="mt-auto pt-8 text-center"
            >
              <CheckCircle2 className="h-10 w-10 text-green-500 mx-auto mb-2" />
              <p className="text-xs font-medium text-green-700">App Installed!</p>
            </motion.div>
          </div>
        </div>
      </div>
    ),
  },
];

interface InstallWalkthroughProps {
  platform: 'ios' | 'android';
  onClose: () => void;
}

export function InstallWalkthrough({ platform, onClose }: InstallWalkthroughProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  
  const steps = platform === 'ios' ? iosSteps : androidSteps;
  const step = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  const speak = useCallback((text: string) => {
    if (!window.speechSynthesis) return;
    
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;
    
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(
      (voice) => voice.lang.startsWith("en") && voice.name.includes("Google")
    ) || voices.find((voice) => voice.lang.startsWith("en")) || voices[0];
    
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    
    window.speechSynthesis.speak(utterance);
  }, []);

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  }, []);

  const handleNext = useCallback(() => {
    stopSpeaking();
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  }, [currentStep, steps.length, stopSpeaking]);

  const handlePrev = useCallback(() => {
    stopSpeaking();
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep, stopSpeaking]);

  const handleRestart = useCallback(() => {
    stopSpeaking();
    setCurrentStep(0);
  }, [stopSpeaking]);

  // Auto-play voice when step changes
  useEffect(() => {
    if (autoPlay && step.voiceText) {
      // Small delay to let the animation start
      const timer = setTimeout(() => {
        speak(step.voiceText);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [currentStep, autoPlay, step.voiceText, speak]);

  // Load voices
  useEffect(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-lg"
      >
        <Card className="overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary to-primary/80 p-4 text-white">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-white/20 text-white border-0">
                  {platform === 'ios' ? 'iPhone/iPad' : 'Android'}
                </Badge>
                <span className="text-sm opacity-80">
                  Step {currentStep + 1} of {steps.length}
                </span>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-white hover:bg-white/20"
                onClick={onClose}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <Progress value={progress} className="h-1.5 bg-white/20" />
          </div>

          {/* Content */}
          <CardContent className="p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {/* Illustration */}
                <div className="mb-6">
                  {step.illustration}
                </div>

                {/* Step Info */}
                <div className="text-center mb-6">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <step.icon className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">{step.title}</h3>
                  </div>
                  <p className="text-muted-foreground">{step.description}</p>
                  
                  {step.tip && (
                    <div className="mt-3 p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                      <p className="text-xs text-amber-700 dark:text-amber-300">
                        💡 {step.tip}
                      </p>
                    </div>
                  )}
                </div>

                {/* Voice Controls */}
                <div className="flex items-center justify-center gap-2 mb-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => isPlaying ? stopSpeaking() : speak(step.voiceText)}
                    className="gap-2"
                  >
                    {isPlaying ? (
                      <>
                        <VolumeX className="h-4 w-4" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4" />
                        Listen
                      </>
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAutoPlay(!autoPlay)}
                    className={cn(
                      "gap-2",
                      autoPlay && "text-primary"
                    )}
                  >
                    {autoPlay ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                    Auto-play {autoPlay ? 'On' : 'Off'}
                  </Button>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                onClick={handlePrev}
                disabled={currentStep === 0}
                className="gap-2"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>

              {currentStep === steps.length - 1 ? (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={handleRestart}
                    className="gap-2"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Restart
                  </Button>
                  <Button onClick={onClose} className="gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    Done
                  </Button>
                </div>
              ) : (
                <Button onClick={handleNext} className="gap-2">
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
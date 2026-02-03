import { Link } from "react-router-dom";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Network, 
  QrCode, 
  Users, 
  Zap, 
  Shield, 
  Award,
  ArrowRight,
  CheckCircle,
  Smartphone,
  RefreshCw,
  MapPin,
  Volume2
} from "lucide-react";
import { useState } from "react";
import { speakText, stopSpeaking } from "@/lib/speechUtils";

const TTS_LANDING = `FocusOS Connect transforms how Ohio DD providers network at conferences and events. 
Stop fumbling with paper business cards. Exchange contact information in seconds with QR codes. 
Build your professional network of fellow providers, SSAs, and industry partners. 
Start your free trial today and experience the power of instant professional networking.`;

export default function NetLinkLandingPage() {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleTTSToggle = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      speakText(TTS_LANDING);
      setIsSpeaking(true);
    }
  };

  return (
    <>
      <SEOHead
        title="FocusOS Connect - Professional Networking for Ohio DD Providers | Compliance Compass"
        description="Exchange business cards instantly via QR code at conferences and events. Build your professional network of Ohio DD providers, connect with peers, and grow your agency relationships."
        keywords="networking, QR code, business cards, DD providers, Ohio conferences, OACB, professional networking, FocusOS"
      />

      <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
        {/* Hero Section */}
        <section className="container mx-auto px-4 py-16 md:py-24">
          <div className="text-center max-w-4xl mx-auto">
            <Badge variant="secondary" className="mb-4 text-pink-600 bg-pink-100">
              <Network className="h-3 w-3 mr-1" />
              Professional Networking
            </Badge>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              FocusOS Connect
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground mb-4">
              Exchange Business Cards Instantly at Conferences
            </p>
            
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Stop collecting paper cards that pile up on your desk. Scan a QR code, share your info, 
              and build your professional network of Ohio DD providers—all in seconds.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Link to="/card-swap">
                <Button size="lg" className="gap-2 text-lg px-8">
                  Try FocusOS Connect Free
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Button 
                size="lg" 
                variant="outline" 
                className="gap-2"
                onClick={handleTTSToggle}
              >
                <Volume2 className={`h-5 w-5 ${isSpeaking ? "animate-pulse" : ""}`} />
                {isSpeaking ? "Stop" : "Listen to Overview"}
              </Button>
            </div>

            <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Free QR scanning
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4 text-green-500" />
                No app download needed
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Works offline
              </span>
            </div>
          </div>
        </section>

        {/* Problem Section */}
        <section className="container mx-auto px-4 py-16 bg-muted/50">
          <div className="max-w-4xl mx-auto text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Networking at Conferences is Broken</h2>
            <p className="text-lg text-muted-foreground">
              You attend OACB conferences, provider trainings, and industry events to connect—but then what?
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Card className="border-destructive/20 bg-destructive/5">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  📇 Paper Card Chaos
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Collect 20 business cards at a conference. Lose half. Forget to follow up on the rest. 
                Sound familiar?
              </CardContent>
            </Card>

            <Card className="border-destructive/20 bg-destructive/5">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  ⌨️ Manual Entry Nightmare
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Spend hours typing contacts into your phone. Make typos. Never actually reach out because 
                you can't remember who was who.
              </CardContent>
            </Card>

            <Card className="border-destructive/20 bg-destructive/5">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  🏝️ Isolated Providers
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                No easy way to find and connect with other providers in your region. You're solving the 
                same problems alone.
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Solution Section */}
        <section className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto text-center mb-12">
            <Badge variant="outline" className="mb-4">The FocusOS Connect Solution</Badge>
            <h2 className="text-3xl font-bold mb-4">Professional Networking Made Effortless</h2>
            <p className="text-lg text-muted-foreground">
              One scan. Instant connection. Lasting relationship.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto p-3 rounded-full bg-pink-100 text-pink-600 w-fit mb-2">
                  <QrCode className="h-6 w-6" />
                </div>
                <CardTitle className="text-lg">Digital Business Card</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Create your professional card once. Share it unlimited times via QR code.
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto p-3 rounded-full bg-purple-100 text-purple-600 w-fit mb-2">
                  <Smartphone className="h-6 w-6" />
                </div>
                <CardTitle className="text-lg">Instant Scanning</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Scan any vCard QR code in 2 seconds. Contact saved automatically to your account.
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto p-3 rounded-full bg-indigo-100 text-indigo-600 w-fit mb-2">
                  <RefreshCw className="h-6 w-6" />
                </div>
                <CardTitle className="text-lg">Reciprocal Exchange</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                When you scan someone, they're prompted to share their card back. Two-way networking.
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto p-3 rounded-full bg-blue-100 text-blue-600 w-fit mb-2">
                  <Network className="h-6 w-6" />
                </div>
                <CardTitle className="text-lg">Member Network</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Connect with other Compass users. Find providers in your region. Build your support network.
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Use Cases */}
        <section className="container mx-auto px-4 py-16 bg-muted/50">
          <div className="max-w-4xl mx-auto text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Perfect For Every Event</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center">
              <div className="mx-auto p-4 rounded-full bg-primary/10 w-fit mb-4">
                <Award className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">OACB Conferences</h3>
              <p className="text-muted-foreground text-sm">
                Connect with county board representatives, SSAs, and fellow providers. 
                Build relationships that lead to referrals.
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto p-4 rounded-full bg-primary/10 w-fit mb-4">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Training Events</h3>
              <p className="text-muted-foreground text-sm">
                Meet other providers facing the same challenges. Share solutions and 
                best practices with your new network.
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto p-4 rounded-full bg-primary/10 w-fit mb-4">
                <MapPin className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Regional Meetings</h3>
              <p className="text-muted-foreground text-sm">
                Build a local support network of providers in your county. 
                Collaborate on shared challenges.
              </p>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-4 gap-8 max-w-4xl mx-auto text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">2 sec</div>
              <div className="text-sm text-muted-foreground">To scan a contact</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">10x</div>
              <div className="text-sm text-muted-foreground">More connections</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">0</div>
              <div className="text-sm text-muted-foreground">Paper cards needed</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">100%</div>
              <div className="text-sm text-muted-foreground">Contact accuracy</div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="container mx-auto px-4 py-16 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 rounded-3xl mx-4 mb-16">
          <div className="text-center text-white max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-4">Ready to Network Smarter?</h2>
            <p className="text-lg opacity-90 mb-8">
              Start building your professional network today. QR scanning is free for everyone.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/card-swap">
                <Button size="lg" variant="secondary" className="gap-2 text-lg px-8">
                  Get Started Free
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link to="/pricing">
                <Button size="lg" variant="outline" className="gap-2 bg-white/10 border-white/30 text-white hover:bg-white/20">
                  View Plans
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

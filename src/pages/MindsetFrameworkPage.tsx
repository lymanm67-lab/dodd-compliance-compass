import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  CircleOff, 
  Target, 
  Clock, 
  DollarSign, 
  Users, 
  ShieldOff, 
  Lock,
  Compass,
  Award,
  CheckSquare,
  BookOpen,
  Zap,
  ArrowRight,
  RefreshCw,
  TrendingUp,
  Heart,
  MessageCircle
} from "lucide-react";
import { Link } from "react-router-dom";

const icantItems = [
  {
    letter: "I",
    word: "Inaction",
    phrase: "I will wait and see",
    description: "Hesitating on compliance updates, hoping issues resolve themselves before the next review.",
    doddExample: "Postponing policy updates, delaying staff training, waiting until citations force action.",
    icon: Clock
  },
  {
    letter: "C",
    word: "Cost Focus",
    phrase: "It costs too much",
    description: "Focusing only on expenses rather than the cost of non-compliance.",
    doddExample: "Skipping training investments, understaffing to save money, avoiding system upgrades.",
    icon: DollarSign
  },
  {
    letter: "A",
    word: "Authority Seeking",
    phrase: "I need permission",
    description: "Looking to others for approval instead of making necessary decisions.",
    doddExample: "Waiting for DODD guidance on every issue, not empowering supervisors to act.",
    icon: Users
  },
  {
    letter: "N",
    word: "Not Needed",
    phrase: "We do not need help",
    description: "Minimizing real problems and refusing support until crisis hits.",
    doddExample: "Dismissing consultant recommendations, ignoring warning signs, isolating from peer agencies.",
    icon: ShieldOff
  },
  {
    letter: "T",
    word: "Trust Issues",
    phrase: "We cannot change",
    description: "Believing transformation is impossible, staying stuck in old patterns.",
    doddExample: "Accepting repeat citations as inevitable, resisting new compliance approaches.",
    icon: Lock
  }
];

const iwillItems = [
  {
    letter: "I",
    word: "Intention",
    phrase: "I choose my direction",
    description: "Proactively setting compliance goals and taking ownership of outcomes.",
    doddExample: "Creating a compliance roadmap, setting review-readiness milestones, leading with purpose.",
    icon: Compass
  },
  {
    letter: "W",
    word: "Worthiness",
    phrase: "We are allowed to grow",
    description: "Believing your agency deserves excellence and can achieve it.",
    doddExample: "Investing in staff development, pursuing best practices beyond minimum requirements.",
    icon: Award
  },
  {
    letter: "I",
    word: "Integrity",
    phrase: "Actions align with beliefs",
    description: "Walking the talk—your compliance culture matches your stated values.",
    doddExample: "Following the same standards you expect from staff, transparent documentation.",
    icon: CheckSquare
  },
  {
    letter: "L",
    word: "Learning",
    phrase: "Open to feedback",
    description: "Staying curious, embracing new perspectives and continuous improvement.",
    doddExample: "Welcoming audit findings as growth opportunities, implementing peer feedback.",
    icon: BookOpen
  },
  {
    letter: "L",
    word: "Leverage",
    phrase: "Using strengths wisely",
    description: "Maximizing resources, relationships, and systems for focused impact.",
    doddExample: "Building strong SSA relationships, using technology for efficiency, partnering strategically.",
    icon: Zap
  }
];

export default function MindsetFrameworkPage() {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-accent text-accent-foreground">Leadership Framework</Badge>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
            From <span className="text-destructive">I CAN'T</span> to{" "}
            <span className="text-[hsl(var(--traffic-green))]">I WILL</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A mindset transformation framework for DODD agency leaders who are ready to break 
            free from stuck patterns and build a culture of compliance excellence.
          </p>
        </div>

        {/* The Problem */}
        <Card className="mb-12 bg-destructive/5 border-destructive/20">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center mx-auto mb-4">
              <RefreshCw className="h-8 w-8 text-destructive" />
            </div>
            <CardTitle className="text-2xl text-destructive">The I CAN'T Cycle</CardTitle>
            <CardDescription className="text-base max-w-2xl mx-auto">
              In the I CAN'T cycle, you keep circling the same mountain—facing the same citations, 
              the same staffing struggles, the same compliance gaps year after year.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-5 gap-4">
              {icantItems.map((item, index) => (
                <Card key={index} className="bg-card border-destructive/30 hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-3">
                      <span className="text-2xl font-bold text-destructive">{item.letter}</span>
                    </div>
                    <h3 className="font-bold text-foreground mb-1">{item.word}</h3>
                    <p className="text-sm text-destructive font-medium italic mb-2">"{item.phrase}"</p>
                    <p className="text-xs text-muted-foreground mb-3">{item.description}</p>
                    <div className="bg-destructive/10 rounded-lg p-2">
                      <p className="text-xs text-destructive/80">
                        <strong>DODD Example:</strong> {item.doddExample}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-8 p-6 bg-card rounded-lg border border-destructive/20">
              <CircleOff className="h-8 w-8 text-destructive mx-auto mb-3" />
              <p className="text-muted-foreground italic">
                "Together, these habits keep you circling the same mountain—facing repeat citations, 
                struggling before every review, and never feeling truly ready."
              </p>
            </div>
          </CardContent>
        </Card>

        {/* The Arrow / Transformation */}
        <div className="flex justify-center my-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
              <CircleOff className="h-6 w-6 text-destructive" />
            </div>
            <ArrowRight className="h-8 w-8 text-accent animate-pulse" />
            <div className="w-12 h-12 rounded-full bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-[hsl(var(--traffic-green))]" />
            </div>
          </div>
        </div>

        {/* The Solution */}
        <Card className="mb-12 bg-[hsl(var(--traffic-green))]/5 border-[hsl(var(--traffic-green))]/20">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-full bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center mx-auto mb-4">
              <Target className="h-8 w-8 text-[hsl(var(--traffic-green))]" />
            </div>
            <CardTitle className="text-2xl text-[hsl(var(--traffic-green))]">The I WILL Framework</CardTitle>
            <CardDescription className="text-base max-w-2xl mx-auto">
              In the I WILL framework, every action moves you closer to your goals. You lead with 
              intention, grow through learning, and leverage your strengths for lasting compliance success.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-5 gap-4">
              {iwillItems.map((item, index) => (
                <Card key={index} className="bg-card border-[hsl(var(--traffic-green))]/30 hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-[hsl(var(--traffic-green))]/10 flex items-center justify-center mx-auto mb-3">
                      <span className="text-2xl font-bold text-[hsl(var(--traffic-green))]">{item.letter}</span>
                    </div>
                    <h3 className="font-bold text-foreground mb-1">{item.word}</h3>
                    <p className="text-sm text-[hsl(var(--traffic-green))] font-medium italic mb-2">"{item.phrase}"</p>
                    <p className="text-xs text-muted-foreground mb-3">{item.description}</p>
                    <div className="bg-[hsl(var(--traffic-green))]/10 rounded-lg p-2">
                      <p className="text-xs text-[hsl(var(--traffic-green))]/80">
                        <strong>DODD Action:</strong> {item.doddExample}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-8 p-6 bg-card rounded-lg border border-[hsl(var(--traffic-green))]/20">
              <TrendingUp className="h-8 w-8 text-[hsl(var(--traffic-green))] mx-auto mb-3" />
              <p className="text-muted-foreground italic">
                "When you change your inner script from I CAN'T to I WILL, you change how you show up 
                for your staff, your individuals, and your community."
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Self-Assessment */}
        <Card className="mb-12 bg-gradient-to-br from-primary/5 to-accent/5 border-accent/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-accent" />
              Where Does I CAN'T Show Up in Your Agency?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-foreground mb-3">Ask yourself:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-destructive">•</span>
                    Do I delay compliance tasks hoping they will work themselves out?
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-destructive">•</span>
                    Do I focus more on what training costs than what non-compliance costs?
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-destructive">•</span>
                    Do I wait for DODD to tell me what to do instead of leading proactively?
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-destructive">•</span>
                    Do I dismiss outside help even when patterns repeat?
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-destructive">•</span>
                    Do I believe my agency just cannot change?
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-3">Transform with I WILL:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-[hsl(var(--traffic-green))]">✓</span>
                    I WILL set my compliance direction before review season.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[hsl(var(--traffic-green))]">✓</span>
                    I WILL invest in my team because we are worthy of excellence.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[hsl(var(--traffic-green))]">✓</span>
                    I WILL align my actions with our stated mission and values.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[hsl(var(--traffic-green))]">✓</span>
                    I WILL stay open to feedback and new approaches.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[hsl(var(--traffic-green))]">✓</span>
                    I WILL leverage my strengths and resources strategically.
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Work With Coach Lyman CTA */}
        <Card className="bg-navy text-white border-0 overflow-hidden">
          <CardContent className="p-8 md:p-12">
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="flex-shrink-0">
                <div className="w-24 h-24 rounded-full bg-gold/20 flex items-center justify-center">
                  <MessageCircle className="h-12 w-12 text-gold" />
                </div>
              </div>
              <div className="flex-grow text-center md:text-left">
                <h2 className="font-display text-2xl md:text-3xl font-bold mb-4">
                  Work With Dr. Lyman
                </h2>
                <p className="text-white/80 mb-4">
                  You do not have to stay stuck in the I CAN'T cycle. Dr. Lyman helps leaders, 
                  teams, and agencies notice their patterns, challenge old scripts, and step into 
                  I WILL with support instead of shame.
                </p>
                <p className="text-white/70 text-sm mb-6">
                  Together you will clarify where I CAN'T shows up in your decisions, replace those 
                  excuses with I WILL language and behaviors, and design simple systems so the change 
                  lasts in real life—not just in a workshop.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                  <Button 
                    asChild
                    size="lg"
                    className="bg-gold text-navy hover:bg-gold/90 font-semibold"
                  >
                    <a href="https://focuseddrivencompliance.com" target="_blank" rel="noopener noreferrer">
                      Schedule a Consultation
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                  <Button 
                    asChild
                    variant="outline"
                    size="lg"
                    className="border-white/30 text-white hover:bg-white/10"
                  >
                    <Link to="/">
                      Start Your Compliance Snapshot
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            Ready to take action? Use these tools to shift from I CAN'T to I WILL:
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild className="bg-gold text-navy hover:bg-gold/90">
              <Link to="/mindset/journal">Mindset Journal</Link>
            </Button>
            <Button asChild className="bg-gold text-navy hover:bg-gold/90">
              <Link to="/mindset/worksheet">Printable Worksheet</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/site-prep">Site Prep Checklist</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/training">Training Matrix</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/poc-helper">POC Helper</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/decisions">Decision Support</Link>
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}

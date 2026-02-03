import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { 
  HelpCircle, 
  ArrowRight, 
  ArrowLeft, 
  RotateCcw,
  Home,
  Building2,
  Heart,
  User,
  Building,
  Trophy,
  Sparkles,
  Users,
  Stethoscope,
  Car,
  Sun
} from "lucide-react";
import { cn } from "@/lib/utils";

interface QuizQuestion {
  id: string;
  question: string;
  options: {
    value: string;
    label: string;
    scores: Record<string, number>;
  }[];
}

const questions: QuizQuestion[] = [
  {
    id: "capital",
    question: "How much startup capital do you have available?",
    options: [
      { value: "minimal", label: "Under $5,000", scores: { independent: 3, sharedLiving: 2, agency: 0, groupHome: 0, icf: 0, youthHousing: 0, homeHealth: 0, medTransport: 0, adultDay: 0 } },
      { value: "modest", label: "$5,000 - $25,000", scores: { independent: 2, sharedLiving: 3, agency: 2, groupHome: 0, icf: 0, youthHousing: 0, homeHealth: 2, medTransport: 2, adultDay: 0 } },
      { value: "moderate", label: "$25,000 - $150,000", scores: { independent: 1, sharedLiving: 1, agency: 3, groupHome: 1, icf: 0, youthHousing: 2, homeHealth: 3, medTransport: 3, adultDay: 2 } },
      { value: "significant", label: "$150,000+", scores: { independent: 0, sharedLiving: 0, agency: 2, groupHome: 3, icf: 2, youthHousing: 3, homeHealth: 2, medTransport: 2, adultDay: 3 } },
    ]
  },
  {
    id: "experience",
    question: "What is your experience level with DD or healthcare services?",
    options: [
      { value: "none", label: "New to the field", scores: { independent: 3, sharedLiving: 2, agency: 1, groupHome: 0, icf: 0, youthHousing: 1, homeHealth: 0, medTransport: 2, adultDay: 0 } },
      { value: "some", label: "1-3 years as DSP/CNA", scores: { independent: 2, sharedLiving: 3, agency: 2, groupHome: 1, icf: 0, youthHousing: 2, homeHealth: 2, medTransport: 2, adultDay: 2 } },
      { value: "experienced", label: "3-5 years in DD/Healthcare", scores: { independent: 1, sharedLiving: 2, agency: 3, groupHome: 2, icf: 1, youthHousing: 2, homeHealth: 3, medTransport: 2, adultDay: 3 } },
      { value: "expert", label: "5+ years management/clinical", scores: { independent: 0, sharedLiving: 1, agency: 2, groupHome: 3, icf: 3, youthHousing: 3, homeHealth: 3, medTransport: 1, adultDay: 3 } },
    ]
  },
  {
    id: "scale",
    question: "How many individuals do you want to serve?",
    options: [
      { value: "few", label: "1-2 individuals", scores: { independent: 3, sharedLiving: 3, agency: 0, groupHome: 0, icf: 0, youthHousing: 0, homeHealth: 0, medTransport: 0, adultDay: 0 } },
      { value: "several", label: "3-10 individuals", scores: { independent: 1, sharedLiving: 1, agency: 3, groupHome: 2, icf: 0, youthHousing: 2, homeHealth: 2, medTransport: 2, adultDay: 1 } },
      { value: "many", label: "10-50 individuals", scores: { independent: 0, sharedLiving: 0, agency: 3, groupHome: 3, icf: 2, youthHousing: 3, homeHealth: 3, medTransport: 3, adultDay: 3 } },
      { value: "large", label: "50+ individuals", scores: { independent: 0, sharedLiving: 0, agency: 2, groupHome: 2, icf: 3, youthHousing: 2, homeHealth: 3, medTransport: 3, adultDay: 3 } },
    ]
  },
  {
    id: "time",
    question: "How quickly do you want to start?",
    options: [
      { value: "asap", label: "Within 1-2 months", scores: { independent: 3, sharedLiving: 2, agency: 1, groupHome: 0, icf: 0, youthHousing: 0, homeHealth: 0, medTransport: 2, adultDay: 0 } },
      { value: "soon", label: "2-6 months", scores: { independent: 2, sharedLiving: 3, agency: 2, groupHome: 1, icf: 0, youthHousing: 2, homeHealth: 2, medTransport: 3, adultDay: 2 } },
      { value: "planning", label: "6-12 months", scores: { independent: 1, sharedLiving: 1, agency: 2, groupHome: 3, icf: 1, youthHousing: 3, homeHealth: 3, medTransport: 1, adultDay: 3 } },
      { value: "longterm", label: "1+ year planning", scores: { independent: 0, sharedLiving: 0, agency: 1, groupHome: 2, icf: 3, youthHousing: 2, homeHealth: 2, medTransport: 0, adultDay: 2 } },
    ]
  },
  {
    id: "lifestyle",
    question: "What work-life balance are you looking for?",
    options: [
      { value: "flexible", label: "Flexible, part-time work", scores: { independent: 3, sharedLiving: 1, agency: 1, groupHome: 0, icf: 0, youthHousing: 0, homeHealth: 1, medTransport: 2, adultDay: 0 } },
      { value: "fulltime", label: "Standard full-time", scores: { independent: 2, sharedLiving: 2, agency: 3, groupHome: 1, icf: 1, youthHousing: 2, homeHealth: 3, medTransport: 3, adultDay: 3 } },
      { value: "committed", label: "Very committed, long hours", scores: { independent: 1, sharedLiving: 3, agency: 2, groupHome: 2, icf: 2, youthHousing: 3, homeHealth: 2, medTransport: 2, adultDay: 2 } },
      { value: "allIn", label: "All-in, live-in possible", scores: { independent: 0, sharedLiving: 3, agency: 1, groupHome: 3, icf: 2, youthHousing: 2, homeHealth: 1, medTransport: 0, adultDay: 1 } },
    ]
  },
  {
    id: "housing",
    question: "Do you want to provide residential services?",
    options: [
      { value: "no", label: "No, non-residential/in-home only", scores: { independent: 3, sharedLiving: 0, agency: 3, groupHome: 0, icf: 0, youthHousing: 0, homeHealth: 3, medTransport: 3, adultDay: 3 } },
      { value: "myHome", label: "Yes, in my own home", scores: { independent: 0, sharedLiving: 3, agency: 0, groupHome: 0, icf: 0, youthHousing: 0, homeHealth: 0, medTransport: 0, adultDay: 0 } },
      { value: "separate", label: "Yes, in a separate facility", scores: { independent: 0, sharedLiving: 0, agency: 1, groupHome: 3, icf: 3, youthHousing: 3, homeHealth: 0, medTransport: 0, adultDay: 0 } },
      { value: "maybe", label: "Maybe in the future", scores: { independent: 2, sharedLiving: 2, agency: 2, groupHome: 1, icf: 1, youthHousing: 2, homeHealth: 2, medTransport: 2, adultDay: 2 } },
    ]
  },
  {
    id: "population",
    question: "Which population are you most interested in serving?",
    options: [
      { value: "dd", label: "Adults with developmental disabilities", scores: { independent: 3, sharedLiving: 3, agency: 3, groupHome: 3, icf: 3, youthHousing: 0, homeHealth: 1, medTransport: 2, adultDay: 3 } },
      { value: "youth", label: "Youth aging out of foster care", scores: { independent: 0, sharedLiving: 1, agency: 2, groupHome: 1, icf: 0, youthHousing: 3, homeHealth: 0, medTransport: 1, adultDay: 1 } },
      { value: "aging", label: "Seniors/Aging population", scores: { independent: 1, sharedLiving: 1, agency: 2, groupHome: 1, icf: 1, youthHousing: 0, homeHealth: 3, medTransport: 3, adultDay: 2 } },
      { value: "multiple", label: "Multiple populations", scores: { independent: 1, sharedLiving: 1, agency: 3, groupHome: 2, icf: 2, youthHousing: 2, homeHealth: 3, medTransport: 3, adultDay: 3 } },
    ]
  },
  {
    id: "clinical",
    question: "Do you have clinical/nursing credentials or want to offer skilled services?",
    options: [
      { value: "no", label: "No clinical background", scores: { independent: 3, sharedLiving: 3, agency: 2, groupHome: 2, icf: 0, youthHousing: 3, homeHealth: 0, medTransport: 3, adultDay: 2 } },
      { value: "cna", label: "CNA/STNA certified", scores: { independent: 2, sharedLiving: 2, agency: 3, groupHome: 2, icf: 1, youthHousing: 2, homeHealth: 2, medTransport: 2, adultDay: 2 } },
      { value: "nurse", label: "RN/LPN licensed", scores: { independent: 1, sharedLiving: 1, agency: 2, groupHome: 2, icf: 3, youthHousing: 1, homeHealth: 3, medTransport: 1, adultDay: 3 } },
      { value: "hire", label: "Plan to hire clinical staff", scores: { independent: 0, sharedLiving: 0, agency: 3, groupHome: 2, icf: 3, youthHousing: 1, homeHealth: 3, medTransport: 0, adultDay: 3 } },
    ]
  },
  {
    id: "serviceType",
    question: "What type of service delivery interests you most?",
    options: [
      { value: "direct", label: "Direct personal care and support", scores: { independent: 3, sharedLiving: 3, agency: 2, groupHome: 2, icf: 2, youthHousing: 2, homeHealth: 3, medTransport: 0, adultDay: 2 } },
      { value: "transportation", label: "Transportation and mobility services", scores: { independent: 0, sharedLiving: 0, agency: 1, groupHome: 0, icf: 0, youthHousing: 0, homeHealth: 0, medTransport: 3, adultDay: 0 } },
      { value: "programming", label: "Day programming and activities", scores: { independent: 0, sharedLiving: 0, agency: 2, groupHome: 1, icf: 1, youthHousing: 1, homeHealth: 0, medTransport: 0, adultDay: 3 } },
      { value: "variety", label: "Variety of service types", scores: { independent: 1, sharedLiving: 1, agency: 3, groupHome: 2, icf: 2, youthHousing: 2, homeHealth: 2, medTransport: 1, adultDay: 2 } },
    ]
  },
];

const providerResults = {
  independent: {
    name: "Independent Provider",
    icon: User,
    color: "bg-[hsl(280,65%,60%)]",
    description: "Perfect for starting small with minimal investment. You'll provide direct services one-on-one with flexibility and personal relationships.",
    startupCost: "$500 - $2,000",
    timeToStart: "1-2 months",
    bestFor: "Testing the field, flexibility seekers, relationship-focused caregivers"
  },
  sharedLiving: {
    name: "Shared Living",
    icon: Heart,
    color: "bg-[hsl(24,95%,53%)]",
    description: "Ideal for those who want to provide family-style care in their own home. Low overhead with meaningful daily impact.",
    startupCost: "$5,000 - $20,000",
    timeToStart: "2-4 months",
    bestFor: "Home-based care, family-like environment, caregivers with available space"
  },
  agency: {
    name: "Agency Provider",
    icon: Building,
    color: "bg-[hsl(340,75%,55%)]",
    description: "Great for building a scalable business with employees. Offers diverse services and professional infrastructure.",
    startupCost: "$25,000 - $100,000+",
    timeToStart: "3-6 months",
    bestFor: "Entrepreneurs, business builders, those wanting to employ others"
  },
  groupHome: {
    name: "Group Home",
    icon: Home,
    color: "bg-[hsl(221,83%,53%)]",
    description: "For those ready to make a significant investment in residential care. Predictable revenue with 24/7 staffing.",
    startupCost: "$150,000 - $500,000+",
    timeToStart: "6-12 months",
    bestFor: "Experienced operators, capital-ready investors, residential care specialists"
  },
  icf: {
    name: "Intermediate Care Facility (ICF)",
    icon: Building2,
    color: "bg-[hsl(142,71%,45%)]",
    description: "Highest level of care for individuals with intensive needs. Requires significant capital and expertise.",
    startupCost: "$500,000 - $2,000,000+",
    timeToStart: "12-24 months",
    bestFor: "Healthcare professionals, institutional care specialists, large-scale operators"
  },
  youthHousing: {
    name: "Youth Housing Programs",
    icon: Users,
    color: "bg-[hsl(174,72%,40%)]",
    description: "Serve young adults aging out of foster care through transitional housing and independent living programs like Bridges and ILOH.",
    startupCost: "$141,000 - $314,000",
    timeToStart: "4-8 months",
    bestFor: "Those passionate about youth development, PCSA connections, transitional support specialists"
  },
  homeHealth: {
    name: "Home Health & Home Care",
    icon: Stethoscope,
    color: "bg-[hsl(350,80%,50%)]",
    description: "Deliver healthcare and personal care services in individuals' homes. Contract with MCOs like Buckeye for HCBS services.",
    startupCost: "$15,000 - $200,000",
    timeToStart: "4-8 months",
    bestFor: "Nurses, clinical professionals, those wanting MCO contracts and multi-payer revenue streams"
  },
  medTransport: {
    name: "Medical Transportation",
    icon: Car,
    color: "bg-[hsl(200,80%,45%)]",
    description: "Provide Non-Emergency Medical Transportation (NEMT) services to Medicaid members needing rides to appointments and day programs.",
    startupCost: "$25,000 - $75,000",
    timeToStart: "2-4 months",
    bestFor: "Drivers, logistics-minded entrepreneurs, those wanting recurring route contracts"
  },
  adultDay: {
    name: "Adult Day Services",
    icon: Sun,
    color: "bg-[hsl(270,60%,55%)]",
    description: "Operate community-based day programs providing supervision, activities, and skill building for adults with disabilities.",
    startupCost: "$75,000 - $200,000",
    timeToStart: "4-8 months",
    bestFor: "Activity coordinators, program developers, those wanting daytime-only operations"
  }
};

export function ProviderTypeQuiz() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const calculateResults = () => {
    const scores: Record<string, number> = {
      independent: 0,
      sharedLiving: 0,
      agency: 0,
      groupHome: 0,
      icf: 0,
      youthHousing: 0,
      homeHealth: 0,
      medTransport: 0,
      adultDay: 0
    };

    questions.forEach(question => {
      const answer = answers[question.id];
      if (answer) {
        const option = question.options.find(o => o.value === answer);
        if (option) {
          Object.entries(option.scores).forEach(([provider, score]) => {
            scores[provider] += score;
          });
        }
      }
    });

    return Object.entries(scores)
      .sort(([, a], [, b]) => b - a)
      .map(([provider, score]) => ({ provider, score }));
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setShowResults(false);
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const currentQ = questions[currentQuestion];
  const canProceed = answers[currentQ?.id];

  if (showResults) {
    const results = calculateResults();
    const topResult = providerResults[results[0].provider as keyof typeof providerResults];
    const TopIcon = topResult.icon;

    return (
      <Card className="border-primary/20">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Trophy className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Your Recommended Provider Type</CardTitle>
          <CardDescription>Based on your responses, here's the best fit for you</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Top Result */}
          <div className={cn("p-6 rounded-xl border-2", "bg-gradient-to-br from-primary/5 to-accent/5 border-primary/30")}>
            <div className="flex items-center gap-4 mb-4">
              <div className={cn("w-14 h-14 rounded-xl flex items-center justify-center text-white", topResult.color)}>
                <TopIcon className="h-7 w-7" />
              </div>
              <div>
                <Badge className="mb-1 bg-primary/10 text-primary border-primary/30">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Best Match
                </Badge>
                <h3 className="text-xl font-bold">{topResult.name}</h3>
              </div>
            </div>
            <p className="text-muted-foreground mb-4">{topResult.description}</p>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 rounded-lg bg-background">
                <div className="text-xs text-muted-foreground">Startup Cost</div>
                <div className="font-semibold text-sm">{topResult.startupCost}</div>
              </div>
              <div className="p-3 rounded-lg bg-background">
                <div className="text-xs text-muted-foreground">Time to Start</div>
                <div className="font-semibold text-sm">{topResult.timeToStart}</div>
              </div>
              <div className="p-3 rounded-lg bg-background">
                <div className="text-xs text-muted-foreground">Best For</div>
                <div className="font-semibold text-sm truncate">{topResult.bestFor.split(',')[0]}</div>
              </div>
            </div>
          </div>

          {/* Other Options */}
          <div>
            <h4 className="font-medium mb-3">Other Options to Consider</h4>
            <div className="space-y-2">
              {results.slice(1, 4).map(({ provider, score }, index) => {
                const result = providerResults[provider as keyof typeof providerResults];
                const Icon = result.icon;
                const maxScore = results[0].score;
                const percentage = Math.round((score / maxScore) * 100);

                return (
                  <div key={provider} className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30">
                    <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center text-white", result.color)}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm">{result.name}</span>
                        <span className="text-xs text-muted-foreground">{percentage}% match</span>
                      </div>
                      <Progress value={percentage} className="h-1 mt-1" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3">
            <Button onClick={resetQuiz} variant="outline" className="flex-1 gap-2">
              <RotateCcw className="h-4 w-4" />
              Retake Quiz
            </Button>
            <Button 
              onClick={() => {
                const providerId = results[0].provider === "groupHome" ? "group-home" : 
                                   results[0].provider === "sharedLiving" ? "shared-living" :
                                   results[0].provider === "icf" ? "icf" :
                                   results[0].provider === "independent" ? "independent-provider" :
                                   results[0].provider === "agency" ? "agency-provider" :
                                   results[0].provider === "medTransport" ? "medical-transportation" :
                                   results[0].provider === "adultDay" ? "adult-day-services" : "group-home";
                const element = document.getElementById(providerId);
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  // Trigger accordion expansion by clicking on it
                  const trigger = element.querySelector('[data-state]');
                  if (trigger && (trigger as HTMLElement).getAttribute('data-state') === 'closed') {
                    (trigger as HTMLElement).click();
                  }
                }
              }}
              className="flex-1 gap-2"
            >
              Learn More
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <HelpCircle className="h-5 w-5 text-primary" />
          <Badge variant="secondary">Quiz</Badge>
        </div>
        <CardTitle>Which Provider Type is Right for You?</CardTitle>
        <CardDescription>
          Answer {questions.length} quick questions to find your best match
        </CardDescription>
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span>Question {currentQuestion + 1} of {questions.length}</span>
            <span className="text-muted-foreground">{Math.round(progress)}% complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-4">{currentQ.question}</h3>
          <RadioGroup 
            value={answers[currentQ.id] || ""} 
            onValueChange={(v) => handleAnswer(currentQ.id, v)}
            className="space-y-3"
          >
            {currentQ.options.map((option) => (
              <div 
                key={option.value}
                className={cn(
                  "flex items-center space-x-3 p-4 rounded-lg border cursor-pointer transition-all",
                  answers[currentQ.id] === option.value 
                    ? "border-primary bg-primary/5" 
                    : "border-border hover:border-primary/50"
                )}
                onClick={() => handleAnswer(currentQ.id, option.value)}
              >
                <RadioGroupItem value={option.value} id={option.value} />
                <Label htmlFor={option.value} className="flex-1 cursor-pointer">
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={() => setCurrentQuestion(prev => prev - 1)}
            disabled={currentQuestion === 0}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          {currentQuestion < questions.length - 1 ? (
            <Button 
              onClick={() => setCurrentQuestion(prev => prev + 1)}
              disabled={!canProceed}
              className="flex-1 gap-2"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button 
              onClick={() => setShowResults(true)}
              disabled={!canProceed}
              className="flex-1 gap-2"
            >
              See Results
              <Trophy className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

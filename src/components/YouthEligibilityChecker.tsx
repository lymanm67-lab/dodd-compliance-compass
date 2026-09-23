import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  GraduationCap,
  Home,
  Heart,
  Users,
  FileText,
  ExternalLink
} from "lucide-react";

interface Question {
  id: string;
  question: string;
  options: { value: string; label: string }[];
}

interface ProgramResult {
  program: string;
  eligible: boolean;
  score: number;
  reasons: string[];
}

const ELIGIBILITY_QUESTIONS: Question[] = [
  {
    id: "age",
    question: "How old is the young person?",
    options: [
      { value: "under_16", label: "Under 16 years old" },
      { value: "16_17", label: "16-17 years old" },
      { value: "18_21", label: "18-21 years old" },
      { value: "22_24", label: "22-24 years old" },
      { value: "over_24", label: "Over 24 years old" }
    ]
  },
  {
    id: "foster_care",
    question: "Has the young person been in foster care?",
    options: [
      { value: "current", label: "Currently in foster care" },
      { value: "aged_out", label: "Aged out of foster care at 18+" },
      { value: "former", label: "Was in foster care before age 18" },
      { value: "kinship", label: "Was in kinship/relative care" },
      { value: "never", label: "Never in foster care" }
    ]
  },
  {
    id: "housing_status",
    question: "What is their current housing situation?",
    options: [
      { value: "stable", label: "Stable housing with family/guardian" },
      { value: "transitional", label: "Transitional or temporary housing" },
      { value: "at_risk", label: "At risk of homelessness" },
      { value: "homeless", label: "Currently homeless" },
      { value: "independent", label: "Living independently" }
    ]
  },
  {
    id: "disability",
    question: "Does the young person have a documented disability?",
    options: [
      { value: "dd", label: "Yes - Developmental Disability (DD)" },
      { value: "mental_health", label: "Yes - Mental health condition" },
      { value: "physical", label: "Yes - Physical disability" },
      { value: "multiple", label: "Yes - Multiple disabilities" },
      { value: "none", label: "No documented disability" }
    ]
  },
  {
    id: "employment_education",
    question: "What is their employment or education status?",
    options: [
      { value: "student", label: "Currently in school/college" },
      { value: "employed", label: "Currently employed" },
      { value: "both", label: "Both working and in school" },
      { value: "seeking", label: "Seeking employment or education" },
      { value: "neither", label: "Not currently employed or in school" }
    ]
  },
  {
    id: "support_level",
    question: "What level of supervision/support do they need?",
    options: [
      { value: "minimal", label: "Minimal - can live mostly independently" },
      { value: "moderate", label: "Moderate - needs some daily support" },
      { value: "significant", label: "Significant - needs substantial support" },
      { value: "24_7", label: "24/7 supervision required" }
    ]
  }
];

const PROGRAMS = {
  bridges: {
    name: "Bridges Program",
    agency: "ODJFS",
    description: "Housing and support for youth 18-21 aging out of foster care",
    url: "https://jfs.ohio.gov/bridges",
    color: "bg-blue-500"
  },
  iloh: {
    name: "Independent Living Ohio (ILOH)",
    agency: "ODJFS",
    description: "Life skills and education support for foster youth 16-21",
    url: "https://jfs.ohio.gov/ofc/ILOH.stm",
    color: "bg-green-500"
  },
  ohtf: {
    name: "Ohio Housing Trust Fund",
    agency: "OHFA",
    description: "Housing assistance for homeless/at-risk youth 18-24",
    url: "https://ohiohome.org",
    color: "bg-purple-500"
  },
  passport: {
    name: "PASSPORT (Youth with DD)",
    agency: "DODD/ODA",
    description: "Services for youth 18-21 with DD aging out of care",
    url: "https://dodd.ohio.gov",
    color: "bg-amber-500"
  },
  dodd_residential: {
    name: "DODD Residential Services",
    agency: "DODD",
    description: "Group home or supported living for adults with DD",
    url: "https://dodd.ohio.gov/providers",
    color: "bg-primary"
  }
};

export function YouthEligibilityChecker() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<ProgramResult[]>([]);

  const handleAnswer = (value: string) => {
    setAnswers(prev => ({
      ...prev,
      [ELIGIBILITY_QUESTIONS[currentQuestion].id]: value
    }));
  };

  const calculateEligibility = (): ProgramResult[] => {
    const programResults: ProgramResult[] = [];

    // Bridges Program
    const bridgesResult: ProgramResult = {
      program: "bridges",
      eligible: false,
      score: 0,
      reasons: []
    };
    
    if (answers.age === "18_21") {
      bridgesResult.score += 30;
      bridgesResult.reasons.push("✓ Age 18-21 (required)");
    } else {
      bridgesResult.reasons.push("✗ Must be age 18-21");
    }
    
    if (answers.foster_care === "aged_out" || answers.foster_care === "current") {
      bridgesResult.score += 40;
      bridgesResult.reasons.push("✓ Foster care history (required)");
    } else {
      bridgesResult.reasons.push("✗ Must have been in foster care on/after 18th birthday");
    }
    
    if (["student", "employed", "both"].includes(answers.employment_education) || 
        ["dd", "mental_health", "physical", "multiple"].includes(answers.disability)) {
      bridgesResult.score += 30;
      bridgesResult.reasons.push("✓ In school, employed, or has disability");
    } else {
      bridgesResult.reasons.push("✗ Must be in school, employed, or have documented disability");
    }
    
    bridgesResult.eligible = bridgesResult.score >= 70;
    programResults.push(bridgesResult);

    // ILOH
    const ilohResult: ProgramResult = {
      program: "iloh",
      eligible: false,
      score: 0,
      reasons: []
    };
    
    if (["16_17", "18_21"].includes(answers.age)) {
      ilohResult.score += 40;
      ilohResult.reasons.push("✓ Age 16-21 (required)");
    } else {
      ilohResult.reasons.push("✗ Must be age 16-21");
    }
    
    if (["current", "aged_out", "former"].includes(answers.foster_care)) {
      ilohResult.score += 40;
      ilohResult.reasons.push("✓ Current or former foster youth");
    } else {
      ilohResult.reasons.push("✗ Must be current or former foster youth");
    }
    
    if (answers.support_level === "minimal" || answers.support_level === "moderate") {
      ilohResult.score += 20;
      ilohResult.reasons.push("✓ Appropriate support level for IL");
    }
    
    ilohResult.eligible = ilohResult.score >= 60;
    programResults.push(ilohResult);

    // OHTF
    const ohtfResult: ProgramResult = {
      program: "ohtf",
      eligible: false,
      score: 0,
      reasons: []
    };
    
    if (["18_21", "22_24"].includes(answers.age)) {
      ohtfResult.score += 40;
      ohtfResult.reasons.push("✓ Age 18-24 (required)");
    } else {
      ohtfResult.reasons.push("✗ Must be age 18-24");
    }
    
    if (["at_risk", "homeless", "transitional"].includes(answers.housing_status)) {
      ohtfResult.score += 40;
      ohtfResult.reasons.push("✓ Homeless or at-risk of homelessness");
    } else {
      ohtfResult.reasons.push("✗ Must be homeless or at-risk");
    }
    
    if (["aged_out", "former"].includes(answers.foster_care)) {
      ohtfResult.score += 20;
      ohtfResult.reasons.push("✓ Former foster youth (prioritized)");
    }
    
    ohtfResult.eligible = ohtfResult.score >= 60;
    programResults.push(ohtfResult);

    // PASSPORT
    const passportResult: ProgramResult = {
      program: "passport",
      eligible: false,
      score: 0,
      reasons: []
    };
    
    if (answers.age === "18_21") {
      passportResult.score += 30;
      passportResult.reasons.push("✓ Age 18-21 (required)");
    } else {
      passportResult.reasons.push("✗ Must be age 18-21");
    }
    
    if (answers.disability === "dd" || answers.disability === "multiple") {
      passportResult.score += 40;
      passportResult.reasons.push("✓ Has developmental disability (required)");
    } else {
      passportResult.reasons.push("✗ Must have documented DD");
    }
    
    if (["aged_out", "former", "kinship"].includes(answers.foster_care)) {
      passportResult.score += 30;
      passportResult.reasons.push("✓ Former foster/kinship care");
    } else {
      passportResult.reasons.push("✗ Should be former foster care or kinship");
    }
    
    passportResult.eligible = passportResult.score >= 70;
    programResults.push(passportResult);

    // DODD Residential
    const doddResult: ProgramResult = {
      program: "dodd_residential",
      eligible: false,
      score: 0,
      reasons: []
    };
    
    if (["18_21", "22_24", "over_24"].includes(answers.age)) {
      doddResult.score += 25;
      doddResult.reasons.push("✓ Age 18+ (required)");
    } else {
      doddResult.reasons.push("✗ Must be 18 or older");
    }
    
    if (answers.disability === "dd" || answers.disability === "multiple") {
      doddResult.score += 50;
      doddResult.reasons.push("✓ Has developmental disability (required)");
    } else {
      doddResult.reasons.push("✗ Must have documented DD");
    }
    
    if (["moderate", "significant", "24_7"].includes(answers.support_level)) {
      doddResult.score += 25;
      doddResult.reasons.push("✓ Needs ongoing support");
    }
    
    doddResult.eligible = doddResult.score >= 50;
    programResults.push(doddResult);

    return programResults.sort((a, b) => b.score - a.score);
  };

  const handleNext = () => {
    if (currentQuestion < ELIGIBILITY_QUESTIONS.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      const results = calculateEligibility();
      setResults(results);
      setShowResults(true);
    }
  };

  const handleBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleReset = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setShowResults(false);
    setResults([]);
  };

  const progress = ((currentQuestion + 1) / ELIGIBILITY_QUESTIONS.length) * 100;
  const currentQ = ELIGIBILITY_QUESTIONS[currentQuestion];
  const currentAnswer = answers[currentQ?.id];

  if (showResults) {
    const eligiblePrograms = results.filter(r => r.eligible);
    const ineligiblePrograms = results.filter(r => !r.eligible);

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader className="text-center">
            <Badge className="w-fit mx-auto mb-2 bg-primary/10 text-primary">
              <GraduationCap className="h-3 w-3 mr-1" />
              Eligibility Results
            </Badge>
            <CardTitle>Program Eligibility Assessment</CardTitle>
            <CardDescription>
              Based on your answers, here are the programs this youth may qualify for
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {eligiblePrograms.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-lg flex items-center gap-2 text-[hsl(var(--traffic-green))]">
                  <CheckCircle2 className="h-5 w-5" />
                  Likely Eligible ({eligiblePrograms.length})
                </h3>
                {eligiblePrograms.map(result => {
                  const program = PROGRAMS[result.program as keyof typeof PROGRAMS];
                  return (
                    <Card key={result.program} className="border-[hsl(var(--traffic-green))]/30 bg-[hsl(var(--traffic-green))]/5">
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge className={`${program.color} text-white`}>
                                {program.agency}
                              </Badge>
                              <span className="font-semibold">{program.name}</span>
                            </div>
                            <p className="text-sm text-foreground mb-3">{program.description}</p>
                            <div className="space-y-1">
                              {result.reasons.map((reason, i) => (
                                <p key={i} className="text-xs">{reason}</p>
                              ))}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-2xl font-bold text-[hsl(var(--traffic-green))]">
                              {result.score}%
                            </div>
                            <p className="text-xs text-muted-foreground">Match</p>
                            <Button size="sm" variant="outline" className="mt-2" asChild>
                              <a href={program.url} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-3 w-3 mr-1" />
                                Learn more about {program.name}
                              </a>
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}

            {ineligiblePrograms.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-lg flex items-center gap-2 text-muted-foreground">
                  <AlertCircle className="h-5 w-5" />
                  May Not Qualify ({ineligiblePrograms.length})
                </h3>
                {ineligiblePrograms.map(result => {
                  const program = PROGRAMS[result.program as keyof typeof PROGRAMS];
                  return (
                    <Card key={result.program} className="border-muted bg-muted/30">
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline">{program.agency}</Badge>
                              <span className="font-semibold text-muted-foreground">{program.name}</span>
                            </div>
                            <div className="space-y-1">
                              {result.reasons.filter(r => r.startsWith("✗")).map((reason, i) => (
                                <p key={i} className="text-xs text-muted-foreground">{reason}</p>
                              ))}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-xl font-bold text-muted-foreground">
                              {result.score}%
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}

            <div className="flex justify-center pt-4">
              <Button onClick={handleReset} variant="outline" className="gap-2">
                <RotateCcw className="h-4 w-4" />
                Start New Assessment
              </Button>
            </div>

            <Card className="bg-amber-500/10 border-amber-500/30">
              <CardContent className="pt-4">
                <p className="text-sm text-center">
                  <AlertCircle className="h-4 w-4 inline mr-1" />
                  <strong>Note:</strong> This is a preliminary screening tool. Final eligibility is determined by 
                  each program's intake process. Contact the relevant agency for official determination.
                </p>
              </CardContent>
            </Card>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <Badge className="w-fit mb-2 bg-primary/10 text-primary">
          <GraduationCap className="h-3 w-3 mr-1" />
          Eligibility Screener
        </Badge>
        <CardTitle>Youth Housing Eligibility Checker</CardTitle>
        <CardDescription>
          Answer a few questions to find out which Ohio youth housing programs this young person may qualify for.
        </CardDescription>
        <Progress value={progress} className="mt-4" />
        <p className="text-xs text-muted-foreground mt-2">
          Question {currentQuestion + 1} of {ELIGIBILITY_QUESTIONS.length}
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-medium">{currentQ.question}</h3>
          <RadioGroup 
            value={currentAnswer} 
            onValueChange={handleAnswer}
            className="space-y-3"
          >
            {currentQ.options.map(option => (
              <div 
                key={option.value} 
                className={`flex items-center space-x-3 p-4 rounded-lg border transition-all cursor-pointer ${
                  currentAnswer === option.value 
                    ? "border-primary bg-primary/5" 
                    : "border-border hover:border-primary/50"
                }`}
                onClick={() => handleAnswer(option.value)}
              >
                <RadioGroupItem value={option.value} id={option.value} />
                <Label htmlFor={option.value} className="cursor-pointer flex-1">
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div className="flex justify-between pt-4">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentQuestion === 0}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <Button
            onClick={handleNext}
            disabled={!currentAnswer}
            className="gap-2"
          >
            {currentQuestion === ELIGIBILITY_QUESTIONS.length - 1 ? "See Results" : "Next"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

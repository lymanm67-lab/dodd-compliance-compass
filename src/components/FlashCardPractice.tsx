import { useState, useEffect, useCallback, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ChevronLeft, 
  ChevronRight, 
  RotateCcw, 
  CheckCircle2, 
  XCircle,
  Lightbulb,
  MessageSquare,
  Shuffle,
  Eye,
  EyeOff,
  Trophy,
  Sparkles,
  Clock,
  Target,
  Award,
  BookOpen,
  AlertTriangle,
  TrendingUp,
  Play,
  Timer
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface FlashCard {
  id: string;
  question: string;
  answer: string;
  tips?: string[];
  category: string;
}

const flashCards: FlashCard[] = [
  // Surveyor Questions
  { id: "q1", question: "Walk me through a typical day here.", answer: "Describe daily routines focusing on person-centered care, individual choices, and community integration activities. Mention specific preferences of individuals and how they participate in decisions.", tips: ["Focus on person-centered language", "Highlight individual preferences", "Mention community integration"], category: "Surveyor Questions" },
  { id: "q2", question: "How do you handle behavior incidents?", answer: "Explain your behavior support process: prevention strategies, de-escalation techniques, documentation, debriefing, and follow-up. Reference individual behavior support plans.", tips: ["Reference behavior support plans", "Describe de-escalation techniques", "Mention debriefing process"], category: "Surveyor Questions" },
  { id: "q3", question: "What happens if someone refuses medication?", answer: "Never force medication. Document the refusal on the MAR, note the reason if given, contact nursing/physician as required, and follow your agency's refusal protocol.", tips: ["Never force medication", "Document the refusal", "Contact nursing/physician as required"], category: "Surveyor Questions" },
  { id: "q4", question: "How do individuals make choices here?", answer: "Provide specific examples: meal preferences, activity schedules, room decor, daily routines, community outings. Emphasize that individuals direct their own lives with support.", category: "Surveyor Questions" },
  { id: "q5", question: "What training have you completed?", answer: "List your trainings with approximate dates: First Aid/CPR, Med Administration, Rights & Dignity, Abuse Prevention, person-specific trainings. Know where to find your training records.", category: "Surveyor Questions" },
  { id: "q6", question: "How do you report incidents?", answer: "Describe your incident reporting chain: immediate supervisor notification, MUI/UI reporting timelines (6 hours for serious incidents, 3 days for others), documentation requirements.", category: "Surveyor Questions" },
  { id: "q7", question: "Show me where [specific document] is.", answer: "Know your filing system! Be able to quickly locate: ISPs, MARs, incident reports, training records, fire drill logs, health records. Practice this before the survey.", category: "Surveyor Questions" },
  
  // Professional Objection Scripts
  { id: "o1", question: "How do I professionally disagree with a surveyor?", answer: "Use: 'I understand your concern, however...' Acknowledge their perspective first, present facts calmly, and offer to show documentation.", tips: ["Acknowledge their perspective first", "Present facts calmly", "Offer to show documentation"], category: "Objection Scripts" },
  { id: "o2", question: "What if I think the surveyor is wrong?", answer: "Say: 'May I show you the documentation?' Redirect to evidence. If they persist, say: 'I'd like to note for the record...' to formally express disagreement.", category: "Objection Scripts" },
  { id: "o3", question: "How do I ask for clarification?", answer: "Say: 'Could you help me understand the specific regulation you're referencing?' This is appropriate when you believe there's a misinterpretation.", category: "Objection Scripts" },
  
  // Individual Interview Prep
  { id: "i1", question: "What questions do surveyors ask individuals?", answer: "Common questions: 'Do you like living here?', 'Do staff help you?', 'What do you do for fun?', 'Do you feel safe?', 'How do you spend your money?'", category: "Individual Interviews" },
  { id: "i2", question: "Should I coach individuals before the survey?", answer: "NO! Coaching is obvious and can result in citations. Natural, honest responses are best. Just reassure them it's a friendly visit to make sure they're happy and safe.", tips: ["Don't coach specific answers", "Focus on comfort, not script", "It's OK if they say negative things honestly"], category: "Individual Interviews" },
  { id: "i3", question: "What if an individual says something negative?", answer: "Let them speak honestly - don't interrupt. Natural responses are expected. Address concerns with the surveyor privately afterward. Honesty is better than coached responses.", category: "Individual Interviews" },
  
  // Documentation Defense
  { id: "d1", question: "How do I explain documentation gaps?", answer: "Be honest: 'This was entered late due to [reason], as noted in the entry...' Show any late entry notations. Never try to hide or cover up gaps.", category: "Documentation" },
  { id: "d2", question: "How do I explain staff turnover?", answer: "Say: 'We've had transitions, and here's how we've addressed continuity...' Then explain your training process, overlap periods, and documentation handoffs.", category: "Documentation" },
  { id: "d3", question: "How do I explain missing signatures?", answer: "Be honest about the gap. Show what corrective action you've taken. Say: 'We identified this gap and have implemented [specific process] to prevent recurrence.'", category: "Documentation" },
  
  // Medication Observations
  { id: "m1", question: "What do surveyors look for during med pass observation?", answer: "The 6 Rights: Right person, medication, dose, time, route, documentation. Also: hand hygiene, verification process, proper storage, and individual choice.", category: "Medication" },
  { id: "m2", question: "What are common MAR errors?", answer: "Missing initials, times not documented, PRN without follow-up, blanks on refused meds, medication counts not matching, expired medications.", category: "Medication" },
  { id: "m3", question: "How do I handle a med pass under observation?", answer: "Narrate what you're doing (softly). 'I'm checking the MAR... verifying the medication... checking expiration...' This shows your process is intentional.", tips: ["Stay calm and methodical", "Follow your normal process", "Narrate key steps quietly"], category: "Medication" },
];

interface QuizResult {
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  categoryScores: Record<string, { correct: number; total: number }>;
  timeSpent: number;
  date: string;
}

interface QuizRecommendation {
  category: string;
  score: number;
  message: string;
  priority: "high" | "medium" | "low";
}

export default function FlashCardPractice() {
  // Practice mode state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [knownCards, setKnownCards] = useState<string[]>([]);
  const [unknownCards, setUnknownCards] = useState<string[]>([]);
  const [cards, setCards] = useState<FlashCard[]>(flashCards);
  const [isComplete, setIsComplete] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  
  // Mode state
  const [mode, setMode] = useState<"practice" | "quiz">("practice");
  
  // Quiz mode state
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<FlashCard[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, boolean>>({});
  const [showQuizAnswer, setShowQuizAnswer] = useState(false);
  const [quizComplete, setQuizComplete] = useState(false);
  const [quizResults, setQuizResults] = useState<QuizResult | null>(null);
  const [timer, setTimer] = useState(0);
  const [questionTimer, setQuestionTimer] = useState(30);
  const [timedMode, setTimedMode] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const categories = ["all", ...Array.from(new Set(flashCards.map(c => c.category)))];

  useEffect(() => {
    // Load progress from localStorage
    const savedKnown = localStorage.getItem("flashCardKnown");
    const savedUnknown = localStorage.getItem("flashCardUnknown");
    if (savedKnown) setKnownCards(JSON.parse(savedKnown));
    if (savedUnknown) setUnknownCards(JSON.parse(savedUnknown));
  }, []);

  useEffect(() => {
    // Filter cards by category
    if (filterCategory === "all") {
      setCards(flashCards);
    } else {
      setCards(flashCards.filter(c => c.category === filterCategory));
    }
    setCurrentIndex(0);
    setShowAnswer(false);
  }, [filterCategory]);

  // Quiz timer
  useEffect(() => {
    if (quizStarted && !quizComplete) {
      timerRef.current = setInterval(() => {
        setTimer(prev => prev + 1);
        if (timedMode) {
          setQuestionTimer(prev => {
            if (prev <= 1) {
              handleQuizAnswer(false); // Auto-mark incorrect if time runs out
              return 30;
            }
            return prev - 1;
          });
        }
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [quizStarted, quizComplete, timedMode]);

  const currentCard = cards[currentIndex];
  const progress = ((knownCards.length + unknownCards.length) / flashCards.length) * 100;
  const masteryRate = knownCards.length > 0 
    ? Math.round((knownCards.length / (knownCards.length + unknownCards.length)) * 100) 
    : 0;

  const saveProgress = (known: string[], unknown: string[]) => {
    localStorage.setItem("flashCardKnown", JSON.stringify(known));
    localStorage.setItem("flashCardUnknown", JSON.stringify(unknown));
  };

  const markKnown = () => {
    if (!currentCard) return;
    const newKnown = [...knownCards.filter(id => id !== currentCard.id), currentCard.id];
    const newUnknown = unknownCards.filter(id => id !== currentCard.id);
    setKnownCards(newKnown);
    setUnknownCards(newUnknown);
    saveProgress(newKnown, newUnknown);
    nextCard();
  };

  const markUnknown = () => {
    if (!currentCard) return;
    const newUnknown = [...unknownCards.filter(id => id !== currentCard.id), currentCard.id];
    const newKnown = knownCards.filter(id => id !== currentCard.id);
    setUnknownCards(newUnknown);
    setKnownCards(newKnown);
    saveProgress(newKnown, newUnknown);
    nextCard();
  };

  const nextCard = () => {
    setShowAnswer(false);
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsComplete(true);
    }
  };

  const prevCard = () => {
    setShowAnswer(false);
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const shuffleCards = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setCurrentIndex(0);
    setShowAnswer(false);
    setIsComplete(false);
  };

  const resetProgress = () => {
    setKnownCards([]);
    setUnknownCards([]);
    setCurrentIndex(0);
    setShowAnswer(false);
    setIsComplete(false);
    localStorage.removeItem("flashCardKnown");
    localStorage.removeItem("flashCardUnknown");
  };

  const reviewMissed = () => {
    const missedCards = flashCards.filter(c => unknownCards.includes(c.id));
    if (missedCards.length > 0) {
      setCards(missedCards);
      setCurrentIndex(0);
      setShowAnswer(false);
      setIsComplete(false);
    }
  };

  const getCardStatus = (cardId: string) => {
    if (knownCards.includes(cardId)) return "known";
    if (unknownCards.includes(cardId)) return "unknown";
    return "unseen";
  };

  // Quiz functions
  const startQuiz = (questionCount: number = 10) => {
    const filtered = filterCategory === "all" ? flashCards : flashCards.filter(c => c.category === filterCategory);
    const shuffled = [...filtered].sort(() => Math.random() - 0.5);
    const questions = shuffled.slice(0, Math.min(questionCount, shuffled.length));
    
    setQuizQuestions(questions);
    setQuizIndex(0);
    setQuizAnswers({});
    setShowQuizAnswer(false);
    setQuizComplete(false);
    setQuizResults(null);
    setTimer(0);
    setQuestionTimer(30);
    setQuizStarted(true);
  };

  const handleQuizAnswer = (correct: boolean) => {
    const currentQuestion = quizQuestions[quizIndex];
    setQuizAnswers(prev => ({ ...prev, [currentQuestion.id]: correct }));
    setShowQuizAnswer(true);
  };

  const nextQuizQuestion = () => {
    setShowQuizAnswer(false);
    setQuestionTimer(30);
    
    if (quizIndex < quizQuestions.length - 1) {
      setQuizIndex(quizIndex + 1);
    } else {
      // Calculate results
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    const categoryScores: Record<string, { correct: number; total: number }> = {};
    let correctCount = 0;
    
    quizQuestions.forEach(q => {
      if (!categoryScores[q.category]) {
        categoryScores[q.category] = { correct: 0, total: 0 };
      }
      categoryScores[q.category].total++;
      
      if (quizAnswers[q.id]) {
        correctCount++;
        categoryScores[q.category].correct++;
      }
    });

    const results: QuizResult = {
      totalQuestions: quizQuestions.length,
      correctAnswers: correctCount,
      incorrectAnswers: quizQuestions.length - correctCount,
      categoryScores,
      timeSpent: timer,
      date: new Date().toISOString(),
    };

    setQuizResults(results);
    setQuizComplete(true);
    setQuizStarted(false);

    // Save quiz history
    const history = JSON.parse(localStorage.getItem("quizHistory") || "[]");
    history.push(results);
    localStorage.setItem("quizHistory", JSON.stringify(history.slice(-10))); // Keep last 10
  };

  const getRecommendations = (results: QuizResult): QuizRecommendation[] => {
    const recommendations: QuizRecommendation[] = [];
    
    Object.entries(results.categoryScores).forEach(([category, scores]) => {
      const percentage = Math.round((scores.correct / scores.total) * 100);
      
      if (percentage < 50) {
        recommendations.push({
          category,
          score: percentage,
          message: `Critical focus needed on ${category}. Review the basics and practice more in this area.`,
          priority: "high"
        });
      } else if (percentage < 75) {
        recommendations.push({
          category,
          score: percentage,
          message: `${category} needs more practice. Focus on the questions you missed.`,
          priority: "medium"
        });
      } else if (percentage < 100) {
        recommendations.push({
          category,
          score: percentage,
          message: `Good progress on ${category}! A bit more practice will help solidify your knowledge.`,
          priority: "low"
        });
      }
    });

    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  };

  const getOverallGrade = (results: QuizResult) => {
    const percentage = Math.round((results.correctAnswers / results.totalQuestions) * 100);
    if (percentage >= 90) return { grade: "A", message: "Excellent! You're survey-ready!", color: "text-green-600" };
    if (percentage >= 80) return { grade: "B", message: "Great job! A little more practice will make you confident.", color: "text-green-500" };
    if (percentage >= 70) return { grade: "C", message: "Good foundation. Focus on weak areas before the survey.", color: "text-amber-500" };
    if (percentage >= 60) return { grade: "D", message: "More study needed. Review the materials and retake.", color: "text-orange-500" };
    return { grade: "F", message: "Significant practice required. Don't worry - you'll improve!", color: "text-red-500" };
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQuizCard = quizQuestions[quizIndex];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <MessageSquare className="h-4 w-4" />
          Flash Card Practice
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Q&A Flash Cards
          </DialogTitle>
          <DialogDescription>
            Practice or quiz yourself on surveyor questions
          </DialogDescription>
        </DialogHeader>

        <Tabs value={mode} onValueChange={(v) => setMode(v as "practice" | "quiz")} className="w-full">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-2">
            <TabsTrigger value="practice" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[90px] gap-1">
              <BookOpen className="h-3 w-3 sm:h-4 sm:w-4" />
              Practice
            </TabsTrigger>
            <TabsTrigger value="quiz" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[90px] gap-1">
              <Target className="h-3 w-3 sm:h-4 sm:w-4" />
              Quiz
            </TabsTrigger>
          </TabsList>

          {/* Practice Mode */}
          <TabsContent value="practice" className="space-y-4 mt-4">
            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Progress: {knownCards.length + unknownCards.length}/{flashCards.length}</span>
                <span className="text-muted-foreground">Mastery: {masteryRate}%</span>
              </div>
              <Progress value={progress} className="h-2" />
              <div className="flex gap-2 text-xs">
                <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                  ✓ {knownCards.length} Known
                </Badge>
                <Badge variant="outline" className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                  ✗ {unknownCards.length} Review
                </Badge>
              </div>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <Button
                  key={cat}
                  variant={filterCategory === cat ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterCategory(cat)}
                  className="text-xs"
                >
                  {cat === "all" ? "All Cards" : cat}
                </Button>
              ))}
            </div>

            {/* Flash Card */}
            <ScrollArea className="h-[350px]">
              {isComplete ? (
                <Card className="min-h-[300px] flex items-center justify-center">
                  <CardContent className="text-center py-8">
                    <Trophy className="h-16 w-16 text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">Session Complete!</h3>
                    <p className="text-muted-foreground mb-4">
                      You reviewed {cards.length} cards with {masteryRate}% mastery.
                    </p>
                    <div className="flex gap-2 justify-center flex-wrap">
                      <Button onClick={shuffleCards} className="gap-2">
                        <Shuffle className="h-4 w-4" />
                        Practice Again
                      </Button>
                      {unknownCards.length > 0 && (
                        <Button onClick={reviewMissed} variant="outline" className="gap-2">
                          <RotateCcw className="h-4 w-4" />
                          Review Missed ({unknownCards.length})
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ) : currentCard ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentCard.id + showAnswer}
                    initial={{ opacity: 0, rotateY: showAnswer ? -90 : 90 }}
                    animate={{ opacity: 1, rotateY: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card 
                      className={cn(
                        "min-h-[280px] cursor-pointer transition-all",
                        showAnswer ? "bg-primary/5 border-primary/30" : "",
                        getCardStatus(currentCard.id) === "known" && "ring-2 ring-green-500/50",
                        getCardStatus(currentCard.id) === "unknown" && "ring-2 ring-red-500/50"
                      )}
                      onClick={() => setShowAnswer(!showAnswer)}
                    >
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <Badge variant="outline">{currentCard.category}</Badge>
                          <span className="text-sm text-muted-foreground">
                            {currentIndex + 1} / {cards.length}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-full bg-primary/10">
                            {showAnswer ? <Eye className="h-5 w-5 text-primary" /> : <EyeOff className="h-5 w-5 text-primary" />}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-lg mb-2">
                              {showAnswer ? "Answer:" : "Question:"}
                            </p>
                            <p className={cn(
                              "text-base",
                              !showAnswer && "font-semibold text-foreground"
                            )}>
                              {showAnswer ? currentCard.answer : currentCard.question}
                            </p>
                          </div>
                        </div>

                        {showAnswer && currentCard.tips && (
                          <div className="bg-amber-50 dark:bg-amber-950/20 rounded-lg p-3 mt-4">
                            <div className="flex items-center gap-2 mb-2">
                              <Lightbulb className="h-4 w-4 text-amber-600" />
                              <span className="text-sm font-medium text-amber-800 dark:text-amber-400">Tips</span>
                            </div>
                            <ul className="text-sm text-amber-700 dark:text-amber-300 space-y-1">
                              {currentCard.tips.map((tip, i) => (
                                <li key={i}>• {tip}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {!showAnswer && (
                          <p className="text-sm text-muted-foreground text-center mt-4">
                            Tap to reveal answer
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                </AnimatePresence>
              ) : (
                <Card className="min-h-[300px] flex items-center justify-center">
                  <CardContent className="text-center py-8">
                    <p className="text-muted-foreground">No cards in this category</p>
                  </CardContent>
                </Card>
              )}
            </ScrollArea>

            {/* Navigation & Actions */}
            {!isComplete && currentCard && (
              <div className="space-y-3">
                {showAnswer && (
                  <div className="flex gap-3 justify-center">
                    <Button
                      onClick={markUnknown}
                      variant="outline"
                      className="flex-1 gap-2 border-red-300 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/30"
                    >
                      <XCircle className="h-4 w-4" />
                      Need Review
                    </Button>
                    <Button
                      onClick={markKnown}
                      className="flex-1 gap-2 bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Got It!
                    </Button>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <Button variant="ghost" size="sm" onClick={prevCard} disabled={currentIndex === 0}>
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={shuffleCards}>
                      <Shuffle className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={resetProgress}>
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  </div>
                  <Button variant="ghost" size="sm" onClick={nextCard} disabled={currentIndex === cards.length - 1}>
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Quiz Mode */}
          <TabsContent value="quiz" className="space-y-4 mt-4">
            {!quizStarted && !quizComplete ? (
              // Quiz Setup
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Start a Quiz
                  </CardTitle>
                  <CardDescription>
                    Test your knowledge and get personalized recommendations
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Category Selection */}
                  <div>
                    <p className="text-sm font-medium mb-2">Select Category:</p>
                    <div className="flex flex-wrap gap-2">
                      {categories.map(cat => (
                        <Button
                          key={cat}
                          variant={filterCategory === cat ? "default" : "outline"}
                          size="sm"
                          onClick={() => setFilterCategory(cat)}
                        >
                          {cat === "all" ? "All Categories" : cat}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Timer Option */}
                  <div className="flex items-center gap-3">
                    <Button
                      variant={timedMode ? "default" : "outline"}
                      size="sm"
                      onClick={() => setTimedMode(!timedMode)}
                      className="gap-2"
                    >
                      <Timer className="h-4 w-4" />
                      {timedMode ? "Timed Mode ON" : "Timed Mode OFF"}
                    </Button>
                    <span className="text-xs text-muted-foreground">
                      {timedMode ? "30 seconds per question" : "Take your time"}
                    </span>
                  </div>

                  {/* Start Buttons */}
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    <Button onClick={() => startQuiz(5)} variant="outline">
                      Quick Quiz (5)
                    </Button>
                    <Button onClick={() => startQuiz(10)}>
                      Standard (10)
                    </Button>
                    <Button onClick={() => startQuiz(20)} variant="outline">
                      Full Test (20)
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : quizComplete && quizResults ? (
              // Quiz Results
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {/* Score Card */}
                  <Card className={cn(
                    "border-2",
                    quizResults.correctAnswers / quizResults.totalQuestions >= 0.8 
                      ? "border-green-500/50 bg-green-50/50 dark:bg-green-950/20" 
                      : quizResults.correctAnswers / quizResults.totalQuestions >= 0.6
                      ? "border-amber-500/50 bg-amber-50/50 dark:bg-amber-950/20"
                      : "border-red-500/50 bg-red-50/50 dark:bg-red-950/20"
                  )}>
                    <CardContent className="pt-6 text-center">
                      <Trophy className={cn(
                        "h-16 w-16 mx-auto mb-4",
                        quizResults.correctAnswers / quizResults.totalQuestions >= 0.8 
                          ? "text-green-600" 
                          : quizResults.correctAnswers / quizResults.totalQuestions >= 0.6
                          ? "text-amber-600"
                          : "text-red-600"
                      )} />
                      <div className={cn("text-5xl font-bold mb-2", getOverallGrade(quizResults).color)}>
                        {getOverallGrade(quizResults).grade}
                      </div>
                      <p className="text-lg font-medium">
                        {quizResults.correctAnswers} / {quizResults.totalQuestions} Correct
                      </p>
                      <p className="text-2xl font-bold text-primary">
                        {Math.round((quizResults.correctAnswers / quizResults.totalQuestions) * 100)}%
                      </p>
                      <p className="text-sm text-muted-foreground mt-2">
                        {getOverallGrade(quizResults).message}
                      </p>
                      <div className="flex items-center justify-center gap-4 mt-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {formatTime(quizResults.timeSpent)}
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Category Breakdown */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">Category Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {Object.entries(quizResults.categoryScores).map(([category, scores]) => {
                        const percentage = Math.round((scores.correct / scores.total) * 100);
                        return (
                          <div key={category}>
                            <div className="flex justify-between text-sm mb-1">
                              <span>{category}</span>
                              <span className="font-medium">{scores.correct}/{scores.total} ({percentage}%)</span>
                            </div>
                            <Progress 
                              value={percentage} 
                              className={cn(
                                "h-2",
                                percentage >= 80 ? "[&>div]:bg-green-500" : 
                                percentage >= 60 ? "[&>div]:bg-amber-500" : "[&>div]:bg-red-500"
                              )}
                            />
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>

                  {/* Recommendations */}
                  {getRecommendations(quizResults).length > 0 && (
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base flex items-center gap-2">
                          <TrendingUp className="h-4 w-4" />
                          Recommendations
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {getRecommendations(quizResults).map((rec, i) => (
                          <div 
                            key={i}
                            className={cn(
                              "p-3 rounded-lg border",
                              rec.priority === "high" 
                                ? "bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800" 
                                : rec.priority === "medium"
                                ? "bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800"
                                : "bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800"
                            )}
                          >
                            <div className="flex items-start gap-2">
                              {rec.priority === "high" ? (
                                <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5" />
                              ) : rec.priority === "medium" ? (
                                <Target className="h-4 w-4 text-amber-600 mt-0.5" />
                              ) : (
                                <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                              )}
                              <div>
                                <p className="text-sm font-medium">{rec.category} ({rec.score}%)</p>
                                <p className="text-xs text-muted-foreground">{rec.message}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button onClick={() => startQuiz(10)} className="flex-1 gap-2">
                      <RotateCcw className="h-4 w-4" />
                      Retake Quiz
                    </Button>
                    <Button 
                      onClick={() => {
                        setQuizComplete(false);
                        setQuizResults(null);
                      }} 
                      variant="outline"
                      className="flex-1"
                    >
                      Back to Setup
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            ) : currentQuizCard ? (
              // Active Quiz
              <div className="space-y-4">
                {/* Quiz Header */}
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="gap-1">
                    <Target className="h-3 w-3" />
                    Question {quizIndex + 1} of {quizQuestions.length}
                  </Badge>
                  <div className="flex items-center gap-3">
                    {timedMode && (
                      <Badge 
                        variant="outline" 
                        className={cn(
                          "gap-1",
                          questionTimer <= 10 && "bg-red-100 text-red-800 border-red-300"
                        )}
                      >
                        <Timer className="h-3 w-3" />
                        {questionTimer}s
                      </Badge>
                    )}
                    <Badge variant="secondary" className="gap-1">
                      <Clock className="h-3 w-3" />
                      {formatTime(timer)}
                    </Badge>
                  </div>
                </div>

                {/* Progress */}
                <Progress value={((quizIndex + 1) / quizQuestions.length) * 100} className="h-2" />

                {/* Question Card */}
                <Card className={cn(
                  "min-h-[250px]",
                  showQuizAnswer && quizAnswers[currentQuizCard.id] && "border-green-500 bg-green-50/50 dark:bg-green-950/20",
                  showQuizAnswer && !quizAnswers[currentQuizCard.id] && "border-red-500 bg-red-50/50 dark:bg-red-950/20"
                )}>
                  <CardHeader className="pb-2">
                    <Badge variant="outline">{currentQuizCard.category}</Badge>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="font-medium text-lg mb-4">{currentQuizCard.question}</p>
                      
                      {showQuizAnswer && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-3"
                        >
                          <div className="p-3 rounded-lg bg-primary/5 border">
                            <p className="text-sm font-medium mb-1">Correct Answer:</p>
                            <p className="text-sm">{currentQuizCard.answer}</p>
                          </div>
                          {currentQuizCard.tips && (
                            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20">
                              <p className="text-sm font-medium text-amber-800 dark:text-amber-400 mb-1">Tips:</p>
                              <ul className="text-xs text-amber-700 dark:text-amber-300 space-y-1">
                                {currentQuizCard.tips.map((tip, i) => (
                                  <li key={i}>• {tip}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Answer Buttons */}
                {!showQuizAnswer ? (
                  <div className="space-y-2">
                    <p className="text-sm text-center text-muted-foreground">
                      Do you know the answer?
                    </p>
                    <div className="flex gap-3">
                      <Button
                        onClick={() => handleQuizAnswer(false)}
                        variant="outline"
                        className="flex-1 gap-2 border-red-300 hover:bg-red-50 hover:text-red-700"
                      >
                        <XCircle className="h-4 w-4" />
                        I Don't Know
                      </Button>
                      <Button
                        onClick={() => handleQuizAnswer(true)}
                        className="flex-1 gap-2 bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        I Know This
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button onClick={nextQuizQuestion} className="w-full gap-2">
                    {quizIndex < quizQuestions.length - 1 ? (
                      <>
                        Next Question
                        <ChevronRight className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        <Award className="h-4 w-4" />
                        See Results
                      </>
                    )}
                  </Button>
                )}
              </div>
            ) : null}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CourseCategory } from "@/components/training/CourseCategory";
import { ModuleContent } from "@/components/training/ModuleContent";
import { PointsDisplay } from "@/components/training/PointsDisplay";
import { RefresherDisclaimer } from "@/components/training/RefresherDisclaimer";
import { useTrainingCourses, TrainingCourse } from "@/hooks/useTrainingCourses";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Loader2, 
  BookOpen, 
  ChevronLeft, 
  Trophy, 
  Star, 
  GraduationCap, 
  CheckCircle2,
  Shield,
  Heart,
  Brain,
  Sparkles,
  Briefcase,
  Volume2,
  VolumeX,
  Award,
  FlaskConical,
  RefreshCw,
  AlertTriangle,
  Building2
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";

type ViewState = 
  | { type: "courses" }
  | { type: "course"; courseId: string }
  | { type: "module"; courseId: string; moduleIndex: number };

const PAGE_TTS_INTRO = `Welcome to the Ohio Department of Developmental Disabilities Training Academy refresher courses. These courses are designed to reinforce your knowledge and help you prepare for official Ohio Department of Developmental Disabilities required trainings. Please note that completing these refresher courses does NOT count toward your required annual Ohio Department of Developmental Disabilities training hours. You must still complete all mandated trainings through approved Ohio Department of Developmental Disabilities providers. Browse the categories below to find courses organized by topic. Each course includes modules with point values, and you can earn certificates upon completion.`;

export default function TrainingCoursesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDemoMode, toggleDemoMode } = useDemo();
  const {
    courses,
    loading,
    totalPoints,
    badges,
    startCourse,
    completeModule,
    submitCaseStudy,
    completeCourse,
    refetch,
  } = useTrainingCourses();

  const [view, setView] = useState<ViewState>({ type: "courses" });
  const [isSpeakingIntro, setIsSpeakingIntro] = useState(false);

  const handleStartCourse = async (courseId: string) => {
    // In demo mode, allow browsing without sign-in
    if (!user && !isDemoMode) {
      navigate("/?redirect=/training-courses");
      return;
    }
    if (!isDemoMode) {
      await startCourse(courseId);
    }
    setView({ type: "course", courseId });
  };

  const handleContinueCourse = (courseId: string) => {
    setView({ type: "course", courseId });
  };

  const handleStartModule = (courseId: string, moduleIndex: number) => {
    setView({ type: "module", courseId, moduleIndex });
  };

  const handleCompleteModule = async (moduleId: string, points: number) => {
    await completeModule(moduleId, points);
  };

  const handleCourseComplete = async (course: TrainingCourse) => {
    const totalCoursePoints = (course.modules || []).reduce(
      (sum, m) => sum + m.points_value,
      0
    );
    await completeCourse(course.id, totalCoursePoints);
    setView({ type: "courses" });
  };

  const handleSpeakIntro = async () => {
    if (isSpeakingIntro) {
      window.speechSynthesis.cancel();
      setIsSpeakingIntro(false);
      return;
    }

    await waitForVoices();
    const utterance = createNaturalUtterance(PAGE_TTS_INTRO);
    
    utterance.onend = () => setIsSpeakingIntro(false);
    utterance.onerror = () => setIsSpeakingIntro(false);
    
    setIsSpeakingIntro(true);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  // Categorize courses
  const annualRefreshers = courses.filter(c => 
    ["compliance", "safety"].includes(c.category) && c.is_refresher
  );
  
  const coreTraining = courses.filter(c => 
    ["rights", "documentation"].includes(c.category)
  );
  
  const optionalInitiatives = courses.filter(c => 
    ["empathy", "technology", "employment"].includes(c.category)
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Module view
  if (view.type === "module") {
    const course = courses.find((c) => c.id === view.courseId);
    const module = course?.modules?.[view.moduleIndex];

    if (!course || !module) {
      return (
        <div className="container py-8">
          <p>Module not found</p>
          <Button onClick={() => setView({ type: "courses" })}>Back to Courses</Button>
        </div>
      );
    }

    return (
      <div className="container py-8">
        <ModuleContent
          module={module}
          moduleIndex={view.moduleIndex}
          totalModules={course.modules?.length || 0}
          onComplete={handleCompleteModule}
          onSubmitCaseStudy={submitCaseStudy}
          onNext={() => {
            const nextIndex = view.moduleIndex + 1;
            if (nextIndex < (course.modules?.length || 0)) {
              setView({ type: "module", courseId: view.courseId, moduleIndex: nextIndex });
            } else {
              const allDone = course.modules?.every((m) => m.completed);
              if (allDone) {
                handleCourseComplete(course);
              } else {
                setView({ type: "course", courseId: view.courseId });
              }
            }
          }}
          onPrev={() => {
            if (view.moduleIndex > 0) {
              setView({ type: "module", courseId: view.courseId, moduleIndex: view.moduleIndex - 1 });
            }
          }}
          onBack={() => setView({ type: "course", courseId: view.courseId })}
        />
      </div>
    );
  }

  // Course detail view
  if (view.type === "course") {
    const course = courses.find((c) => c.id === view.courseId);

    if (!course) {
      return (
        <div className="container py-8">
          <p>Course not found</p>
          <Button onClick={() => setView({ type: "courses" })}>Back to Courses</Button>
        </div>
      );
    }

    const completedModules = course.modules?.filter((m) => m.completed).length || 0;
    const totalModules = course.modules?.length || 0;
    const progressPercent = totalModules > 0 ? (completedModules / totalModules) * 100 : 0;
    const isCompleted = course.progress?.status === "completed";

    return (
      <div className="container py-8">
        <div className="max-w-4xl mx-auto">
          {/* Back button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setView({ type: "courses" })}
            className="mb-6 gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            All Courses
          </Button>

          {/* Refresher Notice */}
          {course.is_refresher && course.disclaimer_text && (
            <Card className="mb-4 border-accent/30 bg-accent/5">
              <CardContent className="p-3 text-sm text-muted-foreground">
                ⚠️ {course.disclaimer_text}
              </CardContent>
            </Card>
          )}

          {/* Course Header */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">
                      {course.difficulty_level}
                    </Badge>
                    {course.is_refresher && (
                      <Badge variant="secondary" className="bg-accent/20 text-accent">
                        Refresher
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-2xl flex items-center gap-2">
                    {course.title}
                    {isCompleted && <CheckCircle2 className="w-6 h-6 text-traffic-green" />}
                  </CardTitle>
                  <p className="text-muted-foreground mt-2">{course.description}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 text-accent">
                    <Star className="w-5 h-5 fill-accent" />
                    <span className="text-xl font-bold">{course.points_value}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">total points</span>
                </div>
              </div>

              {/* Progress */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Course Progress</span>
                  <span className="font-medium">{completedModules}/{totalModules} modules</span>
                </div>
                <Progress value={progressPercent} className="h-3" />
              </div>
            </CardHeader>
          </Card>

          {/* Modules List */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Course Modules
            </h3>

            {course.modules?.map((module, idx) => (
              <motion.div
                key={module.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    module.completed ? "border-traffic-green/50 bg-traffic-green/5" : ""
                  }`}
                  onClick={() => handleStartModule(course.id, idx)}
                >
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                          module.completed
                            ? "bg-traffic-green text-white"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {module.completed ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          idx + 1
                        )}
                      </div>
                      <div>
                        <h4 className="font-medium">{module.title}</h4>
                        <p className="text-sm text-muted-foreground">{module.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {module.case_studies && module.case_studies.length > 0 && (
                        <Badge variant="secondary" className="gap-1">
                          <GraduationCap className="w-3 h-3" />
                          Case Study
                        </Badge>
                      )}
                      <Badge variant="outline" className="gap-1">
                        <Star className="w-3 h-3" />
                        {module.points_value} pts
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Complete Course Button */}
          {completedModules === totalModules && totalModules > 0 && !isCompleted && (
            <div className="mt-6 text-center">
              <Button
                size="lg"
                className="gap-2"
                onClick={() => handleCourseComplete(course)}
              >
                <Trophy className="w-5 h-5" />
                Complete Course & Earn Certificate
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Courses list view (default)
  return (
    <div className="min-h-screen">
      {/* Hero Header with gradient */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/20 via-accent/10 to-emerald-500/10 border-b border-primary/20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent" />
        <div className="container py-12 relative">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge className="mb-4 gap-2 bg-gradient-to-r from-primary to-accent text-white border-0 px-4 py-1.5">
                <GraduationCap className="w-4 h-4" />
                Ohio DODD Training Academy
              </Badge>
            </motion.div>
            <motion.h1 
              className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-primary via-accent to-emerald-400 bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              Training Courses
            </motion.h1>
            <motion.p 
              className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              Reinforce your knowledge and prepare for official certifications with our interactive refresher courses.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3"
            >
              <Button
                variant="outline"
                size="lg"
                onClick={handleSpeakIntro}
                className="gap-2 border-primary/50 hover:bg-primary/10"
              >
                {isSpeakingIntro ? (
                  <>
                    <VolumeX className="w-5 h-5 text-primary" />
                    <span className="hidden sm:inline">Stop Reading</span>
                    <span className="sm:hidden">Stop</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-5 h-5 text-primary" />
                    <span className="hidden sm:inline">Listen to Instructions</span>
                    <span className="sm:hidden">Listen</span>
                  </>
                )}
              </Button>
              {!isDemoMode && (
                <Button
                  variant="outline"
                  size="lg"
                  onClick={toggleDemoMode}
                  className="gap-2 border-purple-500/50 hover:bg-purple-500/10 text-purple-600"
                >
                  <FlaskConical className="w-5 h-5" />
                  <span className="hidden sm:inline">Load Demo Data</span>
                  <span className="sm:hidden">Demo</span>
                </Button>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="max-w-6xl mx-auto">
          {/* Demo Mode Banner */}
          {isDemoMode && (
            <Card className="mb-6 bg-gradient-to-r from-purple-500/10 to-accent/10 border-purple-500/30">
              <CardContent className="py-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-center sm:text-left">
                    <FlaskConical className="h-5 w-5 text-purple-500 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="font-medium text-sm sm:text-base truncate">Demo Mode Active</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        <span className="hidden sm:inline">Exploring with sample courses and progress data</span>
                        <span className="sm:hidden">Sample data loaded</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <DemoDataBadge />
                    <Button variant="outline" size="sm" onClick={() => refetch()}>
                      <RefreshCw className="h-4 w-4 sm:mr-1" />
                      <span className="hidden sm:inline">Refresh</span>
                    </Button>
                    <Button variant="outline" size="sm" onClick={toggleDemoMode} className="text-purple-500 border-purple-500/50">
                      <FlaskConical className="h-4 w-4 sm:mr-1" />
                      <span className="hidden sm:inline">Exit Demo</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Refresher Disclaimer */}
          <RefresherDisclaimer />

          {/* Related Resources Quick Links */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            <Link to="/dd-services" className="group">
              <Card className="border-indigo-500/20 bg-indigo-500/5 hover:bg-indigo-500/10 transition-colors cursor-pointer">
                <CardContent className="py-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-indigo-300 group-hover:text-indigo-200 transition-colors">DD Services</h3>
                    <p className="text-xs text-muted-foreground truncate">Service types & eligibility</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link to="/mui-reporting" className="group">
              <Card className="border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 transition-colors cursor-pointer">
                <CardContent className="py-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-amber-400" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-amber-300 group-hover:text-amber-200 transition-colors">MUI Guide</h3>
                    <p className="text-xs text-muted-foreground truncate">Major Unusual Incident reporting</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link to="/resources" className="group">
              <Card className="border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 transition-colors cursor-pointer">
                <CardContent className="py-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-blue-300 group-hover:text-blue-200 transition-colors">DODD Resources</h3>
                    <p className="text-xs text-muted-foreground truncate">Official DD department resources</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>

          {/* Stats Cards */}
          {(user || isDemoMode) && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="bg-gradient-to-br from-amber-500/20 to-orange-500/10 border-amber-500/30">
                  <CardContent className="p-4 text-center">
                    <Star className="w-8 h-8 mx-auto text-amber-400 mb-2" />
                    <div className="text-2xl font-bold text-amber-400">{totalPoints}</div>
                    <div className="text-xs text-muted-foreground">Total Points</div>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border-emerald-500/30">
                  <CardContent className="p-4 text-center">
                    <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400 mb-2" />
                    <div className="text-2xl font-bold text-emerald-400">
                      {courses.filter(c => c.progress?.status === "completed").length}
                    </div>
                    <div className="text-xs text-muted-foreground">Completed</div>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="bg-gradient-to-br from-blue-500/20 to-indigo-500/10 border-blue-500/30">
                  <CardContent className="p-4 text-center">
                    <BookOpen className="w-8 h-8 mx-auto text-blue-400 mb-2" />
                    <div className="text-2xl font-bold text-blue-400">{courses.length}</div>
                    <div className="text-xs text-muted-foreground">Courses</div>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/10 border-purple-500/30">
                  <CardContent className="p-4 text-center">
                    <Trophy className="w-8 h-8 mx-auto text-purple-400 mb-2" />
                    <div className="text-2xl font-bold text-purple-400">{badges.length}</div>
                    <div className="text-xs text-muted-foreground">Badges</div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          )}

          {/* Sign in prompt */}
          {!user && (
            <Card className="mb-6 bg-gradient-to-r from-primary/10 via-accent/10 to-emerald-500/10 border-primary/30">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/20">
                    <Award className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Sign in to track your progress</h3>
                    <p className="text-sm text-muted-foreground">
                      Earn points, unlock badges, and receive certificates upon completion
                    </p>
                  </div>
                </div>
                <Button 
                  onClick={() => navigate("/?redirect=/training-courses")}
                  className="bg-gradient-to-r from-primary to-accent hover:opacity-90"
                >
                  Sign In
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Course Categories */}
          <div className="space-y-4 mt-6">
            {coreTraining.length > 0 && (
              <CourseCategory
                title="Core Training Refreshers"
                description="Reinforce fundamental knowledge in rights, dignity, and documentation"
                icon={<Shield className="w-6 h-6" />}
                courses={coreTraining}
                defaultOpen={true}
                onStartCourse={handleStartCourse}
                onContinueCourse={handleContinueCourse}
              />
            )}

            {annualRefreshers.length > 0 && (
              <CourseCategory
                title="Annual Training Refreshers"
                description="Prepare for MUI reporting, abuse prevention, health & safety, and HIPAA requirements"
                icon={<Heart className="w-6 h-6" />}
                courses={annualRefreshers}
                defaultOpen={false}
                onStartCourse={handleStartCourse}
                onContinueCourse={handleContinueCourse}
              />
            )}

            {optionalInitiatives.length > 0 && (
              <CourseCategory
                title="Optional DODD Initiatives"
                description="Explore Empathy Initiative, Technology First, and Employment First programs"
                icon={<Sparkles className="w-6 h-6" />}
                courses={optionalInitiatives}
                defaultOpen={false}
                onStartCourse={handleStartCourse}
                onContinueCourse={handleContinueCourse}
              />
            )}
          </div>

          {courses.length === 0 && (
            <div className="text-center py-12">
              <div className="p-6 rounded-full bg-muted/50 w-24 h-24 mx-auto mb-4 flex items-center justify-center">
                <BookOpen className="w-12 h-12 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium">No courses available yet</h3>
              <p className="text-muted-foreground">Check back soon for new training content!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

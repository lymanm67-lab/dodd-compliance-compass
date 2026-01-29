import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CourseCard } from "@/components/training/CourseCard";
import { ModuleContent } from "@/components/training/ModuleContent";
import { PointsDisplay } from "@/components/training/PointsDisplay";
import { useTrainingCourses, TrainingCourse } from "@/hooks/useTrainingCourses";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2, BookOpen, ChevronLeft, Trophy, Star, GraduationCap, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

type ViewState = 
  | { type: "courses" }
  | { type: "course"; courseId: string }
  | { type: "module"; courseId: string; moduleIndex: number };

export default function TrainingCoursesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    courses,
    loading,
    totalPoints,
    badges,
    startCourse,
    completeModule,
    submitCaseStudy,
    completeCourse,
  } = useTrainingCourses();

  const [view, setView] = useState<ViewState>({ type: "courses" });

  const handleStartCourse = async (courseId: string) => {
    if (!user) {
      navigate("/?redirect=/training-courses");
      return;
    }
    await startCourse(courseId);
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

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  // Module view
  if (view.type === "module") {
    const course = courses.find((c) => c.id === view.courseId);
    const module = course?.modules?.[view.moduleIndex];

    if (!course || !module) {
      return (
        <div className="min-h-screen flex flex-col bg-background">
          <Header />
          <main className="flex-1 container py-8">
            <p>Module not found</p>
            <Button onClick={() => setView({ type: "courses" })}>Back to Courses</Button>
          </main>
          <Footer />
        </div>
      );
    }

    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container py-8">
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
                // All modules done, check if course complete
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
        </main>
        <Footer />
      </div>
    );
  }

  // Course detail view
  if (view.type === "course") {
    const course = courses.find((c) => c.id === view.courseId);

    if (!course) {
      return (
        <div className="min-h-screen flex flex-col bg-background">
          <Header />
          <main className="flex-1 container py-8">
            <p>Course not found</p>
            <Button onClick={() => setView({ type: "courses" })}>Back to Courses</Button>
          </main>
          <Footer />
        </div>
      );
    }

    const completedModules = course.modules?.filter((m) => m.completed).length || 0;
    const totalModules = course.modules?.length || 0;
    const progressPercent = totalModules > 0 ? (completedModules / totalModules) * 100 : 0;
    const isCompleted = course.progress?.status === "completed";

    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container py-8">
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

            {/* Course Header */}
            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <Badge variant="outline" className="mb-2">
                      {course.difficulty_level}
                    </Badge>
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
                  Complete Course & Earn Badge
                </Button>
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Courses list view (default)
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 container py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <Badge variant="outline" className="mb-4 gap-2">
              <GraduationCap className="w-4 h-4" />
              DODD Training Academy
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Training Courses
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Earn points, complete case studies, and master Ohio DODD compliance through our interactive training courses.
            </p>
          </div>

          {/* Points Display */}
          {user && <PointsDisplay totalPoints={totalPoints} badges={badges} />}

          {/* Sign in prompt */}
          {!user && (
            <Card className="mb-6 bg-primary/5 border-primary/20">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Sign in to track your progress</h3>
                  <p className="text-sm text-muted-foreground">
                    Earn points, unlock badges, and save your learning progress
                  </p>
                </div>
                <Button onClick={() => navigate("/?redirect=/training-courses")}>
                  Sign In
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Courses Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-6">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onStart={handleStartCourse}
                onContinue={handleContinueCourse}
              />
            ))}
          </div>

          {courses.length === 0 && (
            <div className="text-center py-12">
              <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">No courses available yet</h3>
              <p className="text-muted-foreground">Check back soon for new training content!</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

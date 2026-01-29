import { useAuth } from "@/hooks/useAuth";
import { useTrainingCourses } from "@/hooks/useTrainingCourses";
import { useGetStartedCompletion } from "@/hooks/useGetStartedCompletion";
import { PointsDisplay } from "@/components/training/PointsDisplay";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Award, 
  Trophy, 
  Star, 
  CheckCircle2, 
  Clock, 
  BookOpen,
  GraduationCap,
  Loader2,
  Lock,
  Camera,
  Sparkles
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { useDemo, demoTrainingAchievements } from "@/contexts/DemoContext";
import { DemoDataIndicator } from "@/components/DemoDataBadge";

export default function AchievementsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { isDemoMode } = useDemo();
  const { courses: realCourses, loading, totalPoints: realTotalPoints, badges: realBadges } = useTrainingCourses();
  const { isCompleted: isGetStartedCompleted } = useGetStartedCompletion();

  // Use demo data when in demo mode
  const courses = isDemoMode ? demoTrainingAchievements.courses : realCourses;
  const totalPoints = isDemoMode ? demoTrainingAchievements.totalPoints : realTotalPoints;
  const badges = isDemoMode ? demoTrainingAchievements.badges : realBadges;
  
  // Get Started counts as a milestone (demo mode always shows as completed)
  const getStartedComplete = isDemoMode || isGetStartedCompleted;

  // Allow demo mode to bypass auth requirement
  if (!user && !isDemoMode) {
    return (
      <div className="container py-12">
        <div className="max-w-md mx-auto text-center">
          <Lock className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Sign In Required</h1>
          <p className="text-muted-foreground mb-6">
            Sign in to track your training achievements, points, and certificates.
          </p>
          <Button onClick={() => navigate("/?redirect=/achievements")}>
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  if (loading && !isDemoMode) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const completedCourses = courses.filter(c => c.progress?.status === "completed");
  const inProgressCourses = courses.filter(c => c.progress?.status === "in_progress");
  const totalCoursesCompleted = completedCourses.length;
  const totalModulesCompleted = completedCourses.reduce(
    (sum, c) => sum + (c.modules?.filter(m => m.completed).length || 0), 
    0
  );

  return (
    <div className="container py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Badge variant="outline" className="gap-2">
              <Trophy className="w-4 h-4" />
              Your Achievements
            </Badge>
            {isDemoMode && <DemoDataIndicator />}
          </div>
          <h1 className="text-3xl font-bold mb-2">Training Achievements</h1>
          <p className="text-muted-foreground">
            Track your progress, points, and earned certificates
          </p>
        </div>

        {/* Points Display */}
        <PointsDisplay totalPoints={totalPoints} badges={badges} />

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <Card>
            <CardContent className="p-4 text-center">
              <Star className="w-8 h-8 mx-auto text-accent mb-2" />
              <div className="text-2xl font-bold">{totalPoints}</div>
              <div className="text-xs text-muted-foreground">Total Points</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <CheckCircle2 className="w-8 h-8 mx-auto text-traffic-green mb-2" />
              <div className="text-2xl font-bold">{totalCoursesCompleted}</div>
              <div className="text-xs text-muted-foreground">Courses Completed</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <BookOpen className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold">{totalModulesCompleted}</div>
              <div className="text-xs text-muted-foreground">Modules Completed</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Award className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold">{badges.length}</div>
              <div className="text-xs text-muted-foreground">Badges Earned</div>
            </CardContent>
          </Card>
        </div>

        {/* Badges Section */}
        {badges.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-accent" />
                Earned Badges
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {badges.map((badge, idx) => (
                  <motion.div
                    key={badge.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="p-4 rounded-lg border bg-gradient-to-br from-accent/10 to-primary/10 text-center"
                  >
                    <Award className="w-10 h-10 mx-auto text-accent mb-2" />
                    <h4 className="font-semibold text-sm">{badge.badge_name}</h4>
                    {badge.description && (
                      <p className="text-xs text-muted-foreground mt-1">{badge.description}</p>
                    )}
                    {badge.earned_at && (
                      <p className="text-xs text-muted-foreground mt-2">
                        {format(new Date(badge.earned_at), "MMM d, yyyy")}
                      </p>
                    )}
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Milestones Section - includes Get Started completion */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-accent" />
              Milestones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Get Started / Snapshot Milestone */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`p-4 rounded-lg border text-center transition-all ${
                  getStartedComplete 
                    ? "bg-gradient-to-br from-traffic-green/10 to-emerald-500/10 border-traffic-green/30" 
                    : "bg-muted/30 border-dashed"
                }`}
              >
                {getStartedComplete ? (
                  <CheckCircle2 className="w-10 h-10 mx-auto text-traffic-green mb-2" />
                ) : (
                  <Camera className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
                )}
                <h4 className="font-semibold text-sm">
                  {getStartedComplete ? "Get Started Complete!" : "Get Started"}
                </h4>
                <p className="text-xs text-muted-foreground mt-1">
                  {getStartedComplete 
                    ? "You've completed your compliance snapshot assessment" 
                    : "Complete your compliance snapshot to earn this milestone"}
                </p>
                {!getStartedComplete && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-3"
                    onClick={() => navigate("/snapshot")}
                  >
                    Start Now
                  </Button>
                )}
              </motion.div>

              {/* First Course Completed Milestone */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className={`p-4 rounded-lg border text-center transition-all ${
                  totalCoursesCompleted > 0 
                    ? "bg-gradient-to-br from-traffic-green/10 to-emerald-500/10 border-traffic-green/30" 
                    : "bg-muted/30 border-dashed"
                }`}
              >
                {totalCoursesCompleted > 0 ? (
                  <GraduationCap className="w-10 h-10 mx-auto text-traffic-green mb-2" />
                ) : (
                  <GraduationCap className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
                )}
                <h4 className="font-semibold text-sm">
                  {totalCoursesCompleted > 0 ? "First Course Complete!" : "First Course"}
                </h4>
                <p className="text-xs text-muted-foreground mt-1">
                  {totalCoursesCompleted > 0 
                    ? `You've completed ${totalCoursesCompleted} training course${totalCoursesCompleted > 1 ? 's' : ''}` 
                    : "Complete your first training course to earn this milestone"}
                </p>
                {totalCoursesCompleted === 0 && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-3"
                    onClick={() => navigate("/training-courses")}
                  >
                    Browse Courses
                  </Button>
                )}
              </motion.div>
            </div>
          </CardContent>
        </Card>

        {/* Completed Courses */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-traffic-green" />
              Completed Courses
            </CardTitle>
          </CardHeader>
          <CardContent>
            {completedCourses.length === 0 ? (
              <div className="text-center py-8">
                <GraduationCap className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No courses completed yet</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => navigate("/training-courses")}
                >
                  Browse Courses
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {completedCourses.map((course) => (
                  <div 
                    key={course.id}
                    className="flex items-center justify-between p-4 rounded-lg border bg-traffic-green/5 border-traffic-green/20"
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-traffic-green" />
                      <div>
                        <h4 className="font-medium">{course.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {course.modules?.length || 0} modules • {course.estimated_minutes} min
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="secondary" className="gap-1">
                        <Star className="w-3 h-3" />
                        {course.progress?.points_earned || course.points_value} pts
                      </Badge>
                      {course.progress?.completed_at && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(new Date(course.progress.completed_at), "MMM d, yyyy")}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* In Progress Courses */}
        {inProgressCourses.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                In Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {inProgressCourses.map((course) => {
                  const completedModules = course.modules?.filter(m => m.completed).length || 0;
                  const totalModules = course.modules?.length || 0;
                  const progress = totalModules > 0 ? (completedModules / totalModules) * 100 : 0;

                  return (
                    <div 
                      key={course.id}
                      className="p-4 rounded-lg border cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => navigate("/training-courses")}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{course.title}</h4>
                        <span className="text-sm text-muted-foreground">
                          {completedModules}/{totalModules} modules
                        </span>
                      </div>
                      <Progress value={progress} className="h-2" />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

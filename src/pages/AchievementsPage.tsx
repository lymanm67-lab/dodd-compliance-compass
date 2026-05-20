import { useAuth } from "@/hooks/useAuth";
import { useTrainingCourses } from "@/hooks/useTrainingCourses";
import { useGetStartedCompletion } from "@/hooks/useGetStartedCompletion";
import { useUserPoints } from "@/hooks/useUserPoints";
import { useUserAchievements, ACHIEVEMENT_DEFINITIONS } from "@/hooks/useUserAchievements";
import { useJourneyCompletion } from "@/hooks/useJourneyCompletion";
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
  Sparkles,
  Flame,
  Target,
  Building2,
  Settings,
  Zap,
  Rocket,
  TrendingUp,
  Calendar
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { useDemo, demoTrainingAchievements } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { DemoDataIndicator } from "@/components/DemoDataBadge";

// Icon mapping for dynamic badge icons
const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Award,
  Trophy,
  Star,
  CheckCircle2,
  GraduationCap,
  Flame,
  Target,
  Building2,
  Sparkles,
  Settings,
  Zap,
  Rocket,
  TrendingUp,
};

export default function AchievementsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { isDemoMode, demoDataCleared } = useDemo();
  const { courses: realCourses, loading, totalPoints: trainingPoints, badges: trainingBadges } = useTrainingCourses();
  const { isCompleted: isGetStartedCompleted } = useGetStartedCompletion();
  
  // Database-backed points and achievements
  const { points: userPoints, isLoading: pointsLoading } = useUserPoints();
  const { achievements, isLoading: achievementsLoading } = useUserAchievements();
  const { completionStatus: journey } = useJourneyCompletion();

  // Use demo data when in demo mode and not cleared
  const showDemoData = isDemoMode && !demoDataCleared;
  const courses = showDemoData ? demoTrainingAchievements.courses : realCourses;
  
  // Combine training points with database points
  const totalPoints = showDemoData 
    ? demoTrainingAchievements.totalPoints 
    : trainingPoints + userPoints.total_points;
  
  // Combine training badges with database achievements
  const badges = showDemoData ? demoTrainingAchievements.badges : trainingBadges;
  
  // Get Started counts as a milestone (demo mode always shows as completed)
  const getStartedComplete = showDemoData || isGetStartedCompleted;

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

  if ((loading || pointsLoading || achievementsLoading) && !isDemoMode) {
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

  // Color themes for stats cards
  const statsConfig = [
    { 
      label: "Total Points", 
      value: totalPoints, 
      icon: Star,
      gradient: "from-amber-500/20 via-yellow-500/20 to-orange-500/20",
      iconBg: "bg-gradient-to-br from-amber-500 to-yellow-500",
      textColor: "text-amber-400",
      borderColor: "border-amber-500/30"
    },
    { 
      label: "Courses Completed", 
      value: totalCoursesCompleted, 
      icon: CheckCircle2,
      gradient: "from-emerald-500/20 via-green-500/20 to-teal-500/20",
      iconBg: "bg-gradient-to-br from-emerald-500 to-green-500",
      textColor: "text-emerald-400",
      borderColor: "border-emerald-500/30"
    },
    { 
      label: "Modules Completed", 
      value: totalModulesCompleted, 
      icon: BookOpen,
      gradient: "from-blue-500/20 via-cyan-500/20 to-sky-500/20",
      iconBg: "bg-gradient-to-br from-blue-500 to-cyan-500",
      textColor: "text-blue-400",
      borderColor: "border-blue-500/30"
    },
    { 
      label: "Badges Earned", 
      value: badges.length + achievements.length, 
      icon: Award,
      gradient: "from-purple-500/20 via-pink-500/20 to-fuchsia-500/20",
      iconBg: "bg-gradient-to-br from-purple-500 to-pink-500",
      textColor: "text-purple-400",
      borderColor: "border-purple-500/30"
    },
  ];
  
  // Current streak display
  const currentStreak = userPoints.current_streak;

  // Badge color rotation
  const badgeColors = [
    { gradient: "from-amber-500/20 to-orange-500/20", border: "border-amber-500/30", icon: "text-amber-400" },
    { gradient: "from-emerald-500/20 to-teal-500/20", border: "border-emerald-500/30", icon: "text-emerald-400" },
    { gradient: "from-blue-500/20 to-indigo-500/20", border: "border-blue-500/30", icon: "text-blue-400" },
    { gradient: "from-purple-500/20 to-pink-500/20", border: "border-purple-500/30", icon: "text-purple-400" },
    { gradient: "from-rose-500/20 to-red-500/20", border: "border-rose-500/30", icon: "text-rose-400" },
    { gradient: "from-cyan-500/20 to-sky-500/20", border: "border-cyan-500/30", icon: "text-cyan-400" },
  ];

  return (
    <div className="container py-8">
      <div className="max-w-4xl mx-auto">
        {/* Demo Mode Activation Tip */}
        <DemoModeActivationTip
          description="sample training achievements, points, and badges"
          className="mb-6"
        />
        {/* Colorful Hero Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600/20 via-pink-500/20 to-amber-500/20 border border-purple-500/20 p-8 mb-8"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-transparent to-amber-500/10" />
          <div className="absolute top-4 right-4 opacity-20">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <Trophy className="w-32 h-32 text-amber-400" />
            </motion.div>
          </div>
          
          <div className="relative z-10 text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Badge className="gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
                <Trophy className="w-4 h-4" />
                Your Achievements
              </Badge>
              {isDemoMode && <DemoDataIndicator label="Viewing sample achievements" clearedLabel="Demo mode active" showActions={false} />}
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 via-pink-400 to-amber-400 bg-clip-text text-transparent">
              Training Achievements
            </h1>
            <p className="text-muted-foreground">
              Track your progress, points, and earned certificates
            </p>
          </div>
        </motion.div>

        {/* Points Display */}
        <PointsDisplay totalPoints={totalPoints} badges={badges} />

        {/* Colorful Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          {statsConfig.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
            >
              <Card className={`bg-gradient-to-br ${stat.gradient} ${stat.borderColor} border overflow-hidden`}>
                <CardContent className="p-4 text-center relative">
                  <div className={`w-12 h-12 mx-auto rounded-xl ${stat.iconBg} flex items-center justify-center mb-3 shadow-lg`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className={`text-3xl font-bold ${stat.textColor}`}>{stat.value}</div>
                  <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Current Streak Display */}
        {currentStreak > 0 && !isDemoMode && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <Card className="mt-6 bg-gradient-to-br from-orange-500/10 to-red-500/10 border-orange-500/30">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="p-3 rounded-full bg-gradient-to-br from-orange-500 to-red-500"
                    >
                      <Flame className="w-6 h-6 text-white" />
                    </motion.div>
                    <div>
                      <h3 className="font-bold text-lg text-orange-400">{currentStreak} Day Streak!</h3>
                      <p className="text-sm text-foreground">
                        Keep it up! Longest: {userPoints.longest_streak} days
                      </p>
                    </div>
                  </div>
                  {userPoints.streak_bonus > 0 && (
                    <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white border-0">
                      +{userPoints.streak_bonus} bonus pts
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Database Achievements Section */}
        {achievements.length > 0 && !isDemoMode && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="mt-6 bg-gradient-to-br from-purple-500/5 to-pink-500/5 border-purple-500/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500">
                    <Trophy className="w-5 h-5 text-white" />
                  </div>
                  <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                    Unlocked Achievements
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {achievements.map((achievement, idx) => {
                    const IconComponent = ICON_MAP[achievement.badge_icon || "Award"] || Award;
                    const iconColor = achievement.badge_color || "text-purple-400";
                    const colorScheme = badgeColors[idx % badgeColors.length];
                    
                    return (
                      <motion.div
                        key={achievement.id}
                        initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{ delay: idx * 0.1, type: "spring" }}
                        whileHover={{ scale: 1.05, rotate: 2 }}
                        className={`p-4 rounded-xl border ${colorScheme.border} bg-gradient-to-br ${colorScheme.gradient} text-center`}
                      >
                        <div className="relative inline-block">
                          <IconComponent className={`w-12 h-12 mx-auto ${iconColor} mb-2`} />
                          <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 2, repeat: Infinity, delay: idx * 0.3 }}
                            className="absolute -top-1 -right-1"
                          >
                            <Sparkles className={`w-4 h-4 ${iconColor}`} />
                          </motion.div>
                        </div>
                        <h4 className="font-semibold text-sm">{achievement.achievement_name}</h4>
                        {achievement.achievement_description && (
                          <p className="text-xs text-muted-foreground mt-1">{achievement.achievement_description}</p>
                        )}
                        <div className="flex items-center justify-center gap-1 mt-2">
                          <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-xs">
                            <Star className="w-3 h-3 mr-1" />
                            {achievement.points_awarded} pts
                          </Badge>
                        </div>
                        {achievement.unlocked_at && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {format(new Date(achievement.unlocked_at), "MMM d, yyyy")}
                          </p>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Training Badges Section */}
        {badges.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
          >
            <Card className="mt-6 bg-gradient-to-br from-cyan-500/5 to-teal-500/5 border-cyan-500/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-cyan-500 to-teal-500">
                    <GraduationCap className="w-5 h-5 text-white" />
                  </div>
                  <span className="bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text text-transparent">
                    Training Badges
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {badges.map((badge, idx) => {
                    const colorScheme = badgeColors[idx % badgeColors.length];
                    return (
                      <motion.div
                        key={badge.id}
                        initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{ delay: idx * 0.1, type: "spring" }}
                        whileHover={{ scale: 1.05, rotate: 2 }}
                        className={`p-4 rounded-xl border ${colorScheme.border} bg-gradient-to-br ${colorScheme.gradient} text-center`}
                      >
                        <div className="relative inline-block">
                          <Award className={`w-12 h-12 mx-auto ${colorScheme.icon} mb-2`} />
                          <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 2, repeat: Infinity, delay: idx * 0.3 }}
                            className="absolute -top-1 -right-1"
                          >
                            <Sparkles className={`w-4 h-4 ${colorScheme.icon}`} />
                          </motion.div>
                        </div>
                        <h4 className="font-semibold text-sm">{badge.badge_name}</h4>
                        {badge.description && (
                          <p className="text-xs text-muted-foreground mt-1">{badge.description}</p>
                        )}
                        {badge.earned_at && (
                          <Badge variant="outline" className="mt-2 text-xs">
                            {format(new Date(badge.earned_at), "MMM d, yyyy")}
                          </Badge>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Milestones Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="mt-6 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 border-cyan-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  Milestones
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Get Started / Snapshot Milestone */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className={`p-5 rounded-xl border text-center transition-all ${
                    getStartedComplete 
                      ? "bg-gradient-to-br from-emerald-500/20 via-green-500/15 to-teal-500/20 border-emerald-500/40 shadow-lg shadow-emerald-500/10" 
                      : "bg-muted/30 border-dashed border-muted-foreground/30"
                  }`}
                >
                  {getStartedComplete ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", bounce: 0.5 }}
                      className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center mb-3 shadow-lg shadow-emerald-500/30"
                    >
                      <CheckCircle2 className="w-8 h-8 text-white" />
                    </motion.div>
                  ) : (
                    <div className="w-16 h-16 mx-auto rounded-full bg-muted/50 flex items-center justify-center mb-3">
                      <Camera className="w-8 h-8 text-muted-foreground" />
                    </div>
                  )}
                  <h4 className={`font-semibold ${getStartedComplete ? "text-emerald-400" : ""}`}>
                    {getStartedComplete ? "Get Started Complete!" : "Get Started"}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {getStartedComplete 
                      ? "You've completed your compliance snapshot assessment" 
                      : "Complete your compliance snapshot to earn this milestone"}
                  </p>
                  {getStartedComplete && (
                    <Badge className="mt-3 bg-gradient-to-r from-emerald-500 to-green-500 text-white border-0">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Done
                    </Badge>
                  )}
                  {!getStartedComplete && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-3 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
                      onClick={() => navigate("/snapshot")}
                    >
                      Start Now
                    </Button>
                  )}
                </motion.div>

                {/* First Course Completed Milestone */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className={`p-5 rounded-xl border text-center transition-all ${
                    totalCoursesCompleted > 0 
                      ? "bg-gradient-to-br from-blue-500/20 via-indigo-500/15 to-purple-500/20 border-blue-500/40 shadow-lg shadow-blue-500/10" 
                      : "bg-muted/30 border-dashed border-muted-foreground/30"
                  }`}
                >
                  {totalCoursesCompleted > 0 ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", bounce: 0.5 }}
                      className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center mb-3 shadow-lg shadow-blue-500/30"
                    >
                      <GraduationCap className="w-8 h-8 text-white" />
                    </motion.div>
                  ) : (
                    <div className="w-16 h-16 mx-auto rounded-full bg-muted/50 flex items-center justify-center mb-3">
                      <GraduationCap className="w-8 h-8 text-muted-foreground" />
                    </div>
                  )}
                  <h4 className={`font-semibold ${totalCoursesCompleted > 0 ? "text-blue-400" : ""}`}>
                    {totalCoursesCompleted > 0 ? "First Course Complete!" : "First Course"}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {totalCoursesCompleted > 0 
                      ? `You've completed ${totalCoursesCompleted} training course${totalCoursesCompleted > 1 ? 's' : ''}` 
                      : "Complete your first training course to earn this milestone"}
                  </p>
                  {totalCoursesCompleted > 0 && (
                    <Badge className="mt-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Done
                    </Badge>
                  )}
                  {totalCoursesCompleted === 0 && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-3 border-purple-500/50 text-purple-400 hover:bg-purple-500/10"
                      onClick={() => navigate("/training-courses")}
                    >
                      Browse Courses
                    </Button>
                  )}
                </motion.div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Compliance Journey – wired to useJourneyCompletion */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.52 }}
        >
          <Card className="mt-6 bg-gradient-to-br from-violet-500/5 to-fuchsia-500/5 border-violet-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500">
                  <Target className="w-5 h-5 text-white" />
                </div>
                <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                  Compliance Journey
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const steps = [
                  { key: "snapshot" as const,        label: "Compliance Snapshot", icon: Camera,        route: "/snapshot",         pts: 100, color: "text-emerald-400", gradient: "from-emerald-500/20 to-green-500/20",   border: "border-emerald-500/30" },
                  { key: "site-prep" as const,      label: "Site Visit Prep",     icon: Building2,     route: "/site-prep",        pts: 150, color: "text-blue-400",    gradient: "from-blue-500/20 to-cyan-500/20",       border: "border-blue-500/30" },
                  { key: "game-plan" as const,      label: "90-Day Game Plan",    icon: Zap,           route: "/first-30-days",    pts: 250, color: "text-amber-400",   gradient: "from-amber-500/20 to-orange-500/20",    border: "border-amber-500/30" },
                  { key: "training" as const,       label: "Training Complete",   icon: GraduationCap, route: "/training-courses", pts: 200, color: "text-purple-400",  gradient: "from-purple-500/20 to-pink-500/20",     border: "border-purple-500/30" },
                  { key: "certifications" as const, label: "Certifications",      icon: Award,         route: "/credentials",      pts: 200, color: "text-cyan-400",    gradient: "from-cyan-500/20 to-teal-500/20",       border: "border-cyan-500/30" },
                  { key: "success" as const,        label: "Full Compliance",     icon: Trophy,        route: "/dashboard",        pts: 500, color: "text-rose-400",    gradient: "from-rose-500/20 to-red-500/20",        border: "border-rose-500/30" },
                ];
                const completedCount = steps.filter(s => journey[s.key]).length;
                const journeyPoints = steps.filter(s => journey[s.key]).reduce((sum, s) => sum + s.pts, 0);
                return (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-sm text-foreground">
                        <span className="font-semibold text-violet-400">{completedCount}/{steps.length}</span> milestones complete
                      </p>
                      {journeyPoints > 0 && (
                        <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
                          <Star className="w-3 h-3 mr-1" /> {journeyPoints} pts earned
                        </Badge>
                      )}
                    </div>
                    <Progress value={(completedCount / steps.length) * 100} className="mb-4 h-2" />
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {steps.map((step, idx) => {
                        const done = journey[step.key];
                        const Icon = step.icon;
                        return (
                          <motion.div
                            key={step.key}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.08, type: "spring" }}
                            whileHover={{ scale: 1.03 }}
                            className={`p-4 rounded-xl border text-center transition-all ${
                              done
                                ? `bg-gradient-to-br ${step.gradient} ${step.border} shadow-md`
                                : "bg-muted/20 border-dashed border-muted-foreground/20"
                            }`}
                          >
                            {done ? (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", bounce: 0.5 }}
                                className="w-12 h-12 mx-auto rounded-full bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center mb-2 shadow-lg"
                              >
                                <CheckCircle2 className="w-6 h-6 text-white" />
                              </motion.div>
                            ) : (
                              <div className="w-12 h-12 mx-auto rounded-full bg-muted/40 flex items-center justify-center mb-2">
                                <Icon className="w-6 h-6 text-muted-foreground/60" />
                              </div>
                            )}
                            <h4 className={`font-semibold text-sm ${done ? step.color : "text-muted-foreground"}`}>
                              {step.label}
                            </h4>
                            {done ? (
                              <Badge className="mt-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px]">
                                <Star className="w-2.5 h-2.5 mr-0.5" /> {step.pts} pts
                              </Badge>
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                className="mt-2 text-xs h-7 border-violet-500/40 text-violet-400 hover:bg-violet-500/10"
                                onClick={() => navigate(step.route)}
                              >
                                Start
                              </Button>
                            )}
                          </motion.div>
                        );
                      })}
                    </div>
                  </>
                );
              })()}
            </CardContent>
          </Card>
        </motion.div>

        {/* First 30 Days Roadmap Milestones */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
        >
          <Card className="mt-6 bg-gradient-to-br from-sky-500/5 to-indigo-500/5 border-sky-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-sky-500 to-indigo-500">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <span className="bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">
                  First 30 Days Roadmap
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {([
                  { id: "roadmap_foundation", icon: Settings, label: "Foundation", days: "Days 1–2", color: "text-blue-400", gradient: "from-blue-500/20 to-sky-500/20", border: "border-blue-500/30" },
                  { id: "roadmap_operations", icon: Zap, label: "Operations", days: "Days 3–5", color: "text-amber-400", gradient: "from-amber-500/20 to-orange-500/20", border: "border-amber-500/30" },
                  { id: "roadmap_golive", icon: Rocket, label: "Go Live", days: "Days 6–7", color: "text-green-400", gradient: "from-green-500/20 to-emerald-500/20", border: "border-green-500/30" },
                  { id: "roadmap_optimize", icon: TrendingUp, label: "Optimize", days: "Days 8–30", color: "text-purple-400", gradient: "from-purple-500/20 to-pink-500/20", border: "border-purple-500/30" },
                ] as const).map((phase, idx) => {
                  const isUnlocked = achievements.some(a => a.achievement_id === phase.id);
                  const def = ACHIEVEMENT_DEFINITIONS[phase.id as keyof typeof ACHIEVEMENT_DEFINITIONS];
                  return (
                    <motion.div
                      key={phase.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.1, type: "spring" }}
                      whileHover={{ scale: 1.05 }}
                      className={`p-4 rounded-xl border text-center transition-all ${
                        isUnlocked
                          ? `bg-gradient-to-br ${phase.gradient} ${phase.border} shadow-md`
                          : "bg-muted/20 border-dashed border-muted-foreground/20"
                      }`}
                    >
                      {isUnlocked ? (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", bounce: 0.5 }}
                        >
                          <phase.icon className={`w-10 h-10 mx-auto ${phase.color} mb-2`} />
                        </motion.div>
                      ) : (
                        <phase.icon className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                      )}
                      <h4 className={`font-semibold text-sm ${isUnlocked ? phase.color : "text-muted-foreground"}`}>
                        {def?.name ?? phase.label}
                      </h4>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{phase.days}</p>
                      {isUnlocked ? (
                        <Badge className="mt-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px]">
                          <Star className="w-2.5 h-2.5 mr-0.5" /> {def?.points ?? 0} pts
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="mt-2 text-[10px] text-muted-foreground">
                          Locked
                        </Badge>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {/* 30-Day Champion badge */}
              {(() => {
                const isChampion = achievements.some(a => a.achievement_id === "roadmap_complete");
                return (
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className={`mt-4 p-4 rounded-xl border text-center transition-all ${
                      isChampion
                        ? "bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-orange-500/20 border-amber-500/40 shadow-lg"
                        : "bg-muted/20 border-dashed border-muted-foreground/20"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-3">
                      <Trophy className={`w-8 h-8 ${isChampion ? "text-amber-400" : "text-muted-foreground/40"}`} />
                      <div className="text-left">
                        <h4 className={`font-bold ${isChampion ? "text-amber-400" : "text-muted-foreground"}`}>
                          30-Day Champion
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          {isChampion ? "All phases complete! +1000 bonus points" : "Complete all 4 phases to earn this ultimate badge"}
                        </p>
                      </div>
                      {isChampion && (
                        <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
                          <Star className="w-3 h-3 mr-1" /> 1000 pts
                        </Badge>
                      )}
                    </div>
                  </motion.div>
                );
              })()}

              {!achievements.some(a => a.achievement_id?.startsWith("roadmap_")) && (
                <div className="text-center mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-sky-500/50 text-sky-400 hover:bg-sky-500/10"
                    onClick={() => navigate("/first-30-days")}
                  >
                    <Calendar className="w-4 h-4 mr-1" /> Start Your 30-Day Journey
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="mt-6 bg-gradient-to-br from-emerald-500/5 to-green-500/5 border-emerald-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500 to-green-500">
                  <CheckCircle2 className="w-5 h-5 text-white" />
                </div>
                <span className="bg-gradient-to-r from-emerald-400 to-green-400 bg-clip-text text-transparent">
                  Completed Courses
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {completedCourses.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto rounded-full bg-muted/50 flex items-center justify-center mb-4">
                    <GraduationCap className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground">No courses completed yet</p>
                  <Button 
                    className="mt-4 bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white border-0"
                    onClick={() => navigate("/training-courses")}
                  >
                    Browse Courses
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {completedCourses.map((course, idx) => (
                    <motion.div 
                      key={course.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      whileHover={{ scale: 1.01, x: 5 }}
                      className="flex items-center justify-between p-4 rounded-xl border bg-gradient-to-r from-emerald-500/10 to-green-500/10 border-emerald-500/30"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500 to-green-500">
                          <CheckCircle2 className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h4 className="font-medium">{course.title}</h4>
                          <p className="text-sm text-foreground">
                            {course.modules?.length || 0} modules • {course.estimated_minutes} min
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className="gap-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
                          <Star className="w-3 h-3" />
                          {course.progress?.points_earned || course.points_value} pts
                        </Badge>
                        {course.progress?.completed_at && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {format(new Date(course.progress.completed_at), "MMM d, yyyy")}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* In Progress Courses */}
        {inProgressCourses.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <Card className="mt-6 bg-gradient-to-br from-amber-500/5 to-orange-500/5 border-amber-500/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500">
                    <Clock className="w-5 h-5 text-white" />
                  </div>
                  <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
                    In Progress
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {inProgressCourses.map((course, idx) => {
                    const completedModules = course.modules?.filter(m => m.completed).length || 0;
                    const totalModules = course.modules?.length || 0;
                    const progress = totalModules > 0 ? (completedModules / totalModules) * 100 : 0;

                    return (
                      <motion.div 
                        key={course.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        whileHover={{ scale: 1.01 }}
                        className="p-4 rounded-xl border bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-amber-500/30 cursor-pointer"
                        onClick={() => navigate("/training-courses")}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium">{course.title}</h4>
                          <Badge variant="outline" className="border-amber-500/50 text-amber-400">
                            {completedModules}/{totalModules} modules
                          </Badge>
                        </div>
                        <div className="relative h-3 bg-muted rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                          />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}

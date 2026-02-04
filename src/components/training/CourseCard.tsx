import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Clock, 
  Star, 
  BookOpen, 
  Trophy, 
  ChevronRight, 
  CheckCircle2,
  Zap,
  GraduationCap
} from "lucide-react";
import { TrainingCourse } from "@/hooks/useTrainingCourses";
import { motion } from "framer-motion";

interface CourseCardProps {
  course: TrainingCourse;
  onStart: (courseId: string) => void;
  onContinue: (courseId: string) => void;
}

const difficultyColors = {
  beginner: "bg-traffic-green/10 text-traffic-green border-traffic-green/20",
  intermediate: "bg-traffic-yellow/10 text-traffic-yellow border-traffic-yellow/20",
  advanced: "bg-traffic-red/10 text-traffic-red border-traffic-red/20",
};

const categoryIcons = {
  rights: "🛡️",
  documentation: "📋",
  compliance: "⚠️",
};

export function CourseCard({ course, onStart, onContinue }: CourseCardProps) {
  const completedModules = course.modules?.filter(m => m.completed).length || 0;
  const totalModules = course.modules?.length || 0;
  const progressPercent = totalModules > 0 ? (completedModules / totalModules) * 100 : 0;
  
  const status = course.progress?.status || "not_started";
  const isCompleted = status === "completed";
  const isInProgress = status === "in_progress";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`h-full flex flex-col transition-all hover:shadow-lg ${
        isCompleted ? "border-traffic-green/50 bg-traffic-green/5" : "border-border"
      }`}>
        <CardHeader className="pb-3 p-3 sm:p-6 sm:pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-lg sm:text-2xl">{categoryIcons[course.category as keyof typeof categoryIcons] || "📚"}</span>
              <Badge 
                variant="outline" 
                className={`text-[10px] sm:text-xs ${difficultyColors[course.difficulty_level as keyof typeof difficultyColors]}`}
              >
                {course.difficulty_level}
              </Badge>
            </div>
            <div className="flex items-center gap-1 text-accent flex-shrink-0">
              <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-accent" />
              <span className="font-bold text-sm sm:text-base">{course.points_value}</span>
              <span className="text-[10px] sm:text-xs text-muted-foreground">pts</span>
            </div>
          </div>
          
          <CardTitle className="text-sm sm:text-lg mt-2 sm:mt-3 flex items-center gap-2">
            <span className="line-clamp-2">{course.title}</span>
            {isCompleted && <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-traffic-green flex-shrink-0" />}
          </CardTitle>
          
          <CardDescription className="text-xs sm:text-sm line-clamp-2">
            {course.description}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col justify-end gap-3 sm:gap-4 p-3 sm:p-6 pt-0 sm:pt-0">
          {/* Course Stats */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-[10px] sm:text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>{course.estimated_minutes} min</span>
            </div>
            <div className="flex items-center gap-1">
              <BookOpen className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>{totalModules} <span className="hidden sm:inline">modules</span><span className="sm:hidden">mod</span></span>
            </div>
            {course.modules?.some(m => m.case_studies && m.case_studies.length > 0) && (
              <div className="flex items-center gap-1">
                <GraduationCap className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Case studies</span>
                <span className="sm:hidden">Cases</span>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          {(isInProgress || isCompleted) && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">{completedModules}/{totalModules} modules</span>
              </div>
              <Progress value={progressPercent} className="h-2" />
            </div>
          )}

          {/* Points Earned */}
          {course.progress?.points_earned && course.progress.points_earned > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <Trophy className="w-4 h-4 text-accent" />
              <span className="font-medium text-accent">{course.progress.points_earned} points earned</span>
            </div>
          )}

          {/* Action Button */}
          {isCompleted ? (
            <Button 
              variant="outline" 
              className="w-full gap-2 border-traffic-green text-traffic-green hover:bg-traffic-green/10"
              onClick={() => onContinue(course.id)}
            >
              <CheckCircle2 className="w-4 h-4" />
              Review Course
            </Button>
          ) : isInProgress ? (
            <Button 
              className="w-full gap-2 bg-primary"
              onClick={() => onContinue(course.id)}
            >
              <Zap className="w-4 h-4" />
              Continue Learning
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button 
              variant="outline" 
              className="w-full gap-2"
              onClick={() => onStart(course.id)}
            >
              <BookOpen className="w-4 h-4" />
              Start Course
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

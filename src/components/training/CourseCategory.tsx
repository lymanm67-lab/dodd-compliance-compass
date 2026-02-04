import { useState, useEffect } from "react";
import { ChevronDown, Volume2, VolumeX, Star, Clock, Award } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { TrainingCourse } from "@/hooks/useTrainingCourses";
import { CourseCard } from "./CourseCard";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";

interface CourseCategoryProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  courses: TrainingCourse[];
  defaultOpen?: boolean;
  onStartCourse: (courseId: string) => void;
  onContinueCourse: (courseId: string) => void;
}

export function CourseCategory({
  title,
  description,
  icon,
  courses,
  defaultOpen = false,
  onStartCourse,
  onContinueCourse,
}: CourseCategoryProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const totalPoints = courses.reduce((sum, c) => sum + c.points_value, 0);
  const totalMinutes = courses.reduce((sum, c) => sum + c.estimated_minutes, 0);
  const completedCourses = courses.filter(c => c.progress?.status === "completed").length;

  const getTTSContent = () => {
    const courseList = courses
      .map(c => `${c.title}, worth ${c.points_value} points, takes about ${c.estimated_minutes} minutes`)
      .join(". ");
    
    return `${title}. ${description}. This category contains ${courses.length} courses worth a total of ${totalPoints} points. The courses are: ${courseList}.`;
  };

  const handleSpeak = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    await waitForVoices();
    const utterance = createNaturalUtterance(getTTSContent());
    
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  if (courses.length === 0) return null;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="mb-6">
      <Card className="overflow-hidden">
        <CollapsibleTrigger asChild>
          <CardContent className="p-3 sm:p-4 cursor-pointer hover:bg-muted/50 transition-colors">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
                <div className="p-2 sm:p-3 rounded-xl bg-primary/10 text-primary flex-shrink-0">
                  {icon}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm sm:text-lg font-semibold flex items-center gap-1 sm:gap-2 flex-wrap">
                    <span className="truncate">{title}</span>
                    <Badge variant="secondary" className="text-[10px] sm:text-xs flex-shrink-0">
                      {courses.length}
                      <span className="hidden sm:inline ml-1">{courses.length === 1 ? "Course" : "Courses"}</span>
                    </Badge>
                    {completedCourses > 0 && (
                      <Badge variant="outline" className="gap-1 text-traffic-green border-traffic-green text-[10px] sm:text-xs flex-shrink-0">
                        <Award className="w-3 h-3" />
                        <span className="hidden sm:inline">{completedCourses} Completed</span>
                        <span className="sm:hidden">{completedCourses}</span>
                      </Badge>
                    )}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground line-clamp-1 sm:line-clamp-none">{description}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-accent" />
                    {totalPoints} pts
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {totalMinutes} min
                  </span>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleSpeak}
                  className="h-8 w-8"
                  title={isSpeaking ? "Stop reading" : "Read category aloud"}
                >
                  {isSpeaking ? (
                    <VolumeX className="h-4 w-4 text-primary" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </Button>

                <motion.div
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                </motion.div>
              </div>
            </div>
          </CardContent>
        </CollapsibleTrigger>

        <AnimatePresence>
          {isOpen && (
            <CollapsibleContent forceMount>
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="px-4 pb-4 pt-2 border-t bg-muted/30">
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {courses.map((course) => (
                      <CourseCardWithTTS
                        key={course.id}
                        course={course}
                        onStart={onStartCourse}
                        onContinue={onContinueCourse}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            </CollapsibleContent>
          )}
        </AnimatePresence>
      </Card>
    </Collapsible>
  );
}

// Course card with TTS for individual modules
function CourseCardWithTTS({
  course,
  onStart,
  onContinue,
}: {
  course: TrainingCourse;
  onStart: (id: string) => void;
  onContinue: (id: string) => void;
}) {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const getCourseTTS = () => {
    const moduleList = course.modules
      ?.map(m => `Module: ${m.title}, worth ${m.points_value} points. ${m.description || ""}`)
      .join(". ") || "";
    
    return `${course.title}. ${course.description || ""}. Difficulty: ${course.difficulty_level}. Estimated time: ${course.estimated_minutes} minutes. Total points: ${course.points_value}. ${course.modules?.length || 0} modules included. ${moduleList}`;
  };

  const handleSpeak = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    await waitForVoices();
    const utterance = createNaturalUtterance(getCourseTTS());
    
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={handleSpeak}
        className="absolute top-2 right-2 z-10 h-8 w-8 bg-background/80 backdrop-blur-sm"
        title={isSpeaking ? "Stop reading" : "Read course details aloud"}
      >
        {isSpeaking ? (
          <VolumeX className="h-4 w-4 text-primary" />
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
      </Button>
      <CourseCard
        course={course}
        onStart={onStart}
        onContinue={onContinue}
      />
    </div>
  );
}

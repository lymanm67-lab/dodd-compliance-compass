import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useDemo, demoTrainingAchievements } from "@/contexts/DemoContext";
import { toast } from "@/hooks/use-toast";
import confetti from "canvas-confetti";

export interface TrainingCourse {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  points_value: number;
  estimated_minutes: number;
  difficulty_level: string;
  category: string;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  is_refresher?: boolean;
  disclaimer_text?: string | null;
  modules?: TrainingModule[];
  progress?: CourseProgress;
}

export interface TrainingModule {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  content: string | null;
  video_url: string | null;
  points_value: number;
  sort_order: number;
  case_studies?: CaseStudy[];
  completed?: boolean;
}

export interface CaseStudy {
  id: string;
  module_id: string;
  title: string;
  scenario: string;
  questions: CaseStudyQuestion[];
  correct_answers: Record<string, string>;
  points_value: number;
  sort_order: number;
}

export interface CaseStudyQuestion {
  id: string;
  question: string;
  options: string[];
}

export interface CourseProgress {
  id: string;
  user_id: string;
  course_id: string;
  status: "not_started" | "in_progress" | "completed";
  started_at: string | null;
  completed_at: string | null;
  points_earned: number;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_type: string;
  badge_name: string;
  description: string | null;
  earned_at: string;
}

// Helper to map demo categories to page filter categories
function mapDemoCategoryToPageCategory(demoCategory: string): string {
  const mapping: Record<string, string> = {
    "Core Training": "rights",
    "Health & Safety": "safety",
    "Compliance": "compliance",
    "Documentation": "documentation",
    "Employment": "employment",
    "Technology": "technology",
    "Empathy": "empathy",
  };
  return mapping[demoCategory] || "compliance";
}

export function useTrainingCourses() {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const [courses, setCourses] = useState<TrainingCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPoints, setTotalPoints] = useState(0);
  const [badges, setBadges] = useState<UserBadge[]>([]);

  const fetchCourses = useCallback(async () => {
    // If demo mode is active, use demo data
    if (isDemoMode) {
      setLoading(true);
      // Transform demo data to match TrainingCourse structure with categories
      const demoCourses = demoTrainingAchievements.courses.map((course) => ({
        ...course,
        is_refresher: course.category === "Compliance" || course.category === "Health & Safety",
        disclaimer_text: course.category === "Compliance" || course.category === "Health & Safety" 
          ? "This is a refresher course and does not replace official DODD-required training."
          : null,
        // Map demo categories to page categories
        category: mapDemoCategoryToPageCategory(course.category),
      }));
      setCourses(demoCourses as TrainingCourse[]);
      setBadges(demoTrainingAchievements.badges as UserBadge[]);
      setTotalPoints(demoTrainingAchievements.totalPoints);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      
      // Fetch courses
      const { data: coursesData, error: coursesError } = await supabase
        .from("training_courses")
        .select("*")
        .order("sort_order", { ascending: true });

      if (coursesError) throw coursesError;

      // Fetch modules for each course
      const { data: modulesData, error: modulesError } = await supabase
        .from("training_modules")
        .select("*")
        .order("sort_order", { ascending: true });

      if (modulesError) throw modulesError;

      // Fetch case studies
      const { data: caseStudiesData, error: caseStudiesError } = await supabase
        .from("training_case_studies")
        .select("*")
        .order("sort_order", { ascending: true });

      if (caseStudiesError) throw caseStudiesError;

      // If user is logged in, fetch their progress
      let courseProgressMap = new Map<string, CourseProgress>();
      let moduleProgressSet = new Set<string>();
      let earnedPoints = 0;

      if (user) {
        const { data: courseProgress } = await supabase
          .from("user_course_progress")
          .select("*")
          .eq("user_id", user.id);

        const { data: moduleProgress } = await supabase
          .from("user_module_progress")
          .select("*")
          .eq("user_id", user.id);

        const { data: userBadges } = await supabase
          .from("user_training_badges")
          .select("*")
          .eq("user_id", user.id);

        if (courseProgress) {
          courseProgress.forEach((p) => {
            courseProgressMap.set(p.course_id, p as CourseProgress);
            earnedPoints += p.points_earned || 0;
          });
        }

        if (moduleProgress) {
          moduleProgress.forEach((p) => {
            if (p.completed) moduleProgressSet.add(p.module_id);
            earnedPoints += p.points_earned || 0;
          });
        }

        if (userBadges) {
          setBadges(userBadges as UserBadge[]);
        }
      }

      setTotalPoints(earnedPoints);

      // Build nested structure
      const modulesWithCaseStudies = (modulesData || []).map((module) => ({
        ...module,
        case_studies: (caseStudiesData || [])
          .filter((cs) => cs.module_id === module.id)
          .map((cs) => ({
            ...cs,
            questions: (Array.isArray(cs.questions) ? cs.questions : []) as unknown as CaseStudyQuestion[],
            correct_answers: (cs.correct_answers || {}) as unknown as Record<string, string>,
          })),
        completed: moduleProgressSet.has(module.id),
      }));

      const coursesWithModules = (coursesData || []).map((course) => ({
        ...course,
        modules: modulesWithCaseStudies.filter((m) => m.course_id === course.id),
        progress: courseProgressMap.get(course.id),
      }));

      setCourses(coursesWithModules as TrainingCourse[]);
    } catch (error: any) {
      console.error("Error fetching training courses:", error);
    } finally {
      setLoading(false);
    }
  }, [user, isDemoMode]);

  const startCourse = async (courseId: string) => {
    if (!user) {
      toast({
        title: "Sign in Required",
        description: "Please sign in to track your progress.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase.from("user_course_progress").upsert({
        user_id: user.id,
        course_id: courseId,
        status: "in_progress",
        started_at: new Date().toISOString(),
      });

      if (error) throw error;
      await fetchCourses();
      
      toast({
        title: "Course Started! 🎯",
        description: "Good luck on your learning journey!",
      });
    } catch (error: any) {
      console.error("Error starting course:", error);
    }
  };

  const completeModule = async (moduleId: string, pointsEarned: number) => {
    if (!user) return;

    try {
      const { error } = await supabase.from("user_module_progress").upsert({
        user_id: user.id,
        module_id: moduleId,
        completed: true,
        completed_at: new Date().toISOString(),
        points_earned: pointsEarned,
      });

      if (error) throw error;

      // Trigger celebration
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ["#C5A028", "#3B82F6", "#22C55E"],
      });

      toast({
        title: `+${pointsEarned} Points! 🎉`,
        description: "Module completed successfully!",
      });

      await fetchCourses();
    } catch (error: any) {
      console.error("Error completing module:", error);
    }
  };

  const submitCaseStudy = async (
    caseStudyId: string,
    answers: Record<string, string>,
    correctAnswers: Record<string, string>,
    maxPoints: number
  ) => {
    if (!user) return { passed: false, score: 0 };

    // Calculate score
    const totalQuestions = Object.keys(correctAnswers).length;
    let correctCount = 0;
    Object.keys(correctAnswers).forEach((key) => {
      if (answers[key] === correctAnswers[key]) correctCount++;
    });

    const score = Math.round((correctCount / totalQuestions) * 100);
    const passed = score >= 70;
    const pointsEarned = passed ? maxPoints : Math.round(maxPoints * 0.25);

    try {
      const { error } = await supabase.from("user_case_study_attempts").insert({
        user_id: user.id,
        case_study_id: caseStudyId,
        answers,
        score,
        passed,
        points_earned: pointsEarned,
      });

      if (error) throw error;

      if (passed) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#22C55E", "#C5A028", "#3B82F6"],
        });
        
        toast({
          title: `Case Study Passed! +${pointsEarned} Points 🏆`,
          description: `You scored ${score}%! Great analysis!`,
        });
      } else {
        toast({
          title: `Keep Learning! +${pointsEarned} Points`,
          description: `You scored ${score}%. Review the material and try again!`,
          variant: "destructive",
        });
      }

      await fetchCourses();
      return { passed, score };
    } catch (error: any) {
      console.error("Error submitting case study:", error);
      return { passed: false, score: 0 };
    }
  };

  const completeCourse = async (courseId: string, totalPointsEarned: number) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from("user_course_progress")
        .update({
          status: "completed",
          completed_at: new Date().toISOString(),
          points_earned: totalPointsEarned,
        })
        .eq("user_id", user.id)
        .eq("course_id", courseId);

      if (error) throw error;

      // Award course completion badge
      const course = courses.find((c) => c.id === courseId);
      if (course) {
        await supabase.from("user_training_badges").upsert({
          user_id: user.id,
          badge_type: `course_${courseId}`,
          badge_name: `${course.title} Graduate`,
          description: `Completed the ${course.title} course`,
        });
      }

      // Big celebration
      const duration = 3000;
      const end = Date.now() + duration;
      const runConfetti = () => {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.7 },
          colors: ["#C5A028", "#3B82F6", "#22C55E"],
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.7 },
          colors: ["#C5A028", "#3B82F6", "#22C55E"],
        });
        if (Date.now() < end) requestAnimationFrame(runConfetti);
      };
      runConfetti();

      toast({
        title: "🎓 Course Completed!",
        description: `You've earned ${totalPointsEarned} points and a new badge!`,
      });

      await fetchCourses();
    } catch (error: any) {
      console.error("Error completing course:", error);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  return {
    courses,
    loading,
    totalPoints,
    badges,
    startCourse,
    completeModule,
    submitCaseStudy,
    completeCourse,
    refetch: fetchCourses,
  };
}

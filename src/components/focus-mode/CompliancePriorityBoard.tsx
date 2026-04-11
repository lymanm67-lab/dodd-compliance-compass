import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, CheckCircle2, Circle, Trash2, Shield, Clock, Users, FileText, GraduationCap, ArrowDown } from "lucide-react";

const categories = [
  { id: "critical_today", label: "Critical Today", icon: Shield, color: "text-rose-400", bg: "bg-rose-500/10 border-rose-500/20" },
  { id: "important_week", label: "Important This Week", icon: Clock, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  { id: "review_readiness", label: "Review Readiness", icon: FileText, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  { id: "staff_followup", label: "Staff Follow-Up", icon: Users, color: "text-violet-400", bg: "bg-violet-500/10 border-violet-500/20" },
  { id: "documentation", label: "Documentation Cleanup", icon: FileText, color: "text-cyan-400", bg: "bg-cyan-500/10 border-cyan-500/20" },
  { id: "training", label: "Policy & Training", icon: GraduationCap, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
  { id: "delegate", label: "Can Delegate", icon: Users, color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" },
  { id: "delay", label: "Can Delay", icon: ArrowDown, color: "text-gray-400", bg: "bg-gray-500/10 border-gray-500/20" },
];

type Task = {
  id: string;
  title: string;
  category: string;
  status: string;
};

export function CompliancePriorityBoard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("critical_today");

  useEffect(() => {
    if (!user?.id) return;
    supabase
      .from("focus_priority_tasks")
      .select("id, title, category, status")
      .eq("user_id", user.id)
      .order("sort_order")
      .then(({ data }) => { if (data) setTasks(data); });
  }, [user?.id]);

  const addTask = async () => {
    if (!newTask.trim() || !user?.id) return;
    const { data } = await supabase.from("focus_priority_tasks").insert({
      user_id: user.id,
      title: newTask.trim(),
      category: selectedCategory,
    }).select("id, title, category, status").single();
    if (data) { setTasks([...tasks, data]); setNewTask(""); toast.success("Task added"); }
  };

  const toggleTask = async (id: string, current: string) => {
    const next = current === "done" ? "pending" : "done";
    await supabase.from("focus_priority_tasks").update({ status: next }).eq("id", id);
    setTasks(tasks.map(t => t.id === id ? { ...t, status: next } : t));
  };

  const deleteTask = async (id: string) => {
    await supabase.from("focus_priority_tasks").delete().eq("id", id);
    setTasks(tasks.filter(t => t.id !== id));
  };

  const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
  const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-5">
      {/* Add Task */}
      <motion.div variants={item}>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-3">
            <p className="text-xs uppercase tracking-widest text-white/40">Add Priority Task</p>
            <div className="flex gap-2">
              <Input
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTask()}
                placeholder="Task description..."
                className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30"
              />
              <Button onClick={addTask} className="bg-amber-500 hover:bg-amber-600 shrink-0">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {categories.map(c => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCategory(c.id)}
                  className={`text-[10px] px-2.5 py-1 rounded-full border transition-all ${
                    selectedCategory === c.id ? `${c.bg} ${c.color}` : "border-white/10 text-white/40 hover:text-white/60"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map(cat => {
          const catTasks = tasks.filter(t => t.category === cat.id);
          if (catTasks.length === 0) return null;
          const Icon = cat.icon;
          return (
            <motion.div key={cat.id} variants={item}>
              <Card className={`border ${cat.bg} text-white`}>
                <CardContent className="p-4">
                  <p className={`text-xs uppercase tracking-widest ${cat.color} flex items-center gap-2 mb-3`}>
                    <Icon className="h-3.5 w-3.5" /> {cat.label}
                    <span className="ml-auto text-white/30">{catTasks.length}</span>
                  </p>
                  <div className="space-y-1.5">
                    {catTasks.map(t => (
                      <div key={t.id} className="flex items-center gap-2 group">
                        <button onClick={() => toggleTask(t.id, t.status)}>
                          {t.status === "done" ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <Circle className="h-4 w-4 text-white/30 group-hover:text-white/60" />
                          )}
                        </button>
                        <span className={`text-sm flex-1 ${t.status === "done" ? "line-through text-white/30" : "text-white/80"}`}>
                          {t.title}
                        </span>
                        <button onClick={() => deleteTask(t.id)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 className="h-3.5 w-3.5 text-white/30 hover:text-rose-400" />
                        </button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {tasks.length === 0 && (
        <motion.div variants={item} className="text-center py-12 text-white/30">
          <Shield className="h-10 w-10 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No priority tasks yet. Add one above to get started.</p>
        </motion.div>
      )}
    </motion.div>
  );
}

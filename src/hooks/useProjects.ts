import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  client_name: string | null;
  start_date: string | null;
  target_end_date: string | null;
  status: string;
  priority: string;
  percent_complete: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectTask {
  id: string;
  project_id: string;
  user_id: string;
  title: string;
  description: string | null;
  assigned_to: string | null;
  due_date: string | null;
  status: string;
  percent_complete: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export function useProjects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching projects:", error);
    } else {
      setProjects((data as Project[]) || []);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const createProject = async (project: Partial<Project>) => {
    if (!user) return null;
    const row = { ...project, user_id: user.id, name: project.name ?? "" };
    const { data, error } = await supabase
      .from("projects")
      .insert(row)
      .select()
      .single();

    if (error) {
      toast.error("Failed to create project");
      return null;
    }
    toast.success("Project created");
    await fetchProjects();
    return data as Project;
  };

  const updateProject = async (id: string, updates: Partial<Project>) => {
    const { error } = await supabase
      .from("projects")
      .update(updates)
      .eq("id", id);

    if (error) {
      toast.error("Failed to update project");
      return false;
    }
    await fetchProjects();
    return true;
  };

  const deleteProject = async (id: string) => {
    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", id);

    if (error) {
      toast.error("Failed to delete project");
      return false;
    }
    toast.success("Project deleted");
    await fetchProjects();
    return true;
  };

  return { projects, loading, fetchProjects, createProject, updateProject, deleteProject };
}

export function useProjectTasks(projectId: string | null) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchTasks = useCallback(async () => {
    if (!user || !projectId) { setTasks([]); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from("project_tasks")
      .select("*")
      .eq("project_id", projectId)
      .order("sort_order", { ascending: true });

    if (error) console.error("Error fetching tasks:", error);
    else setTasks((data as ProjectTask[]) || []);
    setLoading(false);
  }, [user, projectId]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (task: Partial<ProjectTask>) => {
    if (!user || !projectId) return null;
    const row = { ...task, user_id: user.id, project_id: projectId, title: task.title ?? "" };
    const { data, error } = await supabase
      .from("project_tasks")
      .insert(row)
      .select()
      .single();

    if (error) { toast.error("Failed to add task"); return null; }
    await fetchTasks();
    return data as ProjectTask;
  };

  const updateTask = async (id: string, updates: Partial<ProjectTask>) => {
    const { error } = await supabase
      .from("project_tasks")
      .update(updates)
      .eq("id", id);

    if (error) { toast.error("Failed to update task"); return false; }
    await fetchTasks();
    return true;
  };

  const deleteTask = async (id: string) => {
    const { error } = await supabase
      .from("project_tasks")
      .delete()
      .eq("id", id);

    if (error) { toast.error("Failed to delete task"); return false; }
    await fetchTasks();
    return true;
  };

  return { tasks, loading, fetchTasks, createTask, updateTask, deleteTask };
}

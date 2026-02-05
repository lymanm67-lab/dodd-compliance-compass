import { useState } from "react";
import { useProjects, useProjectTasks } from "@/hooks/useProjects";
import { useProviderType } from "@/hooks/useProviderType";
import { CreateProjectDialog } from "@/components/projects/CreateProjectDialog";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectDetailPanel } from "@/components/projects/ProjectDetailPanel";
import { Loader2, FolderKanban, Briefcase } from "lucide-react";
import { Helmet } from "react-helmet-async";

export default function ProjectsPage() {
  const { providerType } = useProviderType();
  const isConsultant = providerType === "consultant";
  const { projects, loading, createProject, updateProject, deleteProject } = useProjects();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { tasks, loading: tasksLoading, createTask, updateTask, deleteTask } = useProjectTasks(selectedId);

  const selectedProject = projects.find((p) => p.id === selectedId) || null;

  return (
    <>
      <Helmet>
        <title>{isConsultant ? "Client Projects" : "Operational Projects"} | FocusOS</title>
      </Helmet>

      <div className="space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary to-primary/80">
              {isConsultant ? (
                <Briefcase className="h-5 w-5 text-primary-foreground" />
              ) : (
                <FolderKanban className="h-5 w-5 text-primary-foreground" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {isConsultant ? "Client Projects" : "Operational Projects"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {isConsultant
                  ? "Track engagements, deliverables, and milestones across your clients"
                  : "Manage operational milestones, licensing, and setup tasks"}
              </p>
            </div>
          </div>
          <CreateProjectDialog onCreate={createProject} />
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <FolderKanban className="h-12 w-12 text-muted-foreground/50 mx-auto" />
            <h2 className="text-lg font-semibold text-foreground">No projects yet</h2>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              {isConsultant
                ? "Create your first client project to start tracking engagements and deliverables."
                : "Create your first operational project to track licensing, certifications, and setup milestones."}
            </p>
            <CreateProjectDialog onCreate={createProject} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Project list */}
            <div className="lg:col-span-4 space-y-3">
              {projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  isSelected={selectedId === project.id}
                  onSelect={() => setSelectedId(project.id)}
                  onDelete={() => {
                    if (selectedId === project.id) setSelectedId(null);
                    deleteProject(project.id);
                  }}
                />
              ))}
            </div>

            {/* Detail panel */}
            <div className="lg:col-span-8">
              {selectedProject ? (
                <ProjectDetailPanel
                  project={selectedProject}
                  tasks={tasks}
                  tasksLoading={tasksLoading}
                  onUpdateProject={updateProject}
                  onCreateTask={createTask}
                  onUpdateTask={updateTask}
                  onDeleteTask={deleteTask}
                />
              ) : (
                <div className="flex items-center justify-center h-64 text-muted-foreground text-sm border rounded-lg border-dashed">
                  Select a project to view tasks and details
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

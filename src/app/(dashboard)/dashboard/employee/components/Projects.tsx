"use client";

import { ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import ProjectCard, {
  type ProjectItem,
} from "@/components/dashboard/ProjectCard";
import { apiFetch } from "@/lib/api";

type ProjectCardVariant = "dashboard" | "projects";

const formatDateLabel = (value?: string | null) => {
  if (!value) return undefined;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;

  return date.toLocaleDateString();
};

const normalizeProgress = (value: unknown) => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.max(0, Math.min(100, value));
  }

  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return Math.max(0, Math.min(100, parsed));
    }
  }

  return undefined;
};

// COMMENTED OUT DUMMY DATA - Now using API endpoint: http://localhost:5000/api/projects/user/projects
// const DUMMY_PROJECTS: ProjectItem[] = [
//   {
//     id: "1",
//     code: "PROJ-001",
//     name: "Website Redesign",
//     createdAtLabel: "Jan 15, 2025",
//     priority: "High",
//     allTasks: 24,
//     activeTasks: 8,
//     assignees: [
//       { id: "1", name: "John Doe", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=John" },
//       { id: "2", name: "Jane Smith", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jane" },
//     ],
//     extraAssigneesCount: 2,
//   },
//   {
//     id: "2",
//     code: "PROJ-002",
//     name: "Mobile App Development",
//     createdAtLabel: "Feb 3, 2025",
//     priority: "Medium",
//     allTasks: 18,
//     activeTasks: 5,
//     assignees: [
//       { id: "3", name: "Alex Johnson", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex" },
//     ],
//   },
//   {
//     id: "3",
//     code: "PROJ-003",
//     name: "Database Optimization",
//     createdAtLabel: "Mar 10, 2025",
//     priority: "Medium",
//     allTasks: 12,
//     activeTasks: 3,
//     assignees: [
//       { id: "4", name: "Sarah Wilson", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah" },
//       { id: "5", name: "Mike Brown", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mike" },
//     ],
//   },
//   {
//     id: "4",
//     code: "PROJ-004",
//     name: "API Integration",
//     createdAtLabel: "Mar 22, 2025",
//     priority: "Low",
//     allTasks: 8,
//     activeTasks: 2,
//     assignees: [
//       { id: "6", name: "Tom Harris", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Tom" },
//     ],
//   },
// ];

interface ProjectsProps {
  projects?: ProjectItem[];
  onViewAll?: () => void;
  variant?: ProjectCardVariant;
  onSelectProject?: (project: ProjectItem) => void;
  setActiveSection?: (section: string) => void;
}

export default function Projects({
  projects = [],
  onViewAll,
  variant,
  onSelectProject,
  setActiveSection,
}: ProjectsProps) {
  const [myProjects, setMyProjects] = useState<ProjectItem[]>(projects || []);

  useEffect(() => {
    if (projects && projects.length > 0) {
      setMyProjects(projects);
      return;
    }

    if (variant !== "projects") return;

    let isMounted = true;
    const fetchMyProjects = async () => {
      try {
        const res = await apiFetch("/projects/user/projects");

        if (res.ok && isMounted) {
          const json = await res.json();

          const mapped = json.data.map((p: any) => {
            const hasTaskArray = Array.isArray(p.tasks) && p.tasks.length > 0;
            const totalTasks = hasTaskArray
              ? p.tasks.length
              : typeof p.total_tasks === "number"
                ? p.total_tasks
                : typeof p.totalTasks === "number"
                  ? p.totalTasks
                  : p.allTasks || 0;
            const completedTasks = hasTaskArray
              ? p.tasks.filter((task: any) => {
                  const s = String(task.status || "").toLowerCase().trim();
                  return s === "completed" || s === "done";
                }).length
              : typeof p.completed_tasks === "number"
                ? p.completed_tasks
                : typeof p.completedTasks === "number"
                  ? p.completedTasks
                  : 0;
            const activeTasks = hasTaskArray
              ? p.tasks.filter((task: any) => {
                  const s = String(task.status || "").toLowerCase().trim();
                  return s !== "completed" && s !== "done";
                }).length
              : Math.max(0, totalTasks - completedTasks);
            const computedProgress =
              totalTasks > 0
                ? Math.max(
                    0,
                    Math.min(100, Math.round((completedTasks / totalTasks) * 100)),
                  )
                : (normalizeProgress(p.progress) ?? 0);

            return {
              id: p.id.toString(),
              code: p.code || p.project_id || `PROJ-${p.id}`,
              name: p.name,
              description: p.description,
              priority: p.priority,
              createdAtLabel: new Date(p.created_at).toLocaleDateString(),
              allTasks: totalTasks,
              activeTasks: activeTasks,
              assignees:
                p.team_members?.map((member: any) => ({
                  id: member.id.toString(),
                  name: member.name,
                  avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${member.name}`,
                  role: member.role,
                })) || [],
              extraAssigneesCount: Math.max(0, (p.team_members?.length || 0) - 2),
              status: p.status,
              progress: computedProgress,
              completedTasks: completedTasks,
              startDate: formatDateLabel(
                p.start_date ?? p.startDate ?? p.created_at,
              ),
              endDate: formatDateLabel(p.end_date ?? p.endDate ?? p.deadline),
              tasks: Array.isArray(p.tasks) ? p.tasks : [],
            };
          });

          setMyProjects(mapped);
        }
      } catch (err) {
        console.error("Failed to fetch my projects", err);
      }
    };

    fetchMyProjects();

    return () => {
      isMounted = false;
    };
  }, [variant, projects]);

  const [showAllDashboard, setShowAllDashboard] = useState(false);

  const displayProjects =
    variant === "projects"
      ? myProjects.length > 0
        ? myProjects
        : projects
      : projects;
  const visibleDashboardProjects = showAllDashboard
    ? displayProjects
    : displayProjects.slice(0, 3);

  if (variant === "dashboard") {
    return (
      <section className="bg-transparent">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-extrabold text-[#073933]">Projects</h2>

          <div className="flex items-center gap-2">
            {displayProjects.length > 3 && (
              <button
                type="button"
                onClick={() => setShowAllDashboard(!showAllDashboard)}
                className="text-xs font-semibold text-[#073933] hover:text-[#0b534b] inline-flex items-center gap-1 transition-colors"
              >
                {showAllDashboard ? "Show less" : "View all"}{" "}
                <ChevronRight
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    showAllDashboard ? "rotate-90" : ""
                  }`}
                />
              </button>
            )}
            {setActiveSection && (
              <button
                type="button"
                onClick={() => setActiveSection("projects")}
                className="text-xs font-medium text-slate-400 hover:text-slate-600 transition-colors ps-2 border-s border-slate-200"
              >
                All Projects
              </button>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {visibleDashboardProjects.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              variant={variant}
              onSelectProject={onSelectProject}
            />
          ))}
        </div>
      </section>
    );
  }

  if (variant === "projects") {
    return (
      <div className="flex flex-col gap-6 h-full">
        <div className="bg-transparent">
          <div className="flex items-center justify-center mb-3 border-b p-2 border-[#d6d4d4]">
            <h2 className="text-base font-extrabold text-[#1a472a]">
              Current Projects
            </h2>
          </div>

          <div className="space-y-4">
            {displayProjects.map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                variant={variant}
                onSelectProject={onSelectProject}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return null;
}

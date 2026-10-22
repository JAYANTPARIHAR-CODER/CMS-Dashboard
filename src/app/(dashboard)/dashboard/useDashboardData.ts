import { useCallback, useEffect, useState } from "react";
import type { ProjectItem } from "@/components/dashboard/ProjectCard";
import type { UserRole } from "@/constants/dashboardConfig";
import { apiFetch } from "@/lib/api";
import { useSocket } from "@/context/SocketContext";

const formatDateLabel = (value?: string | null) => {
  if (!value) return undefined;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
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

const startOfDay = (date: Date) => {
  const normalized = new Date(date);
  normalized.setHours(0, 0, 0, 0);
  return normalized;
};

const isUpcoming = (value?: string | null) => {
  if (!value) return false;

  const targetDate = new Date(value);
  if (Number.isNaN(targetDate.getTime())) return false;

  const today = startOfDay(new Date());
  const target = startOfDay(targetDate);

  // Return true if the event/deadline is today or in the future
  return target.getTime() >= today.getTime();
};

const formatCalendarEventTime = (deadline?: string | null) => {
  const label = formatDateLabel(deadline);
  return label ? `${label}, Due date` : "Due soon";
};

interface DashboardData {
  workloadMembers?: any[];
  projects?: ProjectItem[];
  events?: any[];
  activities?: any[];
  me?: {
    id?: number | string;
    name?: string;
    email?: string;
    role?: string;
    avatar_url?: string | null;
  };
  user?: {
    name: string;
    email: string;
    role: string;
  };
}

interface CacheEntry {
  data: DashboardData;
  timestamp: number;
}

const CACHE_TTL_MS = 60 * 1000; // 60 seconds TTL
const dashboardCache = new Map<UserRole, CacheEntry>();
const inFlightRequests = new Map<UserRole, Promise<DashboardData>>();
const subscribers = new Map<
  UserRole,
  Set<(payload: { data?: DashboardData; error?: string | null }) => void>
>();

export function clearDashboardCache() {
  dashboardCache.clear();
  inFlightRequests.clear();
}

if (typeof window !== "undefined") {
  window.addEventListener("auth:logout", clearDashboardCache);
}

export function useDashboardData(userRole: UserRole) {
  const cached = dashboardCache.get(userRole);
  const [data, setData] = useState<DashboardData>(cached?.data || {});
  const [loading, setLoading] = useState<boolean>(!cached);
  const [error, setError] = useState<string | null>(null);

  // Synchronize state across all components subscribed to this userRole
  useEffect(() => {
    let roleSubscribers = subscribers.get(userRole);
    if (!roleSubscribers) {
      roleSubscribers = new Set();
      subscribers.set(userRole, roleSubscribers);
    }

    const handler = (payload: {
      data?: DashboardData;
      error?: string | null;
    }) => {
      if (payload.data) {
        setData(payload.data);
        setError(null);
        setLoading(false);
      } else if (payload.error) {
        setError(payload.error);
        setLoading(false);
      }
    };

    roleSubscribers.add(handler);
    return () => {
      roleSubscribers?.delete(handler);
    };
  }, [userRole]);

  const fetchData = useCallback(
    async (forceRefresh = false) => {
      const existing = dashboardCache.get(userRole);
      const isFresh =
        existing && Date.now() - existing.timestamp < CACHE_TTL_MS;

      // If we already have fresh cached data and not forced, return immediately
      if (!forceRefresh && isFresh) {
        setData(existing.data);
        setLoading(false);
        return;
      }

      // If a fetch is already in flight for this role, attach to it to prevent duplicate requests
      if (inFlightRequests.has(userRole)) {
        if (!existing) setLoading(true);
        try {
          const result = await inFlightRequests.get(userRole)!;
          setData(result);
          setError(null);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Unknown error");
        } finally {
          setLoading(false);
        }
        return;
      }

      if (!existing) setLoading(true);
      setError(null);

      const fetchPromise = (async (): Promise<DashboardData> => {
        const projectsEndpoint =
          userRole === "supervisor"
            ? "/projects"
            : userRole === "client"
              ? "/projects/client/projects"
              : "/projects/user/projects";

        const todayIso = new Date().toISOString();

        const safeFetch = (url: string) =>
          apiFetch(url, { method: "GET" }).catch((err) => {
            console.warn(`Optional endpoint failed: ${url}`, err);
            return {
              ok: false,
              status: 500,
              json: async () => ({ success: false, data: [] }),
            } as unknown as Response;
          });

        const [
          projectsRes,
          eventsRes,
          usersRes,
          meRes,
          calendarRes,
          activitiesRes,
        ] = await Promise.all(
          userRole === "client"
            ? [
                apiFetch(projectsEndpoint, { method: "GET" }),
                Promise.resolve({
                  ok: true,
                  json: async () => ({ success: true, data: [] }),
                } as unknown as Response),
                Promise.resolve({
                  ok: true,
                  json: async () => ({ success: true, data: [] }),
                } as unknown as Response),
                apiFetch("/auth/me", { method: "GET" }),
                Promise.resolve({
                  ok: true,
                  json: async () => ({ success: true, data: [] }),
                } as unknown as Response),
                safeFetch("/crm/activities?limit=8"),
              ]
            : [
                apiFetch(projectsEndpoint, { method: "GET" }),
                safeFetch("/events/nearest"),
                safeFetch("/auth/users"),
                apiFetch("/auth/me", { method: "GET" }),
                safeFetch(`/calendar/tasks?startDate=${todayIso}`),
                safeFetch("/crm/activities?limit=8"),
              ],
        );

      // // Use apiFetch which handles BASE_URL and credentials (cookies)
      // let projectsRes, eventsRes, usersRes,meRes, calendarRes;

      // if (userRole === 'supervisor') {
      //   // For supervisor, fetch all projects and events
      //   [projectsRes, eventsRes, usersRes] = await Promise.all([
      //     apiFetch('/projects', { method: 'GET' }),
      //     apiFetch('/events/nearest', { method: 'GET' }),
      //     apiFetch('/auth/users', { method: 'GET' }),
      //     apiFetch('/auth/me', { method: 'GET' })
      //   ])
      // } else {
      //   // For employee, fetch user's projects
      //   [projectsRes, eventsRes, usersRes,meRes] = await Promise.all([
      //     apiFetch('/projects/user/projects', { method: 'GET' }),
      //     apiFetch('/events/nearest', { method: 'GET' }),
      //     apiFetch('/auth/users', { method: 'GET' }),
      //     apiFetch('/auth/me', { method: 'GET' })
      //   ])
      // }

      // if (userRole === 'client') {
      //   [projectsRes] = await Promise.all([
      //     apiFetch('/projects/client/projects', { method: 'GET' })
      //   ])
      // }

      if (!projectsRes.ok) {
        if (projectsRes.status === 401) {
          throw new Error("Unauthorized: Please login again");
        }
        throw new Error(`Failed to fetch projects: ${projectsRes.status}`);
      }

      const projectsResult = await projectsRes.json();
      const meResult = meRes?.ok
        ? await meRes.json()
        : { success: false, data: {} };

      const eventsResult = (await eventsRes.ok)
        ? await eventsRes.json()
        : { success: false, data: [] };
      const usersResult = (await usersRes.ok)
        ? await usersRes.json()
        : { success: false, data: [] };
      const calendarResult = (await calendarRes?.ok)
        ? await calendarRes.json()
        : { success: false, data: [] };
      const activitiesResult = (await activitiesRes?.ok)
        ? await activitiesRes.json()
        : { success: false, data: [] };

      console.log("Projects API Response:", projectsResult);
      console.log("Events API Response:", eventsResult);
      console.log("Calendar API Response:", calendarResult);
      console.log("Users API Response:", usersResult);
      console.log("Me API Response:", meResult.data);

      if (projectsResult.success) {
        const projectsData = Array.isArray(projectsResult.data)
          ? projectsResult.data
          : [];
        const mappedProjects: ProjectItem[] = projectsData.map((p: any) => {
          const hasTaskArray = Array.isArray(p.tasks) && p.tasks.length > 0;
          const totalTasks = hasTaskArray
            ? p.tasks.length
            : typeof p.total_tasks === "number"
              ? p.total_tasks
              : typeof p.totalTasks === "number"
                ? p.totalTasks
                : typeof p.allTasks === "number"
                  ? p.allTasks
                  : 0;

          const completedTasks = hasTaskArray
            ? p.tasks.filter((t: any) => {
                const s = String(t.status || "").toLowerCase().trim();
                return s === "completed" || s === "done";
              }).length
            : typeof p.completed_tasks === "number"
              ? p.completed_tasks
              : typeof p.completedTasks === "number"
                ? p.completedTasks
                : 0;

          const activeTasks = hasTaskArray
            ? p.tasks.filter((t: any) => {
                const s = String(t.status || "").toLowerCase().trim();
                return s !== "completed" && s !== "done";
              }).length
            : Math.max(0, totalTasks - completedTasks);

          const computedProgress =
            totalTasks > 0
              ? Math.max(0, Math.min(100, Math.round((completedTasks / totalTasks) * 100)))
              : (normalizeProgress(p.progress) ?? 0);

          return {
            id: String(p.id),
            code: p.project_id || `PN${String(p.id).padStart(7, "0")}`,
            name: p.name,
            createdAtLabel: `Created ${new Date(p.created_at).toLocaleDateString(
              "en-US",
              {
                month: "short",
                day: "numeric",
                year: "numeric",
              },
            )}`,
            priority:
              ((p.priority?.charAt(0).toUpperCase() +
                p.priority?.slice(1).toLowerCase()) as any) || "Medium",
            allTasks: totalTasks,
            activeTasks: activeTasks,
            assignees:
              p.team_members?.map((member: any) => ({
                id: String(member.id),
                name: member.name,
                avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${member.name}`,
                role: member.role,
              })) || [],
            extraAssigneesCount: Math.max(0, (p.team_members?.length || 0) - 2),
            description: p.description,
            status: p.status,
            progress: computedProgress,
            completedTasks: completedTasks,
            startDate: formatDateLabel(
              p.start_date ?? p.startDate ?? p.created_at,
            ),
            endDate: formatDateLabel(p.end_date ?? p.endDate ?? p.deadline),
            tasks: p.tasks || [], // Include tasks in the project item
          };
        }) as any;

        const mappedEvents = (eventsResult.data || []).map((e: any) => {
          // Calculate duration if both times exist
          let duration;
          if (e.event_time && e.end_time) {
            const start = new Date(`1970-01-01T${e.event_time}`);
            const end = new Date(`1970-01-01T${e.end_time}`);
            const diffMs = end.getTime() - start.getTime();
            if (diffMs > 0) {
              const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
              const diffMins = Math.floor(
                (diffMs % (1000 * 60 * 60)) / (1000 * 60),
              );
              duration =
                diffHrs > 0 ? `${diffHrs}h ${diffMins}m` : `${diffMins}m`;
            }
          }

          return {
            id: String(e.id),
            title: e.title,
            time: `${e.display_date}, ${e.formatted_time}`,
            priority: (e.priority || "medium").toLowerCase() as
              | "high"
              | "medium"
              | "low",
            borderColor:
              e.priority === "high" ? "bg-blue-500" : "bg-purple-500",
            duration: duration,
            sortDate: e.event_date,
          };
        });

        const mappedCalendarEvents = (calendarResult.data || [])
          .filter((task: any) => isUpcoming(task.deadline))
          .map((task: any) => ({
            id: `calendar-${task.id}`,
            title: task.title,
            time: formatCalendarEventTime(task.deadline),
            priority: ((task.priority || "medium").toLowerCase() as
              | "high"
              | "medium"
              | "low"),
            borderColor:
              task.priority === "high" ? "bg-blue-500" : "bg-purple-500",
            duration: task.location || "Calendar event",
            sortDate: task.deadline,
          }));

        const mergedEvents = [...mappedEvents, ...mappedCalendarEvents]
          .map((event: any) => ({
            ...event,
            sortDate: event.sortDate || undefined,
          }))
          .sort((a: any, b: any) => {
            const aTime = a.sortDate
              ? new Date(a.sortDate).getTime()
              : Number.MAX_SAFE_INTEGER;
            const bTime = b.sortDate
              ? new Date(b.sortDate).getTime()
              : Number.MAX_SAFE_INTEGER;
            return aTime - bTime;
          });

        // Derive activity stream items sorted in order of NEWEST FIRST
        const derivedActivities: any[] = [];

        projectsData.forEach((project: any) => {
          if (Array.isArray(project.tasks)) {
            project.tasks.forEach((task: any) => {
              const taskDate =
                task.updated_at || task.created_at || task.deadline;
              const timestamp = taskDate ? new Date(taskDate).getTime() : 0;
              const userName =
                task.assigned_to_name || task.created_by_name || "Team Member";
              const initials =
                userName
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((n: string) => n[0]?.toUpperCase())
                  .join("") || "TM";

              let action = `Updated task "${task.title}" in ${project.name}`;
              let actionType: "update" | "attachment" | "comment" = "update";

              if (task.status === "completed") {
                action = `Completed task "${task.title}" in ${project.name}`;
                actionType = "update";
              } else if (task.status === "in_progress") {
                action = `Working on "${task.title}" in ${project.name}`;
                actionType = "comment";
              }

              derivedActivities.push({
                id: `act-task-${task.id}`,
                userName,
                userRole: project.name,
                avatar: initials,
                action,
                actionType,
                timestamp: Number.isNaN(timestamp) ? 0 : timestamp,
              });
            });
          }

          if (project.created_at) {
            const projectDate = project.updated_at || project.created_at;
            const timestamp = projectDate ? new Date(projectDate).getTime() : 0;
            derivedActivities.push({
              id: `act-proj-${project.id}`,
              userName: project.leader_name || "Project Lead",
              userRole: project.name,
              avatar: "PL",
              action: `Project "${project.name}" updated (Progress: ${project.progress || 0}%)`,
              actionType: "update",
              timestamp: Number.isNaN(timestamp) ? 0 : timestamp,
            });
          }
        });

        (calendarResult.data || []).forEach((cTask: any) => {
          const dateVal = cTask.created_at || cTask.deadline;
          const timestamp = dateVal ? new Date(dateVal).getTime() : 0;
          derivedActivities.push({
            id: `act-cal-${cTask.id}`,
            userName: "Calendar",
            userRole: "Schedule",
            avatar: "EV",
            action: `New schedule: "${cTask.title}" (${formatDateLabel(cTask.deadline) || "Upcoming"})`,
            actionType: "update",
            timestamp: Number.isNaN(timestamp) ? 0 : timestamp,
          });
        });

        // Newest first
        derivedActivities.sort((a, b) => b.timestamp - a.timestamp);

        // Also try to get user info from localStorage as fallback for UI
        const userStr =
          typeof window !== "undefined" ? localStorage.getItem("user") : null;
        const user = userStr ? JSON.parse(userStr) : null;

        const result: DashboardData = {
          user: user,
          me: meResult.data,
          projects: mappedProjects,
          workloadMembers: usersResult.data || [],
          events: mergedEvents,
          activities:
            Array.isArray(activitiesResult.data) && activitiesResult.data.length > 0
              ? activitiesResult.data
              : derivedActivities,
        };

        // Store in global memory cache
        dashboardCache.set(userRole, {
          data: result,
          timestamp: Date.now(),
        });

        // Notify all components currently mounted and subscribed
        const roleSubs = subscribers.get(userRole);
        if (roleSubs) {
          roleSubs.forEach((cb) => cb({ data: result }));
        }

        return result;
        } else {
          throw new Error(projectsResult.message || "Failed to fetch projects");
        }
      })();

      inFlightRequests.set(userRole, fetchPromise);

      try {
        const result = await fetchPromise;
        setData(result);
        setError(null);
      } catch (err: any) {
        const errMessage = err instanceof Error ? err.message : "Unknown error";
        setError(errMessage);
        const roleSubs = subscribers.get(userRole);
        if (roleSubs) {
          roleSubs.forEach((cb) => cb({ error: errMessage }));
        }
      } finally {
        inFlightRequests.delete(userRole);
        setLoading(false);
      }
    },
    [userRole],
  );

  const { socket } = useSocket();

  useEffect(() => {
    fetchData(false);
  }, [fetchData]);

  useEffect(() => {
    if (!socket) return;
    const handleRealtimeSync = () => {
      fetchData(true);
    };
    socket.on("project_updated", handleRealtimeSync);
    socket.on("task_updated", handleRealtimeSync);
    return () => {
      socket.off("project_updated", handleRealtimeSync);
      socket.off("task_updated", handleRealtimeSync);
    };
  }, [socket, fetchData]);

  const refetch = useCallback(() => {
    return fetchData(true);
  }, [fetchData]);

  return {
    ...data,
    loading,
    error,
    refetch,
  };
}

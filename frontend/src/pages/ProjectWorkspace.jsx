
import { useEffect, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  useDroppable,
} from "@dnd-kit/core";

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

import {
  ArrowLeft,
  Plus,
  Search,
  CalendarDays,
  X,
  LayoutGrid,
  Clock3,
  CheckCircle2,
  MessageCircle,
  History,
  Send,
  GripVertical,
  Trash2,
  Loader2,
  Users,
  UserPlus,
} from "lucide-react";

// -------------------- CONSTANTS --------------------

const API_BASE = "http://localhost:8080/api/tasks";

// Reuse the same migration request if React StrictMode runs the loading effect twice.
// Keep resolved promises for this page session so a second, already-started empty
// database read cannot trigger a second import after the first import completes.
const taskMigrationPromises = new Map();

const columns = [
  { id: "todo", title: "To Do", color: "bg-[#D9B6D9]" },
  { id: "progress", title: "In Progress", color: "bg-[#EBA4A2]" },
  { id: "done", title: "Done", color: "bg-[#B9DAD2]" },
];

const emptyTask = {
  title: "",
  description: "",
  priority: "Medium",
  assignee: "",
  status: "todo",
  dueDate: "",
};

const priorityStyles = {
  High: "bg-[#F8D7D4] text-[#A64F4A]",
  Medium: "bg-[#F8E7C7] text-[#98702E]",
  Low: "bg-[#D8E8DF] text-[#527B65]",
};

// Legacy assignments are retained for tasks created before member IDs were used.
const legacyAssigneeNames = {
  K: "Kavya",
  A: "Alex",
  M: "Maya",
  S: "Sam",
};

const getAssigneeName = (assignee, members = []) => {
  if (assignee == null || assignee === "") return "Unassigned";
  const member = members.find((item) => String(item.id) === String(assignee));
  if (member) return member.name || member.email || "Workspace member";
  return legacyAssigneeNames[String(assignee)] || String(assignee);
};

// -------------------- TASK CARD --------------------

function DraggableTaskCard({
  task,
  onEdit,
  onStatusChange,
  commentCount,
  workspaceMembers,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => onEdit(task)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onEdit(task);
        }
      }}
      role="button"
      tabIndex={0}
      className="cursor-pointer rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
    >
      <div className="mb-3 flex items-center justify-between">
        <span
          className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
            priorityStyles[task.priority] || priorityStyles.Medium
          }`}
        >
          {task.priority}
        </span>

        <button
          type="button"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          className="cursor-grab rounded-lg p-1 text-[#A18C74] hover:bg-[#F1E5D5] active:cursor-grabbing"
          aria-label="Drag task"
        >
          <GripVertical size={17} />
        </button>
      </div>

      <h3 className="font-semibold text-[#494239]">
        {task.title}
      </h3>

      <p className="mt-2 text-xs leading-5 text-[#958675]">
        {task.description}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#D9B6D9] text-xs font-bold text-[#654E68]">
            {getAssigneeName(task.assignee, workspaceMembers).slice(0, 1).toUpperCase()}
          </div>

          <span className="text-xs text-[#81715F]">
            {getAssigneeName(task.assignee, workspaceMembers)}
          </span>
        </div>

        <div className="flex items-center gap-1 text-[10px] text-[#958675]">
          <MessageCircle size={12} />
          {commentCount}
        </div>
      </div>

      {task.dueDate && (
        <div className="mt-3 flex items-center gap-1 text-[10px] text-[#958675]">
          <CalendarDays size={12} />
          {task.dueDate}
        </div>
      )}

      <select
        value={task.status}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) =>
          onStatusChange(task.id, e.target.value)
        }
        className="mt-3 w-full rounded-lg border border-[#EADCC9] bg-white px-2 py-2 text-xs text-[#81715F] outline-none"
      >
        {columns.map((column) => (
          <option key={column.id} value={column.id}>
            Move to {column.title}
          </option>
        ))}
      </select>
    </div>
  );
}

// -------------------- KANBAN COLUMN --------------------

function DroppableColumn({
  column,
  tasks,
  onEdit,
  onStatusChange,
  comments,
  workspaceMembers,
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  return (
    <div
      ref={setNodeRef}
      className={`min-w-0 flex-1 rounded-2xl p-3 transition ${
        isOver ? "bg-[#EAD9C3]" : "bg-[#F3E5D2]"
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${column.color}`}
          />

          <h2 className="text-sm font-bold text-[#51483D]">
            {column.title}
          </h2>

          <span className="text-xs text-[#A18C74]">
            {tasks.length}
          </span>
        </div>
      </div>

      <SortableContext
        items={tasks.map((task) => task.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="min-h-40 space-y-3">
          {tasks.map((task) => (
            <DraggableTaskCard
              key={task.id}
              task={task}
              onEdit={onEdit}
              onStatusChange={onStatusChange}
              commentCount={comments[task.id]?.length || 0}
              workspaceMembers={workspaceMembers}
            />
          ))}

          {tasks.length === 0 && (
            <div className="rounded-xl border border-dashed border-[#D8C5AB] py-8 text-center text-xs text-[#A18C74]">
              Drop tasks here
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

// -------------------- MAIN COMPONENT --------------------

function ProjectWorkspace() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { authFetch, token, user } = useAuth();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);

  const [loadedProjectId, setLoadedProjectId] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dueDateFilter, setDueDateFilter] = useState("all");
  const [activeView, setActiveView] = useState("Board");
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [newTask, setNewTask] = useState(emptyTask);

  const [comments, setComments] = useState({});
  const [commentText, setCommentText] = useState("");
  const [activity, setActivity] = useState([]);
  const [activeTab, setActiveTab] = useState("comments");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [onlineMembers, setOnlineMembers] = useState([]);
  const [presenceConnected, setPresenceConnected] = useState(false);
  const [showMembersPanel, setShowMembersPanel] = useState(false);
  const [workspaceMembers, setWorkspaceMembers] = useState([]);
  const [memberEmail, setMemberEmail] = useState("");
  const [membersLoading, setMembersLoading] = useState(false);
  const [memberSaving, setMemberSaving] = useState(false);
  const [membersError, setMembersError] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  // -------------------- LOAD PROJECT DATA --------------------

  useEffect(() => {
    let cancelled = false;
    setLoadedProjectId(null);

    // Wait until AuthContext has restored the signed-in account.
    // Dashboard stores each account's projects under this same key.
    if (!user?.userId) {
      setProject(null);
      return () => {
        cancelled = true;
      };
    }

    const loadWorkspace = async () => {
      try {
        const savedProjects = JSON.parse(
          localStorage.getItem(`syncspace-projects-${user.userId}`) || "[]"
        );
        const selectedProject = savedProjects.find(
          (item) => String(item.id) === String(projectId)
        );
        if (!cancelled) setProject(selectedProject || null);

        const [taskResponse, savedComments, savedActivity] = await Promise.all([
          authFetch(`${API_BASE}?projectId=${encodeURIComponent(projectId)}`),
          Promise.resolve(JSON.parse(localStorage.getItem(`syncspace-comments-${projectId}`) || "{}")),
          Promise.resolve(JSON.parse(localStorage.getItem(`syncspace-activity-${projectId}`) || "[]")),
        ]);

        if (!taskResponse.ok) throw new Error(`Could not load tasks (${taskResponse.status})`);
        let serverTasks = await taskResponse.json();

        // One-time migration: import this project's old browser-saved tasks
        // if the backend does not contain any yet.
        if (!Array.isArray(serverTasks) || serverTasks.length === 0) {
          let migrationPromise = taskMigrationPromises.get(projectId);

          if (!migrationPromise) {
            // Only import tasks this browser saved before the database was used.
            // Never invent sample tasks: a workspace with zero tasks stays empty.
            const oldTasks = JSON.parse(
              localStorage.getItem(`syncspace-tasks-${projectId}`) || "null"
            );
            const tasksToImport = Array.isArray(oldTasks) ? oldTasks : [];

            migrationPromise = Promise.all(tasksToImport.map(async (task) => {
              const response = await authFetch(API_BASE, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  title: task.title,
                  description: task.description || "",
                  status: task.status || "todo",
                  priority: task.priority || "Medium",
                  assignee: task.assignee || "",
                  dueDate: task.dueDate || null,
                  projectId,
                }),
              });
              if (!response.ok) throw new Error("Could not import starter tasks");
              return response.json();
            }));

            taskMigrationPromises.set(projectId, migrationPromise);
          }

          serverTasks = await migrationPromise;
        }

        // Load comments from PostgreSQL. If this project has no database
        // comments yet, migrate the comments previously saved in this browser.
        const commentsResponse = await authFetch(
          `http://localhost:8080/api/comments?projectId=${encodeURIComponent(projectId)}`
        );
        if (!commentsResponse.ok) {
          throw new Error(`Could not load comments (${commentsResponse.status})`);
        }

        let serverComments = await commentsResponse.json();

        if (serverComments.length === 0 && savedComments && typeof savedComments === "object") {
          const validTaskIds = new Set(serverTasks.map((task) => Number(task.id)));
          const migratedComments = [];

          for (const [taskId, oldComments] of Object.entries(savedComments)) {
            if (!validTaskIds.has(Number(taskId)) || !Array.isArray(oldComments)) continue;

            for (const oldComment of oldComments) {
              if (!oldComment?.text?.trim()) continue;

              const response = await authFetch("http://localhost:8080/api/comments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  taskId: Number(taskId),
                  text: oldComment.text,
                }),
              });

              if (!response.ok) {
                throw new Error(`Could not migrate an existing comment (${response.status})`);
              }
              migratedComments.push(await response.json());
            }
          }

          serverComments = migratedComments;
        }

        // Load activity history from PostgreSQL. If this workspace has no
        // server activity yet, migrate the browser's previous activity once.
        const activitiesResponse = await authFetch(
          `http://localhost:8080/api/activities?projectId=${encodeURIComponent(projectId)}`
        );
        if (!activitiesResponse.ok) {
          throw new Error(`Could not load activity (${activitiesResponse.status})`);
        }

        let serverActivities = await activitiesResponse.json();

        if (serverActivities.length === 0 && Array.isArray(savedActivity) && savedActivity.length) {
          const validTaskIds = new Set(serverTasks.map((task) => Number(task.id)));
          const migratedActivities = [];

          for (const oldActivity of savedActivity) {
            const oldTaskId = oldActivity.taskId == null ? null : Number(oldActivity.taskId);
            if (oldTaskId != null && !validTaskIds.has(oldTaskId)) continue;
            const description = oldActivity.message || oldActivity.description || "Workspace activity";

            const response = await authFetch("http://localhost:8080/api/activities", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                projectId,
                taskId: oldTaskId,
                action: oldActivity.action || "LEGACY_ACTIVITY",
                description,
                author: oldActivity.author || "Kavya",
              }),
            });
            if (!response.ok) {
              throw new Error(`Could not migrate activity (${response.status})`);
            }
            migratedActivities.push(await response.json());
          }
          serverActivities = migratedActivities;
        }

        const normalizedActivities = serverActivities.map((item) => ({
          ...item,
          taskId: item.taskId == null ? null : Number(item.taskId),
          message: item.description || item.message || "Workspace activity",
        }));

        const groupedComments = serverComments.reduce((groups, comment) => {
          const taskKey = Number(comment.taskId);
          if (!groups[taskKey]) groups[taskKey] = [];
          groups[taskKey].push({
            ...comment,
            id: comment.id,
            taskId: taskKey,
          });
          return groups;
        }, {});

        if (cancelled) return;
        setTasks(serverTasks.map((task) => ({ ...task, id: Number(task.id) })));
        setComments(groupedComments);
        setActivity(normalizedActivities);
        setLoadedProjectId(projectId);
      } catch (error) {
        console.error("Error loading workspace:", error);
        if (!cancelled) {
          setTasks([]);
          setComments({});
          setActivity([]);
          setLoadedProjectId(projectId);
          alert(`Unable to connect to SyncSpace backend: ${error.message}`);
        }
      }
    };

    loadWorkspace();
    return () => { cancelled = true; };
  }, [projectId, authFetch, user?.userId]);

  // -------------------- WORKSPACE MEMBERS --------------------

  const loadWorkspaceMembers = async () => {
    if (!projectId) return;
    setMembersLoading(true);
    setMembersError("");
    try {
      const response = await authFetch(`http://localhost:8080/api/workspaces/${encodeURIComponent(projectId)}/members`);
      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Could not load members (${response.status})`);
      }
      const data = await response.json();
      setWorkspaceMembers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Could not load workspace members:", error);
      setMembersError(error.message);
    } finally {
      setMembersLoading(false);
    }
  };

  const openMembersPanel = () => {
    setShowMembersPanel(true);
    loadWorkspaceMembers();
  };

  const addWorkspaceMember = async (event) => {
    event.preventDefault();
    const email = memberEmail.trim().toLowerCase();
    if (!email || memberSaving) return;
    setMemberSaving(true);
    setMembersError("");
    try {
      const response = await authFetch(`http://localhost:8080/api/workspaces/${encodeURIComponent(projectId)}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Could not add member (${response.status})`);
      }
      setMemberEmail("");
      await loadWorkspaceMembers();
    } catch (error) {
      console.error("Could not add workspace member:", error);
      setMembersError(error.message);
    } finally {
      setMemberSaving(false);
    }
  };

  const removeWorkspaceMember = async (member) => {
    if (!member?.id || member.role === "OWNER") return;
    if (!window.confirm(`Remove ${member.name || member.email} from this workspace?`)) return;
    setMembersError("");
    try {
      const response = await authFetch(`http://localhost:8080/api/workspaces/${encodeURIComponent(projectId)}/members/${member.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Could not remove member (${response.status})`);
      }
      await loadWorkspaceMembers();
    } catch (error) {
      console.error("Could not remove workspace member:", error);
      setMembersError(error.message);
    }
  };

  const isWorkspaceOwner = workspaceMembers.some(
    (member) => member.role === "OWNER" && String(member.email).toLowerCase() === String(user?.email).toLowerCase()
  );

  // Load the actual workspace roster for task assignment as well as the members panel.
  useEffect(() => {
    if (loadedProjectId === projectId && projectId) {
      loadWorkspaceMembers();
    }
    // loadWorkspaceMembers is intentionally invoked when the workspace changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedProjectId, projectId]);

  // -------------------- REAL-TIME TASK UPDATES --------------------

  useEffect(() => {
    if (!token || !projectId || loadedProjectId !== projectId) return;

    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe(`/topic/workspaces/${projectId}`, (message) => {
          try {
            const event = JSON.parse(message.body);

            if (event.projectId !== projectId) return;

            if (event.eventType === "TASK_CREATED" && event.task) {
              setTasks((previous) => {
                if (previous.some((task) => task.id === Number(event.task.id))) {
                  return previous;
                }
                return [...previous, { ...event.task, id: Number(event.task.id) }];
              });
            }

            if (event.eventType === "TASK_UPDATED" && event.task) {
              setTasks((previous) =>
                previous.map((task) =>
                  task.id === Number(event.task.id)
                    ? { ...event.task, id: Number(event.task.id) }
                    : task
                )
              );
            }

            if (event.eventType === "TASK_DELETED") {
              const deletedId = Number(event.taskId);
              setTasks((previous) =>
                previous.filter((task) => task.id !== deletedId)
              );
              setComments((previous) => {
                const next = { ...previous };
                delete next[deletedId];
                return next;
              });
            }
          } catch (error) {
            console.error("Could not process live task update:", error);
          }
        });
      },
      onStompError: (frame) => {
        console.error("SyncSpace WebSocket error:", frame.headers?.message || frame.body);
      },
      onWebSocketError: (error) => {
        console.error("SyncSpace WebSocket connection error:", error);
      },
    });

    client.activate();

    return () => {
      client.deactivate();
    };
  }, [projectId, loadedProjectId, token]);

  // -------------------- REAL-TIME TEAM PRESENCE --------------------
  // Presence uses its own STOMP connection. Do not merge this with the task
  // connection above: task synchronization remains isolated and unchanged.
  useEffect(() => {
    if (!token || !projectId || loadedProjectId !== projectId) return;

    let disposed = false;

    const presenceClient = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 5000,
      onConnect: () => {
        if (disposed) return;

        presenceClient.subscribe(
          `/topic/workspaces/${projectId}/presence`,
          (message) => {
            try {
              const event = JSON.parse(message.body);
              if (event.projectId !== projectId) return;

              if (event.eventType === "PRESENCE_UPDATED") {
                setOnlineMembers(Array.isArray(event.members) ? event.members : []);
              }
            } catch (error) {
              console.error("Could not process presence update:", error);
            }
          }
        );

        // Subscribe first, then announce this browser session.
        presenceClient.publish({
          destination: "/app/presence.join",
          body: JSON.stringify({
            projectId,
            displayName: user?.name || user?.email || "Member",
          }),
        });

        setPresenceConnected(true);
      },
      onDisconnect: () => {
        setPresenceConnected(false);
      },
      onStompError: (frame) => {
        console.error(
          "SyncSpace presence WebSocket error:",
          frame.headers?.message || frame.body
        );
      },
      onWebSocketError: (error) => {
        console.error("SyncSpace presence connection error:", error);
        setPresenceConnected(false);
      },
    });

    presenceClient.activate();

    return () => {
      disposed = true;
      setPresenceConnected(false);
      setOnlineMembers([]);
      presenceClient.deactivate();
    };
  }, [projectId, loadedProjectId, token]);

  // -------------------- REAL-TIME COMMENTS --------------------

  useEffect(() => {
    if (!token || !projectId || loadedProjectId !== projectId) return;

    const commentsClient = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 5000,
      onConnect: () => {
        commentsClient.subscribe(
          `/topic/workspaces/${projectId}/comments`,
          (message) => {
            try {
              const comment = JSON.parse(message.body);
              if (comment.projectId !== projectId) return;

              setComments((previous) => {
                const taskKey = Number(comment.taskId);
                const existing = previous[taskKey] || [];
                if (existing.some((item) => Number(item.id) === Number(comment.id))) {
                  return previous;
                }
                return {
                  ...previous,
                  [taskKey]: [...existing, { ...comment, taskId: taskKey }],
                };
              });
            } catch (error) {
              console.error("Could not process live comment:", error);
            }
          }
        );
      },
      onStompError: (frame) => {
        console.error("SyncSpace comments WebSocket error:", frame.headers?.message || frame.body);
      },
      onWebSocketError: (error) => {
        console.error("SyncSpace comments WebSocket connection error:", error);
      },
    });

    commentsClient.activate();
    return () => commentsClient.deactivate();
  }, [projectId, loadedProjectId, token]);

  // -------------------- REAL-TIME ACTIVITY UPDATES --------------------

  useEffect(() => {
    if (!token || !projectId || loadedProjectId !== projectId) return;

    const activityClient = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 5000,
      onConnect: () => {
        activityClient.subscribe(
          `/topic/workspaces/${projectId}/activities`,
          (message) => {
            try {
              const item = JSON.parse(message.body);
              if (item.projectId !== projectId) return;

              const entry = {
                ...item,
                taskId: item.taskId == null ? null : Number(item.taskId),
                message: item.description || item.message || "Workspace activity",
              };

              setActivity((previous) => {
                if (previous.some((existing) => Number(existing.id) === Number(entry.id))) {
                  return previous;
                }
                return [entry, ...previous];
              });
            } catch (error) {
              console.error("Could not process live activity:", error);
            }
          }
        );
      },
      onStompError: (frame) => {
        console.error("SyncSpace activity WebSocket error:", frame.headers?.message || frame.body);
      },
      onWebSocketError: (error) => {
        console.error("SyncSpace activity WebSocket connection error:", error);
      },
    });

    activityClient.activate();
    return () => activityClient.deactivate();
  }, [projectId, loadedProjectId, token]);

  // -------------------- SAVE DATA SAFELY --------------------

  useEffect(() => {
    if (loadedProjectId !== projectId) return;

    localStorage.setItem(
      `syncspace-comments-${projectId}`,
      JSON.stringify(comments)
    );
  }, [comments, projectId, loadedProjectId]);

  // -------------------- ACTIVITY HISTORY --------------------

  const addActivity = async (taskId, message) => {
    try {
      const response = await authFetch("http://localhost:8080/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          taskId: taskId == null ? null : Number(taskId),
          action: "WORKSPACE_ACTIVITY",
          description: message,
          author: user?.name || "Member",
        }),
      });

      if (!response.ok) {
        throw new Error(`Activity could not be saved (${response.status})`);
      }

      const savedActivity = await response.json();
      const entry = {
        ...savedActivity,
        taskId: savedActivity.taskId == null ? null : Number(savedActivity.taskId),
        message: savedActivity.description || message,
      };

      setActivity((previous) => {
        if (previous.some((item) => Number(item.id) === Number(entry.id))) return previous;
        return [entry, ...previous];
      });
    } catch (error) {
      console.error("Could not save activity:", error);
      alert(`Activity could not be saved: ${error.message}`);
    }
  };

  // -------------------- MODAL HANDLERS --------------------

  const openCreateModal = (status = "todo") => {
    setEditingTask(null);
    setNewTask({ ...emptyTask, status });
    setActiveTab("comments");
    setShowModal(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);

    setNewTask({
      title: task.title,
      description: task.description,
      priority: task.priority,
      assignee: task.assignee,
      status: task.status,
      dueDate: task.dueDate || "",
    });

    setActiveTab("comments");
    setCommentText("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTask(null);
    setNewTask(emptyTask);
    setCommentText("");
  };

  // -------------------- CREATE / UPDATE TASK --------------------

  const handleSaveTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim() || isSaving) return;

    const payload = {
      title: newTask.title.trim(),
      description: newTask.description || "",
      priority: newTask.priority,
      assignee: newTask.assignee,
      status: newTask.status,
      dueDate: newTask.dueDate || null,
      projectId,
    };

    setIsSaving(true);

    try {
      if (editingTask) {
        const response = await authFetch(`${API_BASE}/${editingTask.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error(`Task update failed (${response.status})`);

        const savedTask = await response.json();
        const changes = [];
        if (editingTask.title !== payload.title) changes.push("title");
        if (editingTask.description !== payload.description) changes.push("description");
        if (editingTask.priority !== payload.priority) changes.push("priority");
        if (editingTask.assignee !== payload.assignee) changes.push("assignee");
        if (editingTask.status !== payload.status) changes.push("status");
        if ((editingTask.dueDate || null) !== payload.dueDate) changes.push("due date");

        setTasks((previous) =>
          previous.map((task) =>
            task.id === editingTask.id
              ? { ...savedTask, id: Number(savedTask.id) }
              : task
          )
        );

        if (changes.length) {
          addActivity(editingTask.id, `updated "${payload.title}": ${changes.join(", ")}`);
        }
      } else {
        const response = await authFetch(API_BASE, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error(`Task creation failed (${response.status})`);

        const savedTask = await response.json();
        // The WebSocket broadcast can arrive before or after this REST
        // response. Upsert by database ID so either arrival order adds the
        // task only once in this tab.
        setTasks((previous) => {
          const normalizedTask = { ...savedTask, id: Number(savedTask.id) };
          const alreadyExists = previous.some(
            (task) => Number(task.id) === normalizedTask.id
          );

          if (alreadyExists) {
            return previous.map((task) =>
              Number(task.id) === normalizedTask.id ? normalizedTask : task
            );
          }

          return [...previous, normalizedTask];
        });
        addActivity(Number(savedTask.id), `created task "${savedTask.title}"`);
      }

      closeModal();
    } catch (error) {
      console.error("Could not save task:", error);
      alert(`Could not save task: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  // -------------------- DELETE TASK --------------------

  const handleDeleteTask = async () => {
    if (!editingTask || isDeleting) return;

    const confirmed = window.confirm(
      `Delete "${editingTask.title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setIsDeleting(true);

    try {
      const response = await authFetch(`${API_BASE}/${editingTask.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`Task deletion failed (${response.status})`);
      }

      const deletedTaskId = editingTask.id;

      setTasks((previous) =>
        previous.filter((task) => task.id !== deletedTaskId)
      );

      setComments((previous) => {
        const next = { ...previous };
        delete next[deletedTaskId];
        return next;
      });

      closeModal();
    } catch (error) {
      console.error("Could not delete task:", error);
      alert(`Could not delete task: ${error.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  // -------------------- UPDATE TASK STATUS --------------------

  const updateTaskStatus = async (taskId, newStatus) => {
    const task = tasks.find((item) => item.id === taskId);
    if (!task || task.status === newStatus) return;

    const destination = columns.find((column) => column.id === newStatus);
    const updatedTask = { ...task, status: newStatus, projectId };
    setTasks((previous) => previous.map((item) =>
      item.id === taskId ? updatedTask : item
    ));

    try {
      const response = await authFetch(`${API_BASE}/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTask),
      });
      if (!response.ok) throw new Error("Status update failed");
      addActivity(taskId, `moved "${task.title}" to ${destination?.title || newStatus}`);
    } catch (error) {
      setTasks((previous) => previous.map((item) =>
        item.id === taskId ? task : item
      ));
      console.error(error);
      alert("Could not update task status. Please try again.");
    }
  };

  // -------------------- DRAG AND DROP --------------------

  const handleDragEnd = ({ active, over }) => {
    if (!over) return;

    const draggedTask = tasks.find(
      (task) => task.id === active.id
    );

    if (!draggedTask) return;

    let destinationId;

    if (columns.some((column) => column.id === over.id)) {
      destinationId = over.id;
    } else {
      const targetTask = tasks.find(
        (task) => task.id === over.id
      );

      destinationId = targetTask?.status;
    }

    if (!destinationId || destinationId === draggedTask.status) {
      return;
    }

    updateTaskStatus(draggedTask.id, destinationId);
  };

  // -------------------- COMMENTS --------------------

  const addComment = async (e) => {
    e.preventDefault();

    const text = commentText.trim();
    if (!text || !editingTask) return;

    try {
      const response = await authFetch("http://localhost:8080/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: Number(editingTask.id),
          text,
        }),
      });

      if (!response.ok) {
        throw new Error(`Comment could not be saved (${response.status})`);
      }

      const comment = await response.json();
      setComments((previous) => {
        const existing = previous[editingTask.id] || [];
        if (existing.some((item) => Number(item.id) === Number(comment.id))) {
          return previous;
        }
        return {
          ...previous,
          [editingTask.id]: [...existing, comment],
        };
      });

      addActivity(
        editingTask.id,
        `commented on "${editingTask.title}"`
      );
      setCommentText("");
    } catch (error) {
      console.error("Could not save comment:", error);
      alert(`Could not save comment: ${error.message}`);
    }
  };

  // -------------------- DERIVED DATA --------------------

  const today = new Date();
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const nextWeekString = `${nextWeek.getFullYear()}-${String(nextWeek.getMonth() + 1).padStart(2, "0")}-${String(nextWeek.getDate()).padStart(2, "0")}`;

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
    const matchesStatus = statusFilter === "all" || task.status === statusFilter;
    const matchesDueDate =
      dueDateFilter === "all" ||
      (dueDateFilter === "overdue" && task.dueDate && task.dueDate < todayString && task.status !== "done") ||
      (dueDateFilter === "today" && task.dueDate === todayString) ||
      (dueDateFilter === "next7" && task.dueDate >= todayString && task.dueDate <= nextWeekString) ||
      (dueDateFilter === "none" && !task.dueDate);
    return matchesSearch && matchesPriority && matchesStatus && matchesDueDate;
  });

  // Task.assignee stores the workspace member's database user ID.
  // Keep this view scoped to the signed-in user without changing task data.
  const myTasks = filteredTasks.filter(
    (task) => String(task.assignee ?? "") === String(user?.userId ?? "")
  );
  const visibleBoardTasks = activeView === "My Tasks" ? myTasks : filteredTasks;

  const totalTasks = tasks.length;

  const progressTasks = tasks.filter(
    (task) => task.status === "progress"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "done"
  ).length;

  const taskActivity = editingTask
    ? activity.filter((item) => item.taskId === editingTask.id)
    : [];

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });

  // -------------------- PROJECT NOT FOUND --------------------

  if (!project && loadedProjectId === projectId) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center p-8 text-center">
        <h2 className="text-xl font-bold text-[#35332E]">
          Project not found
        </h2>

        <p className="mt-2 text-sm text-[#958675]">
          This project may have been removed.
        </p>

        <button
          onClick={() => navigate("/")}
          className="mt-5 rounded-xl bg-[#648DAD] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!project || loadedProjectId !== projectId) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-sm text-[#81715F]">
        Loading workspace...
      </div>
    );
  }

  // -------------------- UI --------------------

  return (
    <div className="min-h-screen bg-[#F8E9D3] px-3 py-4 sm:px-5 sm:py-6 md:px-8">
      <header className="mb-6 sm:mb-8">
        <button
          onClick={() => navigate("/")}
          className="mb-5 flex items-center gap-2 text-xs font-medium text-[#8C7B67] hover:text-[#648DAD]"
        >
          <ArrowLeft size={15} />
          Back to Dashboard
        </button>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#A18C74]">
              WORKSPACE / PROJECTS / {project.name.toUpperCase()}
            </p>

            <h1 className="mt-2 break-words text-2xl font-bold text-[#35332E] sm:text-3xl">
              {project.name}
            </h1>

            <p className="mt-2 max-w-xl text-sm text-[#958675]">
              {project.description}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex -space-x-2">
                {onlineMembers.slice(0, 5).map((member) => (
                  <div
                    key={member.sessionId}
                    title={`${member.displayName} is online`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#F8E9D3] bg-[#B9DAD2] text-[10px] font-bold text-[#355E58]"
                  >
                    {member.initials || member.displayName?.slice(0, 1) || "?"}
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-1.5 text-xs text-[#81715F]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    presenceConnected ? "bg-[#5AAB7B]" : "bg-[#C5A98B]"
                  }`}
                />
                <Users size={13} />
                <span>
                  {onlineMembers.length} online
                </span>
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <button
              type="button"
              onClick={openMembersPanel}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#D8C5AB] bg-[#FFF9EF] px-4 py-3 text-sm font-semibold text-[#6F6253] transition hover:bg-[#F1E5D5]"
            >
              <Users size={16} />
              Manage members
            </button>
            <button
              onClick={() => openCreateModal()}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#648DAD] px-4 py-3 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#527B9B] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#648DAD] focus-visible:ring-offset-2"
            >
              <Plus size={17} />
              Add Task
            </button>
          </div>
        </div>
      </header>

      {/* SUMMARY CARDS */}

      <section className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          ["Total Tasks", totalTasks, LayoutGrid],
          ["In Progress", progressTasks, Clock3],
          ["Completed", completedTasks, CheckCircle2],
        ].map(([label, value, Icon]) => (
          <div
            key={label}
            className="rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#958675]">{label}</p>
              <Icon size={17} className="text-[#648DAD]" />
            </div>

            <p className="mt-2 text-2xl font-bold text-[#35332E]">
              {value}
            </p>
          </div>
        ))}
      </section>

      {/* BOARD NAVIGATION AND SEARCH */}

      <div className="mb-6 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2">
          {["Board", "My Tasks", "Calendar", "Timeline"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveView(tab)}
              className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#648DAD] focus-visible:ring-offset-2 ${
                activeView === tab
                  ? "bg-[#648DAD] text-white shadow-sm"
                  : "bg-[#F1E3D0] text-[#81715F] hover:bg-[#E8D8C4]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-end">
          <div className="flex items-center gap-2 rounded-xl border border-[#E8D8C4] bg-[#FFF9EF] px-3 py-2">
            <Search size={15} className="shrink-0 text-[#A18C74]" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="min-w-0 flex-1 bg-transparent text-xs outline-none sm:w-32 sm:flex-none"
            />
          </div>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="rounded-xl border border-[#E8D8C4] bg-[#FFF9EF] px-3 py-2 text-xs text-[#81715F] outline-none focus:border-[#648DAD]">
            <option value="all">All priorities</option>
            <option value="High">High priority</option>
            <option value="Medium">Medium priority</option>
            <option value="Low">Low priority</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-[#E8D8C4] bg-[#FFF9EF] px-3 py-2 text-xs text-[#81715F] outline-none focus:border-[#648DAD]">
            <option value="all">All statuses</option>
            <option value="todo">To Do</option>
            <option value="progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <select value={dueDateFilter} onChange={(e) => setDueDateFilter(e.target.value)} className="rounded-xl border border-[#E8D8C4] bg-[#FFF9EF] px-3 py-2 text-xs text-[#81715F] outline-none focus:border-[#648DAD]">
            <option value="all">Any due date</option>
            <option value="overdue">Overdue</option>
            <option value="today">Due today</option>
            <option value="next7">Next 7 days</option>
            <option value="none">No due date</option>
          </select>
          {(searchQuery || priorityFilter !== "all" || statusFilter !== "all" || dueDateFilter !== "all") && (
            <button type="button" onClick={() => { setSearchQuery(""); setPriorityFilter("all"); setStatusFilter("all"); setDueDateFilter("all"); }} className="rounded-xl px-3 py-2 text-xs font-semibold text-[#648DAD] hover:bg-[#F1E3D0]">
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* KANBAN BOARD */}

      {(activeView === "Board" || activeView === "My Tasks") && (
        <>
          {activeView === "My Tasks" && (
            <div className="mb-4 rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] p-4">
              <p className="text-sm font-semibold text-[#494239]">Tasks assigned to you</p>
              <p className="mt-1 text-xs text-[#958675]">
                Showing {myTasks.length} {myTasks.length === 1 ? "task" : "tasks"} assigned to {user?.name || "you"} in this workspace.
              </p>
              {myTasks.length === 0 && (
                <p className="mt-3 rounded-xl bg-[#F8EBDD] p-3 text-xs text-[#958675]">
                  No tasks assigned to you yet. Ask a workspace owner to assign one to you.
                </p>
              )}
            </div>
          )}
          <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragEnd={handleDragEnd}
        >
          <div className="flex flex-col items-stretch gap-4 lg:flex-row lg:items-start">
            {columns.map((column) => (
              <DroppableColumn
                key={column.id}
                column={column}
                tasks={visibleBoardTasks.filter(
                  (task) => task.status === column.id
                )}
                onEdit={handleEditTask}
                onStatusChange={updateTaskStatus}
                comments={comments}
                workspaceMembers={workspaceMembers}
              />
            ))}
          </div>
          </DndContext>
        </>
      )}

      {activeView === "Calendar" && (
        <div className="rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-[#494239]">Task calendar</h2>
              <p className="mt-1 text-xs text-[#958675]">Tasks grouped by their due dates</p>
            </div>
            <CalendarDays className="text-[#648DAD]" />
          </div>
          {filteredTasks.filter((task) => task.dueDate).length === 0 ? (
            <p className="rounded-xl bg-[#F8EBDD] p-5 text-sm text-[#958675]">No tasks have due dates yet.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[...filteredTasks]
                .filter((task) => task.dueDate)
                .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
                .map((task) => (
                  <button key={task.id} type="button" onClick={() => handleEditTask(task)} className="rounded-xl border border-[#EADCC9] bg-white p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md">
                    <p className="text-xs font-semibold text-[#648DAD]">{task.dueDate}</p>
                    <p className="mt-2 font-semibold text-[#494239]">{task.title}</p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#F1E3D0] px-2 py-1 text-[10px] text-[#81715F]">{columns.find((column) => column.id === task.status)?.title || task.status}</span>
                      <span className="text-[10px] text-[#958675]">{getAssigneeName(task.assignee, workspaceMembers)}</span>
                    </div>
                  </button>
                ))}
            </div>
          )}
        </div>
      )}

      {activeView === "Timeline" && (
        <div className="rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] p-4 shadow-sm sm:p-5">
          <div className="mb-5">
            <h2 className="font-semibold text-[#494239]">Project timeline</h2>
            <p className="mt-1 text-xs text-[#958675]">A chronological view of tasks and deadlines</p>
          </div>
          {filteredTasks.length === 0 ? (
            <p className="rounded-xl bg-[#F8EBDD] p-5 text-sm text-[#958675]">No tasks to display.</p>
          ) : (
            <div className="space-y-3">
              {[...filteredTasks]
                .sort((a, b) => (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31"))
                .map((task, index) => (
                  <button key={task.id} type="button" onClick={() => handleEditTask(task)} className="flex w-full items-center gap-3 rounded-xl border border-[#EADCC9] bg-white p-3 text-left transition hover:shadow-md">
                    <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl bg-[#E8F0EF] text-[#548D87]">
                      <span className="text-[9px] font-semibold">{String(index + 1).padStart(2, "0")}</span>
                      <span className="text-[8px]">TASK</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#494239]">{task.title}</p>
                      <p className="mt-1 text-xs text-[#958675]">{task.dueDate || "No due date"} · {getAssigneeName(task.assignee, workspaceMembers)}</p>
                    </div>
                    <span className="rounded-full bg-[#F1E3D0] px-2 py-1 text-[10px] text-[#81715F]">{columns.find((column) => column.id === task.status)?.title || task.status}</span>
                  </button>
                ))}
            </div>
          )}
        </div>
      )}

      {/* WORKSPACE MEMBERS PANEL */}
      {showMembersPanel && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#42372B]/40 p-4 backdrop-blur-sm"
          onClick={() => setShowMembersPanel(false)}
        >
          <section
            className="my-4 w-full max-w-lg rounded-3xl border border-[#EADCC9] bg-[#FFF9EF] p-5 shadow-2xl sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#A18C74]">Workspace team</p>
                <h2 className="mt-2 text-xl font-bold text-[#35332E]">Manage members</h2>
                <p className="mt-1 text-xs text-[#958675]">Invite registered SyncSpace users by email.</p>
              </div>
              <button type="button" onClick={() => setShowMembersPanel(false)} className="rounded-lg p-2 text-[#958675] hover:bg-[#F1E5D5]" aria-label="Close members panel">
                <X size={18} />
              </button>
            </div>

            {membersError && (
              <div className="mb-4 rounded-xl border border-[#E9B8B2] bg-[#FBE8E5] px-3 py-2 text-xs text-[#A64F4A]">{membersError}</div>
            )}

            {membersLoading ? (
              <div className="flex items-center gap-2 py-6 text-sm text-[#81715F]"><Loader2 size={16} className="animate-spin" /> Loading members…</div>
            ) : (
              <div className="mb-5 space-y-2">
                {workspaceMembers.length === 0 ? (
                  <p className="rounded-xl bg-[#F5EADB] p-4 text-sm text-[#958675]">No member details were returned.</p>
                ) : workspaceMembers.map((member) => (
                  <div key={member.id || member.email} className="flex items-center justify-between gap-3 rounded-xl border border-[#EADCC9] bg-white p-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D9E8E0] text-sm font-bold text-[#527B65]">{(member.name || member.email || "?").slice(0, 1).toUpperCase()}</div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#494239]">{member.name || "SyncSpace user"}</p>
                        <p className="truncate text-xs text-[#958675]">{member.email}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-full bg-[#E8F0EF] px-2.5 py-1 text-[10px] font-semibold text-[#548D87]">{member.role || "MEMBER"}</span>
                      {isWorkspaceOwner && member.role !== "OWNER" && (
                        <button type="button" onClick={() => removeWorkspaceMember(member)} className="rounded-lg p-2 text-[#A64F4A] hover:bg-[#FBE8E5]" title="Remove member" aria-label={`Remove ${member.name || member.email}`}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {isWorkspaceOwner ? (
              <form onSubmit={addWorkspaceMember} className="border-t border-[#EADCC9] pt-4">
                <label className="mb-2 block text-xs font-semibold text-[#51483D]" htmlFor="workspace-member-email">Add a member</label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="workspace-member-email"
                    type="email"
                    required
                    value={memberEmail}
                    onChange={(event) => setMemberEmail(event.target.value)}
                    placeholder="teammate@example.com"
                    className="min-w-0 flex-1 rounded-xl border border-[#E6D5BF] bg-white px-3 py-3 text-sm outline-none focus:border-[#648DAD]"
                  />
                  <button type="submit" disabled={memberSaving || !memberEmail.trim()} className="flex items-center justify-center gap-2 rounded-xl bg-[#648DAD] px-4 py-3 text-sm font-semibold text-white hover:bg-[#527B9B] disabled:cursor-not-allowed disabled:opacity-50">
                    {memberSaving && <Loader2 size={15} className="animate-spin" />}
                    <UserPlus size={15} />
                    {memberSaving ? "Adding…" : "Add member"}
                  </button>
                </div>
              </form>
            ) : (
              <p className="border-t border-[#EADCC9] pt-4 text-xs text-[#958675]">Only the workspace owner can add or remove members.</p>
            )}
          </section>
        </div>
      )}

      {/* CREATE / EDIT TASK MODAL */}

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#42372B]/40 p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="my-4 w-full max-w-xl rounded-3xl border border-[#EADCC9] bg-[#FFF9EF] p-4 shadow-2xl sm:my-6 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#A18C74]">
                  Project task
                </p>

                <h2 className="mt-2 text-2xl font-bold text-[#35332E]">
                  {editingTask ? "Edit Task" : "Create Task"}
                </h2>
              </div>

              <button type="button" onClick={closeModal}>
                <X className="text-[#958675]" />
              </button>
            </div>

            <form onSubmit={handleSaveTask} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#51483D]">
                  Task Title
                </label>

                <input
                  required
                  value={newTask.title}
                  onChange={(e) =>
                    setNewTask({
                      ...newTask,
                      title: e.target.value,
                    })
                  }
                  placeholder="Enter task title"
                  className="w-full rounded-xl border border-[#E6D5BF] bg-white px-3 py-3 text-sm outline-none focus:border-[#648DAD]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#51483D]">
                  Description
                </label>

                <textarea
                  value={newTask.description}
                  onChange={(e) =>
                    setNewTask({
                      ...newTask,
                      description: e.target.value,
                    })
                  }
                  rows={3}
                  placeholder="Describe the task..."
                  className="w-full resize-none rounded-xl border border-[#E6D5BF] bg-white px-3 py-3 text-sm outline-none focus:border-[#648DAD]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#51483D]">
                    Priority
                  </label>

                  <select
                    value={newTask.priority}
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        priority: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E6D5BF] bg-white px-3 py-3 text-sm outline-none"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#51483D]">
                    Assignee
                  </label>

                  <select
                    value={newTask.assignee ?? ""}
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        assignee: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E6D5BF] bg-white px-3 py-3 text-sm outline-none"
                  >
                    <option value="">Unassigned</option>
                    {newTask.assignee &&
                      !workspaceMembers.some((member) => String(member.id) === String(newTask.assignee)) &&
                      legacyAssigneeNames[String(newTask.assignee)] && (
                        <option value={newTask.assignee}>
                          {legacyAssigneeNames[String(newTask.assignee)]} (existing assignment)
                        </option>
                      )}
                    {workspaceMembers.map((member) => (
                      <option key={member.id} value={String(member.id)}>
                        {member.name || member.email}
                        {member.role === "OWNER" ? " (Owner)" : ""}
                      </option>
                    ))}
                  </select>
                  {workspaceMembers.length === 0 && (
                    <p className="mt-1 text-[10px] text-[#A18C74]">
                      {membersLoading ? "Loading workspace members…" : "No workspace members found. Refresh the page or open Manage members."}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#51483D]">
                    Status
                  </label>

                  <select
                    value={newTask.status}
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        status: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E6D5BF] bg-white px-3 py-3 text-sm outline-none"
                  >
                    {columns.map((column) => (
                      <option key={column.id} value={column.id}>
                        {column.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#51483D]">
                    Due Date
                  </label>

                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        dueDate: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E6D5BF] bg-white px-3 py-3 text-sm outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div>
                  {editingTask && (
                    <button
                      type="button"
                      onClick={handleDeleteTask}
                      disabled={isDeleting || isSaving}
                      className="flex items-center gap-2 rounded-xl border border-[#E9B8B2] px-4 py-2.5 text-sm font-semibold text-[#A64F4A] transition hover:bg-[#FBE8E5] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isDeleting ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Trash2 size={15} />
                      )}
                      {isDeleting ? "Deleting..." : "Delete Task"}
                    </button>
                  )}
                </div>

                <div className="flex w-full flex-wrap justify-end gap-2 sm:w-auto sm:gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={isSaving || isDeleting}
                    className="rounded-xl border border-[#E6D5BF] px-5 py-2.5 text-sm font-medium text-[#81715F] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isSaving || isDeleting || !newTask.title.trim()}
                    className="flex items-center gap-2 rounded-xl bg-[#648DAD] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#527B9B] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSaving && <Loader2 size={15} className="animate-spin" />}
                    {isSaving
                      ? "Saving..."
                      : editingTask
                        ? "Save Changes"
                        : "Create Task"}
                  </button>
                </div>
              </div>
            </form>

            {/* COMMENTS AND ACTIVITY */}

            {editingTask && (
              <div className="mt-7 border-t border-[#EADCC9] pt-5">
                <div className="mb-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("comments")}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
                      activeTab === "comments"
                        ? "bg-[#648DAD] text-white"
                        : "bg-[#F1E5D5] text-[#81715F]"
                    }`}
                  >
                    <MessageCircle size={14} />
                    Comments ({comments[editingTask.id]?.length || 0})
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("activity")}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
                      activeTab === "activity"
                        ? "bg-[#648DAD] text-white"
                        : "bg-[#F1E5D5] text-[#81715F]"
                    }`}
                  >
                    <History size={14} />
                    Activity
                  </button>
                </div>

                {/* COMMENTS TAB */}

                {activeTab === "comments" && (
                  <>
                    <div className="mb-4 max-h-48 space-y-3 overflow-y-auto">
                      {(comments[editingTask.id] || []).length === 0 ? (
                        <p className="py-4 text-center text-xs text-[#A18C74]">
                          No comments yet. Start the conversation!
                        </p>
                      ) : (
                        comments[editingTask.id].map((comment) => (
                          <div
                            key={comment.id}
                            className="rounded-xl bg-[#F5EADB] p-3"
                          >
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-bold text-[#51483D]">
                                {comment.author}
                              </p>

                              <p className="text-[10px] text-[#A18C74]">
                                {formatDate(comment.createdAt)}
                              </p>
                            </div>

                            <p className="mt-2 text-sm text-[#6F6253]">
                              {comment.text}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    <form onSubmit={addComment} className="flex gap-2">
                      <input
                        value={commentText}
                        onChange={(e) =>
                          setCommentText(e.target.value)
                        }
                        placeholder="Write a comment..."
                        className="min-w-0 flex-1 rounded-xl border border-[#E6D5BF] bg-white px-3 py-3 text-sm outline-none focus:border-[#648DAD]"
                      />

                      <button
                        type="submit"
                        disabled={!commentText.trim()}
                        className="rounded-xl bg-[#648DAD] px-4 text-white disabled:opacity-40"
                      >
                        <Send size={16} />
                      </button>
                    </form>
                  </>
                )}

                {/* ACTIVITY TAB */}

                {activeTab === "activity" && (
                  <div className="max-h-56 space-y-3 overflow-y-auto">
                    {taskActivity.length === 0 ? (
                      <p className="py-4 text-center text-xs text-[#A18C74]">
                        No activity recorded for this task yet.
                      </p>
                    ) : (
                      taskActivity.map((item) => (
                        <div
                          key={item.id}
                          className="flex gap-3 rounded-xl bg-[#F5EADB] p-3"
                        >
                          <History
                            size={15}
                            className="mt-0.5 text-[#648DAD]"
                          />

                          <div>
                            <p className="text-xs text-[#51483D]">
                              <strong>{item.author}</strong>{" "}
                              {item.message}
                            </p>

                            <p className="mt-1 text-[10px] text-[#A18C74]">
                              {formatDate(item.createdAt)}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProjectWorkspace;

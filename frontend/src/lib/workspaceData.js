// Shared data helpers for the sidebar sections. Every request goes through
// authFetch, so the backend enforces workspace membership for each call.

export const API = "http://localhost:8080/api";

export const STATUS_COLUMNS = [
  { id: "todo", title: "To Do" },
  { id: "progress", title: "In Progress" },
  { id: "done", title: "Done" },
];

export const STATUS_TITLES = Object.fromEntries(
  STATUS_COLUMNS.map((column) => [column.id, column.title])
);

async function readJson(response, what) {
  if (!response.ok) {
    const message = await response.text().catch(() => "");
    throw new Error(message || `${what} failed (${response.status})`);
  }
  return response.json();
}

export async function fetchWorkspaces(authFetch) {
  const response = await authFetch(`${API}/workspaces`);
  return readJson(response, "Loading workspaces");
}

// Loads tasks, members and activity for every workspace the user belongs to.
export async function loadAllWorkspaceData(authFetch) {
  const summaries = await fetchWorkspaces(authFetch);

  return Promise.all(
    summaries.map(async (summary) => {
      const id = encodeURIComponent(summary.id);
      const [tasksRes, membersRes, activitiesRes] = await Promise.all([
        authFetch(`${API}/tasks?projectId=${id}`),
        authFetch(`${API}/workspaces/${id}/members`),
        authFetch(`${API}/activities?projectId=${id}`),
      ]);

      const [tasks, members, activities] = await Promise.all([
        readJson(tasksRes, "Loading tasks"),
        readJson(membersRes, "Loading members"),
        readJson(activitiesRes, "Loading activity"),
      ]);

      return {
        workspace: { id: String(summary.id), name: summary.name },
        tasks,
        members,
        activities,
      };
    })
  );
}

// Local calendar date as YYYY-MM-DD, so date comparisons match the user's day.
export function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function isOverdue(task) {
  return Boolean(task.dueDate) && task.status !== "done" && task.dueDate < todayIso();
}

export function formatDateTime(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function percent(part, whole) {
  return whole === 0 ? 0 : Math.round((part / whole) * 100);
}

// Reads a readable message from a failed backend response (Spring returns JSON).
export async function errorMessage(response, fallback) {
  const text = await response.text().catch(() => "");
  try {
    const data = JSON.parse(text);
    return data.message || fallback;
  } catch {
    return text || fallback;
  }
}

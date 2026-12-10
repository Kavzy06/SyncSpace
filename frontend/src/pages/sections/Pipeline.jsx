import { useNavigate } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";
import SectionHeader from "../../components/SectionHeader";
import { useAllWorkspaceData } from "../../lib/useAllWorkspaceData";
import { STATUS_COLUMNS, isOverdue } from "../../lib/workspaceData";

// Every task across all of your workspaces, grouped by status.
export default function Pipeline() {
  const { authFetch } = useAuth();
  const navigate = useNavigate();
  const { loading, error, data, reload } = useAllWorkspaceData(authFetch);

  const tasks = data.flatMap((entry) =>
    entry.tasks.map((task) => ({
      ...task,
      workspaceId: entry.workspace.id,
      workspaceName: entry.workspace.name,
    }))
  );

  return (
    <div className="px-4 py-6 md:px-8 md:py-8">
      <SectionHeader
        kicker="PIPELINE"
        title="Task pipeline"
        subtitle="Tasks from all of your workspaces, grouped by status. Select a task to open its workspace."
        action={
          <button
            type="button"
            onClick={reload}
            className="flex items-center gap-2 rounded-xl border border-[#D8C5AB] bg-[#FFF9EF] px-4 py-2.5 text-sm font-semibold text-[#6F6253] hover:bg-[#F1E5D5]"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        }
      />

      {error && (
        <p className="mb-5 rounded-xl border border-[#E9B8B2] bg-[#FBE8E5] px-4 py-3 text-sm text-[#A64F4A]">{error}</p>
      )}

      {loading ? (
        <p className="text-sm text-[#81715F]">Loading pipeline…</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {STATUS_COLUMNS.map((column) => {
            const columnTasks = tasks.filter((task) => task.status === column.id);
            return (
              <section key={column.id} className="rounded-2xl bg-[#F3E5D2] p-3">
                <div className="mb-3 flex items-center justify-between px-1">
                  <h2 className="text-sm font-bold text-[#51483D]">{column.title}</h2>
                  <span className="text-xs text-[#A18C74]">{columnTasks.length}</span>
                </div>

                <div className="space-y-3">
                  {columnTasks.length === 0 && (
                    <p className="rounded-xl border border-dashed border-[#D8C5AB] py-8 text-center text-xs text-[#A18C74]">
                      No tasks here
                    </p>
                  )}

                  {columnTasks.map((task) => (
                    <button
                      key={`${task.workspaceId}-${task.id}`}
                      type="button"
                      onClick={() => navigate(`/workspace/${task.workspaceId}`)}
                      className="w-full rounded-xl border border-[#EADCC9] bg-[#FFF9EF] p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A18C74]">
                        {task.workspaceName}
                      </p>
                      <p className="mt-1 font-semibold text-[#494239]">{task.title}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-[#958675]">
                        {task.priority && <span className="rounded-full bg-[#F1E3D0] px-2 py-0.5">{task.priority}</span>}
                        {task.dueDate && <span>Due {task.dueDate}</span>}
                        {isOverdue(task) && (
                          <span className="rounded-full bg-[#F8D7D4] px-2 py-0.5 font-semibold text-[#A64F4A]">Overdue</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

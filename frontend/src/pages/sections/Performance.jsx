import { RefreshCw } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";
import SectionHeader from "../../components/SectionHeader";
import { useAllWorkspaceData } from "../../lib/useAllWorkspaceData";
import { isOverdue, percent } from "../../lib/workspaceData";

// Completion and overdue figures for each workspace, calculated from its tasks.
export default function Performance() {
  const { authFetch } = useAuth();
  const { loading, error, data, reload } = useAllWorkspaceData(authFetch);

  const rows = data.map((entry) => {
    const tasks = entry.tasks;
    const done = tasks.filter((task) => task.status === "done").length;
    const progress = tasks.filter((task) => task.status === "progress").length;
    const todo = tasks.filter((task) => task.status === "todo").length;
    const overdue = tasks.filter(isOverdue).length;
    return {
      id: entry.workspace.id,
      name: entry.workspace.name,
      total: tasks.length,
      todo,
      progress,
      done,
      overdue,
      completion: percent(done, tasks.length),
    };
  });

  const totals = rows.reduce(
    (sum, row) => ({
      total: sum.total + row.total,
      done: sum.done + row.done,
      overdue: sum.overdue + row.overdue,
    }),
    { total: 0, done: 0, overdue: 0 }
  );

  return (
    <div className="px-4 py-6 md:px-8 md:py-8">
      <SectionHeader
        kicker="PERFORMANCE"
        title="Workspace performance"
        subtitle="Completion and overdue tasks for each workspace you belong to."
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
        <p className="text-sm text-[#81715F]">Loading performance…</p>
      ) : rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#D9C4A8] bg-[#FFF9EF] p-8 text-center text-sm text-[#958675]">
          You are not in any workspace yet.
        </p>
      ) : (
        <>
          <div className="mb-6 grid gap-3 sm:grid-cols-3">
            <Stat label="Tasks across workspaces" value={totals.total} />
            <Stat label="Completed" value={`${totals.done} (${percent(totals.done, totals.total)}%)`} />
            <Stat label="Overdue" value={totals.overdue} />
          </div>

          <div className="space-y-3">
            {rows.map((row) => (
              <div key={row.id} className="rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] p-4 shadow-sm sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-[#494239]">{row.name}</p>
                  <p className="text-xs text-[#958675]">
                    {row.total} tasks · {row.todo} to do · {row.progress} in progress · {row.done} done
                    {row.overdue > 0 && <span className="ml-2 font-semibold text-[#A64F4A]">{row.overdue} overdue</span>}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EEE3D4]">
                    <div className="h-full rounded-full bg-[#739F91]" style={{ width: `${row.completion}%` }} />
                  </div>
                  <span className="w-12 text-right text-xs font-semibold text-[#575044]">{row.completion}%</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] p-4 shadow-sm">
      <p className="text-xs text-[#958675]">{label}</p>
      <p className="mt-2 text-2xl font-bold text-[#35332E]">{value}</p>
    </div>
  );
}

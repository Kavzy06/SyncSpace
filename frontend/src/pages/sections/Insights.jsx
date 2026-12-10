import { RefreshCw } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";
import SectionHeader from "../../components/SectionHeader";
import { useAllWorkspaceData } from "../../lib/useAllWorkspaceData";
import { isOverdue } from "../../lib/workspaceData";

// Workload per person, counting the tasks assigned to them across all workspaces.
export default function Insights() {
  const { authFetch } = useAuth();
  const { loading, error, data, reload } = useAllWorkspaceData(authFetch);

  const people = new Map();
  const blank = () => ({ open: 0, done: 0, overdue: 0 });

  data.forEach((entry) => {
    entry.members.forEach((member) => {
      const key = String(member.id);
      if (!people.has(key)) {
        people.set(key, {
          key,
          name: member.name || member.email,
          email: member.email,
          workspaces: [],
          ...blank(),
        });
      }
      people.get(key).workspaces.push(entry.workspace.name);
    });
  });

  let unassigned = blank();
  let unmatched = 0;

  data.forEach((entry) => {
    entry.tasks.forEach((task) => {
      const assignee = task.assignee == null || task.assignee === "" ? null : String(task.assignee);
      const bucket = assignee === null ? unassigned : people.get(assignee);

      if (!bucket) {
        // Assigned to a legacy label (e.g. "K") rather than a member account.
        unmatched += 1;
        return;
      }

      if (task.status === "done") bucket.done += 1;
      else bucket.open += 1;
      if (isOverdue(task)) bucket.overdue += 1;
    });
  });

  const rows = [...people.values()].sort((a, b) => b.open - a.open || a.name.localeCompare(b.name));

  return (
    <div className="px-4 py-6 md:px-8 md:py-8">
      <SectionHeader
        kicker="INSIGHTS"
        title="Team workload"
        subtitle="Open, completed and overdue tasks for each person, across every workspace you share."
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
        <p className="text-sm text-[#81715F]">Loading workload…</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] shadow-sm">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-[#EADCC9] text-xs text-[#958675]">
              <tr>
                <th className="px-4 py-3 font-semibold">Person</th>
                <th className="px-4 py-3 font-semibold">Open</th>
                <th className="px-4 py-3 font-semibold">Done</th>
                <th className="px-4 py-3 font-semibold">Overdue</th>
                <th className="px-4 py-3 font-semibold">Workspaces</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className="border-b border-[#F0E6D9] last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#494239]">{row.name}</p>
                    <p className="text-xs text-[#958675]">{row.email}</p>
                  </td>
                  <td className="px-4 py-3 text-[#494239]">{row.open}</td>
                  <td className="px-4 py-3 text-[#494239]">{row.done}</td>
                  <td className={`px-4 py-3 ${row.overdue ? "font-semibold text-[#A64F4A]" : "text-[#494239]"}`}>{row.overdue}</td>
                  <td className="px-4 py-3 text-xs text-[#958675]">{[...new Set(row.workspaces)].join(", ")}</td>
                </tr>
              ))}
              <tr className="border-b border-[#F0E6D9] bg-[#F8EFE3]">
                <td className="px-4 py-3 font-semibold text-[#494239]">Unassigned</td>
                <td className="px-4 py-3 text-[#494239]">{unassigned.open}</td>
                <td className="px-4 py-3 text-[#494239]">{unassigned.done}</td>
                <td className="px-4 py-3 text-[#494239]">{unassigned.overdue}</td>
                <td className="px-4 py-3 text-xs text-[#958675]">Tasks with no assignee</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {!loading && unmatched > 0 && (
        <p className="mt-4 text-xs text-[#958675]">
          {unmatched} {unmatched === 1 ? "task is" : "tasks are"} assigned to an older label rather than a team member, so {unmatched === 1 ? "it is" : "they are"} not counted per person.
        </p>
      )}
    </div>
  );
}

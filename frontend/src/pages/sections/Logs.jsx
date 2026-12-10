import { useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";
import SectionHeader from "../../components/SectionHeader";
import { useAllWorkspaceData } from "../../lib/useAllWorkspaceData";
import { formatDateTime } from "../../lib/workspaceData";

const SHOW_LIMIT = 200;

// Activity history from every workspace, newest first.
export default function Logs() {
  const { authFetch } = useAuth();
  const { loading, error, data, reload } = useAllWorkspaceData(authFetch);

  const [workspaceFilter, setWorkspaceFilter] = useState("all");
  const [query, setQuery] = useState("");

  const entries = useMemo(
    () =>
      data
        .flatMap((entry) =>
          entry.activities.map((item) => ({
            ...item,
            workspaceId: entry.workspace.id,
            workspaceName: entry.workspace.name,
            text: item.description || item.message || item.action || "Workspace activity",
          }))
        )
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    [data]
  );

  const search = query.trim().toLowerCase();
  const filtered = entries.filter((entry) => {
    const matchesWorkspace = workspaceFilter === "all" || entry.workspaceId === workspaceFilter;
    const matchesQuery =
      !search ||
      entry.text.toLowerCase().includes(search) ||
      String(entry.author || "").toLowerCase().includes(search);
    return matchesWorkspace && matchesQuery;
  });

  return (
    <div className="px-4 py-6 md:px-8 md:py-8">
      <SectionHeader
        kicker="SYSTEM"
        title="Activity log"
        subtitle="What has happened across your workspaces: task changes, comments and new items."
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

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#E8D8C4] bg-[#FFF9EF] px-3 py-2">
          <Search size={15} className="text-[#A18C74]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search activity or people…"
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
        <select
          value={workspaceFilter}
          onChange={(event) => setWorkspaceFilter(event.target.value)}
          className="rounded-xl border border-[#E8D8C4] bg-[#FFF9EF] px-3 py-2 text-sm text-[#81715F] outline-none focus:border-[#648DAD]"
        >
          <option value="all">All workspaces</option>
          {data.map((entry) => (
            <option key={entry.workspace.id} value={entry.workspace.id}>
              {entry.workspace.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-[#81715F]">Loading activity…</p>
      ) : filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#D9C4A8] bg-[#FFF9EF] p-8 text-center text-sm text-[#958675]">
          No activity matches these filters.
        </p>
      ) : (
        <>
          <div className="divide-y divide-[#F0E6D9] overflow-hidden rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] shadow-sm">
            {filtered.slice(0, SHOW_LIMIT).map((entry) => (
              <div key={entry.id} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-[#51483D]">
                  <strong>{entry.author || "Member"}</strong> {entry.text}
                </p>
                <p className="shrink-0 text-xs text-[#A18C74]">
                  {entry.workspaceName} · {formatDateTime(entry.createdAt)}
                </p>
              </div>
            ))}
          </div>
          {filtered.length > SHOW_LIMIT && (
            <p className="mt-3 text-xs text-[#958675]">Showing the newest {SHOW_LIMIT} of {filtered.length} entries. Narrow the filters to see older ones.</p>
          )}
        </>
      )}
    </div>
  );
}

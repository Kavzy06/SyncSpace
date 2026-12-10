import { RefreshCw } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";
import SectionHeader from "../../components/SectionHeader";
import { useAllWorkspaceData } from "../../lib/useAllWorkspaceData";

// The people you share workspaces with, and which workspaces you share.
export default function Network() {
  const { authFetch, user } = useAuth();
  const { loading, error, data, reload } = useAllWorkspaceData(authFetch);

  const myEmail = (user?.email || "").toLowerCase();
  const people = new Map();

  data.forEach((entry) => {
    entry.members.forEach((member) => {
      const email = String(member.email || "").toLowerCase();
      if (!email || email === myEmail) return;

      if (!people.has(email)) {
        people.set(email, { email: member.email, name: member.name || member.email, workspaces: [] });
      }
      const person = people.get(email);
      if (!person.workspaces.some((item) => item.id === entry.workspace.id)) {
        person.workspaces.push({ id: entry.workspace.id, name: entry.workspace.name, role: member.role });
      }
    });
  });

  const contacts = [...people.values()].sort((a, b) => b.workspaces.length - a.workspaces.length);

  return (
    <div className="px-4 py-6 md:px-8 md:py-8">
      <SectionHeader
        kicker="NETWORK"
        title="Your network"
        subtitle="Teammates you share a workspace with, and the workspaces you have in common."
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
        <p className="text-sm text-[#81715F]">Loading your network…</p>
      ) : contacts.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#D9C4A8] bg-[#FFF9EF] p-8 text-center text-sm text-[#958675]">
          No teammates yet. Add someone by email from a workspace’s Manage members panel.
        </p>
      ) : (
        <>
          <p className="mb-4 text-sm text-[#81715F]">
            {contacts.length} {contacts.length === 1 ? "teammate" : "teammates"} across {data.length} {data.length === 1 ? "workspace" : "workspaces"}
          </p>

          <div className="grid gap-3 md:grid-cols-2">
            {contacts.map((person) => (
              <div key={person.email} className="rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D9E8E0] font-bold text-[#527B65]">
                    {(person.name || "?").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#494239]">{person.name}</p>
                    <p className="truncate text-xs text-[#958675]">{person.email}</p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {person.workspaces.map((workspace) => (
                    <span key={workspace.id} className="rounded-full bg-[#F1E3D0] px-2.5 py-1 text-[11px] text-[#81715F]">
                      {workspace.name}
                      {workspace.role === "OWNER" ? " · owner" : ""}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

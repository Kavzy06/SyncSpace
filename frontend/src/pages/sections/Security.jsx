import { useState } from "react";
import { LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";
import SectionHeader from "../../components/SectionHeader";
import { formatDateTime } from "../../lib/workspaceData";

// Reads the expiry time from the session token. This is display only: the
// backend is what checks the signature and decides whether the token is valid.
function tokenExpiry(token) {
  try {
    const payload = token.split(".")[1];
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return json.exp ? new Date(json.exp * 1000) : null;
  } catch {
    return null;
  }
}

export default function Security() {
  const { user, token, logout } = useAuth();
  const expiry = tokenExpiry(token);
  // Captured once when the page opens, so rendering stays pure.
  const [openedAt] = useState(() => Date.now());
  const minutesLeft = expiry ? Math.max(0, Math.round((expiry - openedAt) / 60000)) : null;

  return (
    <div className="px-4 py-6 md:px-8 md:py-8">
      <SectionHeader
        kicker="SYSTEM"
        title="Security"
        subtitle="Your sign-in session on this browser."
      />

      <div className="grid max-w-3xl gap-4">
        <section className="rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F0EF] text-[#548D87]">
              <ShieldCheck size={18} />
            </div>
            <div>
              <p className="font-semibold text-[#494239]">Signed in as {user?.name || "you"}</p>
              <p className="text-xs text-[#958675]">{user?.email}</p>
            </div>
          </div>

          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl bg-[#F5EADB] p-4">
              <dt className="text-xs text-[#958675]">Session expires</dt>
              <dd className="mt-1 font-semibold text-[#494239]">
                {expiry ? formatDateTime(expiry) : "Unknown"}
              </dd>
            </div>
            <div className="rounded-xl bg-[#F5EADB] p-4">
              <dt className="text-xs text-[#958675]">Time remaining</dt>
              <dd className="mt-1 font-semibold text-[#494239]">
                {minutesLeft === null
                  ? "Unknown"
                  : minutesLeft >= 60
                    ? `about ${Math.round(minutesLeft / 60)} hours`
                    : `${minutesLeft} minutes`}
              </dd>
            </div>
          </dl>

          <p className="mt-5 text-xs leading-5 text-[#958675]">
            Your session is kept in this browser only and is not shared between tabs or devices. Signing out clears it here.
            Other devices keep their session until it expires. SyncSpace does not yet support signing out everywhere at once.
          </p>

          <button
            type="button"
            onClick={logout}
            className="mt-5 flex items-center gap-2 rounded-xl border border-[#E9B8B2] px-4 py-2.5 text-sm font-semibold text-[#A64F4A] hover:bg-[#FBE8E5]"
          >
            <LogOut size={15} />
            Sign out of this browser
          </button>
        </section>
      </div>
    </div>
  );
}

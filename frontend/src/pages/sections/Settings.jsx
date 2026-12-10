import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";
import SectionHeader from "../../components/SectionHeader";
import { API, errorMessage } from "../../lib/workspaceData";

export default function Settings() {
  const { authFetch, user, updateUserName } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const save = async (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || saving) return;

    setSaving(true);
    setStatus({ type: "", message: "" });

    try {
      const response = await authFetch(`${API}/users/me`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      if (!response.ok) throw new Error(await errorMessage(response, "Could not save your profile"));

      const saved = await response.json();
      updateUserName(saved.name);
      setName(saved.name);
      setStatus({ type: "ok", message: "Profile saved." });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setSaving(false);
    }
  };

  const unchanged = name.trim() === (user?.name || "");

  return (
    <div className="px-4 py-6 md:px-8 md:py-8">
      <SectionHeader
        kicker="SYSTEM"
        title="Settings"
        subtitle="Your profile as other members see it."
      />

      <form onSubmit={save} className="max-w-xl space-y-5 rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] p-5 shadow-sm sm:p-6">
        <div>
          <label htmlFor="profile-name" className="mb-2 block text-sm font-semibold text-[#51483D]">Display name</label>
          <input
            id="profile-name"
            required
            maxLength={80}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full rounded-xl border border-[#E6D5BF] bg-white px-4 py-3 text-sm text-[#494239] outline-none focus:border-[#648DAD]"
          />
          <p className="mt-1.5 text-xs text-[#958675]">Shown on tasks, comments and activity you create.</p>
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold text-[#51483D]">Email</p>
          <p className="rounded-xl bg-[#F5EADB] px-4 py-3 text-sm text-[#6F6253]">{user?.email}</p>
          <p className="mt-1.5 text-xs text-[#958675]">Your email is your sign-in and cannot be changed here.</p>
        </div>

        {status.message && (
          <p className={`rounded-xl px-4 py-3 text-sm ${status.type === "ok" ? "bg-[#E8F0EF] text-[#355E58]" : "bg-[#FBE8E5] text-[#A64F4A]"}`}>
            {status.message}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || unchanged || !name.trim()}
            className="flex items-center gap-2 rounded-xl bg-[#648DAD] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#527B9B] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {saving ? "Saving…" : "Save profile"}
          </button>
        </div>
      </form>
    </div>
  );
}

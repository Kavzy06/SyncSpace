import { useEffect, useState } from "react";
import { ExternalLink, Link2, Trash2, Loader2 } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";
import SectionHeader from "../../components/SectionHeader";
import { API, errorMessage, fetchWorkspaces, formatDateTime } from "../../lib/workspaceData";

// Shared links (documents, designs, folders) kept for each workspace.
export default function Assets() {
  const { authFetch } = useAuth();

  const [workspaces, setWorkspaces] = useState([]);
  const [workspacesLoaded, setWorkspacesLoaded] = useState(false);
  const [selected, setSelected] = useState("");
  const [assetState, setAssetState] = useState({ projectId: null, items: [], error: "" });
  const [reloadKey, setReloadKey] = useState(0);

  const [form, setForm] = useState({ name: "", url: "" });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Load the workspace list once and select the first one.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const list = await fetchWorkspaces(authFetch);
        if (cancelled) return;
        setWorkspaces(list);
        setSelected((current) => current || (list[0] ? String(list[0].id) : ""));
      } catch (error) {
        if (!cancelled) setAssetState({ projectId: null, items: [], error: error.message });
      } finally {
        if (!cancelled) setWorkspacesLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authFetch]);

  // Load the links for the selected workspace.
  useEffect(() => {
    if (!selected) return;
    let cancelled = false;

    (async () => {
      try {
        const response = await authFetch(`${API}/assets?projectId=${encodeURIComponent(selected)}`);
        if (!response.ok) throw new Error(await errorMessage(response, "Could not load links"));
        const items = await response.json();
        if (!cancelled) setAssetState({ projectId: selected, items, error: "" });
      } catch (error) {
        if (!cancelled) setAssetState({ projectId: selected, items: [], error: error.message });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authFetch, selected, reloadKey]);

  const refresh = () => setReloadKey((value) => value + 1);
  const assetsReady = assetState.projectId === selected;
  const items = assetsReady ? assetState.items : [];

  const addAsset = async (event) => {
    event.preventDefault();
    if (!selected || saving) return;
    setSaving(true);
    setFormError("");

    try {
      const response = await authFetch(`${API}/assets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: selected, name: form.name, url: form.url }),
      });
      if (!response.ok) throw new Error(await errorMessage(response, "Could not add link"));
      setForm({ name: "", url: "" });
      refresh();
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const removeAsset = async (asset) => {
    if (!window.confirm(`Remove "${asset.name}" from this workspace?`)) return;

    try {
      const response = await authFetch(`${API}/assets/${asset.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error(await errorMessage(response, "Could not remove link"));
      refresh();
    } catch (error) {
      setAssetState((previous) => ({ ...previous, error: error.message }));
    }
  };

  return (
    <div className="px-4 py-6 md:px-8 md:py-8">
      <SectionHeader
        kicker="ASSETS"
        title="Shared assets"
        subtitle="Keep links to the documents, designs and folders your team works from, grouped by workspace."
      />

      {assetState.error && (
        <p className="mb-5 rounded-xl border border-[#E9B8B2] bg-[#FBE8E5] px-4 py-3 text-sm text-[#A64F4A]">{assetState.error}</p>
      )}

      {!workspacesLoaded ? (
        <p className="text-sm text-[#81715F]">Loading workspaces…</p>
      ) : workspaces.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#D9C4A8] bg-[#FFF9EF] p-8 text-center text-sm text-[#958675]">
          Create a workspace on the Dashboard first, then add assets to it here.
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <section>
            <label className="mb-4 flex flex-col gap-2 text-sm font-semibold text-[#51483D] sm:max-w-xs">
              Workspace
              <select
                value={selected}
                onChange={(event) => setSelected(event.target.value)}
                className="rounded-xl border border-[#E6D5BF] bg-white px-3 py-2.5 text-sm font-normal text-[#494239] outline-none focus:border-[#648DAD]"
              >
                {workspaces.map((workspace) => (
                  <option key={workspace.id} value={String(workspace.id)}>
                    {workspace.name}
                  </option>
                ))}
              </select>
            </label>

            {!assetsReady ? (
              <p className="flex items-center gap-2 text-sm text-[#81715F]"><Loader2 size={15} className="animate-spin" /> Loading links…</p>
            ) : items.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-[#D9C4A8] bg-[#FFF9EF] p-8 text-center text-sm text-[#958675]">
                No links in this workspace yet.
              </p>
            ) : (
              <div className="space-y-3">
                {items.map((asset) => (
                  <div key={asset.id} className="flex items-start gap-3 rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] p-4 shadow-sm">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F0EF] text-[#548D87]">
                      <Link2 size={17} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <a
                        href={asset.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#494239] hover:text-[#648DAD] hover:underline"
                      >
                        {asset.name}
                        <ExternalLink size={13} />
                      </a>
                      <p className="mt-1 truncate text-xs text-[#958675]">{asset.url}</p>
                      <p className="mt-1 text-[11px] text-[#A18C74]">
                        Added by {asset.addedBy || "a member"} · {formatDateTime(asset.createdAt)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeAsset(asset)}
                      className="rounded-lg p-2 text-[#A64F4A] hover:bg-[#FBE8E5]"
                      aria-label={`Remove ${asset.name}`}
                      title="Remove link"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <aside className="h-fit rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] p-5 shadow-sm">
            <h2 className="font-semibold text-[#494239]">Add a link</h2>
            <p className="mt-1 text-xs text-[#958675]">Only links starting with http:// or https:// are accepted.</p>

            <form onSubmit={addAsset} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#51483D]" htmlFor="asset-name">Name</label>
                <input
                  id="asset-name"
                  required
                  maxLength={120}
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="Brand guidelines"
                  className="w-full rounded-xl border border-[#E6D5BF] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#648DAD]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#51483D]" htmlFor="asset-url">Link</label>
                <input
                  id="asset-url"
                  type="url"
                  required
                  maxLength={2048}
                  value={form.url}
                  onChange={(event) => setForm({ ...form, url: event.target.value })}
                  placeholder="https://"
                  className="w-full rounded-xl border border-[#E6D5BF] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#648DAD]"
                />
              </div>

              {formError && (
                <p className="rounded-xl bg-[#FBE8E5] px-3 py-2 text-xs text-[#A64F4A]">{formError}</p>
              )}

              <button
                type="submit"
                disabled={saving || !selected}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#648DAD] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#527B9B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving && <Loader2 size={14} className="animate-spin" />}
                {saving ? "Adding…" : "Add link"}
              </button>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}

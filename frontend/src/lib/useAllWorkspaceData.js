import { useCallback, useEffect, useState } from "react";
import { loadAllWorkspaceData } from "./workspaceData";

// Loads data for all workspaces. Call reload() after a change to refresh it.
export function useAllWorkspaceData(authFetch) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ loading: true, error: "", data: [] });

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await loadAllWorkspaceData(authFetch);
        if (!cancelled) setState({ loading: false, error: "", data });
      } catch (error) {
        console.error("Could not load workspace data:", error);
        if (!cancelled) setState({ loading: false, error: error.message, data: [] });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authFetch, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);

  return { ...state, reload };
}

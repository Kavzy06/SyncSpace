import { useCallback, useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const NOTIFICATIONS_API = "http://localhost:8080/api/notifications";

function formatTime(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function NotificationBell() {
  const { authFetch, token } = useAuth();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const containerRef = useRef(null);

  const unreadCount = items.filter((item) => !item.read).length;

  const loadNotifications = useCallback(async () => {
    try {
      const response = await authFetch(NOTIFICATIONS_API);
      if (!response.ok) {
        throw new Error(`Could not load notifications (${response.status})`);
      }
      const data = await response.json();
      setItems(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      console.error("Could not load notifications:", err);
      setError(err.message);
    } finally {
      setLoaded(true);
    }
  }, [authFetch]);

  // Load the list once the user is signed in so the badge is correct immediately.
  // State is only updated after the request resolves, and ignored if the user signs out first.
  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    (async () => {
      try {
        const response = await authFetch(NOTIFICATIONS_API);
        if (!response.ok) {
          throw new Error(`Could not load notifications (${response.status})`);
        }
        const data = await response.json();
        if (!cancelled) {
          setItems(Array.isArray(data) ? data : []);
          setError("");
        }
      } catch (err) {
        console.error("Could not load notifications:", err);
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, authFetch]);

  // Real-time delivery over the authenticated user's private queue.
  useEffect(() => {
    if (!token) return;

    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe("/user/queue/notifications", (message) => {
          try {
            const incoming = JSON.parse(message.body);
            setItems((previous) =>
              previous.some((item) => item.id === incoming.id)
                ? previous
                : [incoming, ...previous]
            );
          } catch (err) {
            console.error("Could not process live notification:", err);
          }
        });
      },
      onStompError: (frame) => {
        console.error("Notification WebSocket error:", frame.headers?.message || frame.body);
      },
      onWebSocketError: (err) => {
        console.error("Notification connection error:", err);
      },
    });

    client.activate();
    return () => {
      client.deactivate();
    };
  }, [token]);

  // Close the dropdown when the user clicks outside it.
  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [open]);

  const toggleOpen = () => {
    const next = !open;
    setOpen(next);
    if (next) loadNotifications();
  };

  const markOneRead = async (item) => {
    if (item.read) return;

    setItems((previous) =>
      previous.map((existing) =>
        existing.id === item.id ? { ...existing, read: true } : existing
      )
    );

    try {
      const response = await authFetch(`${NOTIFICATIONS_API}/${item.id}/read`, {
        method: "PUT",
      });
      if (!response.ok) throw new Error(`Mark as read failed (${response.status})`);
    } catch (err) {
      console.error("Could not mark notification as read:", err);
      loadNotifications();
    }
  };

  const markAllRead = async () => {
    if (unreadCount === 0) return;

    try {
      const response = await authFetch(`${NOTIFICATIONS_API}/read-all`, {
        method: "PUT",
      });
      if (!response.ok) throw new Error(`Mark all as read failed (${response.status})`);
      setItems((previous) => previous.map((item) => ({ ...item, read: true })));
    } catch (err) {
      console.error("Could not mark all notifications as read:", err);
      setError(err.message);
    }
  };

  const openNotification = (item) => {
    markOneRead(item);
    setOpen(false);
    if (item.projectId) {
      navigate(`/workspace/${item.projectId}`);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={toggleOpen}
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
        aria-expanded={open}
        className="relative rounded-lg p-1.5 text-[#95836D] transition hover:bg-[#EBD4B8]"
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#A64F4A] px-1 text-[9px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute bottom-0 left-full z-50 ml-3 flex max-h-[420px] w-80 flex-col overflow-hidden rounded-2xl border border-[#EADCC9] bg-[#FFF9EF] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#EADCC9] px-4 py-3">
            <p className="text-sm font-semibold text-[#39352F]">Notifications</p>
            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
              className="flex items-center gap-1 text-xs font-semibold text-[#648DAD] hover:underline disabled:cursor-not-allowed disabled:text-[#B8A893] disabled:no-underline"
            >
              <CheckCheck size={13} />
              Mark all read
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {!loaded && !error && (
              <div className="flex items-center gap-2 p-4 text-xs text-[#81715F]">
                <Loader2 size={14} className="animate-spin" /> Loading…
              </div>
            )}

            {error && (
              <p className="m-3 rounded-xl bg-[#FBE8E5] px-3 py-2 text-xs text-[#A64F4A]">{error}</p>
            )}

            {loaded && !error && items.length === 0 && (
              <p className="p-6 text-center text-xs text-[#958675]">You have no notifications yet.</p>
            )}

            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openNotification(item)}
                className={`flex w-full flex-col gap-1 border-b border-[#F0E6D9] px-4 py-3 text-left transition hover:bg-[#F5EADB] ${
                  item.read ? "" : "bg-[#EEF4F7]"
                }`}
              >
                <div className="flex items-start gap-2">
                  {!item.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#648DAD]" />}
                  <p className={`text-xs leading-5 text-[#51483D] ${item.read ? "" : "font-semibold"}`}>
                    {item.message}
                  </p>
                </div>
                <span className="pl-4 text-[10px] text-[#A18C74]">{formatTime(item.createdAt)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import {
  LayoutDashboard,
  Workflow,
  Image as ImageIcon,
  ChartNoAxesCombined,
  Zap,
  Network,
  ShieldCheck,
  Settings,
  FileText,
  Activity,
  LogOut,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import NotificationBell from "./NotificationBell";

// Every sidebar link has a destination. Revenue has no data behind it yet, so it
// opens the "coming soon" page instead of a page with invented numbers.
const routes = {
  Pipeline: "/pipeline",
  Assets: "/assets",
  Revenue: "/section/revenue",
  Performance: "/performance",
  Insights: "/insights",
  Network: "/network",
  Security: "/security",
  Settings: "/settings",
  Logs: "/logs",
};
const sectionPath = (name) => routes[name];

const navigation = [
  {
    heading: "WORKSPACE",
    items: [
      { name: "Dashboard", icon: LayoutDashboard, path: "/" },
      { name: "Pipeline", icon: Workflow, path: sectionPath("Pipeline") },
      { name: "Assets", icon: ImageIcon, path: sectionPath("Assets") },
    ],
  },
  {
    heading: "INSIGHTS",
    items: [
      { name: "Revenue", icon: ChartNoAxesCombined, path: sectionPath("Revenue") },
      { name: "Performance", icon: Zap, path: sectionPath("Performance") },
      { name: "Insights", icon: Activity, path: sectionPath("Insights") },
      { name: "Network", icon: Network, path: sectionPath("Network") },
    ],
  },
  {
    heading: "SYSTEM",
    items: [
      { name: "Security", icon: ShieldCheck, path: sectionPath("Security") },
      { name: "Settings", icon: Settings, path: sectionPath("Settings") },
      { name: "Logs", icon: FileText, path: sectionPath("Logs") },
    ],
  },
];

function Sidebar({ open = false, onNavigate = () => {} }) {
  const { user, logout } = useAuth();

  // Hidden on small screens unless opened from the menu button; always shown from lg up.
  return (
    <aside
      className={`${open ? "fixed inset-y-0 left-0 z-50 flex" : "hidden"} lg:static lg:flex w-[225px] shrink-0 flex-col overflow-y-auto border-r border-[#E9D7C1] bg-[#F5E2C9] px-5 py-7`}
    >

      {/* Logo */}
      <NavLink to="/" onClick={onNavigate} className="mb-12 flex items-center gap-3 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#548D87] text-xl text-white">
          <Workflow size={22} />
        </div>

        <span className="text-lg font-bold tracking-tight text-[#34342F]">
          SyncSpace
        </span>
      </NavLink>

      {/* Navigation */}
      <div className="flex-1 space-y-8">
        {navigation.map((group) => (
          <div key={group.heading}>
            <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-[#A18D76]">
              {group.heading}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    end={item.path === "/"}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                        isActive
                          ? "bg-[#648DAD] font-semibold text-white shadow-sm"
                          : "text-[#746958] hover:bg-[#EBD4B8]"
                      }`
                    }
                  >
                    <Icon size={17} />
                    {item.name}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Profile, notifications and sign-out */}
      <div className="border-t border-[#E5D0B7] pt-5">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D9B29A] font-bold text-[#634B3B]">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#39352F]">
              {user?.name || "User"}
            </p>
            <p className="truncate text-xs text-[#95836D]">
              {user?.email || "Signed in"}
            </p>
          </div>

          <NotificationBell />

          <button
            type="button"
            onClick={logout}
            aria-label="Log out"
            title="Log out"
            className="rounded-lg p-1.5 text-[#95836D] transition hover:bg-[#EBD4B8]"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
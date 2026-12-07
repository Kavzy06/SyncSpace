
import {
  LayoutDashboard,
  FolderKanban,
  Workflow,
  Image,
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

const navigation = [
  {
    heading: "WORKSPACE",
    items: [
      { name: "Dashboard", icon: LayoutDashboard, path: "/" },
      { name: "Projects", icon: FolderKanban, path: "/" },
      { name: "Pipeline", icon: Workflow, path: "/" },
      { name: "Assets", icon: Image, path: "/" },
    ],
  },
  {
    heading: "INSIGHTS",
    items: [
      { name: "Revenue", icon: ChartNoAxesCombined, path: "/" },
      { name: "Performance", icon: Zap, path: "/" },
      { name: "Insights", icon: Activity, path: "/" },
      { name: "Network", icon: Network, path: "/" },
    ],
  },
  {
    heading: "SYSTEM",
    items: [
      { name: "Security", icon: ShieldCheck, path: "/" },
      { name: "Settings", icon: Settings, path: "/" },
      { name: "Logs", icon: FileText, path: "/" },
    ],
  },
];

function Sidebar() {
  return (
    <aside className="hidden lg:flex w-[225px] shrink-0 flex-col border-r border-[#E9D7C1] bg-[#F5E2C9] px-5 py-7">

      {/* Logo */}
      <NavLink to="/" className="mb-12 flex items-center gap-3 px-2">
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

      {/* Profile */}
      <div className="border-t border-[#E5D0B7] pt-5">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D9B29A] font-bold text-[#634B3B]">
            K
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#39352F]">
              Kavya
            </p>
            <p className="text-xs text-[#95836D]">
              Workspace Admin
            </p>
          </div>

          <button className="ml-auto text-[#95836D]">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;

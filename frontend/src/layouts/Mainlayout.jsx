import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu, Workflow } from "lucide-react";
import Sidebar from "../components/Sidebar";

// On wide screens the sidebar sits beside the page. Below the lg breakpoint it
// becomes a menu opened with the button in the top bar, so navigation always works.
function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F0D9BA] p-3 md:p-5">
      <div className="mx-auto flex min-h-[calc(100vh-40px)] max-w-[1600px] overflow-hidden rounded-[24px] border border-[#E4CBAA] bg-[#F8E9D3] shadow-xl">
        <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} />

        {menuOpen && (
          <div
            className="fixed inset-0 z-40 bg-[#42372B]/30 lg:hidden"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        <main className="min-w-0 flex-1">
          <div className="flex items-center gap-3 px-4 pt-4 lg:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="rounded-lg border border-[#E6D5BF] bg-[#FFF9EF] p-2 text-[#6F6253]"
            >
              <Menu size={18} />
            </button>
            <span className="flex items-center gap-2 font-bold text-[#34342F]">
              <Workflow size={16} className="text-[#548D87]" />
              SyncSpace
            </span>
          </div>

          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
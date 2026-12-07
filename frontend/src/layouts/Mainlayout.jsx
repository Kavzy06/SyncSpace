import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

function MainLayout() {
  return (
    <div className="min-h-screen bg-[#F0D9BA] p-3 md:p-5">
      <div className="mx-auto flex min-h-[calc(100vh-40px)] max-w-[1600px] overflow-hidden rounded-[24px] border border-[#E4CBAA] bg-[#F8E9D3] shadow-xl">
        <Sidebar />

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
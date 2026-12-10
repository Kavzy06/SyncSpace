
import { Routes, Route, Navigate, Outlet } from "react-router-dom";

import MainLayout from "./layouts/Mainlayout";
import Dashboard from "./pages/Dashboard";
import ProjectWorkspace from "./pages/ProjectWorkspace";
import ComingSoon from "./pages/ComingSoon";
import Pipeline from "./pages/sections/Pipeline";
import Assets from "./pages/sections/Assets";
import Performance from "./pages/sections/Performance";
import Insights from "./pages/sections/Insights";
import Network from "./pages/sections/Network";
import Security from "./pages/sections/Security";
import Settings from "./pages/sections/Settings";
import Logs from "./pages/sections/Logs";
import Login from "./pages/Login";
import Register from "./pages/Register";

import { useAuth } from "./auth/AuthContext";

// Protect dashboard and workspace routes
function ProtectedRoute() {
  const { isAuthenticated } = useAuth();

  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/login" replace />;
}

// Prevent logged-in users from seeing login/register pages
function PublicRoute() {
  const { isAuthenticated } = useAuth();

  return isAuthenticated
    ? <Navigate to="/" replace />
    : <Outlet />;
}

function App() {
  return (
    <Routes>

      {/* Public routes */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Protected application routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route
            path="/workspace/:projectId"
            element={<ProjectWorkspace />}
          />
          <Route path="/pipeline" element={<Pipeline />} />
          <Route path="/assets" element={<Assets />} />
          <Route path="/performance" element={<Performance />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/network" element={<Network />} />
          <Route path="/security" element={<Security />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/logs" element={<Logs />} />
          <Route
            path="/section/:sectionName"
            element={<ComingSoon />}
          />
        </Route>
      </Route>

      {/* Unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  );
}

export default App;

import { Navigate, Route, Routes } from "react-router-dom";

import { AdminAuthProvider, useAdminAuth } from "./AdminAuthContext";
import { AdminLayout } from "./components/AdminLayout";
import AdminLoginPage from "./screens/AdminLoginPage";
import DashboardScreen from "./screens/DashboardScreen";
import LandingSectionsScreen from "./screens/LandingSectionsScreen";
import ProjectsScreen from "./screens/ProjectsScreen";
import CategoriesScreen from "./screens/CategoriesScreen";
import ServicesScreen from "./screens/ServicesScreen";
import ProcessScreen from "./screens/ProcessScreen";
import TeamScreen from "./screens/TeamScreen";
import ShowreelScreen from "./screens/ShowreelScreen";
import SiteContentScreen from "./screens/SiteContentScreen";
import SiteSettingsScreen from "./screens/SiteSettingsScreen";
import EnquiriesScreen from "./screens/EnquiriesScreen";

/**
 * Protected route guard: non-admin users never render any admin UI.
 * While session & `is_admin()` verification runs, renders an empty obsidian shell.
 */
function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { loading, isAdmin } = useAdminAuth();

  if (loading) {
    return <div className="min-h-screen bg-background" aria-hidden="true" />;
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<AdminLoginPage />} />

        <Route
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<DashboardScreen />} />
          <Route path="landing" element={<LandingSectionsScreen />} />
          <Route path="founder" element={<TeamScreen />} />
          <Route path="projects" element={<ProjectsScreen />} />
          <Route path="categories" element={<CategoriesScreen />} />
          <Route path="services" element={<ServicesScreen />} />
          <Route path="process" element={<ProcessScreen />} />
          <Route path="team" element={<TeamScreen />} />
          <Route path="showreel" element={<ShowreelScreen />} />
          <Route path="content" element={<SiteContentScreen />} />
          <Route path="settings" element={<SiteSettingsScreen />} />
          <Route path="enquiries" element={<EnquiriesScreen />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AdminAuthProvider>
  );
}

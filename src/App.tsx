import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import { PublicLayout } from "./components/layout/PublicLayout";
import { Toaster } from "./components/ui";
import HomePage from "./pages/HomePage";
import WorkPage from "./pages/WorkPage";
import ProjectDetailPage from "./pages/ProjectDetailPage";
import ServicesPage from "./pages/ServicesPage";
import AboutPage from "./pages/AboutPage";
import ProcessPage from "./pages/ProcessPage";
import ContactPage from "./pages/ContactPage";
import PrivacyPage from "./pages/PrivacyPage";
import NotFoundPage from "./pages/NotFoundPage";

const AdminApp = lazy(() => import("./admin/AdminApp"));

const DevDesignSystemPage = import.meta.env.DEV
  ? lazy(() => import("./pages/DesignSystemPage"))
  : null;

export default function App() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={null}>
              <AdminApp />
            </Suspense>
          }
        />

        {import.meta.env.DEV && DevDesignSystemPage && (
          <Route
            path="/design"
            element={
              <Suspense
                fallback={
                  <div className="flex min-h-screen items-center justify-center bg-background font-sans text-sm text-muted-foreground">
                    Loading Design System...
                  </div>
                }
              >
                <DevDesignSystemPage />
              </Suspense>
            }
          />
        )}

        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/work/:slug" element={<ProjectDetailPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/process" element={<ProcessPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <Toaster />
    </BrowserRouter>
  );
}

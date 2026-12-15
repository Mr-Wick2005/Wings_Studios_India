import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import { PublicLayout } from "./components/layout/PublicLayout";
import { Toaster } from "./components/ui/toast";
import HomePage from "./pages/HomePage";

const WorkPage = lazy(() => import("./pages/WorkPage"));
const ProjectDetailPage = lazy(() => import("./pages/ProjectDetailPage"));
const ServicesPage = lazy(() => import("./pages/ServicesPage"));
const DirectorsPage = lazy(() => import("./pages/DirectorsPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const JournalPage = lazy(() => import("./pages/JournalPage"));
const ProcessPage = lazy(() => import("./pages/ProcessPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

const AdminApp = lazy(() => import("./admin/AdminApp"));

const DevDesignSystemPage = import.meta.env.DEV
  ? lazy(() => import("./pages/DesignSystemPage"))
  : null;

function RouteFallback() {
  return (
    <div
      aria-live="polite"
      className="flex min-h-[70svh] items-center justify-center bg-transparent font-mono text-[11px] uppercase tracking-[0.18em] text-paper/85"
    >
      LOADING SLATE...
    </div>
  );
}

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
              <Suspense fallback={<RouteFallback />}>
                <DevDesignSystemPage />
              </Suspense>
            }
          />
        )}

        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/work"
            element={
              <Suspense fallback={<RouteFallback />}>
                <WorkPage />
              </Suspense>
            }
          />
          <Route
            path="/work/:slug"
            element={
              <Suspense fallback={<RouteFallback />}>
                <ProjectDetailPage />
              </Suspense>
            }
          />
          <Route
            path="/services"
            element={
              <Suspense fallback={<RouteFallback />}>
                <ServicesPage />
              </Suspense>
            }
          />
          <Route
            path="/directors"
            element={
              <Suspense fallback={<RouteFallback />}>
                <DirectorsPage />
              </Suspense>
            }
          />
          <Route
            path="/founder"
            element={
              <Suspense fallback={<RouteFallback />}>
                <DirectorsPage />
              </Suspense>
            }
          />
          <Route
            path="/about"
            element={
              <Suspense fallback={<RouteFallback />}>
                <AboutPage />
              </Suspense>
            }
          />
          <Route
            path="/studio"
            element={
              <Suspense fallback={<RouteFallback />}>
                <AboutPage />
              </Suspense>
            }
          />
          <Route
            path="/journal"
            element={
              <Suspense fallback={<RouteFallback />}>
                <JournalPage />
              </Suspense>
            }
          />
          <Route
            path="/process"
            element={
              <Suspense fallback={<RouteFallback />}>
                <ProcessPage />
              </Suspense>
            }
          />
          <Route
            path="/contact"
            element={
              <Suspense fallback={<RouteFallback />}>
                <ContactPage />
              </Suspense>
            }
          />
          <Route
            path="/privacy"
            element={
              <Suspense fallback={<RouteFallback />}>
                <PrivacyPage />
              </Suspense>
            }
          />
          <Route
            path="*"
            element={
              <Suspense fallback={<RouteFallback />}>
                <NotFoundPage />
              </Suspense>
            }
          />
        </Route>
      </Routes>
      <Toaster />
    </BrowserRouter>
  );
}

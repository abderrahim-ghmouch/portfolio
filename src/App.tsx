import { useCallback, useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { Header } from "./components/Header";
import { Layout } from "./components/Layout";
import { MarkQueueProvider } from "./components/Mark";
import type { SectionId } from "./components/SideNav";
import { profile } from "./data/profile";
import { OnePage } from "./pages/OnePage";
import { ProjectDetailPage } from "./pages/ProjectDetailPage";

function pathToSection(pathname: string): SectionId | null {
  if (pathname === "/") return "home";
  if (pathname === "/projects") return "projects";
  if (pathname === "/about") return "about";
  if (pathname === "/work") return "work";
  if (pathname === "/contact") return "contact";
  return null;
}

function ProjectDetailShell() {
  return (
    <div className="relative z-10 mx-auto w-full max-w-[720px] px-6 pb-28 pt-6 sm:px-8 sm:pt-8">
      <Header name={profile.name} title={profile.title} />
      <main>
        <MarkQueueProvider>
          <ProjectDetailPage />
        </MarkQueueProvider>
      </main>
    </div>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const [activeSection, setActiveSection] = useState<SectionId>(
    () => pathToSection(pathname) ?? "home",
  );

  // Keep activeSection in sync when React Router <Link to="/contact"> etc. changes pathname
  useEffect(() => {
    const matched = pathToSection(pathname);
    if (matched) setActiveSection(matched);
  }, [pathname]);

  const handleSectionChange = useCallback((id: SectionId) => {
    setActiveSection(id);
  }, []);

  return (
    <Layout activeSection={activeSection} onSelectSection={handleSectionChange}>
      <MarkQueueProvider>
        <Routes>
          <Route
            path="/"
            element={
              <OnePage
                activeSection={activeSection}
                onActiveSectionChange={handleSectionChange}
              />
            }
          />
          <Route
            path="/projects"
            element={
              <OnePage
                activeSection={activeSection}
                onActiveSectionChange={handleSectionChange}
              />
            }
          />
          <Route
            path="/about"
            element={
              <OnePage
                activeSection={activeSection}
                onActiveSectionChange={handleSectionChange}
              />
            }
          />
          <Route
            path="/work"
            element={
              <OnePage
                activeSection={activeSection}
                onActiveSectionChange={handleSectionChange}
              />
            }
          />
          <Route
            path="/contact"
            element={
              <OnePage
                activeSection={activeSection}
                onActiveSectionChange={handleSectionChange}
              />
            }
          />
          <Route path="/projects/:slug" element={<ProjectDetailShell />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MarkQueueProvider>
    </Layout>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;

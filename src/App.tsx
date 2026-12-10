import { lazy, Suspense, useEffect, useState } from "react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { Pillars } from "./components/Pillars";
import { Services } from "./components/Services";
import { AIFeature } from "./components/AIFeature";
import { Projects } from "./components/Projects";
import { Team } from "./components/Team";
import { Vision } from "./components/Vision";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { Toaster } from "./components/ui";
import { ReactLenis } from "lenis/react";

const DevDesignSystemPage = import.meta.env.DEV
  ? lazy(() => import("./pages/DesignSystemPage"))
  : null;

export default function App() {
  const [pathname, setPathname] = useState(() =>
    typeof window !== "undefined" ? window.location.pathname : "/",
  );

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Dev-only /design route â€” dead-code eliminated in production builds
  if (
    import.meta.env.DEV &&
    DevDesignSystemPage &&
    pathname.replace(/\/+$/, "") === "/design"
  ) {
    return (
      <>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-background font-sans text-sm text-muted-foreground">
              Loading Design System...
            </div>
          }
        >
          <DevDesignSystemPage />
        </Suspense>
        <Toaster />
      </>
    );
  }

  // Service data
  const services = [
    {
      title: "Pre-Production",
      description:
        "From concept to script to storyboardâ€”we lay the foundation for successful productions with meticulous planning.",
      image: "/assets/pre-production.png",
      features: [
        "Concept Development",
        "Scriptwriting & Storyboarding",
        "Location Scouting",
        "Casting & Talent Management",
      ],
    },
    {
      title: "Production",
      description:
        "State-of-the-art equipment, experienced crew, and seamless execution on setâ€”bringing your vision to life.",
      image: "/assets/production.png",
      features: [
        "Cinematography",
        "Multi-Camera Shoots",
        "Lighting & Art Direction",
        "On-Set Direction",
      ],
    },
    {
      title: "Post-Production",
      description:
        "Where the magic happensâ€”editing, color grading, VFX, sound design, and final delivery.",
      image: "/assets/post-production.png",
      features: [
        "Video Editing",
        "Color Grading",
        "VFX & Motion Graphics",
        "Sound Design & Mixing",
      ],
    },
    {
      title: "AI-Assisted Filmmaking",
      description:
        "Leverage cutting-edge AI tools for concept visualization, previsualization, and creative exploration.",
      image: "/assets/ai-film.png",
      features: [
        "AI Storyboarding",
        "Concept Art Generation",
        "Script Analysis",
        "Workflow Automation",
      ],
    },
  ];

  // Project data
  const projects = [
    {
      id: 1,
      title: "Lankasur",
      category: "Series",
      image: "/assets/lankasur.jpg",
    },
    {
      id: 4,
      title: "Beanies Coffee",
      category: "Ads",
      image: "/assets/1.png",
    },
    {
      id: 2,
      title: "Flexy",
      category: "Ads",
      image: "/assets/2.png",
    },
    {
      id: 3,
      title: "Mussc",
      category: "Ads",
      image: "/assets/4.png",
    },
    {
      id: 6,
      title: "Capuf-Embedded",
      category: "Ads",
      image: "/assets/3.png",
    },
  ];

  // Team data
  const founder = {
    name: "Gali Muralidhar",
    role: "",
    image: "/assets/galimurli.jpg",
    description:
      "With over 15 years in the film industry, our founder has led groundbreaking projects that have redefined cinematic storytelling. Passionate about merging traditional filmmaking with cutting-edge technology.",
  };

  const teamMembers = [
    {
      name: "Hari Nagendrababu ",
      role: "VFX artist & editor",
      image: "/assets/hari.jpg",
    },
    {
      name: "Vaishali P jadhav ",
      role: "Business development Executive",
      image: "/assets/team-member1.jpg",
    },
    {
      name: "Shiva ",
      role: "VFX artist & editor",
      image: "/assets/shiva.jpg",
    },
  ];

  return (
    <ReactLenis root>
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#1a140a] via-background to-background overflow-x-hidden">
        <Navbar />
        <Hero backgroundVideo="/assets/background_video.mp4" />
        <About image="/assets/logowings.png" />
        <Pillars />
        <Services services={services} />
        <AIFeature image="/assets/ai-film.png" />
        <Projects projects={projects} />
        <Team founder={founder} members={teamMembers} />
        <Vision />
        <Contact />
        <Footer />
        <Toaster />
      </div>
    </ReactLenis>
  );
}

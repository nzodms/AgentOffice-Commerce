import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { Toaster } from "@/components/ui/Toaster";
import { LaunchDialog } from "@/components/mission/LaunchDialog";
import { useAppStore } from "@/store/useAppStore";

// Fait avancer la mission active à intervalle régulier (animation infinie + révélation).
function useMissionTicker() {
  const phase = useAppStore((s) => s.phase);
  const paused = useAppStore((s) => s.paused);
  const tick = useAppStore((s) => s.tick);

  useEffect(() => {
    if (phase !== "working" || paused) return;
    const interval = setInterval(() => tick(), 1700);
    return () => clearInterval(interval);
  }, [phase, paused, tick]);
}

export function AppLayout() {
  const [launchOpen, setLaunchOpen] = useState(false);
  const location = useLocation();
  useMissionTicker();

  // Raccourci ⌘K / Ctrl+K pour ouvrir le lanceur.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setLaunchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Remonte en haut à chaque changement de page.
  useEffect(() => {
    const main = document.getElementById("app-scroll");
    main?.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onLaunch={() => setLaunchOpen(true)} />
        <main id="app-scroll" className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1180px] px-4 py-6 md:px-8 md:py-8">
            <Outlet context={{ openLaunch: () => setLaunchOpen(true) }} />
          </div>
        </main>
      </div>
      <LaunchDialog open={launchOpen} onClose={() => setLaunchOpen(false)} />
      <Toaster />
    </div>
  );
}

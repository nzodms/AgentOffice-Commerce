import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { Toaster } from "@/components/ui/Toaster";
import { CommandPalette } from "@/components/command/CommandPalette";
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
  const location = useLocation();
  const setCommandOpen = useAppStore((s) => s.setCommandOpen);
  useMissionTicker();

  // Raccourci ⌘K / Ctrl+K pour ouvrir la command palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setCommandOpen]);

  // Remonte en haut à chaque changement de page.
  useEffect(() => {
    document.getElementById("app-scroll")?.scrollTo({ top: 0 });
  }, [location.pathname]);

  const openCommand = () => setCommandOpen(true);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onLaunch={openCommand} />
        <main id="app-scroll" className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1200px] px-4 py-6 md:px-8 md:py-8">
            <Outlet context={{ openLaunch: openCommand }} />
          </div>
        </main>
      </div>
      <CommandPalette />
      <Toaster />
    </div>
  );
}

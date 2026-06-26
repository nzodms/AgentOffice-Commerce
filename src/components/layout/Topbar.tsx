import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { getAgent } from "@/lib/agents";
import { useAppStore, missionVisual, type MissionVisual } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

const VISUAL: Record<MissionVisual, { label: string; dot: string; text: string; ping: boolean }> = {
  idle: { label: "Disponible", dot: "bg-slate-400", text: "text-ink-muted", ping: false },
  paused: { label: "En pause", dot: "bg-amber-500", text: "text-amber-700", ping: false },
  working: { label: "Mission en cours", dot: "bg-brand-500", text: "text-brand-700", ping: true },
  verifying: { label: "Vérification", dot: "bg-amber-500", text: "text-amber-700", ping: true },
  ready: { label: "Actions prêtes", dot: "bg-emerald-500", text: "text-emerald-700", ping: false },
};

export function Topbar({ onLaunch }: { onLaunch: () => void }) {
  const navigate = useNavigate();
  const run = useAppStore((s) => s.run);
  const phase = useAppStore((s) => s.phase);
  const progress = useAppStore((s) => s.progress);
  const paused = useAppStore((s) => s.paused);
  const visual = missionVisual(phase, progress, paused);
  const v = VISUAL[run ? visual : "idle"];

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-line bg-canvas/65 px-4 backdrop-blur-xl md:px-6">
      {/* Command bar */}
      <button
        onClick={onLaunch}
        className="group flex h-10 flex-1 items-center gap-2.5 rounded-xl border border-line bg-white/70 px-3.5 text-left text-[13.5px] text-ink-faint shadow-glass-sm transition hover:border-line-strong hover:bg-white md:max-w-sm"
      >
        <Icon name="Search" className="h-4 w-4 text-ink-faint transition group-hover:text-ink-muted" />
        <span className="flex-1 truncate">Rechercher ou lancer une mission…</span>
        <span className="hidden items-center gap-0.5 sm:flex">
          <kbd className="kbd">⌘</kbd>
          <kbd className="kbd">K</kbd>
        </span>
      </button>

      <div className="ml-auto flex items-center gap-2.5">
        {run && (
          <motion.button
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => navigate("/workspace")}
            className="hidden items-center gap-2.5 rounded-full border border-line bg-white/80 py-1.5 pl-2.5 pr-3 shadow-glass-sm transition hover:bg-white md:flex"
          >
            <span className="relative flex h-2 w-2">
              {v.ping && <span className={cn("absolute h-2 w-2 animate-ping rounded-full opacity-70", v.dot)} />}
              <span className={cn("h-2 w-2 rounded-full", v.dot)} />
            </span>
            <span className={cn("text-[12.5px] font-semibold", v.text)}>{v.label}</span>
            <span className="max-w-[160px] truncate text-[12.5px] text-ink-muted">{run.title}</span>
            {phase === "working" && <span className="tabular text-[12px] font-semibold text-ink-faint">{progress}%</span>}
          </motion.button>
        )}

        <NotificationMenu />

        <Button variant="primary" icon="Sparkles" onClick={onLaunch} className="hidden sm:inline-flex">
          Lancer une tâche
        </Button>
        <Button variant="primary" icon="Sparkles" onClick={onLaunch} className="sm:hidden" aria-label="Lancer une tâche" />
      </div>
    </header>
  );
}

function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const activity = useAppStore((s) => s.activity);
  const recent = activity.slice(0, 6);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, [open]);

  const KIND: Record<string, { dot: string; icon: string }> = {
    info: { dot: "bg-brand-500", icon: "Circle" },
    block: { dot: "bg-amber-500", icon: "ShieldCheck" },
    success: { dot: "bg-emerald-500", icon: "Check" },
    rollback: { dot: "bg-brand-400", icon: "RotateCcw" },
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "relative flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-white/70 text-ink-muted shadow-glass-sm transition hover:bg-white hover:text-ink-soft",
          open && "bg-white text-ink-soft ring-1 ring-line-strong",
        )}
      >
        <Icon name="Bell" className="h-[18px] w-[18px]" />
        <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="glass-strong absolute right-0 top-12 z-50 w-[340px] overflow-hidden rounded-2xl"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="text-[13.5px] font-semibold text-ink">Activité</p>
              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-600">Temps réel</span>
            </div>
            <div className="no-scrollbar max-h-[320px] overflow-y-auto p-2">
              {recent.map((a) => {
                const k = KIND[a.type] ?? KIND.info;
                const agent = getAgent(a.agentId);
                return (
                  <div key={a.id} className="flex items-start gap-2.5 rounded-xl px-2.5 py-2 hover:bg-white/60">
                    <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", k.dot)} />
                    <p className="flex-1 text-[12.5px] leading-snug text-ink-soft">
                      <span className="font-semibold text-ink">{agent.name}</span> {a.text}
                    </p>
                    <span className="tabular shrink-0 text-[11px] text-ink-faint">{a.time}</span>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-line px-4 py-2.5">
              <button className="flex w-full items-center justify-center gap-1.5 text-[12.5px] font-medium text-brand-600 hover:text-brand-700">
                Tout marquer comme lu
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

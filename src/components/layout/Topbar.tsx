import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useAppStore } from "@/store/useAppStore";

export function Topbar({ onLaunch }: { onLaunch: () => void }) {
  const navigate = useNavigate();
  const run = useAppStore((s) => s.run);
  const phase = useAppStore((s) => s.phase);

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-[#e9ebf3] bg-canvas/70 px-4 backdrop-blur-xl md:px-6">
      {/* Command bar */}
      <button
        onClick={onLaunch}
        className="group flex h-10 flex-1 items-center gap-2.5 rounded-xl border border-[#e6e8f1] bg-white/70 px-3 text-left text-[13.5px] text-ink-faint shadow-glass-sm transition hover:border-[#d6dae8] hover:bg-white md:max-w-md"
      >
        <Icon name="Search" className="h-4 w-4 text-ink-faint" />
        <span className="flex-1 truncate">Demander à votre équipe IA…</span>
        <kbd className="hidden items-center gap-0.5 rounded-md border border-[#e6e8f1] bg-white px-1.5 py-0.5 text-[11px] font-medium text-ink-faint sm:flex">
          <Icon name="Command" className="h-3 w-3" />K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2.5">
        {run && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => navigate("/workspace")}
            className="hidden items-center gap-2 rounded-full border border-[#e6e8f1] bg-white/80 py-1.5 pl-2 pr-3 shadow-glass-sm transition hover:bg-white sm:flex"
          >
            <span className="relative flex h-2 w-2">
              {phase === "working" && <span className="absolute h-2 w-2 animate-ping rounded-full bg-brand-400 opacity-70" />}
              <span className={`h-2 w-2 rounded-full ${phase === "done" ? "bg-emerald-500" : "bg-brand-500"}`} />
            </span>
            <span className="max-w-[180px] truncate text-[12.5px] font-medium text-ink-soft">
              {phase === "done" ? "Actions prêtes" : "Mission en cours"} · {run.title}
            </span>
          </motion.button>
        )}

        <button className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#e6e8f1] bg-white/70 text-ink-muted shadow-glass-sm transition hover:bg-white hover:text-ink-soft">
          <Icon name="Bell" className="h-[18px] w-[18px]" />
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>

        <Button variant="primary" icon="Sparkles" onClick={onLaunch} className="hidden sm:inline-flex">
          Lancer une tâche
        </Button>
        <Button variant="primary" icon="Sparkles" onClick={onLaunch} className="sm:hidden" aria-label="Lancer une tâche" />
      </div>
    </header>
  );
}

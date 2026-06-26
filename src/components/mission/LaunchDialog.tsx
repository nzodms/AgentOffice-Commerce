import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { cn, accent } from "@/lib/utils";
import { MISSION_TEMPLATES, SUGGESTIONS, MISSION_TEMPLATES_BY_ID } from "@/lib/missions";
import { useAppStore } from "@/store/useAppStore";

export function LaunchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const launch = useAppStore((s) => s.launch);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const suggestions = SUGGESTIONS.map((id) => MISSION_TEMPLATES_BY_ID[id]).filter(Boolean);
  const filtered = query.trim()
    ? MISSION_TEMPLATES.filter(
        (m) =>
          m.title.toLowerCase().includes(query.toLowerCase()) ||
          m.description.toLowerCase().includes(query.toLowerCase()),
      )
    : suggestions;

  function start(templateId?: string, prompt?: string) {
    launch({ templateId, prompt: prompt ?? query });
    onClose();
    navigate("/workspace");
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-ink/20 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="glass-strong relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl"
          >
            {/* Champ de saisie */}
            <div className="flex items-center gap-3 border-b border-[#e9ebf3] px-5 py-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600">
                <Icon name="Sparkles" className="h-4.5 w-4.5 text-white" />
              </div>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") start(undefined, query || undefined);
                }}
                placeholder="Que doit faire votre équipe IA ?"
                className="flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-faint"
              />
              <kbd className="rounded-md border border-[#e6e8f1] bg-white px-2 py-1 text-[11px] font-medium text-ink-faint">Échap</kbd>
            </div>

            {/* Suggestions */}
            <div className="max-h-[46vh] overflow-y-auto p-2.5">
              <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
                {query.trim() ? "Missions correspondantes" : "Missions suggérées"}
              </p>
              <div className="flex flex-col gap-1">
                {filtered.map((m) => {
                  const a = accent(m.accent);
                  return (
                    <button
                      key={m.id}
                      onClick={() => start(m.id)}
                      className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-black/[0.035]"
                    >
                      <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white", a.grad)}>
                        <Icon name={m.icon} className="h-4.5 w-4.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13.5px] font-medium text-ink">{m.title}</p>
                        <p className="truncate text-[12px] text-ink-muted">{m.description}</p>
                      </div>
                      <Icon name="ArrowRight" className="h-4 w-4 shrink-0 text-ink-faint opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </button>
                  );
                })}
                {query.trim() && (
                  <button
                    onClick={() => start(undefined, query)}
                    className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-black/[0.035]"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-dashed border-brand-200 bg-brand-50 text-brand-600">
                      <Icon name="Zap" className="h-4.5 w-4.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13.5px] font-medium text-ink">Lancer : « {query} »</p>
                      <p className="text-[12px] text-ink-muted">Le Chef de Room composera l'équipe adaptée.</p>
                    </div>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#e9ebf3] px-5 py-2.5 text-[11.5px] text-ink-faint">
              <span className="flex items-center gap-1.5">
                <Icon name="ShieldCheck" className="h-3.5 w-3.5 text-amber-500" />
                Rien n'est appliqué sans votre validation.
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-[#e6e8f1] bg-white px-1.5 py-0.5">↵</kbd> pour lancer
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

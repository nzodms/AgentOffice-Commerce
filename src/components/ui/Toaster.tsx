import { AnimatePresence, motion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { Icon } from "./Icon";
import { cn } from "@/lib/utils";

const TONE: Record<string, { icon: string; tile: string; bar: string; ring: string }> = {
  success: { icon: "CheckCircle2", tile: "bg-emerald-50 text-emerald-500", bar: "bg-emerald-500", ring: "ring-emerald-100" },
  info: { icon: "Sparkles", tile: "bg-brand-50 text-brand-500", bar: "bg-brand-500", ring: "ring-line" },
  warn: { icon: "AlertTriangle", tile: "bg-amber-50 text-amber-500", bar: "bg-amber-500", ring: "ring-amber-100" },
  danger: { icon: "AlertTriangle", tile: "bg-rose-50 text-rose-500", bar: "bg-rose-500", ring: "ring-rose-100" },
  block: { icon: "ShieldCheck", tile: "bg-amber-50 text-amber-600", bar: "bg-amber-500", ring: "ring-amber-100" },
  rollback: { icon: "RotateCcw", tile: "bg-brand-50 text-brand-500", bar: "bg-brand-500", ring: "ring-brand-100" },
};

export function Toaster() {
  const toasts = useAppStore((s) => s.toasts);
  const dismiss = useAppStore((s) => s.dismissToast);

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[90] flex w-[372px] max-w-[calc(100vw-2.5rem)] flex-col gap-2.5">
      <AnimatePresence>
        {toasts.map((t) => {
          const tone = TONE[t.tone] ?? TONE.info;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 18, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 28, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className={cn("glass-strong pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-2xl p-3.5 ring-1", tone.ring)}
            >
              <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", tone.tile)}>
                <Icon name={tone.icon} className="h-[18px] w-[18px]" />
              </div>
              <div className="min-w-0 flex-1 pt-0.5">
                <p className="text-[13.5px] font-semibold leading-tight text-ink">{t.title}</p>
                {t.detail && <p className="mt-0.5 text-[12.5px] leading-snug text-ink-muted">{t.detail}</p>}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                className="-mr-0.5 -mt-0.5 shrink-0 rounded-lg p-1 text-ink-faint transition hover:bg-ink/[0.05] hover:text-ink-soft"
              >
                <Icon name="X" className="h-3.5 w-3.5" />
              </button>
              <motion.div
                className={cn("absolute bottom-0 left-0 h-0.5 rounded-full", tone.bar)}
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: 4.2, ease: "linear" }}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

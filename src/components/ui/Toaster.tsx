import { AnimatePresence, motion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { Icon } from "./Icon";
import { cn } from "@/lib/utils";

const TONE: Record<string, { icon: string; ring: string; iconColor: string }> = {
  success: { icon: "CheckCircle2", ring: "ring-emerald-100", iconColor: "text-emerald-500" },
  info: { icon: "Sparkles", ring: "ring-brand-100", iconColor: "text-brand-500" },
  warn: { icon: "AlertTriangle", ring: "ring-amber-100", iconColor: "text-amber-500" },
  danger: { icon: "AlertTriangle", ring: "ring-rose-100", iconColor: "text-rose-500" },
};

export function Toaster() {
  const toasts = useAppStore((s) => s.toasts);
  const dismiss = useAppStore((s) => s.dismissToast);

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-[360px] max-w-[calc(100vw-2.5rem)] flex-col gap-2.5">
      <AnimatePresence>
        {toasts.map((t) => {
          const tone = TONE[t.tone] ?? TONE.info;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className={cn(
                "glass-strong pointer-events-auto flex items-start gap-3 rounded-2xl p-3.5 ring-1",
                tone.ring,
              )}
            >
              <div className="mt-0.5 shrink-0">
                <Icon name={tone.icon} className={cn("h-5 w-5", tone.iconColor)} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold leading-tight text-ink">{t.title}</p>
                {t.detail && <p className="mt-0.5 text-[12.5px] leading-snug text-ink-muted">{t.detail}</p>}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                className="shrink-0 rounded-lg p-1 text-ink-faint transition hover:bg-black/[0.04] hover:text-ink-soft"
              >
                <Icon name="X" className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

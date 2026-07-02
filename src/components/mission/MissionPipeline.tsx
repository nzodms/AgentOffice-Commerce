import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { buildPipeline, type MissionPlan } from "@/lib/agents/router";
import type { MissionVisual } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

// Pipeline de mission : compréhension → sélection → collecte → analyse →
// génération → vérification Anti-Bêtise → actions prêtes.
export function MissionPipeline({
  progress,
  visual,
  plan,
}: {
  progress: number;
  visual: MissionVisual;
  plan: MissionPlan | null;
}) {
  const steps = buildPipeline(progress, visual, plan);

  return (
    <div className="no-scrollbar flex items-stretch gap-0 overflow-x-auto px-1 py-0.5">
      {steps.map((s, i) => {
        const isVerify = s.id === "verify";
        return (
          <div key={s.id} className="flex min-w-0 flex-1 items-center" style={{ minWidth: 132 }}>
            <div className="flex min-w-0 flex-1 flex-col items-center text-center">
              <div
                className={cn(
                  "relative flex h-8 w-8 items-center justify-center rounded-full ring-1 transition-colors duration-500",
                  s.state === "done" && "bg-emerald-500 ring-emerald-200 text-white",
                  s.state === "active" && (isVerify ? "bg-amber-500 ring-amber-200 text-white" : "bg-brand-500 ring-brand-200 text-white"),
                  s.state === "pending" && "bg-white ring-line text-ink-faint",
                )}
              >
                {s.state === "active" && (
                  <span className={cn("absolute -inset-1 -z-10 animate-halo-pulse rounded-full blur-[4px]", isVerify ? "bg-amber-300/60" : "bg-brand-300/60")} />
                )}
                {s.state === "done" ? (
                  <Icon name="Check" className="h-4 w-4" strokeWidth={2.8} />
                ) : isVerify ? (
                  <Icon name="ShieldCheck" className="h-4 w-4" />
                ) : (
                  <span className="tabular text-[12px] font-semibold">{i + 1}</span>
                )}
              </div>
              <p className={cn("mt-1.5 max-w-[124px] text-[11px] font-semibold leading-tight", s.state === "pending" ? "text-ink-faint" : "text-ink")}>
                {s.label}
              </p>
              <p className="mt-0.5 hidden max-w-[130px] truncate text-[10px] text-ink-faint lg:block">{s.detail}</p>
            </div>
            {i < steps.length - 1 && (
              <div className="relative mx-1 mb-7 h-px w-6 shrink-0 self-center bg-line lg:w-8">
                {s.state === "done" && (
                  <motion.span
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 0.5 }}
                    className="absolute inset-y-0 left-0 bg-emerald-400"
                  />
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

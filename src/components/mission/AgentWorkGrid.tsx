import { motion } from "framer-motion";
import type { MissionRun } from "@/lib/types";
import { getAgent } from "@/lib/agents";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { agentsDone } from "@/store/useAppStore";

export function AgentWorkGrid({ run, progress, phase }: { run: MissionRun; progress: number; phase: string }) {
  const done = agentsDone(run, progress);

  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {run.workStates.map((w, i) => {
        const agent = getAgent(w.agentId);
        const isBlocked = agent.id === "anti-betise" && progress > 55;
        let state: "idle" | "active" | "done" | "blocked";
        if (isBlocked) state = "blocked";
        else if (phase === "done") state = "done";
        else if (i < done) state = "done";
        else if (i === done) state = "active";
        else state = "idle";

        return (
          <motion.div
            key={w.agentId}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={cn(
              "relative overflow-hidden rounded-2xl border bg-white/70 p-3.5 transition-all duration-300",
              state === "active" && "border-brand-200 shadow-ring",
              state === "blocked" && "border-amber-200",
              (state === "idle" || state === "done") && "border-[#e7e9f2]",
            )}
          >
            {state === "active" && (
              <div className="pointer-events-none absolute inset-0 shimmer" />
            )}
            <div className="relative flex items-start gap-3">
              <AgentAvatar agent={agent} size={38} state={state} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[13.5px] font-semibold text-ink">{agent.name}</p>
                  <StatusTag state={state} label={w.status} />
                </div>
                <p className="mt-1 text-[12.5px] leading-snug text-ink-muted">{w.detail}</p>
                {w.source && (
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-ink-soft">
                    <Icon name="ArrowUpRight" className="h-3 w-3" />
                    {w.source}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function StatusTag({ state, label }: { state: string; label: string }) {
  const map: Record<string, { cls: string; dot: string; text: string }> = {
    active: { cls: "bg-brand-50 text-brand-700", dot: "bg-brand-500 animate-pulse-soft", text: label },
    done: { cls: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500", text: "Terminé" },
    blocked: { cls: "bg-amber-50 text-amber-700", dot: "bg-amber-500", text: "Bloque une action" },
    idle: { cls: "bg-slate-100 text-ink-muted", dot: "bg-slate-400", text: "En attente" },
  };
  const m = map[state] ?? map.idle;
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium", m.cls)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", m.dot)} />
      {m.text}
    </span>
  );
}

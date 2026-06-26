import { motion } from "framer-motion";
import type { MissionRun } from "@/lib/types";
import { getAgent } from "@/lib/agents";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { agentsDone, type MissionVisual } from "@/store/useAppStore";

type AState = "idle" | "active" | "done" | "blocked";

// Indices de confiance affichés quand pertinents (mock réaliste).
const CONF: Record<string, string> = {
  produits: "94/100",
  fournisseurs: "91/100",
  prix: "Marge 53 %",
  "anti-betise": "2 bloquées",
  sheets: "27 lignes",
};

export function AgentWorkGrid({
  run,
  progress,
  visual,
  onSelect,
}: {
  run: MissionRun;
  progress: number;
  visual: MissionVisual;
  onSelect: (agentId: string) => void;
}) {
  const done = agentsDone(run, progress);

  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {run.workStates.map((w, i) => {
        const agent = getAgent(w.agentId);
        let state: AState;
        if (agent.id === "anti-betise" && (visual === "verifying" || visual === "ready")) state = "blocked";
        else if (visual === "ready") state = "done";
        else if (i < done) state = "done";
        else if (i === done) state = "active";
        else state = "idle";

        const time = stepTime(run.startedAt, i);
        const conf = CONF[agent.id];

        return (
          <motion.button
            key={w.agentId}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onSelect(agent.id)}
            className={cn(
              "group relative overflow-hidden rounded-2xl border bg-white/70 p-3.5 text-left transition-all duration-300 hover:bg-white",
              state === "active" && "border-brand-200 shadow-ring",
              state === "blocked" && "border-amber-200 bg-amber-50/30",
              (state === "idle" || state === "done") && "border-line hover:border-line-strong hover:shadow-glass-sm",
            )}
          >
            {state === "active" && <div className="pointer-events-none absolute inset-0 shimmer" />}
            <div className="relative flex items-start gap-3">
              <AgentAvatar agent={agent} size={38} state={state} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[13.5px] font-semibold text-ink">{agent.name}</p>
                  <StatusTag state={state} label={w.status} />
                </div>
                <p className="mt-1 text-[12.5px] leading-snug text-ink-muted">{w.detail}</p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {w.source && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-ink-soft">
                      <Icon name="ArrowUpRight" className="h-2.5 w-2.5" /> {w.source}
                    </span>
                  )}
                  {conf && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-brand-50 px-1.5 py-0.5 text-[10.5px] font-medium text-brand-600">
                      <Icon name="Gauge" className="h-2.5 w-2.5" /> {conf}
                    </span>
                  )}
                  <span className="tabular inline-flex items-center gap-1 text-[10.5px] text-ink-faint">
                    <Icon name="Clock" className="h-2.5 w-2.5" /> {time}
                  </span>
                  <span className="ml-auto inline-flex items-center gap-0.5 text-[11px] font-medium text-brand-600 opacity-0 transition group-hover:opacity-100">
                    Voir détails <Icon name="ChevronRight" className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}

function stepTime(startedAt: string, i: number): string {
  const [h, mn] = startedAt.split(":").map((x) => parseInt(x, 10));
  if (Number.isNaN(h)) return startedAt;
  const total = h * 60 + (mn || 0) + i;
  return `${String(Math.floor(total / 60) % 24).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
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

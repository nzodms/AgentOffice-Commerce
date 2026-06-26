import { motion } from "framer-motion";
import type { MissionRun } from "@/lib/types";
import { getAgent } from "@/lib/agents";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { Icon } from "@/components/ui/Icon";
import { agentsDone, type MissionVisual } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

const W = 460;
const H = 332;
const CX = W / 2;
const CY = H / 2;
const R = 116;

const SOURCE_SLOTS = [
  { x: 64, y: 52 },
  { x: W - 64, y: 52 },
  { x: 64, y: H - 52 },
  { x: W - 64, y: H - 52 },
];

interface Theme {
  core: string;
  ring: string;
  label: string;
  dot: string;
  active: boolean;
}

const THEMES: Record<MissionVisual, Theme> = {
  idle: { core: "#9aa0b4", ring: "#9aa0b4", label: "En attente", dot: "bg-slate-400", active: false },
  paused: { core: "#e0871f", ring: "#e0871f", label: "En pause", dot: "bg-amber-500", active: false },
  working: { core: "#4a6cf5", ring: "#4a6cf5", label: "Mission en cours", dot: "bg-brand-500", active: true },
  verifying: { core: "#e0871f", ring: "#e0871f", label: "Vérification", dot: "bg-amber-500", active: true },
  ready: { core: "#1f9d57", ring: "#1f9d57", label: "Mission prête", dot: "bg-emerald-500", active: false },
};

export function AgentOrbit({ run, progress, visual }: { run: MissionRun; progress: number; visual: MissionVisual }) {
  const chef = getAgent("chef");
  const orbiting = run.workStates.filter((w) => w.agentId !== "chef");
  const done = agentsDone(run, progress);
  const n = orbiting.length;
  const sources = run.sources.slice(0, 4);
  const t = THEMES[visual];
  const hasBlocks = run.conversation.some((m) => m.kind === "block");
  const showBlocked = hasBlocks && (visual === "verifying" || visual === "ready");
  // La source "bloquée" représentée en orange (ex : WhatsApp / commandes).
  const blockedSourceIdx = sources.findIndex((s) => s.id.includes("whatsapp")) >= 0
    ? sources.findIndex((s) => s.id.includes("whatsapp"))
    : 3;

  return (
    <div className="relative mx-auto" style={{ width: W, height: H }}>
      <svg width={W} height={H} className="absolute inset-0">
        <defs>
          <radialGradient id="orbit-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={t.core} stopOpacity="0.16" />
            <stop offset="100%" stopColor={t.core} stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx={CX} cy={CY} r={150} fill="url(#orbit-core)" />
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#d8def0" strokeWidth={1} strokeDasharray="2 6" opacity={0.7} />
        <circle cx={CX} cy={CY} r={R - 34} fill="none" stroke="#e3e7f3" strokeWidth={1} opacity={0.5} />

        {/* lignes vers les sources */}
        {sources.map((s, i) => {
          const p = SOURCE_SLOTS[i];
          const blocked = showBlocked && i === blockedSourceIdx;
          return (
            <g key={s.id}>
              <line x1={CX} y1={CY} x2={p.x} y2={p.y} stroke={blocked ? "#f0c27a" : "#cdd5ec"} strokeWidth={1.4} />
              {t.active && (
                <line
                  x1={CX}
                  y1={CY}
                  x2={p.x}
                  y2={p.y}
                  stroke={blocked ? "#e0871f" : t.core}
                  strokeWidth={1.8}
                  strokeDasharray="3 9"
                  className="animate-dash-flow"
                  opacity={0.85}
                />
              )}
            </g>
          );
        })}

        {/* paquets de données qui voyagent vers les sources */}
        {t.active &&
          sources.map((s, i) => {
            const p = SOURCE_SLOTS[i];
            return (
              <motion.circle
                key={`pkt-${s.id}`}
                r={2.6}
                fill={t.core}
                initial={{ cx: CX, cy: CY, opacity: 0 }}
                animate={{ cx: [CX, p.x], cy: [CY, p.y], opacity: [0, 1, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.45, ease: "easeInOut" }}
              />
            );
          })}

        {/* pulses émis par le centre */}
        {t.active &&
          [0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx={CX}
              cy={CY}
              r={36}
              fill="none"
              stroke={t.core}
              strokeWidth={1.3}
              initial={{ opacity: 0.32, scale: 0.6 }}
              animate={{ opacity: 0, scale: 2.4 }}
              transition={{ duration: 3.6, repeat: Infinity, delay: i * 1.2, ease: "easeOut" }}
              style={{ transformOrigin: `${CX}px ${CY}px` }}
            />
          ))}
      </svg>

      {/* Sources (chips) */}
      {sources.map((s, i) => {
        const p = SOURCE_SLOTS[i];
        const blocked = showBlocked && i === blockedSourceIdx;
        return (
          <div key={s.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: p.x, top: p.y }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + i * 0.08 }}
              className={cn(
                "flex items-center gap-2 rounded-xl border bg-white/85 px-2.5 py-1.5 shadow-glass-sm backdrop-blur-md",
                blocked ? "border-amber-200 ring-1 ring-amber-100" : "border-white/70",
              )}
            >
              <div className={cn("flex h-7 w-7 items-center justify-center rounded-lg", blocked ? "bg-amber-50 text-amber-600" : "bg-slate-100 text-ink-soft")}>
                <Icon name={blocked ? "ShieldCheck" : s.icon} className="h-4 w-4" />
              </div>
              <div className="leading-tight">
                <p className="text-[11.5px] font-semibold text-ink">{s.label}</p>
                <p className={cn("text-[10px]", blocked ? "text-amber-600" : "text-ink-faint")}>{blocked ? "2 bloquées" : s.detail}</p>
              </div>
            </motion.div>
          </div>
        );
      })}

      {/* Anneau d'avatars en orbite */}
      <motion.div
        className="absolute"
        style={{ left: CX, top: CY, width: 0, height: 0 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
      >
        {orbiting.map((w, i) => {
          const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
          const x = Math.cos(angle) * R;
          const y = Math.sin(angle) * R;
          const agent = getAgent(w.agentId);
          const isAnti = agent.id === "anti-betise";
          let state: "idle" | "active" | "done" | "blocked";
          if (isAnti && (visual === "verifying" || visual === "ready")) state = "blocked";
          else if (visual === "ready") state = "done";
          else if (i < done) state = "done";
          else if (i === done) state = "active";
          else state = "idle";
          return (
            <div key={w.agentId} className="absolute" style={{ left: x, top: y }}>
              <motion.div className="-translate-x-1/2 -translate-y-1/2" animate={{ rotate: -360 }} transition={{ duration: 50, repeat: Infinity, ease: "linear" }}>
                {isAnti && visual === "verifying" && (
                  <span className="absolute -inset-2 -z-10 animate-halo-pulse rounded-full bg-amber-400/40 blur-[6px]" />
                )}
                <AgentAvatar agent={agent} size={40} state={state} />
              </motion.div>
            </div>
          );
        })}
      </motion.div>

      {/* Noyau central : Chef de Room */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="relative flex flex-col items-center">
          <div className="relative flex h-[88px] w-[88px] items-center justify-center rounded-full bg-white/85 shadow-glass-lg ring-1 ring-white/80 backdrop-blur-md">
            <span
              className="absolute -inset-1 -z-10 rounded-full opacity-40 blur-md transition-colors duration-700"
              style={{ backgroundColor: t.core }}
            />
            <ProgressRing progress={progress} color={t.core} />
            <AgentAvatar agent={chef} size={56} state={t.active ? "active" : "done"} ring={false} />
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 shadow-glass-sm ring-1 ring-white/70">
            <span className={cn("h-1.5 w-1.5 rounded-full", t.dot, t.active && "animate-pulse-soft")} />
            <span className="text-[11.5px] font-semibold text-ink-soft">{t.label}</span>
          </div>
          {visual === "verifying" && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-1.5 flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10.5px] font-medium text-amber-700 ring-1 ring-amber-100"
            >
              <Icon name="ShieldCheck" className="h-3 w-3" />
              Contrôle Anti-Bêtise
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProgressRing({ progress, color }: { progress: number; color: string }) {
  const size = 88;
  const stroke = 3.5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, progress)) / 100;
  return (
    <svg width={size} height={size} className="absolute inset-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e9ecf5" strokeWidth={stroke} />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        animate={{ strokeDashoffset: c * (1 - pct), stroke: color }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

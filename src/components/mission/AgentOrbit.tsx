import { motion } from "framer-motion";
import type { MissionRun } from "@/lib/types";
import { getAgent } from "@/lib/agents";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { Icon } from "@/components/ui/Icon";
import { agentsDone } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

const W = 460;
const H = 330;
const CX = W / 2;
const CY = H / 2;
const R = 116;

// Positions fixes des sources autour de l'orbite.
const SOURCE_SLOTS = [
  { x: 64, y: 52 },
  { x: W - 64, y: 52 },
  { x: 64, y: H - 52 },
  { x: W - 64, y: H - 52 },
];

export function AgentOrbit({ run, progress, phase }: { run: MissionRun; progress: number; phase: "working" | "done" | "idle" }) {
  const chef = getAgent("chef");
  // Agents orbitant (hors Chef de Room qui est au centre).
  const orbiting = run.workStates.filter((w) => w.agentId !== "chef");
  const done = agentsDone(run, progress);
  const n = orbiting.length;
  const sources = run.sources.slice(0, 4);

  return (
    <div className="relative mx-auto" style={{ width: W, height: H }}>
      {/* Couche SVG : grille, lignes de connexion, pulses */}
      <svg width={W} height={H} className="absolute inset-0">
        <defs>
          <radialGradient id="orbit-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#5a7bff" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#5a7bff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* aura centrale */}
        <circle cx={CX} cy={CY} r={150} fill="url(#orbit-core)" />

        {/* anneaux d'orbite */}
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#d8def0" strokeWidth={1} strokeDasharray="2 6" opacity={0.7} />
        <circle cx={CX} cy={CY} r={R - 34} fill="none" stroke="#e3e7f3" strokeWidth={1} opacity={0.5} />

        {/* lignes vers les sources */}
        {sources.map((s, i) => {
          const p = SOURCE_SLOTS[i];
          return (
            <g key={s.id}>
              <line x1={CX} y1={CY} x2={p.x} y2={p.y} stroke="#cdd5ec" strokeWidth={1.4} />
              {phase === "working" && (
                <line
                  x1={CX}
                  y1={CY}
                  x2={p.x}
                  y2={p.y}
                  stroke="#4a6cf5"
                  strokeWidth={1.8}
                  strokeDasharray="3 9"
                  className="animate-dash-flow"
                  opacity={0.85}
                />
              )}
            </g>
          );
        })}

        {/* pulses émis par le centre */}
        {phase === "working" &&
          [0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx={CX}
              cy={CY}
              r={36}
              fill="none"
              stroke="#5a7bff"
              strokeWidth={1.4}
              initial={{ opacity: 0.35, scale: 0.6 }}
              animate={{ opacity: 0, scale: 2.4 }}
              transition={{ duration: 3.6, repeat: Infinity, delay: i * 1.2, ease: "easeOut" }}
              style={{ transformOrigin: `${CX}px ${CY}px` }}
            />
          ))}
      </svg>

      {/* Sources (chips) */}
      {sources.map((s, i) => {
        const p = SOURCE_SLOTS[i];
        return (
          <div
            key={s.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: p.x, top: p.y }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + i * 0.08 }}
              className="flex items-center gap-2 rounded-xl border border-white/70 bg-white/80 px-2.5 py-1.5 shadow-glass-sm backdrop-blur-md"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100">
                <Icon name={s.icon} className="h-4 w-4 text-ink-soft" />
              </div>
              <div className="leading-tight">
                <p className="text-[11.5px] font-semibold text-ink">{s.label}</p>
                <p className="text-[10px] text-ink-faint">{s.detail}</p>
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
        transition={{ duration: 46, repeat: Infinity, ease: "linear" }}
      >
        {orbiting.map((w, i) => {
          const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
          const x = Math.cos(angle) * R;
          const y = Math.sin(angle) * R;
          const agent = getAgent(w.agentId);
          const isBlocked = agent.id === "anti-betise" && progress > 55;
          let visualState: "idle" | "active" | "done" | "blocked";
          if (isBlocked) visualState = "blocked";
          else if (phase === "done") visualState = "done";
          else if (i < done) visualState = "done";
          else if (i === done) visualState = "active";
          else visualState = "idle";
          return (
            <div key={w.agentId} className="absolute" style={{ left: x, top: y }}>
              {/* contre-rotation pour garder l'avatar droit */}
              <motion.div
                className="-translate-x-1/2 -translate-y-1/2"
                animate={{ rotate: -360 }}
                transition={{ duration: 46, repeat: Infinity, ease: "linear" }}
              >
                <AgentAvatar agent={agent} size={40} state={visualState} />
              </motion.div>
            </div>
          );
        })}
      </motion.div>

      {/* Noyau central : Chef de Room */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="relative flex flex-col items-center">
          <div className="relative flex h-[88px] w-[88px] items-center justify-center rounded-full bg-white/80 shadow-glass-lg ring-1 ring-white/80 backdrop-blur-md">
            <ProgressRing progress={progress} />
            <AgentAvatar agent={chef} size={56} state={phase === "working" ? "active" : "done"} ring={false} />
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 shadow-glass-sm ring-1 ring-white/70">
            <span className={cn("h-1.5 w-1.5 rounded-full", phase === "done" ? "bg-emerald-500" : "bg-brand-500 animate-pulse-soft")} />
            <span className="text-[11.5px] font-semibold text-ink-soft">
              {phase === "done" ? "Mission prête" : "Mission en cours"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProgressRing({ progress }: { progress: number }) {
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
        stroke="#4a6cf5"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        animate={{ strokeDashoffset: c * (1 - pct) }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

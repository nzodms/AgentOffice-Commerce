import { cn, accent } from "@/lib/utils";
import type { Agent } from "@/lib/types";
import { Icon } from "./Icon";

type State = "idle" | "active" | "done" | "blocked";

interface AgentAvatarProps {
  agent: Agent;
  size?: number;
  state?: State;
  className?: string;
  ring?: boolean;
}

export function AgentAvatar({ agent, size = 40, state = "idle", className, ring = true }: AgentAvatarProps) {
  const a = accent(agent.accent);
  const isAnti = agent.id === "anti-betise";
  const iconPx = Math.round(size * 0.46);

  return (
    <div className={cn("relative inline-flex shrink-0", className)} style={{ width: size, height: size }}>
      {/* halo actif */}
      {state === "active" && (
        <span className={cn("absolute -inset-1.5 rounded-[36%] opacity-50 blur-[5px]", a.bg)} aria-hidden />
      )}

      <div
        className={cn(
          "relative flex items-center justify-center rounded-[30%] text-white shadow-glass-sm bg-gradient-to-br",
          a.grad,
          ring && "ring-1 ring-white/70",
          state === "active" && "animate-pulse-soft",
        )}
        style={{ width: size, height: size }}
      >
        <Icon name={agent.icon} className="text-white drop-shadow-sm" strokeWidth={2} size={iconPx} />
        <span className="sr-only">{agent.name}</span>
      </div>

      {state === "done" && (
        <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-white">
          <Icon name="Check" className="h-2.5 w-2.5 text-white" strokeWidth={3} />
        </span>
      )}
      {state === "blocked" && (
        <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 ring-2 ring-white">
          <Icon name="Lock" className="h-2.5 w-2.5 text-white" strokeWidth={3} />
        </span>
      )}
      {isAnti && (state === "idle" || state === "active") && (
        <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 ring-2 ring-white">
          <Icon name="ShieldCheck" className="h-2.5 w-2.5 text-white" strokeWidth={2.5} />
        </span>
      )}
    </div>
  );
}

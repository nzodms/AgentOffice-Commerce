import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { AgentMessage, MissionRun } from "@/lib/types";
import { getAgent } from "@/lib/agents";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

const KIND_STYLE: Record<string, { bubble: string; tag?: { label: string; cls: string; icon: string } }> = {
  normal: { bubble: "bg-white/80 border-[#e7e9f2]" },
  coordinate: { bubble: "bg-brand-50/70 border-brand-100", tag: { label: "Coordination", cls: "text-brand-700 bg-brand-100/70", icon: "Compass" } },
  recommend: { bubble: "bg-white/80 border-[#e7e9f2]", tag: { label: "Recommandation", cls: "text-emerald-700 bg-emerald-50", icon: "TrendingUp" } },
  block: { bubble: "bg-amber-50/70 border-amber-200", tag: { label: "Action bloquée", cls: "text-amber-700 bg-amber-100/70", icon: "ShieldCheck" } },
  validate: { bubble: "bg-emerald-50/60 border-emerald-200", tag: { label: "Rapport prêt", cls: "text-emerald-700 bg-emerald-100/70", icon: "CheckCircle2" } },
};

export function AgentConversation({
  run,
  revealed,
  working,
}: {
  run: MissionRun;
  revealed: number;
  working: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const messages = run.conversation.slice(0, revealed);
  const nextAgentId = run.conversation[revealed]?.agentId;

  // Défile à l'intérieur du panneau de conversation, sans bouger la page.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [revealed, working]);

  return (
    <div ref={scrollRef} className="no-scrollbar flex max-h-[480px] flex-col gap-3.5 overflow-y-auto pr-1">
      <AnimatePresence initial={false}>
        {messages.map((m) => (
          <MessageRow key={m.id} message={m} />
        ))}
      </AnimatePresence>

      {working && nextAgentId && <TypingRow agentId={nextAgentId} />}
    </div>
  );
}

function MessageRow({ message }: { message: AgentMessage }) {
  const agent = getAgent(message.agentId);
  const style = KIND_STYLE[message.kind] ?? KIND_STYLE.normal;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className="flex gap-3"
    >
      <AgentAvatar agent={agent} size={34} state={message.kind === "block" ? "blocked" : "idle"} />
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold text-ink">{agent.name}</span>
          {style.tag && (
            <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium", style.tag.cls)}>
              <Icon name={style.tag.icon} className="h-3 w-3" />
              {style.tag.label}
            </span>
          )}
          {message.source && (
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-ink-soft">
              <Icon name="ArrowUpRight" className="h-2.5 w-2.5" />
              {message.source}
            </span>
          )}
        </div>
        <div className={cn("rounded-2xl rounded-tl-md border px-3.5 py-2.5 text-[13.5px] leading-relaxed text-ink-soft", style.bubble)}>
          {message.text}
        </div>
      </div>
    </motion.div>
  );
}

function TypingRow({ agentId }: { agentId: string }) {
  const agent = getAgent(agentId);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
      <AgentAvatar agent={agent} size={34} state="active" />
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-[#e7e9f2] bg-white/70 px-4 py-3">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-ink-faint"
            animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }}
          />
        ))}
        <span className="ml-1.5 text-[12px] font-medium text-ink-faint">{agent.name} rédige…</span>
      </div>
    </motion.div>
  );
}

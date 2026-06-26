import { motion } from "framer-motion";
import { getAgent } from "@/lib/agents";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

export interface TimelineItem {
  id: string;
  time: string;
  agentId: string;
  text: string;
  kind: "info" | "block" | "success" | "rollback";
}

const KIND: Record<string, { dot: string; icon: string; ring: string }> = {
  info: { dot: "bg-brand-500", icon: "Circle", ring: "ring-brand-100" },
  block: { dot: "bg-amber-500", icon: "ShieldCheck", ring: "ring-amber-100" },
  success: { dot: "bg-emerald-500", icon: "Check", ring: "ring-emerald-100" },
  rollback: { dot: "bg-brand-400", icon: "RotateCcw", ring: "ring-brand-100" },
};

export function Timeline({ items, limit }: { items: TimelineItem[]; limit?: number }) {
  const list = limit ? items.slice(0, limit) : items;
  return (
    <div className="relative">
      <div className="absolute bottom-2 left-[15px] top-2 w-px bg-[#e7e9f2]" />
      <div className="flex flex-col gap-0.5">
        {list.map((item, i) => {
          const k = KIND[item.kind] ?? KIND.info;
          const agent = getAgent(item.agentId);
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="relative flex items-start gap-3 py-1.5"
            >
              <div className={cn("relative z-10 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white ring-1", k.ring)}>
                <span className={cn("flex h-[22px] w-[22px] items-center justify-center rounded-full", k.dot)}>
                  <Icon name={k.icon} className="h-3 w-3 text-white" strokeWidth={2.6} />
                </span>
              </div>
              <div className="min-w-0 flex-1 pt-0.5">
                <p className="text-[13px] leading-snug text-ink-soft">
                  <span className="font-semibold text-ink">{agent.name}</span> {item.text}
                </p>
              </div>
              <span className="tabular mt-0.5 shrink-0 text-[11.5px] font-medium text-ink-faint">{item.time}</span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/layout/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { SectionHeader, Pill } from "@/components/ui/primitives";
import { MISSION_TEMPLATES, SCHEDULED_MISSIONS } from "@/lib/missions";
import { getAgent } from "@/lib/agents";
import { useAppStore } from "@/store/useAppStore";
import { cn, accent } from "@/lib/utils";
import type { MissionTemplate, ScheduledMission } from "@/lib/types";

export function Missions() {
  const navigate = useNavigate();
  const launch = useAppStore((s) => s.launch);

  function start(t: MissionTemplate) {
    launch({ templateId: t.id, prompt: t.prompt });
    navigate("/workspace");
  }

  return (
    <div>
      <PageHeader
        title="Missions"
        subtitle="Lancez une mission immédiate ou planifiez une tâche que les agents prépareront pour validation."
      >
        <Button variant="secondary" icon="Calendar">Planifier une mission</Button>
      </PageHeader>

      {/* Missions immédiates */}
      <SectionHeader
        title="Missions immédiates"
        subtitle="Le Chef de Room compose l'équipe et démarre le travail tout de suite."
        icon="Zap"
        className="mb-4"
      />
      <div className="mb-8 grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
        {MISSION_TEMPLATES.map((t, i) => (
          <MissionTemplateCard key={t.id} template={t} index={i} onStart={() => start(t)} />
        ))}
      </div>

      {/* Missions planifiées */}
      <SectionHeader
        title="Missions planifiées"
        subtitle="En V1, les missions planifiées préparent des actions à valider — elles n'appliquent rien automatiquement."
        icon="Calendar"
        className="mb-4"
        action={<Button variant="soft" size="sm" icon="Plus">Nouvelle mission planifiée</Button>}
      />
      <div className="flex flex-col gap-3">
        {SCHEDULED_MISSIONS.map((m, i) => (
          <ScheduledRow key={m.id} mission={m} index={i} />
        ))}
      </div>
    </div>
  );
}

function MissionTemplateCard({ template, index, onStart }: { template: MissionTemplate; index: number; onStart: () => void }) {
  const a = accent(template.accent);
  const isWarRoom = template.tag === "warroom";
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
    >
      <GlassCard hover className={cn("group flex h-full flex-col p-5", isWarRoom && "ring-1 ring-amber-200")}>
        <div className="flex items-start justify-between">
          <div className={cn("flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-glass-sm", a.grad)}>
            <Icon name={template.icon} className="h-5.5 w-5.5" />
          </div>
          {isWarRoom && <Pill className="bg-amber-50 text-amber-700" dot="bg-amber-500">War Room</Pill>}
        </div>
        <h3 className="mt-3.5 text-[15px] font-semibold tracking-tight text-ink">{template.title}</h3>
        <p className="mt-1 flex-1 text-[12.5px] leading-relaxed text-ink-muted">{template.description}</p>

        <div className="mt-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {template.estimatedAgents.slice(0, 4).map((id) => (
                <AgentAvatar key={id} agent={getAgent(id)} size={26} />
              ))}
            </div>
            {template.estimatedAgents.length > 4 && (
              <span className="text-[11.5px] font-medium text-ink-faint">+{template.estimatedAgents.length - 4}</span>
            )}
          </div>
          <Button variant="primary" size="sm" icon="ArrowRight" onClick={onStart}>Lancer</Button>
        </div>
      </GlassCard>
    </motion.div>
  );
}

function ScheduledRow({ mission, index }: { mission: ScheduledMission; index: number }) {
  const [enabled, setEnabled] = useState(mission.enabled);
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
      <GlassCard className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", enabled ? "bg-brand-50 text-brand-600" : "bg-slate-100 text-ink-faint")}>
            <Icon name="Clock" className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[14px] font-semibold text-ink">{mission.title}</h3>
              <Pill className={enabled ? "bg-brand-50 text-brand-700" : "bg-slate-100 text-ink-muted"} dot={enabled ? "bg-brand-500" : "bg-slate-400"}>
                {mission.schedule}
              </Pill>
            </div>
            <p className="mt-1 max-w-xl text-[12.5px] leading-snug text-ink-muted">{mission.description}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-ink-faint">
              <span className="flex items-center gap-1"><Icon name="Calendar" className="h-3 w-3" /> Prochaine : {mission.nextRun}</span>
              {mission.lastResult && <span className="flex items-center gap-1"><Icon name="CheckCircle2" className="h-3 w-3 text-emerald-500" /> {mission.lastResult}</span>}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3 pl-14 sm:pl-0">
          <Toggle on={enabled} onChange={setEnabled} />
          <Button variant="ghost" size="sm" icon="Pencil" aria-label="Modifier" />
        </div>
      </GlassCard>
    </motion.div>
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300",
        on ? "bg-brand-500" : "bg-slate-300",
      )}
      role="switch"
      aria-checked={on}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
        className={cn("inline-block h-5 w-5 rounded-full bg-white shadow-sm", on ? "ml-[22px]" : "ml-0.5")}
      />
    </button>
  );
}

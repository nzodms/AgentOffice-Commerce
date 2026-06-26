import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/layout/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { SectionHeader, Pill, RiskDot } from "@/components/ui/primitives";
import { ScheduledMissionModal } from "@/components/missions/ScheduledMissionModal";
import { MISSION_TEMPLATES } from "@/lib/missions";
import { getAgent } from "@/lib/agents";
import { useAppStore } from "@/store/useAppStore";
import { cn, accent } from "@/lib/utils";
import type { MissionTemplate, Risk, ScheduledMission } from "@/lib/types";

// ── Métadonnées d'affichage par template (durée, résultat, risque, volume) ─────
interface MissionMeta {
  duration: string;
  result: string;
  riskLabel: string;
  riskTone: Risk;
  avgActions: number;
}

const MISSION_META: Record<string, MissionMeta> = {
  commandes: { duration: "1-2 min", result: "Récap + messages fournisseurs à valider", riskLabel: "Préparation — validation requise", riskTone: "moyen", avgActions: 10 },
  audit: { duration: "2-4 min", result: "Rapport complet 6 dimensions", riskLabel: "Lecture seule", riskTone: "faible", avgActions: 6 },
  catalogue: { duration: "2-4 min", result: "Liste d'incohérences + corrections", riskLabel: "Préparation — validation requise", riskTone: "moyen", avgActions: 9 },
  seo: { duration: "2-3 min", result: "Titres & meta prêts (avant/après)", riskLabel: "Préparation — rollback inclus", riskTone: "moyen", avgActions: 10 },
  fournisseurs: { duration: "1-2 min", result: "Messages WhatsApp à valider", riskLabel: "Préparation — validation requise", riskTone: "eleve", avgActions: 8 },
  warroom: { duration: "3-5 min", result: "Causes classées par impact", riskLabel: "Lecture seule", riskTone: "faible", avgActions: 4 },
  prix: { duration: "1-2 min", result: "Marges recalculées + alertes", riskLabel: "Lecture seule", riskTone: "faible", avgActions: 7 },
  sav: { duration: "1-2 min", result: "Réponses prioritaires à valider", riskLabel: "Préparation — validation requise", riskTone: "eleve", avgActions: 6 },
  risque: { duration: "2-3 min", result: "Produits sensibles isolés", riskLabel: "Lecture seule", riskTone: "moyen", avgActions: 8 },
};

const DEFAULT_META: MissionMeta = {
  duration: "2-3 min",
  result: "Rapport + actions à valider",
  riskLabel: "Préparation — validation requise",
  riskTone: "moyen",
  avgActions: 8,
};

export function Missions() {
  const navigate = useNavigate();
  const launch = useAppStore((s) => s.launch);
  const scheduled = useAppStore((s) => s.scheduled);
  const toggleScheduled = useAppStore((s) => s.toggleScheduled);
  const [modalOpen, setModalOpen] = useState(false);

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
        <Button variant="primary" icon="Plus" onClick={() => setModalOpen(true)}>
          Nouvelle mission planifiée
        </Button>
      </PageHeader>

      {/* ── Missions immédiates ─────────────────────────────────────────────── */}
      <SectionHeader
        title="Missions immédiates"
        subtitle="Le Chef de Room compose l'équipe et démarre le travail tout de suite. Rien n'est appliqué sans votre validation."
        icon="Zap"
        className="mb-4"
      />
      <div className="mb-9 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {MISSION_TEMPLATES.map((t, i) => (
          <MissionTemplateCard key={t.id} template={t} index={i} onStart={() => start(t)} />
        ))}
      </div>

      {/* ── Missions planifiées ─────────────────────────────────────────────── */}
      <SectionHeader
        title="Missions planifiées"
        subtitle="En V1, les missions planifiées préparent des actions à valider — elles n'appliquent rien automatiquement."
        icon="Calendar"
        className="mb-4"
        action={
          <Button variant="soft" size="sm" icon="Plus" onClick={() => setModalOpen(true)}>
            Planifier
          </Button>
        }
      />

      <div className="mb-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/60 px-3.5 py-2.5 text-[12.5px] font-medium text-amber-800">
        <Icon name="ShieldCheck" className="h-4 w-4 shrink-0 text-amber-600" />
        Les agents prépareront les actions. Vous validerez avant application.
      </div>

      <div className="flex flex-col gap-3">
        {scheduled.map((m, i) => (
          <ScheduledRow key={m.id} mission={m} index={i} onToggle={() => toggleScheduled(m.id)} />
        ))}
      </div>

      <ScheduledMissionModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}

// ── Carte mission immédiate ────────────────────────────────────────────────────
function MissionTemplateCard({
  template,
  index,
  onStart,
}: {
  template: MissionTemplate;
  index: number;
  onStart: () => void;
}) {
  const a = accent(template.accent);
  const meta = MISSION_META[template.id] ?? DEFAULT_META;
  const isWarRoom = template.tag === "warroom";
  const agents = template.estimatedAgents;
  const shown = agents.slice(0, 5);
  const extra = agents.length - shown.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
    >
      <GlassCard
        hover
        accent={template.accent}
        className={cn("group flex h-full flex-col p-5", isWarRoom && "ring-1 ring-amber-200")}
      >
        {/* En-tête : tuile dégradée + titre + description */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-glass-sm",
                a.grad,
              )}
            >
              <Icon name={template.icon} className="h-[22px] w-[22px]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[15px] font-semibold tracking-tight text-ink">{template.title}</h3>
              <p className="mt-0.5 text-[12.5px] leading-snug text-ink-muted">{template.description}</p>
            </div>
          </div>
          {isWarRoom && (
            <Pill className="shrink-0 bg-amber-50 text-amber-700 ring-1 ring-amber-100" dot="bg-amber-500">
              War Room
            </Pill>
          )}
        </div>

        {/* Grille méta */}
        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl border border-line bg-white/50 p-3.5">
          <MetaCell label="Agents mobilisés">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {shown.map((id) => (
                  <AgentAvatar key={id} agent={getAgent(id)} size={24} />
                ))}
              </div>
              {extra > 0 && (
                <span className="text-[11.5px] font-medium text-ink-faint">+{extra}</span>
              )}
            </div>
          </MetaCell>

          <MetaCell label="Durée estimée">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-soft">
              <Icon name="Clock" className="h-3.5 w-3.5 text-ink-faint" />
              {meta.duration}
            </span>
          </MetaCell>

          <MetaCell label="Résultat">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-soft">
              <Icon name="FileText" className="h-3.5 w-3.5 text-ink-faint" />
              {meta.result}
            </span>
          </MetaCell>

          <MetaCell label="Risque">
            <RiskDot risk={meta.riskTone} className="text-[12px]" />
          </MetaCell>

          <MetaCell label="Actions générées (moy.)">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-soft">
              <Icon name="ListChecks" className="h-3.5 w-3.5 text-ink-faint" />
              ~{meta.avgActions}
            </span>
          </MetaCell>

          <MetaCell label="Garde-fou">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-amber-700">
              <Icon name="ShieldCheck" className="h-3.5 w-3.5 text-amber-500" />
              {meta.riskLabel}
            </span>
          </MetaCell>
        </div>

        {/* Pied : lancer */}
        <div className="mt-auto pt-4">
          <Button variant="primary" size="sm" icon="ArrowRight" block onClick={onStart}>
            Lancer
          </Button>
        </div>
      </GlassCard>
    </motion.div>
  );
}

function MetaCell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-[10.5px] font-medium uppercase tracking-wide text-ink-faint">{label}</p>
      {children}
    </div>
  );
}

// ── Ligne mission planifiée ────────────────────────────────────────────────────
function ScheduledRow({
  mission,
  index,
  onToggle,
}: {
  mission: ScheduledMission;
  index: number;
  onToggle: () => void;
}) {
  const enabled = mission.enabled;
  const agentCount = mission.agentIds?.length ?? 0;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
      <GlassCard className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
              enabled ? "bg-brand-50 text-brand-600" : "bg-slate-100 text-ink-faint",
            )}
          >
            <Icon name={enabled ? "Clock" : "CalendarClock"} className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[14px] font-semibold text-ink">{mission.title}</h3>
              <Pill
                className={enabled ? "bg-brand-50 text-brand-700" : "bg-slate-100 text-ink-muted"}
                dot={enabled ? "bg-brand-500" : "bg-slate-400"}
              >
                {mission.schedule}
              </Pill>
            </div>
            <p className="mt-1 max-w-xl text-[12.5px] leading-snug text-ink-muted">{mission.description}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-ink-faint">
              <span className="flex items-center gap-1">
                <Icon name="Calendar" className="h-3 w-3" /> Prochaine : {mission.nextRun}
              </span>
              {mission.lastResult && (
                <span className="flex items-center gap-1">
                  <Icon name="CheckCircle2" className="h-3 w-3 text-emerald-500" /> {mission.lastResult}
                </span>
              )}
              {mission.autonomy !== undefined && (
                <span className="flex items-center gap-1">
                  <Icon name="Gauge" className="h-3 w-3" /> Autonomie {mission.autonomy}/5
                </span>
              )}
              {agentCount > 0 && (
                <span className="flex items-center gap-1">
                  <Icon name="Users" className="h-3 w-3" /> {agentCount} agent{agentCount > 1 ? "s" : ""}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3 pl-14 sm:pl-0">
          <Toggle on={enabled} onChange={onToggle} label={`Activer ${mission.title}`} />
          <Button variant="ghost" size="sm" icon="Pencil" aria-label="Modifier" />
        </div>
      </GlassCard>
    </motion.div>
  );
}

// ── Toggle iOS ─────────────────────────────────────────────────────────────────
function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300",
        on ? "bg-brand-500" : "bg-slate-300",
      )}
      role="switch"
      aria-checked={on}
      aria-label={label}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
        className={cn("inline-block h-5 w-5 rounded-full bg-white shadow-sm", on ? "ml-[22px]" : "ml-0.5")}
      />
    </button>
  );
}

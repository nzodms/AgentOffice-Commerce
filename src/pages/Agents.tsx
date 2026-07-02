import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionHeader, Pill, StatTile } from "@/components/ui/primitives";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { AgentSheet } from "@/components/agents/AgentSheet";
import { AGENTS, AGENT_CATEGORIES } from "@/lib/agents";
import { AGENT_DEFINITIONS, getDefinition } from "@/lib/agents/definitions";
import { AGENT_SCORECARDS, ANTI_BETISE_STATS } from "@/lib/agents/mockRuns";
import { cn, accent } from "@/lib/utils";
import type { Agent, AgentCategory } from "@/lib/types";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type Filter = AgentCategory | "all";

const CATEGORY_ICON: Record<AgentCategory, string> = {
  direction: "Compass",
  shopify: "Store",
  seo: "Search",
  ops: "Boxes",
  sav: "LifeBuoy",
};

export function Agents() {
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Comptes par pôle (mémoïsés — la liste d'agents est statique).
  const counts = useMemo(() => {
    const byCat = {} as Record<AgentCategory, number>;
    for (const c of AGENT_CATEGORIES) byCat[c.key] = 0;
    for (const a of AGENTS) byCat[a.category] += 1;
    return byCat;
  }, []);

  // Synthèse d'équipe : compétences, actions préparées, blocages, confiance.
  const totals = useMemo(() => {
    const skills = Object.values(AGENT_DEFINITIONS).reduce((sum, d) => sum + d.skills.length, 0);
    const cards = Object.values(AGENT_SCORECARDS);
    const prepared = cards.reduce((sum, s) => sum + s.prepared, 0);
    const blocked = cards.reduce((sum, s) => sum + s.blocked, 0);
    const confidence = cards.length > 0 ? Math.round(cards.reduce((sum, s) => sum + s.avgConfidence, 0) / cards.length) : 0;
    return { skills, prepared, blocked, confidence };
  }, []);

  const visibleCategories = AGENT_CATEGORIES.filter((c) => filter === "all" || c.key === filter);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Votre équipe IA"
        subtitle="Chaque agent est un spécialiste : compétences, outils autorisés, règles de décision et validations."
      >
        <Pill className="bg-white/70 text-ink-soft ring-1 ring-[#e7e9f2] shadow-glass-sm" dot="bg-brand-500">
          {AGENTS.length} agents · {AGENT_CATEGORIES.length} pôles
        </Pill>
      </PageHeader>

      {/* Vue d'ensemble */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="flex flex-col gap-3"
      >
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="Compétences opérationnelles" value={totals.skills} icon="Sparkles" tone="brand" />
          <StatTile label="Actions préparées" value={totals.prepared} icon="ListChecks" tone="emerald" />
          <StatTile label="Blocages de sécurité" value={totals.blocked} icon="ShieldAlert" tone="amber" />
          <StatTile label="Confiance moyenne" value={`${totals.confidence}/100`} icon="Gauge" tone="slate" />
        </div>
        <p className="flex items-start gap-1.5 text-[12.5px] leading-snug text-ink-muted">
          <Icon name="ShieldCheck" className="mt-[1px] h-3.5 w-3.5 shrink-0 text-amber-500" />
          Aucun agent n'agit seul : chaque action sensible passe par l'Agent Anti-Bêtise puis par votre validation.
        </p>
      </motion.div>

      {/* Filtres par pôle */}
      <div className="flex flex-wrap items-center gap-2">
        <FilterChip label="Tous les agents" icon="Users" active={filter === "all"} onClick={() => setFilter("all")} />
        {AGENT_CATEGORIES.map((c) => (
          <FilterChip
            key={c.key}
            label={c.label}
            count={counts[c.key]}
            active={filter === c.key}
            onClick={() => setFilter(c.key)}
          />
        ))}
      </div>

      {/* Sections par pôle */}
      {visibleCategories.map((cat) => {
        const agents = AGENTS.filter((a) => a.category === cat.key);
        return (
          <section key={cat.key} className="flex flex-col gap-3.5">
            <SectionHeader
              title={cat.label}
              subtitle={cat.hint}
              icon={CATEGORY_ICON[cat.key]}
              action={
                <span className="hidden items-center gap-1.5 text-[12px] font-medium text-ink-faint sm:inline-flex">
                  <span className="tabular">{agents.length}</span> agents
                </span>
              }
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {agents.map((agent, i) => (
                <AgentCard key={agent.id} agent={agent} index={i} onOpen={() => setSelectedId(agent.id)} />
              ))}
            </div>
          </section>
        );
      })}

      {/* Fiche agent */}
      <AgentSheet agentId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}

// ── Carte agent ──────────────────────────────────────────────────────────────
function AgentCard({ agent, index, onOpen }: { agent: Agent; index: number; onOpen: () => void }) {
  const a = accent(agent.accent);
  const definition = getDefinition(agent.id);
  const scorecard = AGENT_SCORECARDS[agent.id];
  const isAnti = agent.id === "anti-betise";
  const skills = definition?.skills ?? [];
  const extraSkills = Math.max(skills.length - 3, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE, delay: Math.min(index * 0.04, 0.2) }}
      className="h-full"
    >
      <GlassCard hover className={cn("relative h-full overflow-hidden", isAnti && "ring-1 ring-amber-200")}>
        {/* Filet d'accent en haut */}
        <div className={cn("absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r opacity-80", a.grad)} />

        <button
          onClick={onOpen}
          aria-label={`Voir la fiche de ${agent.name}`}
          className="group flex h-full w-full flex-col rounded-2xl p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300/60"
        >
          {/* En-tête */}
          <div className="flex w-full items-start gap-3.5">
            <AgentAvatar agent={agent} size={44} state={isAnti ? "active" : "idle"} />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="truncate text-[14.5px] font-semibold leading-tight text-ink">{agent.name}</p>
                {isAnti && (
                  <Pill className="shrink-0 bg-amber-50 text-amber-700 ring-1 ring-amber-200" dot="bg-amber-500">
                    Sécurité
                  </Pill>
                )}
              </div>
              <p className="mt-1 truncate text-[12px] leading-snug text-ink-muted">{agent.role}</p>
            </div>
          </div>

          {/* Mission */}
          <p className="mt-3.5 line-clamp-2 text-[12.5px] leading-relaxed text-ink-muted">
            {definition?.mission ?? agent.description}
          </p>

          {/* Compétences */}
          {skills.length > 0 && (
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
              {skills.slice(0, 3).map((s) => (
                <span
                  key={s.id}
                  className="max-w-[170px] truncate rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-ink-soft"
                >
                  {s.name}
                </span>
              ))}
              {extraSkills > 0 && (
                <span className="tabular rounded-full bg-white/70 px-2 py-0.5 text-[11px] font-semibold text-ink-faint ring-1 ring-line">
                  +{extraSkills}
                </span>
              )}
            </div>
          )}

          {/* Mini scorecard */}
          {scorecard && (
            <div className="mt-3.5 grid w-full grid-cols-3 gap-2 rounded-xl border border-line bg-white/50 px-3 py-2">
              <MiniStat label="Préparées" value={scorecard.prepared} />
              <MiniStat label="Bloquées" value={scorecard.blocked} amber={scorecard.blocked > 0} />
              <MiniStat label="Confiance" value={scorecard.avgConfidence} />
            </div>
          )}

          {/* Transparence Anti-Bêtise */}
          {isAnti && (
            <p className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-amber-100 bg-amber-50/70 px-2.5 py-1.5 text-[11.5px] font-medium text-amber-800">
              <Icon name="ShieldCheck" className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              Faux positifs : {ANTI_BETISE_STATS.falsePositives} · Risques critiques évités : {ANTI_BETISE_STATS.criticalRisksAvoided}
            </p>
          )}

          {/* Pied : dernier fait marquant + accès fiche */}
          <div className="mt-auto w-full pt-4">
            <div className="flex items-center justify-between gap-3 border-t border-line-soft pt-3">
              <span
                className="flex min-w-0 items-center gap-1.5 text-[11.5px] text-ink-faint"
                title={scorecard ? `Dernier fait marquant · ${scorecard.lastHighlight}` : undefined}
              >
                <Icon name="Activity" className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{scorecard?.lastHighlight ?? `Dernière activité · ${agent.lastActivity}`}</span>
              </span>
              <span className="flex shrink-0 items-center gap-0.5 text-[11.5px] font-medium text-brand-600">
                Voir la fiche
                <Icon name="ChevronRight" className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </button>
      </GlassCard>
    </motion.div>
  );
}

// ── Mini stat de scorecard (valeurs tabulaires) ──────────────────────────────
function MiniStat({ label, value, amber }: { label: string; value: number; amber?: boolean }) {
  return (
    <div className="min-w-0">
      <p className={cn("tabular text-[14px] font-semibold leading-none", amber ? "text-amber-600" : "text-ink")}>{value}</p>
      <p className="mt-1 truncate text-[10.5px] font-medium text-ink-faint">{label}</p>
    </div>
  );
}

// ── Chip de filtre (style suggestions du Dashboard) ──────────────────────────
function FilterChip({
  label,
  icon,
  count,
  active,
  onClick,
}: {
  label: string;
  icon?: string;
  count?: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition",
        active
          ? "border-brand-300 bg-brand-50 text-brand-700"
          : "border-[#e6e8f1] bg-white/60 text-ink-soft hover:border-[#d6dae8] hover:bg-white",
      )}
    >
      {icon && <Icon name={icon} className={cn("h-3.5 w-3.5", active ? "text-brand-600" : "text-ink-faint")} />}
      {label}
      {typeof count === "number" && (
        <span
          className={cn(
            "tabular rounded-full px-1.5 text-[11px] font-semibold",
            active ? "bg-brand-100 text-brand-700" : "bg-slate-100 text-ink-muted",
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}

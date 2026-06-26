import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionHeader, Pill } from "@/components/ui/primitives";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { AGENTS, AGENT_CATEGORIES } from "@/lib/agents";
import { cn, accent, RISK_THEME, RISK_LABEL } from "@/lib/utils";
import type { Agent, AgentCategory } from "@/lib/types";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type Filter = AgentCategory | "all";

export function Agents() {
  const [filter, setFilter] = useState<Filter>("all");
  const [openRules, setOpenRules] = useState<Record<string, boolean>>({});

  // Comptes par pôle (mémoïsés — la liste d'agents est statique).
  const counts = useMemo(() => {
    const byCat = {} as Record<AgentCategory, number>;
    for (const c of AGENT_CATEGORIES) byCat[c.key] = 0;
    for (const a of AGENTS) byCat[a.category] += 1;
    return byCat;
  }, []);

  const visibleCategories = AGENT_CATEGORIES.filter((c) => filter === "all" || c.key === filter);

  function toggleRules(id: string) {
    setOpenRules((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Votre équipe IA"
        subtitle="Chaque agent a un rôle précis, des accès limités et des règles de sécurité."
      >
        <Pill className="bg-white/70 text-ink-soft ring-1 ring-[#e7e9f2] shadow-glass-sm" dot="bg-brand-500">
          {AGENTS.length} agents · {AGENT_CATEGORIES.length} pôles
        </Pill>
      </PageHeader>

      {/* Bandeau de synthèse */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
        <GlassCard className="relative overflow-hidden p-5">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-200/30 blur-3xl" />
          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/70 ring-1 ring-[#e7e9f2] shadow-glass-sm">
                <Icon name="Users" className="h-6 w-6 text-brand-600" />
              </div>
              <div>
                <p className="text-[15px] font-semibold leading-tight text-ink">
                  <span className="tabular">{AGENTS.length}</span> agents spécialisés, répartis en{" "}
                  <span className="tabular">{AGENT_CATEGORIES.length}</span> pôles
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-ink-muted">
                  <Icon name="ShieldCheck" className="h-3.5 w-3.5 text-amber-500" />
                  Aucun agent n'agit seul : tout passe par validation.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {AGENT_CATEGORIES.map((c) => (
                <div
                  key={c.key}
                  className="rounded-2xl border border-[#e7e9f2] bg-white/60 px-3 py-2.5 text-center"
                >
                  <p className="tabular text-[18px] font-semibold leading-none text-ink">{counts[c.key]}</p>
                  <p className="mt-1 text-[11.5px] font-medium text-ink-muted">{c.label}</p>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>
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
                <AgentCard
                  key={agent.id}
                  agent={agent}
                  index={i}
                  open={!!openRules[agent.id]}
                  onToggle={() => toggleRules(agent.id)}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

// ── Carte agent ──────────────────────────────────────────────────────────────
function AgentCard({
  agent,
  index,
  open,
  onToggle,
}: {
  agent: Agent;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const a = accent(agent.accent);
  const risk = RISK_THEME[agent.riskLevel];
  const isAnti = agent.id === "anti-betise";
  const isChef = agent.id === "chef";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE, delay: Math.min(index * 0.04, 0.2) }}
    >
      <GlassCard
        hover
        className={cn(
          "relative flex h-full flex-col overflow-hidden p-5",
          isAnti && "ring-1 ring-amber-200",
        )}
      >
        {/* Filet d'accent en haut */}
        <div className={cn("absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r", a.grad)} />

        {/* En-tête */}
        <div className="flex items-start gap-3.5">
          <AgentAvatar agent={agent} size={44} state={isAnti ? "active" : "idle"} />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="truncate text-[14.5px] font-semibold leading-tight text-ink">{agent.name}</p>
              {isAnti ? (
                <Pill className="shrink-0 bg-amber-50 text-amber-700 ring-1 ring-amber-200" dot="bg-amber-500">
                  Sécurité
                </Pill>
              ) : isChef ? (
                <Pill className="shrink-0 bg-brand-50 text-brand-700 ring-1 ring-brand-100" dot="bg-brand-500">
                  Coordination
                </Pill>
              ) : (
                <Pill className={cn("shrink-0", risk.bg, risk.text)} dot={risk.dot}>
                  {RISK_LABEL[agent.riskLevel]}
                </Pill>
              )}
            </div>
            <p className="mt-1 line-clamp-2 text-[12.5px] leading-snug text-ink-muted">{agent.role}</p>
          </div>
        </div>

        {/* Description */}
        <p className="mt-3.5 text-[12.5px] leading-relaxed text-ink-muted">{agent.description}</p>

        {/* Accès + actions autorisées (toujours visibles) */}
        <div className="mt-4 flex flex-col gap-3.5">
          <RuleList
            label="Accès"
            items={agent.access}
            icon="Eye"
            iconClass="text-ink-faint"
          />
          <div className="h-px w-full bg-[#eef0f6]" />
          <RuleList
            label="Actions autorisées"
            items={agent.allowed}
            icon="Check"
            iconClass="text-emerald-500"
          />
        </div>

        {/* Interdictions V1 (repliable) */}
        <div className="mt-3.5 border-t border-[#eef0f6] pt-3.5">
          <button
            onClick={onToggle}
            aria-expanded={open}
            className="group flex w-full items-center justify-between gap-2 text-left"
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
              <Icon name="Lock" className="h-3.5 w-3.5 text-rose-400" />
              Interdictions V1
              <span className="tabular rounded-full bg-rose-50 px-1.5 text-[10.5px] font-semibold text-rose-600">
                {agent.forbidden.length}
              </span>
            </span>
            <Icon
              name="ChevronDown"
              className={cn(
                "h-4 w-4 text-ink-faint transition-transform duration-200",
                open && "rotate-180",
              )}
            />
          </button>
          {open && (
            <motion.ul
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.22, ease: EASE }}
              className="mt-2.5 flex flex-col gap-1.5 overflow-hidden"
            >
              {agent.forbidden.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[12px] leading-snug text-ink-soft">
                  <Icon name="X" className="mt-[1px] h-3.5 w-3.5 shrink-0 text-rose-500" strokeWidth={2.5} />
                  <span>{item}</span>
                </li>
              ))}
            </motion.ul>
          )}
        </div>

        {/* Pied : dernière activité */}
        <div className="mt-auto flex items-center gap-1.5 pt-4 text-[11.5px] text-ink-faint">
          <Icon name="Clock" className="h-3.5 w-3.5" />
          Dernière activité · {agent.lastActivity}
        </div>
      </GlassCard>
    </motion.div>
  );
}

// ── Liste de règles compacte ─────────────────────────────────────────────────
function RuleList({
  label,
  items,
  icon,
  iconClass,
}: {
  label: string;
  items: string[];
  icon: string;
  iconClass: string;
}) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{label}</p>
      <ul className="flex flex-col gap-1.5">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2 text-[12px] leading-snug text-ink-soft">
            <Icon name={icon} className={cn("mt-[1px] h-3.5 w-3.5 shrink-0", iconClass)} strokeWidth={2.25} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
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
        "group inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition",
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

const CATEGORY_ICON: Record<AgentCategory, string> = {
  direction: "Compass",
  shopify: "Store",
  seo: "Search",
  ops: "Boxes",
  sav: "LifeBuoy",
};

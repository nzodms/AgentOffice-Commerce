import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/layout/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { RiskBadge, RollbackBadge, AntiBetiseTag, ConfidenceMeter, StatTile, EmptyState } from "@/components/ui/primitives";
import { ActionDrawer } from "@/components/validation/ActionDrawer";
import { getAgent } from "@/lib/agents";
import { useAppStore } from "@/store/useAppStore";
import { cn, ACTION_STATUS } from "@/lib/utils";
import type { ActionSource, ApprovalAction } from "@/lib/types";

const SOURCE_META: Record<ActionSource, { label: string; icon: string }> = {
  shopify: { label: "Shopify", icon: "Store" },
  sheets: { label: "Google Sheets", icon: "Sheet" },
  whatsapp: { label: "WhatsApp", icon: "MessageCircle" },
  seo: { label: "SEO", icon: "Search" },
  commandes: { label: "Commandes", icon: "ShoppingCart" },
  prix: { label: "Prix", icon: "BadgeEuro" },
};

interface FilterDef {
  id: string;
  label: string;
  predicate: (a: ApprovalAction) => boolean;
}

const FILTERS: FilterDef[] = [
  { id: "all", label: "Toutes", predicate: () => true },
  { id: "pretes", label: "Prêtes", predicate: (a) => a.status === "a-valider" || a.status === "simulation-prete" },
  { id: "bloque", label: "Bloquées", predicate: (a) => a.status === "bloque" },
  { id: "eleve", label: "Risque élevé", predicate: (a) => a.risk === "eleve" },
  { id: "shopify", label: "Shopify", predicate: (a) => a.source === "shopify" },
  { id: "sheets", label: "Google Sheets", predicate: (a) => a.source === "sheets" },
  { id: "whatsapp", label: "WhatsApp", predicate: (a) => a.source === "whatsapp" },
  { id: "seo", label: "SEO", predicate: (a) => a.source === "seo" },
  { id: "commandes", label: "Commandes", predicate: (a) => a.source === "commandes" },
  { id: "prix", label: "Prix", predicate: (a) => a.source === "prix" },
];

export function Validation() {
  const approvals = useAppStore((s) => s.approvals);
  const [params] = useSearchParams();
  const [filter, setFilter] = useState(() => (params.get("filter") && FILTERS.some((f) => f.id === params.get("filter")) ? params.get("filter")! : "all"));
  const [query, setQuery] = useState("");
  const [drawerId, setDrawerId] = useState<string | null>(null);

  const active = FILTERS.find((f) => f.id === filter) ?? FILTERS[0];
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return approvals.filter(active.predicate).filter((a) =>
      !q || `${a.title} ${getAgent(a.agentId).name} ${a.missionTitle} ${a.proofs.join(" ")}`.toLowerCase().includes(q),
    );
  }, [approvals, active, query]);

  const ready = approvals.filter((a) => ["a-valider", "simulation-prete"].includes(a.status)).length;
  const blocked = approvals.filter((a) => a.status === "bloque").length;
  const highRisk = approvals.filter((a) => a.risk === "eleve").length;
  const validated = approvals.filter((a) => a.status === "valide" || a.status === "applique").length;

  return (
    <div>
      <PageHeader
        title="Centre de validation"
        subtitle="Les agents préparent les actions. Rien de sensible n'est appliqué sans votre accord."
      >
        <Button variant="secondary" icon="FileDown" onClick={() => useAppStore.getState().pushToast({ title: "Export lancé", detail: "Les actions à valider seront exportées en PDF.", tone: "info" })}>
          Exporter
        </Button>
      </PageHeader>

      {/* Synthèse */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="À valider" value={ready} icon="ShieldCheck" tone="brand" />
        <StatTile label="Bloquées" value={blocked} icon="Lock" tone="amber" />
        <StatTile label="Risque élevé" value={highRisk} icon="AlertTriangle" tone="rose" />
        <StatTile label="Validées" value={validated} icon="CheckCheck" tone="emerald" />
      </div>

      {/* Recherche + filtres */}
      <div className="mb-5 flex flex-col gap-3">
        <div className="flex h-10 items-center gap-2.5 rounded-xl border border-line bg-white/70 px-3.5 shadow-glass-sm focus-within:border-brand-300 focus-within:ring-4 focus-within:ring-brand-100 sm:max-w-md">
          <Icon name="Search" className="h-4 w-4 text-ink-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une action, un agent, une preuve…"
            className="flex-1 bg-transparent text-[13.5px] text-ink outline-none placeholder:text-ink-faint"
          />
          {query && <button onClick={() => setQuery("")} className="text-ink-faint hover:text-ink-soft"><Icon name="X" className="h-3.5 w-3.5" /></button>}
        </div>
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {FILTERS.map((f) => {
            const count = approvals.filter(f.predicate).length;
            const isActive = filter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition",
                  isActive ? "border-brand-300 bg-brand-50 text-brand-700" : "border-line bg-white/60 text-ink-soft hover:bg-white",
                )}
              >
                {f.label}
                <span className={cn("tabular rounded-full px-1.5 text-[11px]", isActive ? "bg-brand-100 text-brand-700" : "bg-slate-100 text-ink-faint")}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Liste */}
      <div className="flex flex-col gap-4">
        <AnimatePresence mode="popLayout">
          {list.map((a) => (
            <ActionCard key={a.id} action={a} onOpen={() => setDrawerId(a.id)} />
          ))}
        </AnimatePresence>
        {list.length === 0 && (
          <GlassCard variant="surface">
            <EmptyState icon="CheckCircle2" title="Aucune action dans ce filtre" hint="Tout est traité de ce côté." />
          </GlassCard>
        )}
      </div>

      <ActionDrawer actionId={drawerId} onClose={() => setDrawerId(null)} />
    </div>
  );
}

function ActionCard({ action, onOpen }: { action: ApprovalAction; onOpen: () => void }) {
  const decide = useAppStore((s) => s.decideApproval);
  const reviewing = useAppStore((s) => s.reviewingIds.includes(action.id));
  const agent = getAgent(action.agentId);
  const st = ACTION_STATUS[action.status];
  const src = SOURCE_META[action.source];
  const decided = action.status === "valide" || action.status === "refuse" || action.status === "applique";
  const isBlocked = action.status === "bloque";

  return (
    <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}>
      <GlassCard
        className={cn("overflow-hidden transition", decided && "opacity-75")}
        accent={isBlocked ? "amber" : undefined}
        hover
      >
        {/* Header (cliquable) */}
        <button onClick={onOpen} className="flex w-full flex-col gap-3 border-b border-line-soft p-5 text-left sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            <AgentAvatar agent={agent} size={44} state={isBlocked ? "blocked" : "idle"} />
            <div>
              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-ink-soft">
                  <Icon name={src.icon} className="h-3 w-3" /> {src.label}
                </span>
                <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium", st.theme)}>
                  <span className={cn("h-1.5 w-1.5 rounded-full", st.dot)} /> {st.label}
                </span>
                {reviewing && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700">
                    <Icon name="RefreshCw" className="h-3 w-3 animate-spin" /> Révision en cours
                  </span>
                )}
              </div>
              <h3 className="text-[15.5px] font-semibold tracking-tight text-ink">{action.title}</h3>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Agent responsable : <span className="font-medium text-ink-soft">{agent.name}</span> · Mission : {action.missionTitle}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
            <RiskBadge risk={action.risk} />
            <div className="flex w-36 items-center gap-2">
              <span className="text-[11px] font-medium text-ink-faint">Confiance</span>
              <ConfidenceMeter value={action.confidence} />
            </div>
          </div>
        </button>

        {/* Body */}
        <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-ink-faint">
              <Icon name="Eye" className="h-3.5 w-3.5" /> Preuves
            </p>
            <ul className="flex flex-col gap-1.5">
              {action.proofs.slice(0, 4).map((p, i) => (
                <li key={i} className="flex items-start gap-2 text-[13px] text-ink-soft">
                  <Icon name="Check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" strokeWidth={2.6} /> {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white/50 p-4">
            <AntiBetiseTag variant={isBlocked ? "blocked" : "verified"} />
            <RollbackBadge available={action.rollbackAvailable} />
            <div className="flex items-center gap-2 text-[12px] text-ink-muted">
              <Icon name="Package" className="h-3.5 w-3.5 text-ink-faint" />
              {action.itemCount} élément{action.itemCount > 1 ? "s" : ""} concerné{action.itemCount > 1 ? "s" : ""}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 border-t border-line-soft bg-white/40 px-5 py-3.5">
          {decided ? (
            <span className={cn("inline-flex items-center gap-1.5 text-[13px] font-medium", action.status === "valide" || action.status === "applique" ? "text-emerald-600" : "text-ink-muted")}>
              <Icon name={action.status === "refuse" ? "X" : "CheckCircle2"} className="h-4 w-4" />
              {action.status === "refuse" ? "Action refusée" : "Action validée — rollback sauvegardé"}
            </span>
          ) : (
            <>
              <Button variant="secondary" size="sm" icon="Eye" onClick={onOpen}>Voir détails</Button>
              <Button variant="secondary" size="sm" icon="Radar" onClick={onOpen}>Simuler</Button>
              {action.beforeAfter && <Button variant="secondary" size="sm" icon="GitCompare" onClick={onOpen}>Avant/après</Button>}
              <div className="ml-auto flex gap-2">
                {!isBlocked && <Button variant="primary" size="sm" icon="Check" onClick={() => decide(action.id, "valide")}>Valider</Button>}
                <Button variant="secondary" size="sm" icon="RefreshCw" onClick={() => decide(action.id, "revision")} disabled={reviewing}>Révision</Button>
                <Button variant="ghost" size="sm" icon="X" onClick={() => decide(action.id, "refuse")}>Refuser</Button>
              </div>
            </>
          )}
        </div>
      </GlassCard>
    </motion.div>
  );
}

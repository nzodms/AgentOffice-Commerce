import { forwardRef, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/layout/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { RiskBadge, RollbackBadge, VerifiedBadge, ConfidenceMeter } from "@/components/ui/primitives";
import { BeforeAfterModal } from "@/components/validation/BeforeAfterModal";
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
  { id: "shopify", label: "Shopify", predicate: (a) => a.source === "shopify" },
  { id: "sheets", label: "Google Sheets", predicate: (a) => a.source === "sheets" },
  { id: "whatsapp", label: "WhatsApp", predicate: (a) => a.source === "whatsapp" },
  { id: "seo", label: "SEO", predicate: (a) => a.source === "seo" },
  { id: "commandes", label: "Commandes", predicate: (a) => a.source === "commandes" },
  { id: "prix", label: "Prix", predicate: (a) => a.source === "prix" },
  { id: "eleve", label: "Risque élevé", predicate: (a) => a.risk === "eleve" },
  { id: "bloque", label: "Bloquées", predicate: (a) => a.status === "bloque" },
  { id: "pretes", label: "Prêtes", predicate: (a) => a.status === "a-valider" || a.status === "simulation-prete" },
];

export function Validation() {
  const approvals = useAppStore((s) => s.approvals);
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState<ApprovalAction | null>(null);

  const active = FILTERS.find((f) => f.id === filter) ?? FILTERS[0];
  const list = useMemo(() => approvals.filter(active.predicate), [approvals, active]);

  const ready = approvals.filter((a) => ["a-valider", "simulation-prete"].includes(a.status)).length;
  const blocked = approvals.filter((a) => a.status === "bloque").length;
  const highRisk = approvals.filter((a) => a.risk === "eleve").length;

  return (
    <div>
      <PageHeader
        title="Centre de validation"
        subtitle="Les agents préparent les actions. Rien de sensible n'est appliqué sans votre accord."
      >
        <Button variant="secondary" icon="FileDown">Exporter</Button>
      </PageHeader>

      {/* Synthèse */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="À valider" value={ready} icon="ShieldCheck" tone="brand" />
        <StatCard label="Bloquées" value={blocked} icon="Lock" tone="amber" />
        <StatCard label="Risque élevé" value={highRisk} icon="AlertTriangle" tone="rose" />
        <StatCard label="Total" value={approvals.length} icon="ListChecks" tone="slate" />
      </div>

      {/* Filtres */}
      <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => {
          const count = approvals.filter(f.predicate).length;
          const isActive = filter === f.id;
          return (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition",
                isActive ? "border-brand-300 bg-brand-50 text-brand-700" : "border-[#e6e8f1] bg-white/60 text-ink-soft hover:bg-white",
              )}
            >
              {f.label}
              <span className={cn("tabular rounded-full px-1.5 text-[11px]", isActive ? "bg-brand-100 text-brand-700" : "bg-slate-100 text-ink-faint")}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Liste des actions */}
      <div className="flex flex-col gap-4">
        <AnimatePresence mode="popLayout">
          {list.map((a) => (
            <ActionCard key={a.id} action={a} onViewDiff={() => setModal(a)} />
          ))}
        </AnimatePresence>
        {list.length === 0 && (
          <GlassCard className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
              <Icon name="CheckCircle2" className="h-6 w-6" />
            </div>
            <p className="text-[14px] font-semibold text-ink">Aucune action dans ce filtre</p>
            <p className="mt-1 text-[13px] text-ink-muted">Tout est traité de ce côté.</p>
          </GlassCard>
        )}
      </div>

      <BeforeAfterModal action={modal} onClose={() => setModal(null)} />
    </div>
  );
}

function StatCard({ label, value, icon, tone }: { label: string; value: number; icon: string; tone: string }) {
  const map: Record<string, string> = {
    brand: "bg-brand-50 text-brand-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
    slate: "bg-slate-100 text-ink-soft",
  };
  return (
    <GlassCard className="flex items-center gap-3 p-3.5">
      <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", map[tone])}>
        <Icon name={icon} className="h-5 w-5" />
      </div>
      <div>
        <p className="tabular text-[20px] font-semibold leading-none text-ink">{value}</p>
        <p className="mt-1 text-[12px] text-ink-muted">{label}</p>
      </div>
    </GlassCard>
  );
}

const ActionCard = forwardRef<HTMLDivElement, { action: ApprovalAction; onViewDiff: () => void }>(
  function ActionCard({ action, onViewDiff }, ref) {
  const decide = useAppStore((s) => s.decideApproval);
  const agent = getAgent(action.agentId);
  const st = ACTION_STATUS[action.status];
  const src = SOURCE_META[action.source];
  const decided = action.status === "valide" || action.status === "refuse";
  const isBlocked = action.status === "bloque";

  return (
    <motion.div ref={ref} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}>
      <GlassCard className={cn("overflow-hidden transition", decided && "opacity-70")}>
        {/* Header */}
        <div className="flex flex-col gap-3 border-b border-[#eef0f6] p-5 sm:flex-row sm:items-start sm:justify-between">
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
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-3">
          {/* Preuves */}
          <div className="lg:col-span-2">
            <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-ink-faint">
              <Icon name="Eye" className="h-3.5 w-3.5" /> Preuves
            </p>
            <ul className="flex flex-col gap-1.5">
              {action.proofs.map((p, i) => (
                <li key={i} className="flex items-start gap-2 text-[13px] text-ink-soft">
                  <Icon name="Check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" strokeWidth={2.6} />
                  {p}
                </li>
              ))}
            </ul>
            {isBlocked && action.blockedReason && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-[12.5px] leading-snug text-amber-800">
                <Icon name="ShieldCheck" className="mt-0.5 h-4 w-4 shrink-0" />
                <span><span className="font-semibold">Agent Anti-Bêtise — </span>{action.blockedReason}</span>
              </div>
            )}
          </div>

          {/* Garanties */}
          <div className="flex flex-col gap-2.5 rounded-2xl border border-[#e7e9f2] bg-white/50 p-4">
            <VerifiedBadge />
            <RollbackBadge available={action.rollbackAvailable} />
            <div className="flex items-center gap-2 text-[12px] text-ink-muted">
              <Icon name="Package" className="h-3.5 w-3.5 text-ink-faint" />
              {action.itemCount} élément{action.itemCount > 1 ? "s" : ""} concerné{action.itemCount > 1 ? "s" : ""}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#eef0f6] bg-white/40 px-5 py-3.5">
          {decided ? (
            <span className={cn("inline-flex items-center gap-1.5 text-[13px] font-medium", action.status === "valide" ? "text-emerald-600" : "text-ink-muted")}>
              <Icon name={action.status === "valide" ? "CheckCircle2" : "X"} className="h-4 w-4" />
              {action.status === "valide" ? "Action validée — rollback sauvegardé" : "Action refusée"}
            </span>
          ) : (
            <>
              {action.beforeAfter && (
                <Button variant="secondary" icon="Eye" onClick={onViewDiff}>Voir l'avant/après</Button>
              )}
              {!isBlocked && (
                <Button variant="primary" icon="Check" onClick={() => decide(action.id, "valide")}>Valider</Button>
              )}
              <Button variant="secondary" icon="Pencil">Modifier</Button>
              <Button variant="secondary" icon="RefreshCw" onClick={() => decide(action.id, "revision")}>Demander révision</Button>
              <Button variant="ghost" icon="X" onClick={() => decide(action.id, "refuse")}>Refuser</Button>
            </>
          )}
        </div>
      </GlassCard>
    </motion.div>
  );
});

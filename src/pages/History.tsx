import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PageHeader } from "@/components/layout/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import {
  AntiBetiseTag,
  Pill,
  RollbackBadge,
  SegmentedControl,
  StatTile,
} from "@/components/ui/primitives";
import { CompareDrawer } from "@/components/history/CompareDrawer";
import { getAgent } from "@/lib/agents";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import type { HistoryEntry } from "@/lib/types";

// ── Type d'entrée dérivé de l'action / la mission ────────────────────────────
type EntryType = "seo" | "prix" | "produit" | "sheets" | "whatsapp";

function entryType(e: HistoryEntry): EntryType {
  const t = `${e.action} ${e.missionTitle}`.toLowerCase();
  if (/(meta|titre|alt|seo)/.test(t)) return "seo";
  if (/(prix|marge)/.test(t)) return "prix";
  if (/sheets/.test(t)) return "sheets";
  if (/(message|whatsapp)/.test(t)) return "whatsapp";
  return "produit";
}

const TYPE_OPTIONS: { id: EntryType | "all"; label: string }[] = [
  { id: "all", label: "Toutes" },
  { id: "seo", label: "SEO" },
  { id: "prix", label: "Prix" },
  { id: "produit", label: "Produit" },
  { id: "sheets", label: "Google Sheets" },
  { id: "whatsapp", label: "WhatsApp" },
];

export function History() {
  const history = useAppStore((s) => s.history);
  const restore = useAppStore((s) => s.restoreHistory);
  const pushToast = useAppStore((s) => s.pushToast);

  const [typeFilter, setTypeFilter] = useState<EntryType | "all">("all");
  const [agentFilter, setAgentFilter] = useState<string>("all");
  const [confirm, setConfirm] = useState<HistoryEntry | null>(null);
  const [compare, setCompare] = useState<HistoryEntry | null>(null);

  // Stats
  const applied = history.filter((h) => h.status === "applique").length;
  const restored = history.filter((h) => h.status === "restaure").length;
  const totalItems = history.reduce((acc, h) => acc + h.itemsCount, 0);
  const snapshots = history.filter((h) => h.snapshotAvailable).length;

  // Agents présents dans l'historique
  const agentIds = useMemo(() => Array.from(new Set(history.map((h) => h.agentId))), [history]);

  // Comptes par type (pour la SegmentedControl)
  const typeCounts = useMemo(() => {
    const base: Record<string, number> = { all: history.length };
    for (const h of history) {
      const t = entryType(h);
      base[t] = (base[t] ?? 0) + 1;
    }
    return base;
  }, [history]);

  const typeSegments = TYPE_OPTIONS.map((o) => ({ id: o.id, label: o.label, count: typeCounts[o.id] ?? 0 }));

  // Liste filtrée (les deux filtres se combinent)
  const filtered = useMemo(
    () =>
      history.filter(
        (h) =>
          (typeFilter === "all" || entryType(h) === typeFilter) &&
          (agentFilter === "all" || h.agentId === agentFilter),
      ),
    [history, typeFilter, agentFilter],
  );

  return (
    <div>
      <PageHeader
        title="Historique & Rollback"
        subtitle="Chaque modification sensible conserve un snapshot pour revenir en arrière."
      >
        <Button
          variant="secondary"
          icon="FileDown"
          onClick={() =>
            pushToast({ title: "Export lancé", detail: "L'historique sera téléchargé au format CSV.", tone: "info" })
          }
        >
          Exporter l'historique
        </Button>
      </PageHeader>

      <div className="flex flex-col gap-5">
        {/* Synthèse */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatTile label="Modifications appliquées" value={applied} icon="CheckCheck" tone="emerald" />
          <StatTile label="Éléments modifiés" value={totalItems} icon="Package" tone="brand" />
          <StatTile label="Snapshots disponibles" value={snapshots} icon="RotateCcw" tone="brand" />
          <StatTile label="Restaurations" value={restored} icon="History" tone="slate" />
        </div>

        {/* Bandeau de réassurance */}
        <GlassCard variant="surface" className="flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center">
          <AntiBetiseTag variant="verified" halo />
          <p className="text-[13px] leading-snug text-ink-muted">
            Chaque action est vérifiée et réversible. Les agents contrôlent que le rollback est complet avant toute
            restauration.
          </p>
        </GlassCard>

        {/* Filtres */}
        <div className="flex flex-col gap-3">
          <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-0.5">
            <span className="flex shrink-0 items-center gap-1.5 pr-1 text-[12px] font-medium text-ink-faint">
              <Icon name="ListFilter" className="h-3.5 w-3.5" /> Type
            </span>
            <SegmentedControl
              options={typeSegments}
              value={typeFilter}
              onChange={(id) => setTypeFilter(id as EntryType | "all")}
              size="sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="flex shrink-0 items-center gap-1.5 pr-0.5 text-[12px] font-medium text-ink-faint">
              <Icon name="Users" className="h-3.5 w-3.5" /> Agent
            </span>
            <AgentChip
              active={agentFilter === "all"}
              onClick={() => setAgentFilter("all")}
              label="Tous les agents"
            />
            {agentIds.map((id) => {
              const a = getAgent(id);
              return (
                <AgentChip
                  key={id}
                  active={agentFilter === id}
                  onClick={() => setAgentFilter(id)}
                  label={a.name}
                  avatar={<AgentAvatar agent={a} size={18} state="idle" ring={false} />}
                />
              );
            })}
          </div>
        </div>

        {/* Timeline */}
        {filtered.length > 0 ? (
          <div className="relative pl-[26px]">
            {/* Ligne de connexion */}
            <span className="absolute bottom-3 left-[10px] top-3 w-px bg-gradient-to-b from-line-soft via-line to-transparent" aria-hidden />
            <div className="flex flex-col gap-4">
              <AnimatePresence mode="popLayout">
                {filtered.map((h, i) => (
                  <TimelineRow
                    key={h.id}
                    entry={h}
                    index={i}
                    onCompare={() => setCompare(h)}
                    onRestore={() => setConfirm(h)}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <GlassCard variant="surface" className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-ink-faint">
              <Icon name="Inbox" className="h-6 w-6" />
            </div>
            <p className="text-[14px] font-semibold text-ink">Aucune modification dans ce filtre</p>
            <p className="mt-1 max-w-sm text-[13px] text-ink-muted">
              Ajustez le type ou l'agent pour retrouver une action appliquée.
            </p>
          </GlassCard>
        )}
      </div>

      <CompareDrawer
        entry={compare}
        onClose={() => setCompare(null)}
        onRestore={(e) => {
          if (e.status !== "restaure") setConfirm(e);
        }}
      />

      <RestoreDialog
        entry={confirm}
        onClose={() => setConfirm(null)}
        onSimulate={() =>
          pushToast({
            title: "Simulation de restauration",
            detail: "Rollback complet, aucun conflit détecté. Vous pouvez restaurer en toute sécurité.",
            tone: "info",
          })
        }
        onConfirm={() => {
          if (confirm) restore(confirm.id);
          setConfirm(null);
        }}
      />
    </div>
  );
}

// ── Chip agent ───────────────────────────────────────────────────────────────
function AgentChip({
  active,
  onClick,
  label,
  avatar,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  avatar?: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition",
        active
          ? "border-brand-300 bg-brand-50 text-brand-700"
          : "border-line bg-white/60 text-ink-soft hover:border-line-strong hover:bg-white",
      )}
    >
      {avatar}
      {label}
    </button>
  );
}

// ── Ligne de timeline ────────────────────────────────────────────────────────
function TimelineRow({
  entry,
  index,
  onCompare,
  onRestore,
}: {
  entry: HistoryEntry;
  index: number;
  onCompare: () => void;
  onRestore: () => void;
}) {
  const agent = getAgent(entry.agentId);
  const isRestored = entry.status === "restaure";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      {/* Nœud */}
      <span
        className={cn(
          "absolute -left-[26px] top-5 flex h-[18px] w-[18px] items-center justify-center rounded-full ring-4 ring-canvas",
          isRestored ? "bg-brand-500" : "bg-emerald-500",
        )}
        aria-hidden
      >
        <span className="h-1.5 w-1.5 rounded-full bg-white/90" />
      </span>

      <GlassCard hover className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3.5">
          <AgentAvatar agent={agent} size={42} state={isRestored ? "active" : "done"} />
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <h3 className="text-[14.5px] font-semibold text-ink">{entry.action}</h3>
              {isRestored ? (
                <Pill className="bg-brand-50 text-brand-700" dot="bg-brand-500">
                  Restaurée
                </Pill>
              ) : (
                <Pill className="bg-emerald-50 text-emerald-700" dot="bg-emerald-500">
                  Appliquée
                </Pill>
              )}
            </div>
            <p className="text-[12.5px] text-ink-muted">
              Mission : <span className="font-medium text-ink-soft">{entry.missionTitle}</span> · {entry.itemsCount}{" "}
              élément{entry.itemsCount > 1 ? "s" : ""}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11.5px] text-ink-faint">
              <span className="flex items-center gap-1">
                <Icon name="Clock" className="h-3 w-3" /> {entry.date}
              </span>
              <span className="flex items-center gap-1">
                <Icon name="Users" className="h-3 w-3" /> {agent.name}
              </span>
              <AntiBetiseTag variant="verified" className="px-2 py-0.5 text-[11px]" />
              <span className="flex items-center gap-1">
                <Icon name="Check" className="h-3 w-3 text-emerald-500" strokeWidth={2.6} /> Validé par {entry.validatedBy}
              </span>
              {entry.snapshotAvailable ? (
                <RollbackBadge available className="px-2 py-0.5 text-[11px]" />
              ) : (
                <Pill className="bg-amber-50 text-amber-700 ring-1 ring-amber-100" dot="bg-amber-500">
                  Snapshot incomplet
                </Pill>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 pl-14 lg:pl-0">
          <Button variant="ghost" size="xs" icon="Eye" onClick={onCompare}>
            Voir les changements
          </Button>
          <Button variant="secondary" size="xs" icon="GitCompare" onClick={onCompare}>
            Comparer
          </Button>
          <Button variant="secondary" size="xs" icon="RotateCcw" onClick={onRestore} disabled={isRestored}>
            {isRestored ? "Restaurée" : "Restaurer"}
          </Button>
        </div>
      </GlassCard>
    </motion.div>
  );
}

// ── Confirmation de restauration ─────────────────────────────────────────────
function RestoreDialog({
  entry,
  onClose,
  onConfirm,
  onSimulate,
}: {
  entry: HistoryEntry | null;
  onClose: () => void;
  onConfirm: () => void;
  onSimulate: () => void;
}) {
  return (
    <AnimatePresence>
      {entry && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-ink/25 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 340, damping: 30 }}
            className="glass-strong relative z-10 w-full max-w-md overflow-hidden rounded-3xl p-6"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Icon name="RotateCcw" className="h-6 w-6" />
            </div>
            <h3 className="text-[17px] font-semibold tracking-tight text-ink">Restaurer la version précédente ?</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
              Cette action remettra les champs modifiés dans leur état précédent. Les agents vérifieront d'abord que le
              rollback est complet.
            </p>
            <div className="mt-4 rounded-2xl border border-line bg-white/60 p-3.5">
              <p className="text-[13px] font-semibold text-ink">{entry.action}</p>
              <p className="mt-0.5 text-[12px] text-ink-muted">
                Mission : {entry.missionTitle} · {entry.itemsCount} élément{entry.itemsCount > 1 ? "s" : ""}
              </p>
              <div className="mt-2.5">
                <AntiBetiseTag variant="verified" />
              </div>
            </div>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button variant="ghost" onClick={onClose}>
                Annuler
              </Button>
              <Button variant="secondary" icon="Radar" onClick={onSimulate}>
                Simuler la restauration
              </Button>
              <Button variant="primary" icon="RotateCcw" onClick={onConfirm}>
                Restaurer
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

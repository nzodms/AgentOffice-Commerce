import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PageHeader } from "@/components/layout/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { Pill, VerifiedBadge } from "@/components/ui/primitives";
import { getAgent } from "@/lib/agents";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import type { HistoryEntry } from "@/lib/types";

export function History() {
  const history = useAppStore((s) => s.history);
  const restore = useAppStore((s) => s.restoreHistory);
  const [confirm, setConfirm] = useState<HistoryEntry | null>(null);

  const applied = history.filter((h) => h.status === "applique").length;
  const restored = history.filter((h) => h.status === "restaure").length;
  const totalItems = history.reduce((acc, h) => acc + h.itemsCount, 0);

  return (
    <div>
      <PageHeader
        title="Historique & Rollback"
        subtitle="Chaque action appliquée garde une version précédente pour revenir en arrière facilement."
      >
        <Button variant="secondary" icon="FileDown">Exporter l'historique</Button>
      </PageHeader>

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Modifications appliquées" value={applied} icon="Check" tone="emerald" />
        <Stat label="Éléments modifiés" value={totalItems} icon="Package" tone="brand" />
        <Stat label="Snapshots disponibles" value={history.filter((h) => h.snapshotAvailable).length} icon="RotateCcw" tone="brand" />
        <Stat label="Restaurations" value={restored} icon="History" tone="slate" />
      </div>

      <div className="flex flex-col gap-3">
        {history.map((h, i) => (
          <HistoryRow key={h.id} entry={h} index={i} onRestore={() => setConfirm(h)} />
        ))}
      </div>

      <RestoreDialog
        entry={confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm) restore(confirm.id);
          setConfirm(null);
        }}
      />
    </div>
  );
}

function Stat({ label, value, icon, tone }: { label: string; value: number; icon: string; tone: string }) {
  const map: Record<string, string> = {
    brand: "bg-brand-50 text-brand-600",
    emerald: "bg-emerald-50 text-emerald-600",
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

function HistoryRow({ entry, index, onRestore }: { entry: HistoryEntry; index: number; onRestore: () => void }) {
  const agent = getAgent(entry.agentId);
  const isRestored = entry.status === "restaure";
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
      <GlassCard className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3.5">
          <AgentAvatar agent={agent} size={42} state="done" />
          <div>
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <h3 className="text-[14.5px] font-semibold text-ink">{entry.action}</h3>
              {isRestored ? (
                <Pill className="bg-brand-50 text-brand-700" dot="bg-brand-500">Restaurée</Pill>
              ) : (
                <Pill className="bg-emerald-50 text-emerald-700" dot="bg-emerald-500">Appliquée</Pill>
              )}
            </div>
            <p className="text-[12.5px] text-ink-muted">
              Mission : <span className="font-medium text-ink-soft">{entry.missionTitle}</span> · {entry.itemsCount} élément{entry.itemsCount > 1 ? "s" : ""}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-ink-faint">
              <span className="flex items-center gap-1"><Icon name="Clock" className="h-3 w-3" /> {entry.date}</span>
              <span className="flex items-center gap-1"><Icon name="Users" className="h-3 w-3" /> {agent.name}</span>
              <span className="flex items-center gap-1"><Icon name="Check" className="h-3 w-3 text-emerald-500" /> Validé par {entry.validatedBy}</span>
              {entry.snapshotAvailable && (
                <span className="flex items-center gap-1 text-brand-500"><Icon name="RotateCcw" className="h-3 w-3" /> Snapshot disponible</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 pl-14 lg:pl-0">
          <Button variant="ghost" size="sm" icon="Eye">Voir les changements</Button>
          <Button variant="secondary" size="sm" icon="RotateCcw" onClick={onRestore} disabled={isRestored}>
            {isRestored ? "Restaurée" : "Restaurer"}
          </Button>
        </div>
      </GlassCard>
    </motion.div>
  );
}

function RestoreDialog({ entry, onClose, onConfirm }: { entry: HistoryEntry | null; onClose: () => void; onConfirm: () => void }) {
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
              Cette action remettra les champs modifiés dans leur état précédent. Les agents vérifieront d'abord que le rollback est complet.
            </p>
            <div className="mt-4 rounded-2xl border border-[#e7e9f2] bg-white/60 p-3.5">
              <p className="text-[13px] font-semibold text-ink">{entry.action}</p>
              <p className="mt-0.5 text-[12px] text-ink-muted">Mission : {entry.missionTitle} · {entry.itemsCount} élément{entry.itemsCount > 1 ? "s" : ""}</p>
              <div className="mt-2.5"><VerifiedBadge /></div>
            </div>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button variant="ghost" onClick={onClose}>Annuler</Button>
              <Button variant="secondary" icon="Radar">Simuler la restauration</Button>
              <Button variant="primary" icon="RotateCcw" onClick={onConfirm}>Restaurer</Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

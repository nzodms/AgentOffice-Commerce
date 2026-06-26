import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import type { MissionResult as MissionResultType } from "@/lib/types";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { RiskBadge } from "@/components/ui/primitives";
import { cn, TONE_THEME } from "@/lib/utils";

const STATUS_TAG: Record<string, { cls: string; label: string }> = {
  pret: { cls: "bg-emerald-50 text-emerald-700", label: "Prêt" },
  bloque: { cls: "bg-rose-50 text-rose-700", label: "Bloqué" },
  verifier: { cls: "bg-amber-50 text-amber-700", label: "À vérifier" },
};

export function MissionResultView({ result, title }: { result: MissionResultType; title: string }) {
  const navigate = useNavigate();
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-5">
      <GlassCard strong className="overflow-hidden">
        <div className="flex items-start gap-3 border-b border-[#e9ebf3] bg-gradient-to-br from-emerald-50/60 to-transparent px-5 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-glass-sm">
            <Icon name="CheckCircle2" className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-ink">Mission terminée : {title}</h3>
            <p className="mt-0.5 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{result.summary}</p>
          </div>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-2 gap-px bg-[#eef0f6] sm:grid-cols-3">
          {result.stats.map((s) => {
            const tone = TONE_THEME[s.tone];
            return (
              <div key={s.label} className="bg-white/70 px-5 py-4">
                <p className={cn("tabular text-2xl font-semibold tracking-tight", tone.text)}>{s.value}</p>
                <p className="mt-0.5 text-[12px] leading-snug text-ink-muted">{s.label}</p>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Causes (War Room) */}
      {result.causes && (
        <GlassCard className="p-5">
          <h4 className="mb-3 flex items-center gap-2 text-[14px] font-semibold text-ink">
            <Icon name="Radar" className="h-4 w-4 text-amber-500" /> Causes probables identifiées
          </h4>
          <div className="flex flex-col gap-2.5">
            {result.causes.map((c, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl border border-[#e7e9f2] bg-white/60 p-3.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[12px] font-semibold text-ink-soft">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[13.5px] font-semibold text-ink">{c.title}</p>
                    <RiskBadge risk={c.impact} className="scale-90" />
                  </div>
                  <p className="mt-1 text-[12.5px] text-ink-muted">
                    <span className="font-medium text-ink-soft">Action :</span> {c.action}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Tableau */}
      {result.table && (
        <GlassCard className="overflow-hidden">
          <div className="border-b border-[#e9ebf3] px-5 py-3.5">
            <h4 className="text-[14px] font-semibold text-ink">Détail des commandes</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#eef0f6] text-[11.5px] uppercase tracking-wide text-ink-faint">
                  {result.table.columns.map((c) => (
                    <th key={c} className="whitespace-nowrap px-5 py-2.5 font-semibold">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.table.rows.map((r) => {
                  const tag = STATUS_TAG[r.status];
                  return (
                    <tr key={r.order} className="border-b border-[#f1f2f8] last:border-0 hover:bg-white/60">
                      <td className="px-5 py-3 font-semibold text-ink">{r.order}</td>
                      <td className="px-5 py-3 text-ink-soft">{r.product}</td>
                      <td className="px-5 py-3 text-ink-muted">{r.variant}</td>
                      <td className="px-5 py-3 text-ink-soft">{r.supplier}</td>
                      <td className="tabular px-5 py-3 text-ink-soft">{r.price}</td>
                      <td className="px-5 py-3 text-ink-muted">{r.delay}</td>
                      <td className={cn("tabular px-5 py-3 font-semibold", r.confidence >= 85 ? "text-emerald-600" : r.confidence >= 70 ? "text-brand-600" : "text-amber-600")}>
                        {r.confidence}/100
                      </td>
                      <td className="px-5 py-3">
                        <span className={cn("rounded-full px-2 py-0.5 text-[11.5px] font-medium", tag.cls)}>{tag.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* Actions proposées */}
      <GlassCard className="p-5">
        <h4 className="mb-3 text-[14px] font-semibold text-ink">Actions proposées</h4>
        <div className="flex flex-col gap-2">
          {result.proposedActions.map((a, i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl border border-[#e7e9f2] bg-white/60 px-3.5 py-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <Icon name="Check" className="h-3.5 w-3.5" strokeWidth={2.6} />
              </span>
              <span className="text-[13px] text-ink-soft">{a}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="primary" icon="ShieldCheck" onClick={() => navigate("/validation")}>
            Valider les actions prêtes
          </Button>
          <Button variant="secondary" icon="Lock">Voir les actions bloquées</Button>
          <Button variant="secondary" icon="Pencil">Modifier les messages</Button>
          <Button variant="secondary" icon="FileDown">Exporter le rapport</Button>
          <Button variant="ghost" icon="Plus">Créer une mission de suivi</Button>
        </div>
      </GlassCard>
    </motion.div>
  );
}

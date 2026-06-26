import type { Simulation } from "@/lib/types";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { RiskBadge } from "@/components/ui/primitives";
import { cn, TONE_THEME } from "@/lib/utils";

export function SimulationPanel({
  simulation,
  onValidate,
  onCancel,
}: {
  simulation: Simulation;
  onValidate?: () => void;
  onCancel?: () => void;
}) {
  return (
    <GlassCard className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-[#e9ebf3] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white">
            <Icon name="Radar" className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-[14px] font-semibold text-ink">{simulation.title}</h3>
            <p className="text-[12px] text-ink-muted">Aucune modification n'est encore appliquée.</p>
          </div>
        </div>
        <RiskBadge risk={simulation.globalRisk} />
      </div>

      <div className="grid grid-cols-1 gap-px bg-[#eef0f6] sm:grid-cols-2">
        {simulation.lines.map((line) => {
          const tone = TONE_THEME[line.tone];
          return (
            <div key={line.label} className="flex items-center justify-between gap-3 bg-white/70 px-5 py-3">
              <span className="flex items-center gap-2.5 text-[13px] text-ink-soft">
                <span className={cn("h-1.5 w-1.5 rounded-full", tone.dot)} />
                {line.label}
              </span>
              <span className={cn("tabular rounded-md px-2 py-0.5 text-[13px] font-semibold", tone.bg, tone.text)}>
                {line.value}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 px-5 py-4">
        {simulation.humanValidationRequired && (
          <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-[12.5px] font-medium text-amber-700 ring-1 ring-amber-100">
            <Icon name="ShieldCheck" className="h-4 w-4" />
            Validation humaine requise — l'Agent Anti-Bêtise a vérifié la cohérence et le rollback.
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" icon="Check" onClick={onValidate}>
            Valider la simulation
          </Button>
          <Button variant="secondary" icon="Pencil">
            Modifier la sélection
          </Button>
          <Button variant="secondary" icon="RefreshCw">
            Demander une nouvelle vérification
          </Button>
          <Button variant="ghost" icon="X" onClick={onCancel}>
            Annuler
          </Button>
        </div>
      </div>
    </GlassCard>
  );
}

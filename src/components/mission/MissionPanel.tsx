import { useNavigate } from "react-router-dom";
import type { MissionRun } from "@/lib/types";
import { getAgent } from "@/lib/agents";
import { Drawer, DrawerSection } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { AntiBetiseBanner } from "@/components/ui/primitives";
import { agentsDone, useAppStore, type MissionVisual } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

export function MissionPanel({
  open,
  run,
  progress,
  visual,
  onClose,
}: {
  open: boolean;
  run: MissionRun;
  progress: number;
  visual: MissionVisual;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const plan = useAppStore((s) => s.plan);
  const done = agentsDone(run, progress);
  const n = run.workStates.length;
  const blocks = run.conversation.filter((m) => m.kind === "block");
  const nextStep =
    visual === "ready"
      ? "Toutes les actions sont prêtes. Validez-les dans le centre de validation."
      : visual === "verifying"
        ? "L'Agent Anti-Bêtise termine la vérification de cohérence."
        : `${getAgent(run.workStates[Math.min(done, n - 1)].agentId).name} poursuit son analyse.`;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      eyebrow="Mission"
      title={run.title}
      subtitle={run.subtext}
      icon="Radar"
      width={460}
      footer={
        <Button variant="primary" icon="ShieldCheck" block onClick={() => { onClose(); navigate("/validation"); }}>
          Voir les actions prêtes
        </Button>
      }
    >
      <DrawerSection title="Objectif" icon="Compass">
        <div className="rounded-xl border border-line bg-white/50 p-3.5 text-[13px] leading-relaxed text-ink-soft">
          Préparer des actions sûres et vérifiées, sans rien appliquer sans votre validation.
        </div>
      </DrawerSection>

      {plan && (
        <DrawerSection title="Plan du Chef de Room" icon="ListChecks">
          <div className="flex flex-col gap-1.5">
            {plan.steps.map((s, i) => (
              <div key={i} className="flex items-start gap-2.5 rounded-xl border border-line bg-white/50 px-3 py-2">
                <span className="tabular mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md bg-brand-50 text-[10.5px] font-semibold text-brand-600">
                  {i + 1}
                </span>
                <p className="text-[12.5px] leading-snug text-ink-soft">{s}</p>
              </div>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {plan.expectedActions.map((a) => (
              <span key={a} className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10.5px] text-ink-muted">{a}</span>
            ))}
          </div>
        </DrawerSection>
      )}

      <DrawerSection title={`Agents mobilisés · ${n}`} icon="Users">
        <div className="flex flex-col gap-1.5">
          {run.workStates.map((w, i) => {
            const agent = getAgent(w.agentId);
            const isDone = visual === "ready" || i < done;
            const isAnti = agent.id === "anti-betise";
            return (
              <div key={w.agentId} className="flex items-center gap-2.5 rounded-xl border border-line bg-white/50 p-2.5">
                <AgentAvatar agent={agent} size={28} state={isAnti && (visual === "verifying" || visual === "ready") ? "blocked" : isDone ? "done" : i === done ? "active" : "idle"} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold text-ink">{agent.name}</p>
                  <p className="truncate text-[11px] text-ink-muted">{w.status}</p>
                </div>
                <span className={cn("h-1.5 w-1.5 rounded-full", isDone ? "bg-emerald-500" : i === done ? "bg-brand-500" : "bg-slate-300")} />
              </div>
            );
          })}
        </div>
      </DrawerSection>

      <DrawerSection title="Données consultées" icon="Plug">
        <div className="grid grid-cols-2 gap-2">
          {run.sources.map((s) => (
            <div key={s.id} className="flex items-center gap-2 rounded-xl border border-line bg-white/50 p-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100"><Icon name={s.icon} className="h-3.5 w-3.5 text-ink-soft" /></div>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[11.5px] font-semibold text-ink">{s.label}</p>
                <p className="truncate text-[10px] text-ink-faint">{s.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </DrawerSection>

      <DrawerSection title={`Actions en préparation · ${run.result.proposedActions.length}`} icon="ListChecks">
        <div className="flex flex-col gap-1.5">
          {run.result.proposedActions.map((a, i) => (
            <div key={i} className="flex items-center gap-2.5 rounded-xl border border-line bg-white/50 px-3 py-2 text-[12.5px] text-ink-soft">
              <Icon name="Circle" className="h-2.5 w-2.5 shrink-0 text-brand-400" /> {a}
            </div>
          ))}
        </div>
      </DrawerSection>

      {blocks.length > 0 && (
        <DrawerSection title="Risques détectés" icon="ShieldCheck">
          <div className="flex flex-col gap-2">
            {blocks.map((b) => (
              <AntiBetiseBanner key={b.id} variant="blocked" message={b.text} />
            ))}
          </div>
        </DrawerSection>
      )}

      <DrawerSection title="Prochaine étape" icon="ArrowRight">
        <div className="flex items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50/50 p-3 text-[12.5px] leading-snug text-brand-800">
          <Icon name="Sparkles" className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
          {nextStep}
        </div>
      </DrawerSection>
    </Drawer>
  );
}

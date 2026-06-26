import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { useLaunch } from "@/lib/hooks";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SectionHeader, StatusPill, VerifiedBadge } from "@/components/ui/primitives";
import { AgentOrbit } from "@/components/mission/AgentOrbit";
import { AgentWorkGrid } from "@/components/mission/AgentWorkGrid";
import { AgentConversation } from "@/components/mission/AgentConversation";
import { Timeline } from "@/components/mission/Timeline";
import { SimulationPanel } from "@/components/mission/SimulationPanel";
import { MissionResultView } from "@/components/mission/MissionResult";
import { getAgent } from "@/lib/agents";
import { MISSION_STATUS } from "@/lib/utils";

export function Workspace() {
  const navigate = useNavigate();
  const openLaunch = useLaunch();
  const run = useAppStore((s) => s.run);
  const phase = useAppStore((s) => s.phase);
  const progress = useAppStore((s) => s.progress);
  const revealed = useAppStore((s) => s.revealed);
  const paused = useAppStore((s) => s.paused);
  const togglePause = useAppStore((s) => s.togglePause);
  const stop = useAppStore((s) => s.stop);
  const finishNow = useAppStore((s) => s.finishNow);
  const pushToast = useAppStore((s) => s.pushToast);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase === "done") {
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 200);
    }
  }, [phase]);

  if (!run) return <EmptyWorkspace onLaunch={openLaunch} />;

  const status = MISSION_STATUS[run.status];
  const blocks = run.conversation.slice(0, revealed).filter((m) => m.kind === "block");

  return (
    <div className="flex flex-col gap-5">
      {/* En-tête mission */}
      <GlassCard className="p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-2 flex items-center gap-2">
              <StatusPill label={status.label} theme={status.theme} dot={status.dot} />
              <span className="text-[12px] text-ink-faint">Démarrée à {run.startedAt}</span>
            </div>
            <h1 className="text-[22px] font-semibold tracking-tight text-ink">Mission : {run.title}</h1>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">{run.subtext}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" icon={paused ? "Play" : "Pause"} onClick={togglePause} disabled={phase === "done"}>
              {paused ? "Reprendre" : "Mettre en pause"}
            </Button>
            <Button
              variant="secondary"
              icon="MessageCircle"
              onClick={() => pushToast({ title: "Détails demandés", detail: "Le Chef de Room va approfondir l'analyse.", tone: "info" })}
            >
              Plus de détails
            </Button>
            {phase !== "done" ? (
              <Button variant="primary" icon="ArrowRight" onClick={finishNow}>
                Voir les actions prêtes
              </Button>
            ) : (
              <Button variant="primary" icon="ShieldCheck" onClick={() => navigate("/validation")}>
                Ouvrir le centre de validation
              </Button>
            )}
            <Button variant="ghost" icon="Square" onClick={() => { stop(); navigate("/"); }}>
              Arrêter
            </Button>
          </div>
        </div>
      </GlassCard>

      {/* Animation principale */}
      <GlassCard className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#e9ebf3] px-5 py-3.5">
          <h2 className="flex items-center gap-2 text-[14px] font-semibold text-ink">
            <span className="relative flex h-2 w-2">
              {phase === "working" && <span className="absolute h-2 w-2 animate-ping rounded-full bg-brand-400 opacity-70" />}
              <span className="h-2 w-2 rounded-full bg-brand-500" />
            </span>
            Votre équipe IA travaille
          </h2>
          <span className="tabular text-[13px] font-semibold text-brand-600">{progress}%</span>
        </div>
        <div className="grid-faint px-4 py-6">
          <AgentOrbit run={run} progress={progress} phase={phase} />
        </div>
        {/* barre de progression non linéaire */}
        <div className="px-5 pb-4">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </div>
      </GlassCard>

      {/* Agents actifs */}
      <GlassCard className="p-5">
        <SectionHeader title="Agents actifs" subtitle="Statut, source consultée et dernière action de chaque agent." icon="Users" className="mb-4" />
        <AgentWorkGrid run={run} progress={progress} phase={phase} />
      </GlassCard>

      {/* Conversation + détails */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <GlassCard className="p-5 lg:col-span-7">
          <SectionHeader title="Conversation de l'équipe" subtitle="Les agents coordonnent le travail en direct." icon="MessageCircle" className="mb-4" />
          <AgentConversation run={run} revealed={revealed} working={phase === "working" && !paused} />
        </GlassCard>

        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Sources */}
          <GlassCard className="p-5">
            <SectionHeader title="Sources consultées" icon="Plug" className="mb-3" />
            <div className="grid grid-cols-2 gap-2.5">
              {run.sources.map((s) => (
                <div key={s.id} className="flex items-center gap-2.5 rounded-xl border border-[#e7e9f2] bg-white/60 p-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                    <Icon name={s.icon} className="h-4 w-4 text-ink-soft" />
                  </div>
                  <div className="min-w-0 leading-tight">
                    <p className="truncate text-[12.5px] font-semibold text-ink">{s.label}</p>
                    <p className="truncate text-[11px] text-ink-faint">{s.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Risques détectés */}
          <GlassCard className="p-5">
            <SectionHeader title="Risques & blocages" icon="ShieldCheck" className="mb-3" />
            {blocks.length === 0 ? (
              <p className="text-[13px] text-ink-muted">Aucun risque détecté pour l'instant. L'Agent Anti-Bêtise surveille la cohérence produit, prix et variante.</p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {blocks.map((b) => (
                  <div key={b.id} className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-[12.5px] leading-snug text-amber-800">
                    <span className="font-semibold">{getAgent(b.agentId).name} : </span>
                    {b.text}
                  </div>
                ))}
                <VerifiedBadge className="mt-1" />
              </div>
            )}
          </GlassCard>

          {/* Détails du travail */}
          <GlassCard className="p-5">
            <SectionHeader title="Détails du travail" icon="History" className="mb-3" />
            <Timeline items={run.timeline} />
          </GlassCard>
        </div>
      </div>

      {/* Simulation + résultat (à la fin) */}
      {phase === "done" && (
        <div ref={resultRef} className="flex flex-col gap-5 scroll-mt-24">
          <SimulationPanel
            simulation={run.simulation}
            onValidate={() => { pushToast({ title: "Simulation validée", detail: "Les actions sont envoyées au centre de validation.", tone: "success" }); navigate("/validation"); }}
            onCancel={() => pushToast({ title: "Simulation annulée", tone: "warn" })}
          />
          <MissionResultView result={run.result} title={run.title} />
        </div>
      )}
    </div>
  );
}

function EmptyWorkspace({ onLaunch }: { onLaunch: () => void }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-ring"
      >
        <Icon name="Radar" className="h-11 w-11 text-white" />
        <span className="absolute -inset-2 -z-10 animate-pulse-soft rounded-[2rem] bg-brand-200/50 blur-xl" />
      </motion.div>
      <h1 className="text-[22px] font-semibold tracking-tight text-ink">Aucune mission en cours</h1>
      <p className="mt-2 max-w-md text-[14px] leading-relaxed text-ink-muted">
        Lancez une tâche depuis le dashboard et suivez ici le travail de votre équipe IA, agent par agent, avec l'animation en direct.
      </p>
      <div className="mt-6 flex gap-2.5">
        <Button variant="primary" size="lg" icon="Sparkles" onClick={onLaunch}>
          Lancer une tâche
        </Button>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAppStore, missionVisual } from "@/store/useAppStore";
import { useLaunch } from "@/lib/hooks";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SectionHeader, AntiBetiseBanner, AntiBetiseTag, SegmentedControl } from "@/components/ui/primitives";
import { AgentOrbit } from "@/components/mission/AgentOrbit";
import { MissionPipeline } from "@/components/mission/MissionPipeline";
import { AgentWorkGrid } from "@/components/mission/AgentWorkGrid";
import { AgentConversation, type ConvFilter } from "@/components/mission/AgentConversation";
import { AgentPanel } from "@/components/mission/AgentPanel";
import { MissionPanel } from "@/components/mission/MissionPanel";
import { Timeline } from "@/components/mission/Timeline";
import { SimulationPanel } from "@/components/mission/SimulationPanel";
import { MissionResultView } from "@/components/mission/MissionResult";
import { cn } from "@/lib/utils";

const VISUAL_LABEL: Record<string, { label: string; cls: string; dot: string }> = {
  idle: { label: "En attente", cls: "text-ink-muted bg-slate-100", dot: "bg-slate-400" },
  paused: { label: "En pause", cls: "text-amber-700 bg-amber-50", dot: "bg-amber-500" },
  working: { label: "En cours", cls: "text-brand-700 bg-brand-50", dot: "bg-brand-500" },
  verifying: { label: "Vérification", cls: "text-amber-700 bg-amber-50", dot: "bg-amber-500" },
  ready: { label: "Actions prêtes", cls: "text-emerald-700 bg-emerald-50", dot: "bg-emerald-500" },
};

export function Workspace() {
  const navigate = useNavigate();
  const openLaunch = useLaunch();
  const run = useAppStore((s) => s.run);
  const plan = useAppStore((s) => s.plan);
  const phase = useAppStore((s) => s.phase);
  const progress = useAppStore((s) => s.progress);
  const revealed = useAppStore((s) => s.revealed);
  const paused = useAppStore((s) => s.paused);
  const togglePause = useAppStore((s) => s.togglePause);
  const stop = useAppStore((s) => s.stop);
  const finishNow = useAppStore((s) => s.finishNow);
  const pushToast = useAppStore((s) => s.pushToast);

  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [missionPanel, setMissionPanel] = useState(false);
  const [convFilter, setConvFilter] = useState<ConvFilter>("tous");
  const [stopConfirm, setStopConfirm] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const visual = run ? missionVisual(phase, progress, paused) : "idle";

  useEffect(() => {
    if (phase === "done") setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 250);
  }, [phase]);

  const revealedMsgs = useMemo(() => (run ? run.conversation.slice(0, revealed) : []), [run, revealed]);
  const blocks = revealedMsgs.filter((m) => m.kind === "block");

  if (!run) return <EmptyWorkspace onLaunch={openLaunch} />;

  const v = VISUAL_LABEL[visual];
  const convCounts = {
    tous: revealedMsgs.length,
    decisions: revealedMsgs.filter((m) => ["recommend", "validate", "coordinate"].includes(m.kind)).length,
    blocages: revealedMsgs.filter((m) => m.kind === "block").length,
    preuves: revealedMsgs.filter((m) => !!m.source || m.kind === "recommend").length,
  };

  return (
    <div className="flex flex-col gap-5">
      {/* En-tête mission */}
      <GlassCard className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-2 flex items-center gap-2">
              <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold", v.cls)}>
                <span className="relative flex h-1.5 w-1.5">
                  {(visual === "working" || visual === "verifying") && <span className={cn("absolute h-1.5 w-1.5 animate-ping rounded-full opacity-70", v.dot)} />}
                  <span className={cn("h-1.5 w-1.5 rounded-full", v.dot)} />
                </span>
                {v.label}
              </span>
              <span className="text-[12px] text-ink-faint">Démarrée à {run.startedAt}</span>
            </div>
            <h1 className="text-[22px] font-semibold tracking-tight text-ink">Mission : {run.title}</h1>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">{run.subtext}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" icon={paused ? "Play" : "Pause"} onClick={togglePause} disabled={phase === "done"}>
              {paused ? "Reprendre" : "Mettre en pause"}
            </Button>
            <Button variant="secondary" icon="Eye" onClick={() => setMissionPanel(true)}>Plus de détails</Button>
            {phase !== "done" ? (
              <Button variant="primary" icon="ArrowRight" onClick={finishNow}>Voir les actions prêtes</Button>
            ) : (
              <Button variant="primary" icon="ShieldCheck" onClick={() => navigate("/validation?filter=pretes")}>Centre de validation</Button>
            )}
            <Button variant="ghost" icon="Square" onClick={() => setStopConfirm(true)} aria-label="Arrêter" />
          </div>
        </div>
      </GlassCard>

      {/* Pipeline de mission */}
      <GlassCard variant="surface" className="px-4 py-3.5">
        <MissionPipeline progress={progress} visual={visual} plan={plan} />
      </GlassCard>

      {/* Animation principale */}
      <GlassCard variant="glass-strong" className="overflow-hidden" glow={visual === "verifying" ? "amber" : visual === "ready" ? "emerald" : "brand"}>
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="flex items-center gap-2 text-[14px] font-semibold text-ink">
            <span className="relative flex h-2 w-2">
              {(visual === "working" || visual === "verifying") && <span className={cn("absolute h-2 w-2 animate-ping rounded-full opacity-70", v.dot)} />}
              <span className={cn("h-2 w-2 rounded-full", v.dot)} />
            </span>
            Votre équipe IA travaille
          </h2>
          <span className="tabular text-[13px] font-semibold text-brand-600">{progress}%</span>
        </div>
        <div className="grid-faint px-4 py-6">
          <AgentOrbit run={run} progress={progress} visual={visual} />
        </div>
        <div className="px-5 pb-4">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
            <motion.div
              className={cn("h-full rounded-full", visual === "ready" ? "bg-emerald-500" : visual === "verifying" ? "bg-amber-500" : "bg-gradient-to-r from-brand-400 to-brand-600")}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </div>
      </GlassCard>

      {/* Agents actifs */}
      <GlassCard className="p-5">
        <SectionHeader title="Agents actifs" subtitle="Cliquez sur un agent pour voir ses accès, décisions et messages." icon="Users" className="mb-4" />
        <AgentWorkGrid run={run} progress={progress} visual={visual} onSelect={setSelectedAgent} />
      </GlassCard>

      {/* Conversation + détails */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <GlassCard className="flex flex-col p-5 lg:col-span-7">
          <SectionHeader
            title="Conversation de l'équipe"
            subtitle="Chaque message sert à comprendre une décision."
            icon="MessageCircle"
            className="mb-3"
          />
          <SegmentedControl
            className="mb-4 self-start"
            size="sm"
            value={convFilter}
            onChange={(id) => setConvFilter(id as ConvFilter)}
            options={[
              { id: "tous", label: "Tous", count: convCounts.tous },
              { id: "decisions", label: "Décisions", count: convCounts.decisions },
              { id: "blocages", label: "Blocages", count: convCounts.blocages },
              { id: "preuves", label: "Preuves", count: convCounts.preuves },
            ]}
          />
          <AgentConversation
            run={run}
            revealed={revealed}
            working={phase === "working" && !paused}
            filter={convFilter}
            onTransform={(m) => { pushToast({ title: "Transformée en action", detail: "Ajoutée au centre de validation.", tone: "info" }); navigate("/validation"); void m; }}
          />
          <div className="mt-3 flex flex-wrap gap-2 border-t border-line-soft pt-3">
            <Button variant="secondary" size="sm" icon="MessageCircle" onClick={() => pushToast({ title: "Détails demandés", detail: "Le Chef de Room approfondit l'analyse.", tone: "info" })}>
              Demander plus de détails
            </Button>
            <Button variant="ghost" size="sm" icon="Wand2" onClick={() => navigate("/validation")}>Transformer en actions</Button>
          </div>
        </GlassCard>

        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Sources */}
          <GlassCard variant="surface" className="p-5">
            <SectionHeader title="Sources consultées" icon="Plug" className="mb-3" />
            <div className="grid grid-cols-2 gap-2.5">
              {run.sources.map((s) => (
                <div key={s.id} className="flex items-center gap-2.5 rounded-xl border border-line bg-white/60 p-2.5">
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

          {/* Risques & blocages */}
          <GlassCard className="p-5" accent={blocks.length ? "amber" : undefined}>
            <SectionHeader title="Risques & blocages" icon="ShieldCheck" className="mb-3" />
            {blocks.length === 0 ? (
              <p className="text-[13px] text-ink-muted">Aucun risque détecté pour l'instant. L'Agent Anti-Bêtise surveille la cohérence produit, prix et variante.</p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {blocks.map((b) => (
                  <AntiBetiseBanner key={b.id} variant="blocked" message={b.text} />
                ))}
                <AntiBetiseTag variant="verified" className="mt-0.5" />
              </div>
            )}
          </GlassCard>

          {/* Détails du travail */}
          <GlassCard variant="surface" className="p-5">
            <SectionHeader title="Détails du travail" icon="History" className="mb-3" />
            <Timeline items={run.timeline} />
          </GlassCard>
        </div>
      </div>

      {/* Simulation + résultat */}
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

      {/* Drawers */}
      <AgentPanel agentId={selectedAgent} run={run} onClose={() => setSelectedAgent(null)} />
      <MissionPanel open={missionPanel} run={run} progress={progress} visual={visual} onClose={() => setMissionPanel(false)} />

      {/* Confirmation d'arrêt */}
      <AnimatePresence>
        {stopConfirm && (
          <motion.div className="fixed inset-0 z-[80] flex items-center justify-center px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink/25 backdrop-blur-sm" onClick={() => setStopConfirm(false)} />
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 340, damping: 30 }}
              className="glass-strong relative z-10 w-full max-w-md rounded-3xl p-6"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
                <Icon name="Square" className="h-6 w-6" />
              </div>
              <h3 className="text-[17px] font-semibold tracking-tight text-ink">Arrêter la mission ?</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
                Le travail en cours sera abandonné. Les actions déjà préparées et validées restent dans le centre de validation.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setStopConfirm(false)}>Continuer la mission</Button>
                <Button variant="danger" icon="Square" onClick={() => { stop(); setStopConfirm(false); navigate("/"); }}>Arrêter</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
        Lancez une tâche et suivez ici le travail de votre équipe IA, agent par agent, avec l'animation en direct, les sources consultées et les décisions prises.
      </p>
      <div className="mt-6">
        <Button variant="primary" size="lg" icon="Sparkles" onClick={onLaunch}>Lancer une tâche</Button>
      </div>
    </div>
  );
}

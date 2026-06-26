import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ScoreRing, MiniRing } from "@/components/ui/ScoreRing";
import { SectionHeader, RiskBadge, ConfidenceMeter, VerifiedBadge } from "@/components/ui/primitives";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { Timeline } from "@/components/mission/Timeline";
import { DAILY_BRIEF, SHOP_SCORE, ACTIVITY, SHOP } from "@/lib/data";
import { MISSION_TEMPLATES_BY_ID, SUGGESTIONS } from "@/lib/missions";
import { getAgent } from "@/lib/agents";
import { useAppStore, agentsDone } from "@/store/useAppStore";
import { cn, TONE_THEME, ACTION_STATUS, accent } from "@/lib/utils";

export function Dashboard() {
  const navigate = useNavigate();
  const launch = useAppStore((s) => s.launch);
  const run = useAppStore((s) => s.run);
  const approvals = useAppStore((s) => s.approvals);
  const [value, setValue] = useState("");
  const [template, setTemplate] = useState<string | undefined>();

  const suggestions = SUGGESTIONS.map((id) => MISSION_TEMPLATES_BY_ID[id]).filter(Boolean);
  const topActions = approvals.filter((a) => a.status !== "valide" && a.status !== "refuse").slice(0, 3);
  const pendingCount = approvals.filter((a) => ["a-valider", "simulation-prete", "bloque"].includes(a.status)).length;

  function start() {
    launch({ templateId: template, prompt: value || undefined });
    navigate("/workspace");
  }

  function pickSuggestion(id: string) {
    const t = MISSION_TEMPLATES_BY_ID[id];
    setValue(t.prompt);
    setTemplate(id);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* En-tête */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <p className="mb-1 flex items-center gap-2 text-[13px] font-medium text-brand-600">
            <span className="flex h-2 w-2"><span className="h-2 w-2 rounded-full bg-emerald-500" /></span>
            Équipe IA disponible · {SHOP.name}
          </p>
          <h1 className="text-[28px] font-semibold tracking-tight text-ink md:text-[32px]">
            Bonjour, votre équipe IA est prête.
          </h1>
          <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-ink-muted">
            Lancez une mission, suivez le travail des agents et validez les actions avant qu'elles touchent votre boutique.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" icon="ShieldCheck" onClick={() => navigate("/validation")}>
            Actions à valider
            {pendingCount > 0 && <span className="ml-0.5 rounded-full bg-amber-100 px-1.5 text-[11px] font-semibold text-amber-700">{pendingCount}</span>}
          </Button>
          <Button variant="secondary" icon="Calendar" onClick={() => navigate("/missions")}>Planifier</Button>
          <Button variant="secondary" icon="BrainCircuit" onClick={() => navigate("/memory")}>Mémoire boutique</Button>
        </div>
      </motion.div>

      {/* Mission active */}
      {run && <ActiveMissionBanner />}

      {/* Lancer une tâche + score */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <GlassCard className="relative overflow-hidden p-5 lg:col-span-2">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-200/30 blur-3xl" />
          <SectionHeader
            title="Que doit faire votre équipe IA ?"
            subtitle="Décrivez une tâche ou choisissez une mission. Le Chef de Room compose l'équipe adaptée."
            icon="Sparkles"
          />
          <div className="relative mt-4">
            <textarea
              value={value}
              onChange={(e) => { setValue(e.target.value); setTemplate(undefined); }}
              rows={2}
              placeholder="Exemple : analyse les commandes du jour, compare les fournisseurs et prépare les messages WhatsApp."
              className="w-full resize-none rounded-2xl border border-[#e3e6f0] bg-white/70 px-4 py-3.5 text-[14px] text-ink shadow-glass-sm outline-none transition placeholder:text-ink-faint focus:border-brand-300 focus:ring-4 focus:ring-brand-100"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="hidden items-center gap-1.5 text-[12px] text-ink-faint sm:flex">
                <Icon name="ShieldCheck" className="h-3.5 w-3.5 text-amber-500" />
                Rien n'est appliqué sans votre validation.
              </span>
              <Button variant="primary" icon="ArrowRight" onClick={start} disabled={!value.trim()}>
                Démarrer le travail
              </Button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {suggestions.map((s) => {
              const a = accent(s.accent);
              const active = template === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => pickSuggestion(s.id)}
                  className={cn(
                    "group inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition",
                    active ? "border-brand-300 bg-brand-50 text-brand-700" : "border-[#e6e8f1] bg-white/60 text-ink-soft hover:border-[#d6dae8] hover:bg-white",
                  )}
                >
                  <Icon name={s.icon} className={cn("h-3.5 w-3.5", active ? "text-brand-600" : a.text)} />
                  {s.title}
                </button>
              );
            })}
          </div>
        </GlassCard>

        {/* Score */}
        <GlassCard className="flex flex-col items-center justify-center p-5 text-center">
          <ScoreRing score={SHOP_SCORE.overall} size={140} />
          <p className="mt-3 text-[14px] font-semibold text-ink">{SHOP_SCORE.label}</p>
          <p className="mt-0.5 text-[12.5px] text-ink-muted">6 dimensions analysées en continu par vos agents.</p>
          <Button variant="ghost" size="sm" icon="ArrowRight" className="mt-3" onClick={() => navigate("/missions")}>
            Lancer un audit complet
          </Button>
        </GlassCard>
      </div>

      {/* Brief du jour */}
      <GlassCard className="p-5">
        <SectionHeader
          title="Brief du jour"
          subtitle="Ce que vos agents ont détecté ce matin sur la boutique."
          icon="Gauge"
          action={<Button variant="ghost" size="sm" icon="ArrowRight" onClick={() => navigate("/missions")}>Tout traiter</Button>}
          className="mb-4"
        />
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {DAILY_BRIEF.map((item, i) => {
            const tone = TONE_THEME[item.tone];
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="group flex items-start gap-3 rounded-2xl border border-[#e7e9f2] bg-white/60 p-3.5 transition hover:bg-white"
              >
                <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", tone.bg)}>
                  <Icon name={item.icon} className={cn("h-5 w-5", tone.text)} />
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold leading-tight text-ink">
                    <span className="tabular">{item.count}</span> <span className="text-[13.5px] font-medium text-ink-soft">{item.label}</span>
                  </p>
                  <p className="mt-1 text-[12px] leading-snug text-ink-muted">{item.detail}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </GlassCard>

      {/* Détail du score */}
      <GlassCard className="p-5">
        <SectionHeader title="Score boutique en détail" subtitle="Chaque score s'accompagne d'une explication concrète, pas d'une note décorative." icon="TrendingUp" className="mb-4" />
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {SHOP_SCORE.subscores.map((s) => (
            <div key={s.key} className="flex items-start gap-3.5 rounded-2xl border border-[#e7e9f2] bg-white/60 p-3.5">
              <MiniRing score={s.score} size={50} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-[13.5px] font-semibold text-ink">{s.label}</p>
                  <span className="tabular text-[12px] font-medium text-ink-faint">{s.score}/100</span>
                </div>
                <p className="mt-1 text-[12px] leading-snug text-ink-muted">{s.explanation}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Actions à valider + activité */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <GlassCard className="p-5 lg:col-span-2">
          <SectionHeader
            title="Actions à valider"
            subtitle="Préparées par les agents, vérifiées par l'Agent Anti-Bêtise."
            icon="ShieldCheck"
            action={<Button variant="ghost" size="sm" icon="ArrowRight" onClick={() => navigate("/validation")}>Voir toutes les validations</Button>}
            className="mb-4"
          />
          <div className="flex flex-col gap-2.5">
            {topActions.map((a) => {
              const st = ACTION_STATUS[a.status];
              const agent = getAgent(a.agentId);
              return (
                <button
                  key={a.id}
                  onClick={() => navigate("/validation")}
                  className="group flex items-center gap-4 rounded-2xl border border-[#e7e9f2] bg-white/60 p-3.5 text-left transition hover:border-[#d6dae8] hover:bg-white"
                >
                  <AgentAvatar agent={agent} size={40} state={a.status === "bloque" ? "blocked" : "idle"} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold text-ink">{a.title}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <RiskBadge risk={a.risk} className="scale-90" />
                      <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium", st.theme)}>
                        <span className={cn("h-1.5 w-1.5 rounded-full", st.dot)} />{st.label}
                      </span>
                    </div>
                  </div>
                  <div className="hidden w-28 shrink-0 sm:block">
                    <p className="mb-1 text-[10.5px] font-medium uppercase tracking-wide text-ink-faint">Confiance</p>
                    <ConfidenceMeter value={a.confidence} />
                  </div>
                  <Icon name="ChevronRight" className="h-4 w-4 shrink-0 text-ink-faint transition group-hover:translate-x-0.5" />
                </button>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <SectionHeader title="Activité récente" icon="History" className="mb-4" />
          <Timeline items={ACTIVITY.map((a) => ({ ...a, kind: a.type }))} />
          <div className="mt-3 border-t border-[#eef0f6] pt-3">
            <VerifiedBadge />
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

function ActiveMissionBanner() {
  const navigate = useNavigate();
  const run = useAppStore((s) => s.run)!;
  const phase = useAppStore((s) => s.phase);
  const progress = useAppStore((s) => s.progress);
  const done = agentsDone(run, progress);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <GlassCard strong className="relative overflow-hidden p-5">
        <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-brand-300/20 blur-3xl" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            {/* pile d'avatars */}
            <div className="flex -space-x-2.5">
              {run.workStates.slice(0, 5).map((w, i) => (
                <AgentAvatar
                  key={w.agentId}
                  agent={getAgent(w.agentId)}
                  size={38}
                  state={phase === "done" ? "done" : i < done ? "done" : i === done ? "active" : "idle"}
                />
              ))}
            </div>
            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  {phase === "working" && <span className="absolute h-2 w-2 animate-ping rounded-full bg-brand-400 opacity-70" />}
                  <span className={cn("h-2 w-2 rounded-full", phase === "done" ? "bg-emerald-500" : "bg-brand-500")} />
                </span>
                <span className="text-[12px] font-medium text-brand-600">
                  {phase === "done" ? "Actions prêtes" : "Mission en cours"}
                </span>
              </div>
              <p className="text-[16px] font-semibold text-ink">{run.title}</p>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Les agents travaillent sur Shopify, Google Sheets et les fournisseurs.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden w-40 sm:block">
              <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-ink-faint">
                <span>Progression</span><span className="tabular text-brand-600">{progress}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-200/70">
                <motion.div className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600" animate={{ width: `${progress}%` }} transition={{ duration: 1 }} />
              </div>
            </div>
            <Button variant="primary" icon="ArrowRight" onClick={() => navigate("/workspace")}>
              Ouvrir le détail du travail
            </Button>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ScoreRing, MiniRing } from "@/components/ui/ScoreRing";
import { Drawer, DrawerSection } from "@/components/ui/Drawer";
import { SectionHeader, ConfidenceMeter, AntiBetiseTag, TrendBadge, RiskBadge, Pill } from "@/components/ui/primitives";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { Timeline } from "@/components/mission/Timeline";
import { DAILY_BRIEF, SHOP_SCORE, SHOP } from "@/lib/data";
import { MISSION_TEMPLATES_BY_ID, SUGGESTIONS } from "@/lib/missions";
import { getAgent } from "@/lib/agents";
import { useAppStore, agentsDone, missionVisual, type MissionVisual } from "@/store/useAppStore";
import { cn, TONE_THEME, ACTION_STATUS, accent } from "@/lib/utils";
import type { SubScore } from "@/lib/types";

const VISUAL_LABEL: Record<MissionVisual, { label: string; cls: string; dot: string }> = {
  idle: { label: "En attente", cls: "text-ink-muted bg-slate-100", dot: "bg-slate-400" },
  paused: { label: "En pause", cls: "text-amber-700 bg-amber-50", dot: "bg-amber-500" },
  working: { label: "En cours", cls: "text-brand-700 bg-brand-50", dot: "bg-brand-500" },
  verifying: { label: "Vérification", cls: "text-amber-700 bg-amber-50", dot: "bg-amber-500" },
  ready: { label: "Actions prêtes", cls: "text-emerald-700 bg-emerald-50", dot: "bg-emerald-500" },
};

export function Dashboard() {
  const navigate = useNavigate();
  const launch = useAppStore((s) => s.launch);
  const run = useAppStore((s) => s.run);
  const approvals = useAppStore((s) => s.approvals);
  const activity = useAppStore((s) => s.activity);
  const [value, setValue] = useState("");
  const [template, setTemplate] = useState<string | undefined>();
  const [scoreOpen, setScoreOpen] = useState<SubScore | null>(null);

  const suggestions = SUGGESTIONS.map((id) => MISSION_TEMPLATES_BY_ID[id]).filter(Boolean);
  const topActions = approvals.filter((a) => a.status !== "valide" && a.status !== "refuse").slice(0, 3);
  const pendingCount = approvals.filter((a) => ["a-valider", "simulation-prete", "bloque"].includes(a.status)).length;
  const recommended = MISSION_TEMPLATES_BY_ID["commandes"];

  function start() {
    launch({ templateId: template, prompt: value || undefined });
    navigate("/workspace");
  }
  function pickSuggestion(id: string) {
    setValue(MISSION_TEMPLATES_BY_ID[id].prompt);
    setTemplate(id);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* ── Cockpit header ───────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between"
      >
        <div className="min-w-0">
          <h1 className="text-[28px] font-semibold tracking-tight text-ink md:text-[32px]">Bonjour, votre équipe IA est prête.</h1>
          <p className="mt-1.5 max-w-2xl text-[14.5px] leading-relaxed text-ink-muted">
            {SHOP.name} est synchronisée. Les agents ont détecté <strong className="font-semibold text-ink-soft">{DAILY_BRIEF.length} priorités</strong> et <strong className="font-semibold text-ink-soft">{pendingCount} actions</strong> attendent votre validation.
          </p>
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <CockpitBadge icon="Store" label="Shopify connecté" tone="emerald" />
            <CockpitBadge icon="Sheet" label="Google Sheets synchronisé" tone="emerald" />
            <CockpitBadge icon="ShieldCheck" label={`${pendingCount} actions prêtes`} tone="amber" />
            <CockpitBadge icon="Clock" label={`Dernière analyse : ${SHOP_SCORE.lastScan}`} tone="slate" />
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button variant="secondary" icon="ShieldCheck" onClick={() => navigate("/validation")}>
            Actions à valider
            {pendingCount > 0 && <span className="ml-0.5 rounded-full bg-amber-100 px-1.5 text-[11px] font-semibold text-amber-700">{pendingCount}</span>}
          </Button>
          <Button variant="secondary" icon="Calendar" onClick={() => navigate("/missions")}>Planifier</Button>
        </div>
      </motion.div>

      {run && <ActiveMissionCard />}

      {/* ── Lancement + score ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <GlassCard className="relative overflow-hidden p-5 lg:col-span-2" glow="brand">
          <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-brand-200/30 blur-3xl" />
          <SectionHeader
            title="Que doit faire votre équipe IA ?"
            subtitle="Décrivez une tâche ou choisissez une mission. Le Chef de Room compose l'équipe adaptée."
            icon="Sparkles"
          />

          {/* Mission recommandée */}
          {recommended && (
            <button
              onClick={() => { launch({ templateId: recommended.id }); navigate("/workspace"); }}
              className="group mt-4 flex w-full items-center gap-3 rounded-2xl border border-brand-100 bg-gradient-to-r from-brand-50 to-white p-3 text-left transition hover:shadow-glass"
            >
              <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-glass-sm", accent(recommended.accent).grad)}>
                <Icon name={recommended.icon} className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-brand-600">
                  <Icon name="Sparkles" className="h-3 w-3" /> Recommandé par les agents
                </p>
                <p className="truncate text-[13.5px] font-semibold text-ink">{recommended.title}</p>
                <p className="truncate text-[12px] text-ink-muted">12 commandes non traitées détectées ce matin.</p>
              </div>
              <span className="flex shrink-0 items-center gap-1 rounded-lg bg-brand-500 px-2.5 py-1.5 text-[12.5px] font-medium text-white transition group-hover:bg-brand-600">
                Lancer <Icon name="ArrowRight" className="h-3.5 w-3.5" />
              </span>
            </button>
          )}

          <div className="relative mt-3">
            <textarea
              value={value}
              onChange={(e) => { setValue(e.target.value); setTemplate(undefined); }}
              rows={2}
              placeholder="Exemple : analyse les commandes du jour, compare les fournisseurs et prépare les messages WhatsApp."
              className="w-full resize-none rounded-2xl border border-line bg-white/70 px-4 py-3.5 text-[14px] text-ink shadow-glass-sm outline-none transition placeholder:text-ink-faint focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="hidden items-center gap-1.5 text-[12px] text-ink-faint sm:flex">
                <Icon name="ShieldCheck" className="h-3.5 w-3.5 text-amber-500" />
                Rien n'est appliqué sans votre validation.
              </span>
              <Button variant="primary" icon="ArrowRight" onClick={start} disabled={!value.trim()}>Démarrer le travail</Button>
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
                    "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition",
                    active ? "border-brand-300 bg-brand-50 text-brand-700" : "border-line bg-white/60 text-ink-soft hover:border-line-strong hover:bg-white",
                  )}
                >
                  <Icon name={s.icon} className={cn("h-3.5 w-3.5", active ? "text-brand-600" : a.text)} />
                  {s.title}
                </button>
              );
            })}
          </div>
        </GlassCard>

        {/* Score boutique */}
        <GlassCard className="flex flex-col p-5">
          <div className="flex flex-col items-center text-center">
            <ScoreRing score={SHOP_SCORE.overall} size={132} />
            <div className="mt-3 flex items-center gap-2">
              <p className="text-[14px] font-semibold text-ink">{SHOP_SCORE.label}</p>
              <TrendBadge delta={SHOP_SCORE.trend} />
            </div>
            <p className="mt-1.5 text-[12.5px] leading-snug text-ink-muted">
              +{SHOP_SCORE.trend} depuis hier. Le score baisse surtout à cause du <span className="font-medium text-ink-soft">SEO</span> et des <span className="font-medium text-ink-soft">variantes ambiguës</span>.
            </p>
          </div>
          <div className="mt-4 flex flex-col gap-1.5 border-t border-line-soft pt-3">
            {SHOP_SCORE.subscores.slice(0, 3).map((s) => (
              <ScoreRow key={s.key} sub={s} onClick={() => setScoreOpen(s)} />
            ))}
            <Button variant="ghost" size="sm" icon="ArrowRight" className="mt-1 self-start" onClick={() => setScoreOpen(SHOP_SCORE.subscores[2])}>
              Voir ce qui fait baisser le score
            </Button>
          </div>
        </GlassCard>
      </div>

      {/* ── Brief du jour ────────────────────────────────────────────────────── */}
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
                className="group flex items-start gap-3 rounded-2xl border border-line bg-white/50 p-3.5 transition hover:bg-white hover:shadow-glass-sm"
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

      {/* ── Actions à valider + activité ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <GlassCard className="p-5 lg:col-span-2">
          <SectionHeader
            title="Actions à valider"
            subtitle="Préparées par les agents, vérifiées par l'Agent Anti-Bêtise."
            icon="ShieldCheck"
            action={<Button variant="ghost" size="sm" icon="ArrowRight" onClick={() => navigate("/validation")}>Tout voir</Button>}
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
                  className="group flex items-center gap-4 rounded-2xl border border-line bg-white/50 p-3.5 text-left transition hover:border-line-strong hover:bg-white hover:shadow-glass-sm"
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

        <GlassCard variant="surface" className="p-5">
          <SectionHeader title="Activité récente" subtitle="En temps réel" icon="Activity" className="mb-4" />
          <Timeline items={activity.slice(0, 6).map((a) => ({ ...a, kind: a.type }))} />
          <div className="mt-3 border-t border-line-soft pt-3">
            <AntiBetiseTag variant="verified" />
          </div>
        </GlassCard>
      </div>

      <ScoreDrawer sub={scoreOpen} onClose={() => setScoreOpen(null)} onLaunch={(id) => { launch({ templateId: id }); navigate("/workspace"); }} />
    </div>
  );
}

function CockpitBadge({ icon, label, tone }: { icon: string; label: string; tone: "emerald" | "amber" | "slate" }) {
  const map = {
    emerald: "text-emerald-700 bg-emerald-50/80 ring-emerald-100",
    amber: "text-amber-700 bg-amber-50/80 ring-amber-100",
    slate: "text-ink-soft bg-white/70 ring-line",
  };
  const dot = { emerald: "bg-emerald-500", amber: "bg-amber-500", slate: "bg-slate-400" };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium ring-1", map[tone])}>
      {tone === "emerald" ? <span className={cn("h-1.5 w-1.5 rounded-full", dot[tone])} /> : <Icon name={icon} className="h-3.5 w-3.5" />}
      {label}
    </span>
  );
}

function ScoreRow({ sub, onClick }: { sub: SubScore; onClick: () => void }) {
  const color = sub.score >= 80 ? "text-emerald-600" : sub.score >= 65 ? "text-brand-600" : "text-amber-600";
  return (
    <button onClick={onClick} className="group flex items-center gap-2.5 rounded-lg px-1.5 py-1 text-left transition hover:bg-white">
      <span className="text-[12.5px] font-medium text-ink-soft">{sub.label}</span>
      <span className="h-1 flex-1 overflow-hidden rounded-full bg-slate-200/70">
        <span className={cn("block h-full rounded-full", sub.score >= 80 ? "bg-emerald-500" : sub.score >= 65 ? "bg-brand-500" : "bg-amber-500")} style={{ width: `${sub.score}%` }} />
      </span>
      <span className={cn("tabular text-[12px] font-semibold", color)}>{sub.score}</span>
      <TrendBadge delta={sub.trend} className="scale-90" />
      <Icon name="ChevronRight" className="h-3.5 w-3.5 text-ink-faint opacity-0 transition group-hover:opacity-100" />
    </button>
  );
}

function ScoreDrawer({ sub, onClose, onLaunch }: { sub: SubScore | null; onClose: () => void; onLaunch: (id: string) => void }) {
  const agent = sub ? getAgent(sub.agentId) : null;
  return (
    <Drawer
      open={!!sub}
      onClose={onClose}
      eyebrow="Score boutique"
      title={sub ? `${sub.label} · ${sub.score}/100` : ""}
      icon={sub?.icon}
      iconClassName={sub ? cn("bg-gradient-to-br", accent(agent!.accent).grad) : undefined}
      footer={
        sub && (
          <div className="flex gap-2">
            <Button variant="primary" icon="Sparkles" block onClick={() => { onLaunch("audit"); onClose(); }}>Lancer une mission pour corriger</Button>
          </div>
        )
      }
    >
      {sub && agent && (
        <>
          <div className="mb-5 flex items-center gap-4 rounded-2xl border border-line bg-white/50 p-4">
            <MiniRing score={sub.score} size={64} stroke={6} />
            <div>
              <div className="flex items-center gap-2">
                <p className="text-[15px] font-semibold text-ink">{sub.score}/100</p>
                <TrendBadge delta={sub.trend} suffix=" depuis hier" />
              </div>
              <p className="mt-1 text-[12.5px] leading-snug text-ink-muted">{sub.explanation}</p>
            </div>
          </div>

          <DrawerSection title="Ce qui fait baisser le score" icon="TrendingUp">
            <div className="flex flex-col gap-2">
              {sub.factors.map((f, i) => (
                <div key={i} className="flex items-start gap-2.5 rounded-xl border border-line bg-white/50 p-3 text-[13px] text-ink-soft">
                  <Icon name="AlertTriangle" className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  {f}
                </div>
              ))}
            </div>
          </DrawerSection>

          <DrawerSection title="Agent en charge" icon="Users">
            <div className="flex items-center gap-3 rounded-xl border border-line bg-white/50 p-3">
              <AgentAvatar agent={agent} size={38} />
              <div>
                <p className="text-[13.5px] font-semibold text-ink">{agent.name}</p>
                <p className="text-[12px] text-ink-muted">{agent.role}</p>
              </div>
            </div>
          </DrawerSection>

          <AntiBetiseTag variant="verified" />
        </>
      )}
    </Drawer>
  );
}

function ActiveMissionCard() {
  const navigate = useNavigate();
  const run = useAppStore((s) => s.run)!;
  const phase = useAppStore((s) => s.phase);
  const progress = useAppStore((s) => s.progress);
  const paused = useAppStore((s) => s.paused);
  const finishNow = useAppStore((s) => s.finishNow);
  const visual = missionVisual(phase, progress, paused);
  const v = VISUAL_LABEL[visual];
  const done = agentsDone(run, progress);
  const n = run.workStates.length;
  const lastAgent = getAgent(run.workStates[Math.min(done, n - 1)].agentId);
  const blocks = run.conversation.filter((m) => m.kind === "block").length;

  const subtitle =
    visual === "ready"
      ? `${n} agents ont préparé ${run.result.proposedActions.length} actions. ${blocks ? `${blocks * 1} restent bloquées par l'Agent Anti-Bêtise.` : ""}`.trim()
      : visual === "verifying"
        ? "L'Agent Anti-Bêtise vérifie la cohérence produit, prix et variante."
        : "Les agents analysent Shopify, Google Sheets et les fournisseurs.";

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <GlassCard variant="glass-strong" glow="brand" className="relative overflow-hidden p-5">
        <div className="pointer-events-none absolute -left-12 -top-12 h-44 w-44 rounded-full bg-brand-300/20 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex -space-x-2.5">
              {run.workStates.slice(0, 6).map((w, i) => (
                <AgentAvatar
                  key={w.agentId}
                  agent={getAgent(w.agentId)}
                  size={40}
                  state={visual === "ready" ? "done" : w.agentId === "anti-betise" && visual === "verifying" ? "blocked" : i < done ? "done" : i === done ? "active" : "idle"}
                />
              ))}
            </div>
            <div className="min-w-0">
              <div className="mb-1.5 flex items-center gap-2">
                <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold", v.cls)}>
                  <span className="relative flex h-1.5 w-1.5">
                    {(visual === "working" || visual === "verifying") && <span className={cn("absolute h-1.5 w-1.5 animate-ping rounded-full opacity-70", v.dot)} />}
                    <span className={cn("h-1.5 w-1.5 rounded-full", v.dot)} />
                  </span>
                  {v.label}
                </span>
                <span className="text-[12px] text-ink-faint">Mission en cours</span>
              </div>
              <p className="text-[17px] font-semibold tracking-tight text-ink">{run.title}</p>
              <p className="mt-0.5 max-w-xl text-[12.5px] leading-snug text-ink-muted">{subtitle}</p>
              <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-ink-faint">
                <Icon name="Activity" className="h-3.5 w-3.5 text-brand-400" />
                Dernier agent actif : <span className="font-medium text-ink-soft">{lastAgent.name}</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <div className="hidden w-40 sm:block">
              <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-ink-faint">
                <span>Progression</span>
                <span className="tabular text-brand-600">{visual === "ready" ? "Prêt" : `${progress}%`}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-200/70">
                <motion.div className={cn("h-full rounded-full", visual === "ready" ? "bg-emerald-500" : "bg-gradient-to-r from-brand-400 to-brand-600")} animate={{ width: `${progress}%` }} transition={{ duration: 1 }} />
              </div>
            </div>
            <div className="flex gap-2">
              {visual === "ready" ? (
                <Button variant="primary" icon="ShieldCheck" onClick={() => navigate("/validation?filter=pretes")}>Voir les actions prêtes</Button>
              ) : (
                <Button variant="primary" icon="ArrowRight" onClick={() => navigate("/workspace")}>Ouvrir le détail</Button>
              )}
              {visual !== "ready" && (
                <Button variant="secondary" icon="Square" onClick={finishNow} aria-label="Terminer" />
              )}
            </div>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}

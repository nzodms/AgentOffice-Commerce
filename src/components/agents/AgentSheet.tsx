import { Drawer, DrawerSection } from "@/components/ui/Drawer";
import { Icon } from "@/components/ui/Icon";
import { Pill, ConfidenceMeter, AntiBetiseTag } from "@/components/ui/primitives";
import { getAgent, AGENT_CATEGORIES } from "@/lib/agents";
import { getDefinition } from "@/lib/agents/definitions";
import { AGENT_OUTPUTS, AGENT_SCORECARDS, type AgentStructuredOutput } from "@/lib/agents/mockRuns";
import { getPrompt } from "@/lib/agents/prompts";
import { RISK_META } from "@/lib/agents/risk";
import type { AgentSkill } from "@/lib/agents/skills";
import { cn, accent } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// Fiche agent — le spécialiste complet : mission, scorecard, compétences,
// outils, règles de décision, escalade Anti-Bêtise, output structuré et prompt.
// ─────────────────────────────────────────────────────────────────────────────

const OUTPUT_STATUS: Record<AgentStructuredOutput["status"], { label: string; cls: string; dot: string }> = {
  completed: { label: "Terminé", cls: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100", dot: "bg-emerald-500" },
  blocked: { label: "Bloqué", cls: "bg-amber-50 text-amber-800 ring-1 ring-amber-200", dot: "bg-amber-500" },
  in_progress: { label: "En cours", cls: "bg-brand-50 text-brand-700 ring-1 ring-brand-100", dot: "bg-brand-500" },
};

export function AgentSheet({ agentId, onClose }: { agentId: string | null; onClose: () => void }) {
  const agent = agentId ? getAgent(agentId) : null;
  const definition = agentId ? getDefinition(agentId) : undefined;
  const output = agentId ? AGENT_OUTPUTS[agentId] : undefined;
  const scorecard = agentId ? AGENT_SCORECARDS[agentId] : undefined;
  const prompt = agentId ? getPrompt(agentId) : "";
  const isAnti = agentId === "anti-betise";

  const a = agent ? accent(agent.accent) : null;
  const category = agent ? AGENT_CATEGORIES.find((c) => c.key === agent.category) : undefined;
  const outputStatus = output ? OUTPUT_STATUS[output.status] : null;

  return (
    <Drawer
      open={!!agent}
      onClose={onClose}
      eyebrow={category ? `Agent · ${category.label}` : "Agent"}
      title={agent?.name ?? ""}
      subtitle={agent?.role}
      icon={agent?.icon}
      iconClassName={a ? cn("bg-gradient-to-br", a.grad) : undefined}
      width={540}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          {isAnti ? (
            <Pill className="bg-amber-50 text-amber-800 ring-1 ring-amber-200" dot="bg-amber-500">
              Agent de sécurité — jamais contourné
            </Pill>
          ) : (
            <AntiBetiseTag variant="verified" />
          )}
          {agent?.lastActivity && (
            <span className="inline-flex items-center gap-1.5 text-[11.5px] text-ink-faint">
              <Icon name="Clock" className="h-3.5 w-3.5" />
              Dernière activité · {agent.lastActivity}
            </span>
          )}
        </div>
      }
    >
      {agent && (
        <>
          {/* a. Mission */}
          {definition?.mission && (
            <DrawerSection title="Mission" icon="Compass">
              <div className="rounded-xl border border-line bg-white/60 p-3.5 text-[13px] leading-relaxed text-ink-soft">
                {definition.mission}
              </div>
            </DrawerSection>
          )}

          {/* b. Scorecard */}
          {scorecard && (
            <DrawerSection title="Scorecard" icon="Gauge">
              <div className="grid grid-cols-2 gap-2.5">
                <ScoreCell label="Fiabilité" value={scorecard.reliability} />
                <ScoreCell label="Vitesse" value={scorecard.speed} />
                <ScoreCell label="Qualité des preuves" value={scorecard.evidenceQuality} />
                <ScoreCell label="Confiance moyenne" value={scorecard.avgConfidence} />
              </div>
              <div className="mt-2.5 grid grid-cols-4 gap-2 rounded-xl border border-line bg-white/60 px-3 py-2.5">
                <CounterCell label="Préparées" value={scorecard.prepared} />
                <CounterCell label="Bloquées" value={scorecard.blocked} amber={scorecard.blocked > 0} />
                <CounterCell label="Révisions" value={scorecard.revisions} />
                <CounterCell label="Risques détectés" value={scorecard.risksDetected} />
              </div>
              <p className="mt-2.5 flex items-start gap-1.5 text-[11.5px] leading-snug text-ink-faint">
                <Icon name="Activity" className="mt-[1px] h-3.5 w-3.5 shrink-0" />
                <span>
                  <span className="font-semibold">Dernier fait marquant · </span>
                  {scorecard.lastHighlight}
                </span>
              </p>
            </DrawerSection>
          )}

          {/* c. Compétences */}
          {definition && definition.skills.length > 0 && (
            <DrawerSection title={`Compétences (${definition.skills.length})`} icon="Sparkles">
              <div className="flex flex-col gap-2">
                {definition.skills.map((s) => (
                  <SkillRow key={s.id} skill={s} />
                ))}
              </div>
            </DrawerSection>
          )}

          {/* d. Outils autorisés / interdits */}
          {definition && (
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <DrawerSection title="Outils autorisés" icon="Check">
                <ul className="flex flex-col gap-1.5">
                  {definition.allowedTools.map((tool) => (
                    <li key={tool} className="flex items-start gap-2 text-[12px] leading-snug text-ink-soft">
                      <Icon name="Check" className="mt-[1px] h-3.5 w-3.5 shrink-0 text-emerald-500" strokeWidth={2.5} />
                      {tool}
                    </li>
                  ))}
                </ul>
              </DrawerSection>
              <DrawerSection title="Outils interdits" icon="Lock">
                <ul className="flex flex-col gap-1.5">
                  {definition.forbiddenTools.map((tool) => (
                    <li key={tool} className="flex items-start gap-2 text-[12px] leading-snug text-ink-soft">
                      <Icon name="Lock" className="mt-[1px] h-3.5 w-3.5 shrink-0 text-rose-500" strokeWidth={2.25} />
                      {tool}
                    </li>
                  ))}
                </ul>
              </DrawerSection>
            </div>
          )}

          {/* e. Données utilisées */}
          {definition && definition.dataSources.length > 0 && (
            <DrawerSection title="Données utilisées" icon="Plug">
              <div className="flex flex-wrap gap-1.5">
                {definition.dataSources.map((source) => (
                  <span key={source} className="rounded-lg bg-slate-100 px-2 py-1 text-[11.5px] font-medium text-ink-soft">
                    {source}
                  </span>
                ))}
              </div>
            </DrawerSection>
          )}

          {/* f. Règles de décision */}
          {definition && definition.decisionRules.length > 0 && (
            <DrawerSection title="Règles de décision" icon="BrainCircuit">
              <ol className="flex flex-col gap-2">
                {definition.decisionRules.map((rule, i) => (
                  <li key={rule} className="flex items-start gap-2.5 text-[12.5px] leading-snug text-ink-soft">
                    <span className="tabular mt-[1px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10.5px] font-semibold text-brand-600">
                      {i + 1}
                    </span>
                    {rule}
                  </li>
                ))}
              </ol>
            </DrawerSection>
          )}

          {/* g. Quality checks */}
          {definition && definition.qualityChecks.length > 0 && (
            <DrawerSection title="Quality checks" icon="ListChecks">
              <ul className="flex flex-col gap-1.5">
                {definition.qualityChecks.map((check) => (
                  <li key={check} className="flex items-start gap-2 text-[12.5px] leading-snug text-ink-soft">
                    <Icon name="CheckCircle2" className="mt-[1px] h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    {check}
                  </li>
                ))}
              </ul>
            </DrawerSection>
          )}

          {/* h. Escalade Anti-Bêtise */}
          {definition && definition.escalationRules.length > 0 && (
            <DrawerSection
              title={isAnti ? "Règles de blocage obligatoires" : "Escalade vers l'Agent Anti-Bêtise"}
              icon="ShieldCheck"
            >
              <div className="flex flex-col gap-1.5">
                {definition.escalationRules.map((rule) => (
                  <div
                    key={rule}
                    className="flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50/60 px-2.5 py-2 text-[12px] leading-snug text-amber-800"
                  >
                    <Icon name="ShieldCheck" className="mt-[1px] h-3.5 w-3.5 shrink-0 text-amber-600" />
                    {rule}
                  </div>
                ))}
              </div>
            </DrawerSection>
          )}

          {/* i. Bonne décision / Erreur à éviter */}
          {definition && (
            <DrawerSection title="Bonne décision / Erreur à éviter" icon="GitCompare">
              <div className="flex flex-col gap-2.5">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
                  <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                    <Icon name="CheckCircle2" className="h-3.5 w-3.5" />
                    Bonne décision
                  </p>
                  <p className="text-[12.5px] leading-relaxed text-emerald-900">{definition.goodDecisionExample}</p>
                </div>
                <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3">
                  <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-rose-700">
                    <Icon name="X" className="h-3.5 w-3.5" strokeWidth={2.5} />
                    Erreur à éviter
                  </p>
                  <p className="text-[12.5px] leading-relaxed text-rose-900">{definition.mistakeToAvoid}</p>
                </div>
              </div>
            </DrawerSection>
          )}

          {/* j. Dernier output structuré */}
          {output && outputStatus && (
            <DrawerSection
              title="Dernier output structuré"
              icon="ScrollText"
              action={
                <Pill className={outputStatus.cls} dot={outputStatus.dot}>
                  {outputStatus.label}
                </Pill>
              }
            >
              <div className="rounded-xl border border-line bg-white/60 p-3.5">
                <p className="text-[13px] font-medium leading-snug text-ink">{output.humanMessage}</p>
                <div className="mt-2.5 flex items-center gap-2.5">
                  <span className="shrink-0 text-[11px] font-medium text-ink-faint">Confiance</span>
                  <ConfidenceMeter value={output.confidence} className="max-w-[190px] flex-1" />
                </div>
                {output.evidence.length > 0 && (
                  <ul className="mt-3 flex flex-col gap-1.5 border-t border-line-soft pt-3">
                    {output.evidence.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-[12px] leading-snug text-ink-soft">
                        <Icon name="Check" className="mt-[1px] h-3.5 w-3.5 shrink-0 text-emerald-500" strokeWidth={2.5} />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
                {output.blockedItems.length > 0 && (
                  <div className="mt-3 flex flex-col gap-1.5 border-t border-line-soft pt-3">
                    {output.blockedItems.map((item) => (
                      <p key={item} className="flex items-start gap-2 text-[12px] leading-snug text-amber-800">
                        <Icon name="Lock" className="mt-[1px] h-3.5 w-3.5 shrink-0 text-amber-600" />
                        {item}
                      </p>
                    ))}
                  </div>
                )}
                <details className="group mt-3 border-t border-line-soft pt-3">
                  <summary className="flex cursor-pointer select-none list-none items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-faint transition hover:text-ink-soft [&::-webkit-details-marker]:hidden">
                    <Icon name="ChevronRight" className="h-3.5 w-3.5 transition-transform duration-200 group-open:rotate-90" />
                    JSON brut de l'agent
                  </summary>
                  <pre className="mt-2 overflow-x-auto rounded-xl bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-ink-soft ring-1 ring-line">{JSON.stringify(output.raw, null, 2)}</pre>
                </details>
              </div>
            </DrawerSection>
          )}

          {/* k. Prompt système */}
          {prompt && (
            <DrawerSection title="Prompt système" icon="FileText">
              <details className="group rounded-xl border border-line bg-white/60">
                <summary className="flex cursor-pointer select-none list-none items-center justify-between gap-2 px-3.5 py-2.5 [&::-webkit-details-marker]:hidden">
                  <span className="text-[12.5px] font-medium text-ink-soft">Afficher le prompt complet</span>
                  <Icon name="ChevronDown" className="h-4 w-4 shrink-0 text-ink-faint transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <div className="border-t border-line-soft px-3.5 py-3">
                  <p className="text-[12px] leading-relaxed text-ink-soft">{prompt}</p>
                </div>
              </details>
              <p className="mt-2 flex items-start gap-1.5 text-[11.5px] leading-snug text-ink-faint">
                <Icon name="Sparkles" className="mt-[1px] h-3 w-3 shrink-0" />
                Assemblé avec la mémoire boutique et le format de sortie au branchement Claude / OpenAI.
              </p>
            </DrawerSection>
          )}
        </>
      )}
    </Drawer>
  );
}

// ── Cellule de score (jauge /100) ────────────────────────────────────────────
function ScoreCell({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-line bg-white/60 p-3">
      <div className="flex items-baseline justify-between gap-2">
        <p className="truncate text-[11.5px] font-medium text-ink-muted">{label}</p>
        <p className="tabular shrink-0 text-[12.5px] font-semibold text-ink">
          {value}
          <span className="font-normal text-ink-faint">/100</span>
        </p>
      </div>
      <ConfidenceMeter value={value} showLabel={false} className="mt-2" />
    </div>
  );
}

// ── Compteur compact ─────────────────────────────────────────────────────────
function CounterCell({ label, value, amber }: { label: string; value: number; amber?: boolean }) {
  return (
    <div className="text-center">
      <p className={cn("tabular text-[16px] font-semibold leading-none", amber ? "text-amber-600" : "text-ink")}>{value}</p>
      <p className="mt-1 text-[10.5px] font-medium leading-tight text-ink-faint">{label}</p>
    </div>
  );
}

// ── Ligne de compétence ──────────────────────────────────────────────────────
function SkillRow({ skill }: { skill: AgentSkill }) {
  const risk = RISK_META[skill.riskLevel];
  return (
    <div className="rounded-xl border border-line bg-white/60 p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium leading-snug text-ink">{skill.name}</p>
          <p className="mt-0.5 text-[12px] leading-snug text-ink-muted">{skill.description}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <Pill className={risk.pill} dot={risk.dot}>
            {risk.label}
          </Pill>
          {skill.requiresApproval && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-ink-soft">
              <Icon name="Lock" className="h-3 w-3" />
              Validation
            </span>
          )}
        </div>
      </div>
      {skill.requiredInputs.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[10.5px] font-semibold uppercase tracking-wide text-ink-faint">Entrées</span>
          {skill.requiredInputs.map((input) => (
            <span key={input} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-ink-muted">
              {input}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

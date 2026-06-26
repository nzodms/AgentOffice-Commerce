import type { MissionRun } from "@/lib/types";
import { getAgent } from "@/lib/agents";
import { APPROVALS } from "@/lib/data";
import { Drawer, DrawerSection } from "@/components/ui/Drawer";
import { Icon } from "@/components/ui/Icon";
import { AntiBetiseBanner, AntiBetiseTag } from "@/components/ui/primitives";
import { cn, accent } from "@/lib/utils";

export function AgentPanel({
  agentId,
  run,
  onClose,
}: {
  agentId: string | null;
  run: MissionRun;
  onClose: () => void;
}) {
  const agent = agentId ? getAgent(agentId) : null;
  const work = agentId ? run.workStates.find((w) => w.agentId === agentId) : null;
  const messages = agentId ? run.conversation.filter((m) => m.agentId === agentId) : [];
  const decisions = messages.filter((m) => m.kind === "recommend" || m.kind === "validate" || m.kind === "coordinate");
  const blocks = messages.filter((m) => m.kind === "block");
  const events = agentId ? run.timeline.filter((t) => t.agentId === agentId) : [];
  const proofs = agentId ? APPROVALS.filter((a) => a.agentId === agentId).flatMap((a) => a.proofs).slice(0, 5) : [];
  const a = agent ? accent(agent.accent) : null;

  return (
    <Drawer
      open={!!agent}
      onClose={onClose}
      eyebrow={agent ? `Agent · ${categoryLabel(agent.category)}` : ""}
      title={agent?.name ?? ""}
      subtitle={agent?.role}
      icon={agent?.icon}
      iconClassName={a ? cn("bg-gradient-to-br", a.grad) : undefined}
      width={480}
      footer={
        <div className="flex items-center justify-between gap-3">
          {agent?.id === "anti-betise" ? (
            <AntiBetiseTag variant="verified" />
          ) : (
            <span className="text-[12px] text-ink-muted">Accès limités · actions sous validation</span>
          )}
        </div>
      }
    >
      {agent && (
        <>
          {/* Statut actuel */}
          {work && (
            <DrawerSection title="Statut actuel" icon="Activity">
              <div className="rounded-xl border border-line bg-white/50 p-3.5">
                <div className="flex items-center gap-2">
                  <span className={cn("h-2 w-2 rounded-full", agent.id === "anti-betise" ? "bg-amber-500" : "bg-brand-500")} />
                  <span className="text-[13px] font-semibold text-ink">{work.status}</span>
                </div>
                <p className="mt-1.5 text-[12.5px] leading-snug text-ink-muted">{work.detail}</p>
                {work.source && (
                  <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-ink-soft">
                    <Icon name="ArrowUpRight" className="h-2.5 w-2.5" /> Source : {work.source}
                  </span>
                )}
              </div>
            </DrawerSection>
          )}

          {/* Blocages (Anti-Bêtise) */}
          {blocks.length > 0 && (
            <DrawerSection title="Blocages imposés" icon="ShieldCheck">
              <div className="flex flex-col gap-2">
                {blocks.map((b) => (
                  <AntiBetiseBanner key={b.id} variant="blocked" message={b.text} />
                ))}
              </div>
            </DrawerSection>
          )}

          {/* Accès utilisés */}
          <DrawerSection title="Accès utilisés" icon="Lock">
            <div className="flex flex-col gap-1.5">
              {agent.access.map((ac, i) => (
                <div key={i} className="flex items-center gap-2 text-[12.5px] text-ink-soft">
                  <Icon name="Eye" className="h-3.5 w-3.5 shrink-0 text-ink-faint" /> {ac}
                </div>
              ))}
            </div>
          </DrawerSection>

          {/* Dernières actions */}
          <DrawerSection title="Dernières actions" icon="History">
            <div className="flex flex-col gap-2">
              {events.length > 0 ? (
                events.map((e) => (
                  <div key={e.id} className="flex items-start gap-2.5 rounded-xl border border-line bg-white/50 p-2.5">
                    <span className="tabular mt-0.5 shrink-0 text-[11px] font-medium text-ink-faint">{e.time}</span>
                    <p className="text-[12.5px] leading-snug text-ink-soft">{e.text}</p>
                  </div>
                ))
              ) : (
                <p className="rounded-xl border border-line bg-white/50 p-2.5 text-[12.5px] text-ink-muted">{work?.detail ?? "Aucune action enregistrée."}</p>
              )}
            </div>
          </DrawerSection>

          {/* Décisions */}
          {decisions.length > 0 && (
            <DrawerSection title="Décisions" icon="TrendingUp">
              <div className="flex flex-col gap-2">
                {decisions.map((d) => (
                  <div key={d.id} className="rounded-xl border border-line bg-white/50 p-3 text-[12.5px] leading-snug text-ink-soft">
                    {d.text}
                  </div>
                ))}
              </div>
            </DrawerSection>
          )}

          {/* Messages générés */}
          {messages.length > 0 && (
            <DrawerSection title="Messages générés" icon="MessageCircle">
              <div className="flex flex-col gap-2">
                {messages.map((m) => (
                  <div key={`msg-${m.id}`} className="rounded-2xl rounded-tl-md border border-line bg-white/70 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-ink-soft">
                    {m.text}
                  </div>
                ))}
              </div>
            </DrawerSection>
          )}

          {/* Preuves */}
          {proofs.length > 0 && (
            <DrawerSection title="Preuves" icon="Eye">
              <ul className="flex flex-col gap-1.5">
                {proofs.map((p, i) => (
                  <li key={i} className="flex items-start gap-2 text-[12.5px] text-ink-soft">
                    <Icon name="Check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" strokeWidth={2.6} /> {p}
                  </li>
                ))}
              </ul>
            </DrawerSection>
          )}

          {/* Interdictions V1 */}
          <DrawerSection title="Interdictions V1" icon="ShieldAlert">
            <div className="flex flex-col gap-1.5">
              {agent.forbidden.map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-[12.5px] text-ink-soft">
                  <Icon name="Lock" className="h-3.5 w-3.5 shrink-0 text-rose-400" /> {f}
                </div>
              ))}
            </div>
          </DrawerSection>
        </>
      )}
    </Drawer>
  );
}

function categoryLabel(c: string): string {
  return { direction: "Direction", shopify: "Shopify", seo: "SEO / contenu", ops: "Opérations", sav: "Client / SAV" }[c] ?? c;
}

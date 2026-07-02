import { useState } from "react";
import { Drawer, DrawerSection } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ProductThumb } from "@/components/ui/ProductThumb";
import { RiskBadge, RollbackBadge, AntiBetiseTag, AntiBetiseBanner, ConfidenceMeter } from "@/components/ui/primitives";
import { getAgent } from "@/lib/agents";
import { antiBetiseGate } from "@/lib/agents/router";
import { useAppStore } from "@/store/useAppStore";
import { cn, accent, ACTION_STATUS } from "@/lib/utils";
import type { ApprovalAction } from "@/lib/types";

const SOURCE_META: Record<string, { label: string; icon: string }> = {
  shopify: { label: "Shopify", icon: "Store" },
  sheets: { label: "Google Sheets", icon: "Sheet" },
  whatsapp: { label: "WhatsApp", icon: "MessageCircle" },
  seo: { label: "SEO", icon: "Search" },
  commandes: { label: "Commandes", icon: "ShoppingCart" },
  prix: { label: "Prix", icon: "BadgeEuro" },
};

const LOG_KIND: Record<string, { icon: string; cls: string }> = {
  read: { icon: "Eye", cls: "text-ink-faint bg-slate-100" },
  prepare: { icon: "Pencil", cls: "text-brand-600 bg-brand-50" },
  check: { icon: "ShieldCheck", cls: "text-emerald-600 bg-emerald-50" },
  block: { icon: "Lock", cls: "text-amber-600 bg-amber-50" },
  rollback: { icon: "RotateCcw", cls: "text-brand-600 bg-brand-50" },
};

export function ActionDrawer({ actionId, onClose }: { actionId: string | null; onClose: () => void }) {
  const action = useAppStore((s) => s.approvals.find((a) => a.id === actionId) ?? null);
  const reviewing = useAppStore((s) => (actionId ? s.reviewingIds.includes(actionId) : false));
  const decide = useAppStore((s) => s.decideApproval);
  const pushToast = useAppStore((s) => s.pushToast);
  const [refuseOpen, setRefuseOpen] = useState(false);
  const [reason, setReason] = useState("");

  const agent = action ? getAgent(action.agentId) : null;
  const src = action ? SOURCE_META[action.source] : null;
  const a = agent ? accent(agent.accent) : null;
  const decided = action?.status === "valide" || action?.status === "refuse" || action?.status === "applique";
  const blocked = action?.status === "bloque";
  const st = action ? ACTION_STATUS[action.status] : null;

  function close() {
    setRefuseOpen(false);
    setReason("");
    onClose();
  }

  return (
    <Drawer
      open={!!action}
      onClose={close}
      eyebrow={src ? `Action · ${src.label}` : "Action"}
      title={action?.title ?? ""}
      subtitle={action?.description}
      icon={agent?.icon}
      iconClassName={a ? cn("bg-gradient-to-br", a.grad) : undefined}
      width={500}
      footer={
        action && (
          <ActionFooter
            blocked={blocked}
            decided={decided}
            reviewing={reviewing}
            status={action.status}
            refuseOpen={refuseOpen}
            reason={reason}
            setRefuseOpen={setRefuseOpen}
            setReason={setReason}
            count={action.itemCount}
            onValidate={() => { decide(action.id, "valide"); close(); }}
            onRevision={() => decide(action.id, "revision")}
            onRefuse={() => { decide(action.id, "refuse", reason || undefined); close(); }}
            onRestore={() => { pushToast({ title: "Restauration préparée", detail: "Disponible dans Historique & Rollback.", tone: "rollback" }); }}
          />
        )
      }
    >
      {action && agent && st && (
        <>
          {/* Méta principale */}
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium", st.theme)}>
              <span className={cn("h-1.5 w-1.5 rounded-full", st.dot)} /> {st.label}
            </span>
            <RiskBadge risk={action.risk} />
            <RollbackBadge available={action.rollbackAvailable} />
            <AntiBetiseTag variant={blocked ? "blocked" : "verified"} />
          </div>

          {/* Agent + confiance */}
          <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-line bg-white/50 p-3.5">
            <div className="flex items-center gap-2.5">
              <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-white", a!.grad)}>
                <Icon name={agent.icon} className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-[12.5px] font-semibold text-ink">{agent.name}</p>
                <p className="text-[11px] text-ink-muted">Agent responsable</p>
              </div>
            </div>
            <div className="w-28">
              <p className="mb-1 text-[10.5px] font-medium uppercase tracking-wide text-ink-faint">Confiance</p>
              <ConfidenceMeter value={action.confidence} />
            </div>
          </div>

          {blocked && action.blockedReason && <div className="mb-5"><AntiBetiseBanner variant="blocked" message={action.blockedReason} /></div>}

          {/* Contrôles Anti-Bêtise (gate déterministe, seuils mémoire boutique) */}
          <GateSection action={action} />

          {/* Simulation */}
          {action.simulation && (
            <DrawerSection title="Simulation avant application" icon="Radar">
              <div className="rounded-2xl border border-line bg-white/50 p-3.5">
                <p className="mb-2 text-[11.5px] font-semibold uppercase tracking-wide text-emerald-600">Cette action va modifier</p>
                <div className="flex flex-col gap-1.5">
                  {action.simulation.willChange.map((c, i) => (
                    <div key={i} className="flex items-center justify-between gap-2 text-[13px] text-ink-soft">
                      <span className="flex items-center gap-2"><Icon name="Check" className="h-3.5 w-3.5 text-emerald-500" strokeWidth={2.6} /> {c.label}</span>
                      <span className="tabular rounded-md bg-emerald-50 px-1.5 py-0.5 text-[12px] font-semibold text-emerald-700">{c.value}</span>
                    </div>
                  ))}
                </div>
                <p className="mb-2 mt-3.5 text-[11.5px] font-semibold uppercase tracking-wide text-ink-faint">Ne modifiera pas</p>
                <div className="flex flex-wrap gap-1.5">
                  {action.simulation.wontChange.map((c, i) => (
                    <span key={i} className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11.5px] font-medium text-ink-muted">
                      <Icon name="Lock" className="h-3 w-3" /> {c}
                    </span>
                  ))}
                </div>
                {action.simulation.impact && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl bg-brand-50/60 px-3 py-2.5 text-[12.5px] text-brand-700">
                    <Icon name="TrendingUp" className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {action.simulation.impact}
                  </div>
                )}
                <div className="mt-3 flex items-center gap-2 border-t border-line-soft pt-3">
                  <RiskBadge risk={action.simulation.globalRisk} className="scale-90" />
                  <RollbackBadge available={action.simulation.rollbackAvailable} className="scale-90" />
                </div>
              </div>
            </DrawerSection>
          )}

          {/* Preuves */}
          <DrawerSection title="Preuves" icon="Eye">
            <ul className="flex flex-col gap-1.5">
              {action.proofs.map((p, i) => (
                <li key={i} className="flex items-start gap-2 text-[13px] text-ink-soft">
                  <Icon name="Check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" strokeWidth={2.6} /> {p}
                </li>
              ))}
            </ul>
          </DrawerSection>

          {/* Éléments concernés */}
          {action.elements && action.elements.length > 0 && (
            <DrawerSection title={`Éléments concernés · ${action.itemCount}`} icon="Package">
              <div className="flex flex-col gap-2">
                {action.elements.map((el, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-xl border border-line bg-white/50 p-2.5">
                    <ProductThumb gradient={el.gradient ?? ["#e9edf6", "#cfd6e6"]} emoji={el.emoji} size={36} />
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold text-ink">{el.label}</p>
                      <p className="truncate text-[11.5px] text-ink-muted">{el.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </DrawerSection>
          )}

          {/* Avant / Après */}
          {action.beforeAfter && action.beforeAfter.length > 0 && (
            <DrawerSection title="Avant / Après" icon="GitCompare">
              <div className="flex flex-col gap-4">
                {action.beforeAfter.map((ba, idx) => (
                  <div key={idx}>
                    <div className="mb-2 flex items-center gap-2">
                      <ProductThumb gradient={["#e9edf6", "#cfd6e6"]} emoji={ba.emoji} size={30} />
                      <p className="text-[12.5px] font-semibold text-ink">{ba.productTitle}</p>
                    </div>
                    <div className="overflow-hidden rounded-xl border border-line">
                      {ba.fields.map((f, i) => (
                        <div key={i} className="grid grid-cols-1 gap-px bg-line-soft sm:grid-cols-2">
                          <div className="bg-rose-50/40 px-3 py-2">
                            <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-rose-500">Avant · {f.field}</p>
                            <p className="text-[12px] leading-snug text-ink-soft">{f.before}</p>
                          </div>
                          <div className="bg-emerald-50/40 px-3 py-2">
                            <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-600">Après · {f.field}</p>
                            <p className="text-[12px] leading-snug text-ink-soft">{f.after}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="mt-1.5 flex items-start gap-1.5 text-[11.5px] text-brand-600"><Icon name="TrendingUp" className="mt-0.5 h-3 w-3 shrink-0" /> {ba.seoImpact}</p>
                  </div>
                ))}
              </div>
            </DrawerSection>
          )}

          {/* Logs */}
          {action.logs && action.logs.length > 0 && (
            <DrawerSection title="Journal des outils" icon="ScrollText">
              <div className="flex flex-col gap-1.5">
                {action.logs.map((l, i) => {
                  const k = LOG_KIND[l.kind] ?? LOG_KIND.read;
                  const la = getAgent(l.agentId);
                  return (
                    <div key={i} className="flex items-start gap-2.5 rounded-xl border border-line bg-white/50 p-2.5">
                      <span className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md", k.cls)}>
                        <Icon name={k.icon} className="h-3 w-3" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] leading-snug text-ink-soft"><span className="font-semibold text-ink">{la.name}</span> · {l.text}</p>
                      </div>
                      <span className="tabular shrink-0 text-[10.5px] text-ink-faint">{l.time}</span>
                    </div>
                  );
                })}
              </div>
            </DrawerSection>
          )}
        </>
      )}
    </Drawer>
  );
}

function ActionFooter({
  blocked,
  decided,
  reviewing,
  status,
  refuseOpen,
  reason,
  setRefuseOpen,
  setReason,
  count,
  onValidate,
  onRevision,
  onRefuse,
  onRestore,
}: {
  blocked: boolean;
  decided: boolean;
  reviewing: boolean;
  status: string;
  refuseOpen: boolean;
  reason: string;
  setRefuseOpen: (v: boolean) => void;
  setReason: (v: string) => void;
  count: number;
  onValidate: () => void;
  onRevision: () => void;
  onRefuse: () => void;
  onRestore: () => void;
}) {
  if (decided) {
    const valid = status === "valide" || status === "applique";
    return (
      <div className="flex items-center justify-between gap-3">
        <span className={cn("inline-flex items-center gap-1.5 text-[13px] font-medium", valid ? "text-emerald-600" : "text-ink-muted")}>
          <Icon name={valid ? "CheckCircle2" : "X"} className="h-4 w-4" />
          {valid ? "Action validée — rollback sauvegardé" : "Action refusée"}
        </span>
        {valid && <Button variant="secondary" size="sm" icon="RotateCcw" onClick={onRestore}>Restaurer</Button>}
      </div>
    );
  }

  if (reviewing) {
    return (
      <div className="flex items-center gap-2 text-[13px] font-medium text-brand-600">
        <Icon name="RefreshCw" className="h-4 w-4 animate-spin" /> Révision en cours — les agents revérifient…
      </div>
    );
  }

  if (refuseOpen) {
    return (
      <div className="flex flex-col gap-2.5">
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={2}
          placeholder="Raison du refus (optionnel)…"
          className="w-full resize-none rounded-xl border border-line bg-white/70 px-3 py-2 text-[13px] text-ink outline-none placeholder:text-ink-faint focus:border-rose-300 focus:ring-2 focus:ring-rose-100"
        />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setRefuseOpen(false)}>Annuler</Button>
          <Button variant="danger" size="sm" icon="X" onClick={onRefuse}>Confirmer le refus</Button>
        </div>
      </div>
    );
  }

  if (blocked) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-[12.5px] font-medium text-amber-700"><Icon name="Lock" className="h-3.5 w-3.5" /> Bloquée — vérification manuelle requise</span>
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" size="sm" icon="RefreshCw" onClick={onRevision}>Demander révision</Button>
          <Button variant="ghost" size="sm" icon="X" onClick={() => setRefuseOpen(true)}>Refuser</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="primary" size="sm" icon="Check" onClick={onValidate}>Valider les {count}</Button>
      <Button variant="secondary" size="sm" icon="ListChecks">Valider la sélection</Button>
      <Button variant="secondary" size="sm" icon="RefreshCw" onClick={onRevision}>Demander révision</Button>
      <Button variant="ghost" size="sm" icon="X" onClick={() => setRefuseOpen(true)}>Refuser</Button>
    </div>
  );
}

// ── Contrôles Anti-Bêtise : le gate déterministe appliqué à l'action ─────────
function GateSection({ action }: { action: ApprovalAction }) {
  const gate = antiBetiseGate(action);
  const banner =
    gate.decision === "authorized"
      ? { variant: "authorized" as const, message: `Action autorisée : ${gate.reason}` }
      : gate.decision === "blocked"
        ? { variant: "blocked" as const, message: gate.reason }
        : { variant: "review" as const, message: gate.reason };

  return (
    <DrawerSection title="Contrôles Anti-Bêtise" icon="ShieldCheck">
      <div className="overflow-hidden rounded-2xl border border-line bg-white/50">
        {gate.checks.map((c, i) => (
          <div key={i} className={cn("flex items-start gap-2.5 px-3.5 py-2.5", i > 0 && "border-t border-line-soft")}>
            <span
              className={cn(
                "mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full",
                c.passed ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600",
              )}
            >
              <Icon name={c.passed ? "Check" : "Lock"} className="h-3 w-3" strokeWidth={2.8} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-medium text-ink">{c.rule}</p>
              <p className={cn("text-[11.5px]", c.passed ? "text-ink-muted" : "text-amber-700")}>{c.detail}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2.5">
        <AntiBetiseBanner variant={banner.variant} message={banner.message} />
      </div>
    </DrawerSection>
  );
}

import { useState } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionHeader, Pill, Divider } from "@/components/ui/primitives";
import {
  BRAND_IDENTITY,
  MEMORY_SECTIONS,
  AUTONOMY_LEVELS,
  CURRENT_AUTONOMY,
  SHOP_MEMORY,
} from "@/lib/memory";
import { cn, accent } from "@/lib/utils";
import type { AgentAccent } from "@/lib/types";

const ease = [0.22, 1, 0.36, 1] as const;

const BRAND_FACTS: { label: string; value: string; icon: string }[] = [
  { label: "Ton", value: BRAND_IDENTITY.tone, icon: "MessageCircle" },
  { label: "Langue principale", value: BRAND_IDENTITY.language, icon: "FileText" },
  { label: "Niveau premium", value: BRAND_IDENTITY.premiumLevel, icon: "Star" },
];

export function Memory() {
  const [selected, setSelected] = useState<number>(CURRENT_AUTONOMY);
  const currentLevel = AUTONOMY_LEVELS.find((l) => l.level === selected);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Mémoire boutique"
        subtitle="Les agents utilisent ces règles pour respecter votre marque, vos marges, vos fournisseurs et vos limites de sécurité."
      >
        <Button variant="secondary" icon="Pencil">
          Modifier les règles
        </Button>
      </PageHeader>

      {/* Identité de marque */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease }}
      >
        <GlassCard className="relative overflow-hidden p-5">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-200/30 blur-3xl" />
          <SectionHeader
            icon="Sparkles"
            title="Identité de marque"
            subtitle="La voix que les agents adoptent dans chaque texte client."
          />

          <figure className="relative mt-4 rounded-2xl border border-[#e7e9f2] bg-white/60 p-4">
            <Icon name="MessageCircle" className="mb-2 h-4 w-4 text-brand-400" />
            <blockquote className="text-[14px] leading-relaxed text-ink-soft">
              {BRAND_IDENTITY.text}
            </blockquote>
          </figure>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {BRAND_FACTS.map((f) => (
              <div
                key={f.label}
                className="flex items-start gap-3 rounded-2xl border border-[#e7e9f2] bg-white/60 p-3.5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/70 ring-1 ring-[#e7e9f2] shadow-glass-sm">
                  <Icon name={f.icon} className="h-4 w-4 text-ink-soft" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-ink-faint">
                    {f.label}
                  </p>
                  <p className="mt-0.5 text-[13.5px] font-semibold leading-snug text-ink">
                    {f.value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <Divider className="my-4" />

          <div>
            <p className="mb-2 flex items-center gap-2 text-[12.5px] font-semibold text-ink-soft">
              <Icon name="AlertTriangle" className="h-3.5 w-3.5 text-rose-500" />
              Mots à éviter
            </p>
            <div className="flex flex-wrap gap-2">
              {BRAND_IDENTITY.avoidWords.map((w) => (
                <Pill
                  key={w}
                  className="border border-rose-200 bg-rose-50 text-rose-700"
                >
                  <Icon name="X" className="h-3 w-3" />
                  {w}
                </Pill>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#e7e9f2] bg-white/45 p-3.5">
            <Icon name="Lightbulb" className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <p className="text-[13px] leading-relaxed text-ink-muted">
              {BRAND_IDENTITY.styleNotes}
            </p>
          </div>
        </GlassCard>
      </motion.div>

      {/* Règles */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease, delay: 0.05 }}
      >
        <SectionHeader
          icon="ListChecks"
          title="Règles par domaine"
          subtitle="Appliquées à chaque mission. Les règles verrouillées sont des limites de sécurité non modifiables en V1."
          className="mb-3"
        />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {MEMORY_SECTIONS.map((section, i) => {
            const a = accent(section.accent as AgentAccent);
            return (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease, delay: 0.06 + i * 0.05 }}
              >
                <GlassCard className="flex h-full flex-col p-5">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-glass-sm",
                        a.grad,
                      )}
                    >
                      <Icon name={section.icon} className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold tracking-tight text-ink">
                        {section.title}
                      </h3>
                      <p className="mt-0.5 text-[12.5px] leading-snug text-ink-muted">
                        {section.description}
                      </p>
                    </div>
                  </div>

                  <Divider className="my-3.5" />

                  <ul className="flex flex-col gap-1.5">
                    {section.rules.map((rule, ri) => (
                      <li
                        key={ri}
                        className={cn(
                          "flex items-start gap-2.5 rounded-xl px-2.5 py-2 text-[13px] leading-snug",
                          rule.locked
                            ? "border border-amber-200 bg-amber-50/70"
                            : "border border-transparent",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center",
                          )}
                        >
                          {rule.locked ? (
                            <Icon name="Lock" className="h-3.5 w-3.5 text-amber-600" />
                          ) : (
                            <Icon name="Check" className="h-3.5 w-3.5 text-emerald-500" />
                          )}
                        </span>
                        <span
                          className={cn(
                            "flex-1",
                            rule.locked ? "font-medium text-amber-800" : "text-ink-soft",
                          )}
                        >
                          {rule.text}
                        </span>
                        {rule.locked && (
                          <Pill className="shrink-0 bg-amber-100 text-amber-700">
                            <Icon name="ShieldCheck" className="h-3 w-3" />
                            V1
                          </Pill>
                        )}
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Autonomie des agents */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease, delay: 0.1 }}
      >
        <GlassCard className="p-5">
          <SectionHeader
            icon="ShieldCheck"
            title="Autonomie des agents"
            subtitle="En V1, privilégier le niveau 2 ou 3."
            className="mb-4"
          />

          <div className="flex flex-col gap-2.5">
            {AUTONOMY_LEVELS.map((lvl) => {
              const active = selected === lvl.level;
              return (
                <button
                  key={lvl.level}
                  onClick={() => setSelected(lvl.level)}
                  className={cn(
                    "group flex items-center gap-4 rounded-2xl border p-3.5 text-left transition",
                    active
                      ? "border-brand-300 bg-brand-50/60 ring-2 ring-brand-100"
                      : "border-[#e7e9f2] bg-white/60 hover:border-[#d6dae8] hover:bg-white",
                  )}
                >
                  <div
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[14px] font-semibold tabular transition",
                      active
                        ? "bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-glass-sm"
                        : "bg-white/70 text-ink-soft ring-1 ring-[#e7e9f2]",
                    )}
                  >
                    {lvl.level}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={cn(
                          "text-[13.5px] font-semibold",
                          active ? "text-brand-700" : "text-ink",
                        )}
                      >
                        {lvl.title}
                      </p>
                      {lvl.level === CURRENT_AUTONOMY && (
                        <Pill className="bg-brand-100 text-brand-700">Recommandé V1</Pill>
                      )}
                    </div>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-ink-muted">
                      {lvl.description}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition",
                      active
                        ? "border-brand-500 bg-brand-500 text-white"
                        : "border-[#d6dae8] bg-white text-transparent group-hover:border-brand-300",
                    )}
                  >
                    <Icon name="Check" className="h-3 w-3" />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5">
            <Icon name="Lock" className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="text-[13px] leading-relaxed text-amber-800">
              <span className="font-semibold">
                Niveau actuel : {currentLevel?.title ?? "Actions faibles avec validation"}.
              </span>{" "}
              Aucune action sensible n'est appliquée sans votre accord.
            </p>
          </div>
        </GlassCard>
      </motion.div>

      {/* Mémoire machine — réellement consommée par les agents */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}>
        <GlassCard variant="surface" className="p-5">
          <SectionHeader
            icon="BrainCircuit"
            title="Mémoire machine"
            subtitle="La version structurée de ces règles, lue par le Skill Engine, les quality checks et l'Agent Anti-Bêtise à chaque mission."
            className="mb-3"
          />
          <div className="mb-3 flex flex-wrap gap-1.5">
            <Pill className="bg-brand-50 text-brand-700 ring-1 ring-brand-100">Marge min. {SHOP_MEMORY.minimumMargin} %</Pill>
            <Pill className="bg-brand-50 text-brand-700 ring-1 ring-brand-100">Confiance min. {SHOP_MEMORY.minimumConfidenceForAction}/100</Pill>
            <Pill className="bg-amber-50 text-amber-700 ring-1 ring-amber-100">Hausse fournisseur max. {SHOP_MEMORY.supplierRules.blockIfPriceIncreaseAbovePercent} %</Pill>
            <Pill className="bg-amber-50 text-amber-700 ring-1 ring-amber-100">Fiabilité min. {SHOP_MEMORY.supplierRules.blockIfSupplierReliabilityBelow}/100</Pill>
            <Pill className="bg-slate-100 text-ink-soft">{SHOP_MEMORY.lockedProducts.length} produits verrouillés</Pill>
            <Pill className="bg-slate-100 text-ink-soft">{SHOP_MEMORY.forbiddenActionsV1.length} actions interdites V1</Pill>
          </div>
          <details className="group">
            <summary className="flex cursor-pointer items-center gap-1 text-[12px] font-medium text-brand-600 hover:text-brand-700">
              <Icon name="ChevronRight" className="h-3.5 w-3.5 transition-transform group-open:rotate-90" /> Voir le JSON complet
            </summary>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-50 p-3.5 font-mono text-[11px] leading-relaxed text-ink-soft ring-1 ring-line">
{JSON.stringify(SHOP_MEMORY, null, 2)}
            </pre>
          </details>
        </GlassCard>
      </motion.div>
    </div>
  );
}

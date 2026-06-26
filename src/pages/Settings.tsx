import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionHeader, Pill, Divider, MetaRow, VerifiedBadge } from "@/components/ui/primitives";
import { SHOP } from "@/lib/data";
import { AUTONOMY_LEVELS, CURRENT_AUTONOMY } from "@/lib/memory";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// Toggle iOS-style contrôlé — track rounded-full, knob coulissant animé.
// ─────────────────────────────────────────────────────────────────────────────
function Toggle({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange?: (value: boolean) => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300/60",
        checked ? "bg-brand-500" : "bg-slate-300",
        disabled ? "cursor-not-allowed opacity-90" : "cursor-pointer",
      )}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 520, damping: 34 }}
        className={cn(
          "absolute h-5 w-5 rounded-full bg-white shadow-glass-sm",
          checked ? "right-0.5" : "left-0.5",
        )}
      />
    </button>
  );
}

// ── Ligne de réglage avec Toggle ─────────────────────────────────────────────
function ToggleRow({
  title,
  description,
  initial,
  locked,
}: {
  title: string;
  description?: string;
  initial: boolean;
  locked?: boolean;
}) {
  const [on, setOn] = useState(initial);
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#e7e9f2] bg-white/60 p-3.5 transition hover:bg-white">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[13.5px] font-semibold text-ink">{title}</p>
          {locked && (
            <Pill className="bg-amber-50 text-amber-700 ring-1 ring-amber-100">
              <Icon name="Lock" className="h-3 w-3" />
              Toujours actif · V1
            </Pill>
          )}
        </div>
        {description && <p className="mt-1 text-[12px] leading-snug text-ink-muted">{description}</p>}
      </div>
      <Toggle
        checked={locked ? true : on}
        onChange={locked ? undefined : setOn}
        disabled={locked}
        label={title}
      />
    </div>
  );
}

// ── Réglage modèle IA (faux select compréhensible, understated) ──────────────
function ModelRow({
  name,
  role,
  value,
  accentClass,
}: {
  name: string;
  role: string;
  value: string;
  accentClass: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#e7e9f2] bg-white/60 p-3.5">
      <div className="flex min-w-0 items-start gap-3">
        <div className={cn("mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", accentClass)}>
          <Icon name="BrainCircuit" className="h-4.5 w-4.5" />
        </div>
        <div className="min-w-0">
          <p className="text-[13.5px] font-semibold text-ink">{name}</p>
          <p className="mt-0.5 text-[12px] leading-snug text-ink-muted">{role}</p>
        </div>
      </div>
      <button
        type="button"
        className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#e3e6f0] bg-white/80 px-3 py-1.5 text-[12.5px] font-medium text-ink-soft shadow-glass-sm transition hover:border-[#d2d7e6] hover:bg-white"
      >
        {value}
        <Icon name="ChevronDown" className="h-3.5 w-3.5 text-ink-faint" />
      </button>
    </div>
  );
}

// ── Garanties de sécurité verrouillées V1 ────────────────────────────────────
const SECURITY_GUARANTEES: { text: string; tone: "check" | "lock" }[] = [
  { text: "Aucune modification Shopify sensible sans validation", tone: "lock" },
  { text: "Aucun envoi WhatsApp sans validation", tone: "lock" },
  { text: "Aucun changement de prix sans marge calculée", tone: "lock" },
  { text: "Aucune modification du thème publié", tone: "lock" },
  { text: "Rollback obligatoire pour les modifications produits", tone: "check" },
  { text: "Agent Anti-Bêtise obligatoire avant chaque action", tone: "check" },
  { text: "Journalisation de tous les appels d'outils", tone: "check" },
  { text: "Preuves visibles et score de confiance pour chaque action", tone: "check" },
];

// ── Navigation d'ancrage ─────────────────────────────────────────────────────
const NAV_SECTIONS: { id: string; label: string; icon: string }[] = [
  { id: "profil", label: "Profil & boutique", icon: "Store" },
  { id: "securite", label: "Sécurité & garanties", icon: "ShieldCheck" },
  { id: "autonomie", label: "Autonomie des agents", icon: "Sparkles" },
  { id: "notifications", label: "Validation & notifications", icon: "Bell" },
  { id: "modeles", label: "Modèles IA", icon: "BrainCircuit" },
  { id: "sensible", label: "Zone sensible", icon: "AlertTriangle" },
];

// ── Animation d'entrée réutilisable ──────────────────────────────────────────
function Section({
  id,
  delay = 0,
  children,
}: {
  id: string;
  delay?: number;
  children: ReactNode;
}) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      className="scroll-mt-24"
    >
      {children}
    </motion.section>
  );
}

export function Settings() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Paramètres"
        subtitle="Profil, sécurité, autonomie des agents et modèles IA."
      >
        <Button variant="primary" icon="Check">
          Enregistrer
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
        {/* Ancrage vertical */}
        <motion.aside
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:block"
        >
          <nav className="sticky top-24 flex flex-col gap-0.5">
            {NAV_SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="group flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-ink-muted transition hover:bg-white/70 hover:text-ink-soft"
              >
                <Icon name={s.icon} className="h-4 w-4 text-ink-faint transition group-hover:text-brand-500" />
                {s.label}
              </a>
            ))}
          </nav>
        </motion.aside>

        <div className="flex min-w-0 flex-col gap-5">
          {/* A. Profil & boutique */}
          <Section id="profil" delay={0.02}>
            <GlassCard className="p-5">
              <SectionHeader
                title="Profil & boutique"
                subtitle="Les informations de votre boutique Shopify connectée."
                icon="Store"
                className="mb-4"
              />
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="flex items-center gap-3 sm:flex-col sm:items-center">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-[20px] font-semibold text-white shadow-ring">
                    EN
                  </div>
                  <div className="sm:text-center">
                    <p className="text-[13.5px] font-semibold text-ink">{SHOP.owner}</p>
                    <p className="text-[12px] text-ink-muted">Propriétaire</p>
                  </div>
                </div>
                <div className="min-w-0 flex-1 rounded-2xl border border-[#e7e9f2] bg-white/60 px-4 py-1">
                  <MetaRow label="Boutique">{SHOP.name}</MetaRow>
                  <Divider />
                  <MetaRow label="Domaine">{SHOP.domain}</MetaRow>
                  <Divider />
                  <MetaRow label="Niche">{SHOP.niche}</MetaRow>
                  <Divider />
                  <MetaRow label="Catalogue">{SHOP.catalogSize} produits</MetaRow>
                  <Divider />
                  <MetaRow label="Offre">{SHOP.plan}</MetaRow>
                  <Divider />
                  <MetaRow label="Propriétaire">{SHOP.owner}</MetaRow>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <Button variant="secondary" icon="Store" onClick={() => navigate("/connectors")}>
                  Gérer la boutique
                </Button>
              </div>
            </GlassCard>
          </Section>

          {/* B. Sécurité & garanties — section centrale */}
          <Section id="securite" delay={0.04}>
            <GlassCard strong className="relative overflow-hidden p-5">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-200/25 blur-3xl" />
              <SectionHeader
                title="Sécurité & garanties"
                subtitle="Le socle non négociable qui protège votre boutique à chaque action."
                icon="ShieldCheck"
                action={<VerifiedBadge />}
                className="mb-4"
              />

              <div className="flex items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 p-3.5">
                <Icon name="ShieldCheck" className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                <p className="text-[13px] leading-relaxed text-ink-soft">
                  Les modèles IA ne décident jamais seuls. Ils proposent, le backend vérifie,
                  vous validez, puis l'action s'exécute.
                </p>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
                {SECURITY_GUARANTEES.map((g, i) => {
                  const isLock = g.tone === "lock";
                  return (
                    <motion.div
                      key={g.text}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.04 + i * 0.03 }}
                      className="flex items-center gap-3 rounded-2xl border border-[#e7e9f2] bg-white/60 p-3.5"
                    >
                      <div
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                          isLock ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600",
                        )}
                      >
                        <Icon name={isLock ? "Lock" : "Check"} className="h-4 w-4" />
                      </div>
                      <p className="min-w-0 flex-1 text-[13px] font-medium leading-snug text-ink-soft">
                        {g.text}
                      </p>
                      <Pill className="shrink-0 bg-slate-100 text-ink-muted">
                        <Icon name="Lock" className="h-3 w-3" />
                        Verrouillé V1
                      </Pill>
                    </motion.div>
                  );
                })}
              </div>
            </GlassCard>
          </Section>

          {/* C. Autonomie des agents */}
          <Section id="autonomie" delay={0.06}>
            <GlassCard className="p-5">
              <SectionHeader
                title="Autonomie des agents"
                subtitle="Le niveau de liberté accordé aux agents avant qu'une action ne vous soit soumise."
                icon="Sparkles"
                action={
                  <Button variant="ghost" size="sm" icon="ArrowRight" onClick={() => navigate("/memory")}>
                    Configurer dans la Mémoire boutique
                  </Button>
                }
                className="mb-4"
              />

              <div className="mb-4 flex items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-[15px] font-semibold text-white">
                  {CURRENT_AUTONOMY}
                </div>
                <div>
                  <p className="text-[13.5px] font-semibold text-ink">
                    Niveau {CURRENT_AUTONOMY} · Actions faibles avec validation
                  </p>
                  <p className="mt-0.5 text-[12.5px] leading-snug text-ink-muted">
                    Recommandé en V1 : les actions à faible risque sont appliquées uniquement après votre validation.
                  </p>
                </div>
              </div>

              {/* Stepper horizontal des 5 niveaux */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-5">
                {AUTONOMY_LEVELS.map((lvl) => {
                  const active = lvl.level === CURRENT_AUTONOMY;
                  const passed = lvl.level < CURRENT_AUTONOMY;
                  return (
                    <div
                      key={lvl.level}
                      className={cn(
                        "rounded-2xl border p-3 transition",
                        active
                          ? "border-brand-300 bg-brand-50 shadow-glass-sm"
                          : "border-[#e7e9f2] bg-white/60",
                      )}
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span
                          className={cn(
                            "flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold",
                            active
                              ? "bg-brand-500 text-white"
                              : passed
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-slate-100 text-ink-muted",
                          )}
                        >
                          {passed ? <Icon name="Check" className="h-3 w-3" /> : lvl.level}
                        </span>
                        {active && (
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-brand-600">
                            Actuel
                          </span>
                        )}
                      </div>
                      <p className={cn("text-[12px] font-semibold leading-tight", active ? "text-brand-700" : "text-ink-soft")}>
                        {lvl.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-snug text-ink-muted">{lvl.description}</p>
                    </div>
                  );
                })}
              </div>
            </GlassCard>
          </Section>

          {/* D. Validation & notifications */}
          <Section id="notifications" delay={0.08}>
            <GlassCard className="p-5">
              <SectionHeader
                title="Validation & notifications"
                subtitle="Quand vous reprenez la main et comment vos agents vous tiennent informé."
                icon="Bell"
                className="mb-4"
              />
              <div className="flex flex-col gap-2.5">
                <ToggleRow
                  title="Exiger une validation humaine pour les actions à risque élevé"
                  description="Cœur de la promesse V1 : aucune action sensible ne s'exécute sans votre accord explicite."
                  initial
                  locked
                />
                <ToggleRow
                  title="Me notifier quand une mission est prête"
                  description="Vous êtes prévenu dès que les agents ont terminé et que des actions attendent validation."
                  initial
                />
                <ToggleRow
                  title="Me notifier quand l'Agent Anti-Bêtise bloque une action"
                  description="Une alerte immédiate lorsqu'une incohérence est détectée avant exécution."
                  initial
                />
                <ToggleRow
                  title="Résumé quotidien par e-mail à 9h"
                  description="Le brief du jour de votre boutique, livré chaque matin dans votre boîte mail."
                  initial={false}
                />
                <ToggleRow
                  title="Notifications navigateur"
                  description="Recevez les alertes directement sur votre poste, même hors de l'onglet."
                  initial={false}
                />
              </div>
            </GlassCard>
          </Section>

          {/* E. Modèles IA (avancé) */}
          <Section id="modeles" delay={0.1}>
            <GlassCard className="p-5">
              <SectionHeader
                title="Modèles IA (avancé)"
                subtitle="Réglages avancés — chaque agent peut utiliser un modèle différent."
                icon="BrainCircuit"
                className="mb-4"
              />
              <div className="flex flex-col gap-2.5">
                <ModelRow
                  name="Claude"
                  role="Raisonnement, vérification et rédaction des actions."
                  value="Claude Opus 4.8"
                  accentClass="bg-brand-50 text-brand-600"
                />
                <ModelRow
                  name="OpenAI"
                  role="Orchestration des missions et analyse visuelle (vision)."
                  value="GPT-5.1"
                  accentClass="bg-emerald-50 text-emerald-600"
                />
                <ModelRow
                  name="Modèle économique"
                  role="Tâches simples et répétitives à faible coût."
                  value="Auto · rapide"
                  accentClass="bg-slate-100 text-ink-soft"
                />
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[12px] text-ink-faint">
                <Icon name="ShieldCheck" className="h-3.5 w-3.5 text-amber-500" />
                Quel que soit le modèle, les garanties de sécurité ci-dessus restent appliquées.
              </p>
            </GlassCard>
          </Section>

          {/* F. Zone sensible */}
          <Section id="sensible" delay={0.12}>
            <GlassCard className="border-rose-100/80 p-5">
              <SectionHeader
                title="Zone sensible"
                subtitle="Actions irréversibles. Vos agents ne peuvent jamais les déclencher seuls."
                icon="AlertTriangle"
                className="mb-4"
              />
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-col gap-3 rounded-2xl border border-[#e7e9f2] bg-white/60 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-ink">Déconnecter Shopify</p>
                    <p className="mt-0.5 text-[12px] leading-snug text-ink-muted">
                      Coupe l'accès des agents à votre boutique. Aucune donnée n'est supprimée.
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" icon="Plug" className="shrink-0 text-rose-600 hover:bg-rose-50">
                    Déconnecter
                  </Button>
                </div>
                <div className="flex flex-col gap-3 rounded-2xl border border-[#e7e9f2] bg-white/60 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-ink">Réinitialiser la mémoire boutique</p>
                    <p className="mt-0.5 text-[12px] leading-snug text-ink-muted">
                      Efface les règles et préférences apprises. Les garanties de sécurité restent intactes.
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" icon="RotateCcw" className="shrink-0 text-rose-600 hover:bg-rose-50">
                    Réinitialiser
                  </Button>
                </div>
              </div>
            </GlassCard>
          </Section>
        </div>
      </div>
    </div>
  );
}

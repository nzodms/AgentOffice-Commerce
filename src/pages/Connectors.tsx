import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionHeader, Pill, Divider, MetaRow } from "@/components/ui/primitives";
import { SHOP, SHOPIFY_SCOPES, SHEETS_COLUMNS } from "@/lib/data";
import { cn, accent } from "@/lib/utils";
import type { AgentAccent } from "@/lib/types";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// ── Pilule de statut connecteur (point coloré + libellé) ─────────────────────
type StatusTone = "ok" | "warn" | "error" | "syncing";

const STATUS_THEME: Record<StatusTone, { theme: string; dot: string }> = {
  ok: { theme: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100", dot: "bg-emerald-500" },
  warn: { theme: "bg-amber-50 text-amber-700 ring-1 ring-amber-100", dot: "bg-amber-500" },
  error: { theme: "bg-rose-50 text-rose-700 ring-1 ring-rose-100", dot: "bg-rose-500" },
  syncing: { theme: "bg-brand-50 text-brand-700 ring-1 ring-brand-100", dot: "bg-brand-500" },
};

function StatusDot({ tone, label }: { tone: StatusTone; label: string }) {
  const t = STATUS_THEME[tone];
  return (
    <Pill className={t.theme} dot={t.dot}>
      {label}
    </Pill>
  );
}

// ── En-tête de carte connecteur (tuile icône en dégradé + nom + statut) ───────
function ConnectorHeader({
  icon,
  accentKey,
  name,
  description,
  status,
}: {
  icon: string;
  accentKey: AgentAccent;
  name: string;
  description: string;
  status: { tone: StatusTone; label: string };
}) {
  const a = accent(accentKey);
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-start gap-3.5">
        <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-glass-sm", a.grad)}>
          <Icon name={icon} className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <h2 className="text-[16px] font-semibold tracking-tight text-ink">{name}</h2>
          <p className="mt-0.5 text-[12.5px] leading-snug text-ink-muted">{description}</p>
        </div>
      </div>
      <StatusDot tone={status.tone} label={status.label} />
    </div>
  );
}

export function Connectors() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Connecteurs"
        subtitle="Connectez Shopify, Google Sheets et WhatsApp. Les agents lisent vos données et préparent des actions — rien n'est appliqué sans validation."
      >
        <Button variant="primary" icon="Plus">
          Ajouter un connecteur
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ShopifyCard />
        <SheetsCard />
        <WhatsAppCard />
        <ModelsCard />
      </div>
    </div>
  );
}

// ── Shopify ──────────────────────────────────────────────────────────────────
function ShopifyCard() {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
      <GlassCard className="relative h-full overflow-hidden p-5">
        <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-emerald-200/25 blur-3xl" />
        <div className="relative flex h-full flex-col">
          <ConnectorHeader
            icon="Store"
            accentKey="emerald"
            name="Shopify"
            description="Source principale : produits, commandes, clients, pages."
            status={{ tone: "ok", label: "Connecté" }}
          />

          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#e7e9f2] bg-white/60 px-3.5 py-2.5">
            <p className="flex items-center gap-2 text-[12.5px] text-ink-soft">
              <Icon name="RefreshCw" className="h-3.5 w-3.5 text-emerald-500" />
              Dernière synchronisation : il y a 4 min
            </p>
            <Button variant="secondary" size="sm" icon="RefreshCw">
              Synchroniser
            </Button>
          </div>

          <div className="mt-3 rounded-2xl border border-[#e7e9f2] bg-white/45 px-3.5 py-1">
            <MetaRow label="Boutique">{SHOP.domain}</MetaRow>
            <Divider />
            <MetaRow label="Catalogue">
              <span className="tabular">{SHOP.catalogSize}</span> produits
            </MetaRow>
            <Divider />
            <MetaRow label="Forfait">{SHOP.plan}</MetaRow>
          </div>

          {/* Permissions */}
          <div className="mt-4">
            <p className="mb-2 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-ink-faint">
              <Icon name="ShieldCheck" className="h-3.5 w-3.5" />
              Permissions
            </p>
            <div className="flex flex-col gap-1.5">
              {SHOPIFY_SCOPES.map((scope) => (
                <div
                  key={scope.label}
                  className={cn(
                    "flex items-start justify-between gap-3 rounded-xl border px-3 py-2 transition",
                    scope.granted
                      ? "border-[#e7e9f2] bg-white/60"
                      : "border-dashed border-amber-200 bg-amber-50/40",
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md",
                        scope.granted ? "bg-emerald-50 text-emerald-600" : "bg-amber-100/70 text-amber-600",
                      )}
                    >
                      <Icon name={scope.granted ? "Check" : "Lock"} className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className={cn("text-[13px] font-medium leading-tight", scope.granted ? "text-ink-soft" : "text-amber-800")}>
                        {scope.label}
                      </p>
                      {!scope.granted && (
                        <p className="mt-0.5 text-[11.5px] leading-snug text-amber-600">
                          Activée après votre première validation
                        </p>
                      )}
                    </div>
                  </div>
                  {!scope.granted && (
                    <span className="shrink-0 rounded-full bg-white/70 px-2 py-0.5 text-[10.5px] font-semibold text-amber-700 ring-1 ring-amber-100">
                      Inactif
                    </span>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-2.5 flex items-center gap-1.5 text-[11.5px] text-ink-faint">
              <Icon name="Lock" className="h-3 w-3" />
              Accès en lecture seule tant que vous n'avez rien validé. Statuts possibles : connecté · erreur · permissions manquantes · synchronisation en cours.
            </p>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}

// ── Google Sheets ────────────────────────────────────────────────────────────
function SheetsCard() {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE, delay: 0.05 }}>
      <GlassCard className="relative h-full overflow-hidden p-5">
        <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-teal-200/25 blur-3xl" />
        <div className="relative flex h-full flex-col">
          <ConnectorHeader
            icon="Sheet"
            accentKey="teal"
            name="Google Sheets"
            description="Votre fichier fournisseurs, branché en lecture."
            status={{ tone: "ok", label: "Connecté" }}
          />

          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-[#e7e9f2] bg-white/60 px-3.5 py-2.5">
            <Icon name="FolderTree" className="mt-0.5 h-4 w-4 shrink-0 text-teal-500" />
            <p className="text-[12.5px] leading-snug text-ink-soft">
              Fournisseurs, prix, délais, contacts, statuts commandes, notes internes.
            </p>
          </div>

          {/* Mapping des colonnes */}
          <div className="mt-4 flex min-h-0 flex-1 flex-col">
            <SectionHeader
              title="Correspondance des colonnes"
              subtitle="Chaque colonne du fichier est mappée vers un champ exploité par les agents."
              className="mb-3"
            />
            <div className="overflow-hidden rounded-2xl border border-[#e7e9f2] bg-white/55">
              <div className="flex items-center justify-between border-b border-[#eef0f6] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                <span>Colonne</span>
                <span>Champ</span>
              </div>
              <div className="divide-y divide-[#eef0f6]">
                {SHEETS_COLUMNS.map((col) => (
                  <div key={col.source} className="flex items-center gap-3 px-3.5 py-2">
                    <span className="tabular w-20 shrink-0 text-[12.5px] font-medium text-ink-muted">{col.source}</span>
                    <Icon name="ArrowRight" className="h-3.5 w-3.5 shrink-0 text-teal-400" />
                    <span className="flex-1 text-[13px] font-medium text-ink-soft">{col.mapped}</span>
                    <Icon name="Check" className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-[11.5px] text-ink-faint">
                <span className="tabular">{SHEETS_COLUMNS.length}</span> colonnes mappées
              </p>
              <Button variant="ghost" size="sm" icon="RefreshCw">
                Re-mapper les colonnes
              </Button>
            </div>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}

// ── WhatsApp ─────────────────────────────────────────────────────────────────
const WHATSAPP_CAPABILITIES: { label: string; icon: string; available: boolean; note?: string }[] = [
  { label: "Préparation de messages", icon: "Check", available: true },
  { label: "Validation avant envoi", icon: "Check", available: true },
  { label: "Templates", icon: "Clock", available: false, note: "Bientôt" },
  { label: "Envoi direct", icon: "Clock", available: false, note: "Bientôt" },
];

function WhatsAppCard() {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE, delay: 0.1 }}>
      <GlassCard className="relative h-full overflow-hidden p-5">
        <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-emerald-200/25 blur-3xl" />
        <div className="relative flex h-full flex-col">
          <ConnectorHeader
            icon="MessageCircle"
            accentKey="emerald"
            name="WhatsApp"
            description="Contact fournisseurs, piloté par l'Agent WhatsApp."
            status={{ tone: "warn", label: "Brouillons uniquement" }}
          />

          <div className="mt-4 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {WHATSAPP_CAPABILITIES.map((cap) => (
              <div
                key={cap.label}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border px-3 py-2.5",
                  cap.available ? "border-[#e7e9f2] bg-white/60" : "border-[#eef0f6] bg-white/40",
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md",
                    cap.available ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-ink-faint",
                  )}
                >
                  <Icon name={cap.icon} className="h-3.5 w-3.5" />
                </span>
                <span className={cn("text-[13px] font-medium", cap.available ? "text-ink-soft" : "text-ink-muted")}>
                  {cap.label}
                </span>
                {cap.note && (
                  <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-ink-muted">
                    {cap.note}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="mt-auto pt-4">
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-100 bg-amber-50/50 px-3.5 py-3">
              <Icon name="ShieldCheck" className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <p className="text-[12.5px] leading-snug text-amber-800">
                En V1, aucun message n'est envoyé sans votre validation. Les agents préparent, vous décidez.
              </p>
            </div>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}

// ── Modèles IA ───────────────────────────────────────────────────────────────
const AI_MODELS: { name: string; usage: string; pill: string; usedBy?: string }[] = [
  {
    name: "Claude",
    usage: "Raisonnement, vérification, rédaction.",
    pill: "Claude",
    usedBy: "Chef de Room · Anti-Bêtise · SEO · Rapport",
  },
  {
    name: "OpenAI",
    usage: "Orchestration, vision, génération.",
    pill: "OpenAI",
  },
  {
    name: "Modèle économique",
    usage: "Tâches simples : lecture, tri.",
    pill: "Éco",
  },
];

function ModelsCard() {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE, delay: 0.15 }}>
      <GlassCard className="relative h-full overflow-hidden p-5">
        <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-violet-200/25 blur-3xl" />
        <div className="relative flex h-full flex-col">
          <ConnectorHeader
            icon="BrainCircuit"
            accentKey="violet"
            name="Modèles IA"
            description="Chaque agent peut utiliser le modèle le plus adapté."
            status={{ tone: "ok", label: "Configuré" }}
          />

          <div className="mt-4 flex flex-col gap-1.5">
            {AI_MODELS.map((m) => (
              <div
                key={m.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#e7e9f2] bg-white/55 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold leading-tight text-ink">{m.name}</p>
                  <p className="mt-0.5 truncate text-[12px] text-ink-muted">{m.usage}</p>
                  {m.usedBy && (
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-violet-600">
                      <Icon name="Sparkles" className="h-3 w-3" />
                      {m.usedBy}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#e3e6f0] bg-white/80 px-2.5 py-1.5 text-[12px] font-medium text-ink-soft shadow-glass-sm transition hover:bg-white"
                >
                  {m.pill}
                  <Icon name="ChevronDown" className="h-3.5 w-3.5 text-ink-faint" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-auto pt-4">
            <div className="flex items-center justify-between gap-3 border-t border-[#eef0f6] pt-3">
              <p className="flex items-center gap-1.5 text-[12px] text-ink-faint">
                <Icon name="Settings" className="h-3.5 w-3.5" />
                Réglages avancés — affectation par agent.
              </p>
              <Button variant="ghost" size="sm" icon="ArrowRight">
                Configurer
              </Button>
            </div>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}

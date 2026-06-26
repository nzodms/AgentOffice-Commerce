import { Drawer, DrawerSection } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ProductThumb } from "@/components/ui/ProductThumb";
import {
  AntiBetiseBanner,
  AntiBetiseTag,
  MetaRow,
  RiskBadge,
  RollbackBadge,
} from "@/components/ui/primitives";
import { getAgent } from "@/lib/agents";
import { useAppStore } from "@/store/useAppStore";
import type { HistoryEntry, Risk } from "@/lib/types";

// ── Type d'entrée (même logique que la page Historique) ──────────────────────
type EntryType = "seo" | "prix" | "produit" | "sheets" | "whatsapp";

function classify(entry: HistoryEntry): EntryType {
  const t = `${entry.action} ${entry.missionTitle}`.toLowerCase();
  if (/(meta|titre|alt|seo)/.test(t)) return "seo";
  if (/(prix|marge)/.test(t)) return "prix";
  if (/sheets/.test(t)) return "sheets";
  if (/(message|whatsapp)/.test(t)) return "whatsapp";
  return "produit";
}

// ── Diff représentatif (contenu Lumio — luminaires) ──────────────────────────
interface DiffField {
  field: string;
  before: string;
  after: string;
}
interface DiffMeta {
  emoji: string;
  gradient: [string, string];
  product: string;
  source: string;
  risk: Risk;
  impact: string;
  fields: DiffField[];
}

const DIFFS: Record<EntryType, DiffMeta> = {
  seo: {
    emoji: "💡",
    gradient: ["#fde9c8", "#f4b860"],
    product: "Suspension Halo — Laiton brossé",
    source: "Shopify · Fiche produit",
    risk: "moyen",
    impact: "Lisibilité Google améliorée, réassurance ajoutée. SEO 66 → 74.",
    fields: [
      {
        field: "Meta description",
        before: "—",
        after:
          "Suspension Halo en laiton brossé pour une lumière douce et chaleureuse. ✓ Livraison gratuite · ✓ Garantie 2 ans · ✓ Retours sous 30 jours.",
      },
      {
        field: "Titre SEO",
        before: "Suspension Halo",
        after: "Suspension Halo en laiton brossé — luminaire design chaleureux | Lumio",
      },
      {
        field: "Texte alternatif (image)",
        before: "image1.jpg",
        after: "Suspension Halo en laiton brossé allumée au-dessus d'une table en bois",
      },
    ],
  },
  prix: {
    emoji: "🔆",
    gradient: ["#ffe2b8", "#f59e2c"],
    product: "Lampadaire Arc Nordic — Noir mat",
    source: "Shopify · Prix & marges",
    risk: "eleve",
    impact: "Marge réalignée sur la cible 62 %. Aucun prix passé sous le coût fournisseur.",
    fields: [
      {
        field: "Prix de vente",
        before: "89,00 €",
        after: "99,00 €",
      },
      {
        field: "Marge estimée",
        before: "54 %",
        after: "62 %",
      },
      {
        field: "Coût fournisseur (référence)",
        before: "41,00 €",
        after: "41,00 € (inchangé)",
      },
    ],
  },
  produit: {
    emoji: "🪔",
    gradient: ["#dbe7ff", "#9db8f0"],
    product: "Applique murale Lune — Opaline",
    source: "Shopify · Catalogue",
    risk: "faible",
    impact: "Fiche rangée dans la bonne collection, visible dans « Appliques murales ».",
    fields: [
      {
        field: "Collection",
        before: "Non classé",
        after: "Appliques murales · Ambiance douce",
      },
      {
        field: "Statut",
        before: "Brouillon",
        after: "Actif",
      },
      {
        field: "Texte alternatif (image)",
        before: "—",
        after: "Applique murale Lune en opaline diffusant une lumière tamisée",
      },
    ],
  },
  sheets: {
    emoji: "📦",
    gradient: ["#cdeee0", "#5fc6a0"],
    product: "Fichier fournisseurs — Lumière Atelier",
    source: "Google Sheets · Onglet Fournisseurs",
    risk: "moyen",
    impact: "Lignes synchronisées avec les derniers tarifs confirmés par WhatsApp.",
    fields: [
      {
        field: "Prix fournisseur (Suspension Halo)",
        before: "39,00 €",
        after: "41,00 €",
      },
      {
        field: "Délai annoncé",
        before: "7 à 10 jours",
        after: "5 à 7 jours",
      },
      {
        field: "Statut de la ligne",
        before: "À vérifier",
        after: "Confirmé · 24/06",
      },
    ],
  },
  whatsapp: {
    emoji: "💬",
    gradient: ["#d6f3e2", "#56c98a"],
    product: "Message fournisseur — Commande #1059",
    source: "WhatsApp · Brouillon préparé",
    risk: "eleve",
    impact: "Message complet (produit, variante, quantité, image) — prêt à valider.",
    fields: [
      {
        field: "Destinataire",
        before: "—",
        after: "Lumière Atelier (fournisseur préféré)",
      },
      {
        field: "Produit & variante",
        before: "—",
        after: "Suspension Halo · Laiton brossé · ×3",
      },
      {
        field: "Message",
        before: "—",
        after:
          "Bonjour, pouvez-vous confirmer la disponibilité de 3 Suspensions Halo (laiton brossé) sous 5 à 7 jours ? Image jointe. Merci !",
      },
    ],
  },
};

export function CompareDrawer({
  entry,
  onClose,
  onRestore,
}: {
  entry: HistoryEntry | null;
  onClose: () => void;
  onRestore?: (entry: HistoryEntry) => void;
}) {
  const pushToast = useAppStore((s) => s.pushToast);

  const type = entry ? classify(entry) : "produit";
  const diff = DIFFS[type];
  const agent = entry ? getAgent(entry.agentId) : null;
  const verifier = entry ? getAgent(entry.verifiedById) : null;

  const handleRestore = () => {
    if (!entry) return;
    if (onRestore) onRestore(entry);
    else pushToast({ title: "Version précédente restaurée", detail: `${entry.action} — vérifié par l'Agent Anti-Bêtise.`, tone: "rollback" });
    onClose();
  };

  const restored = entry?.status === "restaure";

  return (
    <Drawer
      open={!!entry}
      onClose={onClose}
      width={520}
      eyebrow="Avant / Après"
      title={entry?.action ?? "Comparer les changements"}
      subtitle={entry ? `Mission : ${entry.missionTitle}` : undefined}
      icon="GitCompare"
      iconClassName="bg-gradient-to-br from-brand-400 to-brand-600"
      footer={
        entry && (
          <div className="flex flex-col gap-3">
            <AntiBetiseBanner
              variant="authorized"
              message="Rollback complet disponible — aucune donnée ne sera perdue à la restauration."
            />
            <div className="flex items-center justify-between gap-2">
              <RollbackBadge available={entry.snapshotAvailable} />
              <Button variant="primary" size="sm" icon="RotateCcw" onClick={handleRestore} disabled={restored}>
                {restored ? "Déjà restaurée" : "Restaurer cette version"}
              </Button>
            </div>
          </div>
        )
      }
    >
      {entry && (
        <div className="flex flex-col gap-1">
          {/* En-tête diff */}
          <div className="mb-4 flex items-center gap-3 rounded-2xl border border-line bg-white/55 p-3">
            <ProductThumb gradient={diff.gradient} emoji={diff.emoji} size={42} />
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-semibold text-ink">{diff.product}</p>
              <p className="text-[12px] text-ink-muted">
                {diff.fields.length} champ{diff.fields.length > 1 ? "s" : ""} modifié{diff.fields.length > 1 ? "s" : ""} · {diff.source}
              </p>
            </div>
          </div>

          {/* Champs avant / après */}
          <DrawerSection title="Champs modifiés" icon="GitCompare">
            <div className="overflow-hidden rounded-2xl border border-line">
              {diff.fields.map((f, i) => (
                <div key={i} className="border-b border-line last:border-b-0">
                  <p className="bg-white/60 px-3.5 pb-1.5 pt-2.5 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                    {f.field}
                  </p>
                  <div className="grid grid-cols-1 gap-px bg-[#eef0f6] sm:grid-cols-2">
                    <div className="bg-rose-50/50 px-3.5 py-3">
                      <div className="mb-1 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-rose-500">
                        <Icon name="Circle" className="h-2.5 w-2.5" /> Avant
                      </div>
                      <p className="text-[12.5px] leading-relaxed text-ink-soft">{f.before}</p>
                    </div>
                    <div className="bg-emerald-50/50 px-3.5 py-3">
                      <div className="mb-1 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-emerald-600">
                        <Icon name="Check" className="h-2.5 w-2.5" strokeWidth={3} /> Après
                      </div>
                      <p className="text-[12.5px] leading-relaxed text-ink-soft">{f.after}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-brand-50/60 px-3.5 py-2.5 text-[12.5px] leading-snug text-brand-700">
              <Icon name="TrendingUp" className="mt-0.5 h-4 w-4 shrink-0" />
              {diff.impact}
            </div>
          </DrawerSection>

          {/* Qui a validé */}
          <DrawerSection title="Qui a validé" icon="Check">
            <div className="flex items-center gap-2.5 rounded-xl border border-line bg-white/55 p-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <Icon name="Check" className="h-4 w-4" strokeWidth={2.6} />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-ink">{entry.validatedBy}</p>
                <p className="text-[12px] text-ink-muted">Validation humaine avant application</p>
              </div>
            </div>
          </DrawerSection>

          {/* Agents */}
          <DrawerSection title="Agents impliqués" icon="Users">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white/55 px-3.5 py-2.5">
                <span className="text-[12.5px] text-ink-muted">Agent préparateur</span>
                <span className="text-[13px] font-medium text-ink-soft">{agent?.name}</span>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white/55 px-3.5 py-2.5">
                <span className="text-[12.5px] text-ink-muted">Agent vérificateur</span>
                <AntiBetiseTag variant="verified" message={verifier?.name ?? "Agent Anti-Bêtise"} />
              </div>
            </div>
          </DrawerSection>

          {/* Métadonnées */}
          <DrawerSection title="Détails du snapshot" icon="ScrollText">
            <div className="rounded-xl border border-line bg-white/55 px-3.5 py-1.5">
              <MetaRow label="Date">{entry.date}</MetaRow>
              <div className="h-px w-full bg-line" />
              <MetaRow label="Source">{diff.source}</MetaRow>
              <div className="h-px w-full bg-line" />
              <MetaRow label="Risque">
                <RiskBadge risk={diff.risk} />
              </MetaRow>
              <div className="h-px w-full bg-line" />
              <MetaRow label="Éléments concernés">
                {entry.itemsCount} élément{entry.itemsCount > 1 ? "s" : ""}
              </MetaRow>
              <div className="h-px w-full bg-line" />
              <MetaRow label="Snapshot">
                {entry.snapshotAvailable ? "Complet · réversible" : "Incomplet"}
              </MetaRow>
            </div>
          </DrawerSection>
        </div>
      )}
    </Drawer>
  );
}

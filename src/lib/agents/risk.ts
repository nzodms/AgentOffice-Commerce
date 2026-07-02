import type { Risk } from "../types";

// ─────────────────────────────────────────────────────────────────────────────
// Hiérarchie de risques — classification commune à tous les agents.
// low      : lecture, analyse, recommandation, brouillon        → pas de validation
// medium   : meta/alt, écriture Sheets, message préparé         → validation recommandée
// high     : prix, produit publié, envoi externe, page, client  → validation obligatoire
// critical : remboursement, suppression, thème, action massive  → bloqué en V1
// ─────────────────────────────────────────────────────────────────────────────

export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface RiskMeta {
  label: string;
  validation: string;
  examples: string[];
  /** correspondance avec le badge UI existant */
  fr: Risk;
  /** classes Tailwind pour les pastilles */
  pill: string;
  dot: string;
}

export const RISK_META: Record<RiskLevel, RiskMeta> = {
  low: {
    label: "Faible",
    validation: "Pas de validation nécessaire",
    examples: ["Lecture de données", "Analyse", "Recommandation", "Création de brouillon"],
    fr: "faible",
    pill: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
    dot: "bg-emerald-500",
  },
  medium: {
    label: "Moyen",
    validation: "Validation recommandée",
    examples: ["Modification meta / alt", "Écriture Google Sheets", "Message WhatsApp préparé"],
    fr: "moyen",
    pill: "bg-amber-50 text-amber-700 ring-1 ring-amber-100",
    dot: "bg-amber-500",
  },
  high: {
    label: "Élevé",
    validation: "Validation obligatoire",
    examples: ["Modification de prix", "Produit publié modifié", "Envoi message externe", "Réponse client"],
    fr: "eleve",
    pill: "bg-rose-50 text-rose-700 ring-1 ring-rose-100",
    dot: "bg-rose-500",
  },
  critical: {
    label: "Critique",
    validation: "Bloqué en V1 (ou double validation)",
    examples: ["Remboursement", "Annulation commande", "Suppression produit", "Modification thème publié", "Action massive sans rollback"],
    fr: "eleve",
    pill: "bg-rose-100 text-rose-800 ring-1 ring-rose-200",
    dot: "bg-rose-600",
  },
};

export function riskToFr(level: RiskLevel): Risk {
  return RISK_META[level].fr;
}

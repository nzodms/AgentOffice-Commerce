// ─────────────────────────────────────────────────────────────────────────────
// Mémoire boutique — les règles que les agents respectent à chaque mission.
// ─────────────────────────────────────────────────────────────────────────────

export interface MemorySection {
  id: string;
  title: string;
  icon: string;
  accent: string;
  description: string;
  rules: { text: string; locked?: boolean }[];
}

export const BRAND_IDENTITY = {
  tone: "Premium, naturel, clair.",
  text: "Ton premium, naturel, clair. Ne jamais utiliser de termes techniques inutiles. Éviter les descriptions répétitives. Mettre en avant l'ambiance et le confort plutôt que les caractéristiques brutes.",
  language: "Français",
  premiumLevel: "Élevé",
  avoidWords: ["pas cher", "promo choc", "incroyable", "révolutionnaire", "magique"],
  styleNotes: "Phrases courtes, bénéfices concrets, une touche chaleureuse. Tutoiement interdit côté client.",
};

export const MEMORY_SECTIONS: MemorySection[] = [
  {
    id: "shopify",
    title: "Règles Shopify",
    icon: "Store",
    accent: "emerald",
    description: "Limites de sécurité sur les modifications de la boutique.",
    rules: [
      { text: "Ne jamais modifier les prix sans validation." },
      { text: "Ne jamais publier de produit sans image." },
      { text: "Ne jamais toucher aux produits déjà validés sans raison." },
      { text: "Toujours sauvegarder un rollback avant modification." },
      { text: "Ne jamais modifier le thème publié en V1.", locked: true },
    ],
  },
  {
    id: "seo",
    title: "Règles SEO",
    icon: "Search",
    accent: "violet",
    description: "Cadre rédactionnel pour les optimisations de contenu.",
    rules: [
      { text: "Titres naturels, pas trop longs." },
      { text: "Meta descriptions sous 160 caractères." },
      { text: "Descriptions HTML propres (H2, paragraphes, FAQ)." },
      { text: "Pas de keyword stuffing." },
      { text: "Alt images cohérents avec le produit et la variante." },
      { text: "Maillage interne uniquement si pertinent." },
    ],
  },
  {
    id: "fournisseurs",
    title: "Règles fournisseurs",
    icon: "Boxes",
    accent: "sky",
    description: "Critères de choix et de sécurité côté approvisionnement.",
    rules: [
      { text: "Fournisseur préféré : Chen." },
      { text: "Marge minimale : 45 %." },
      { text: "Délai maximum accepté : 18 jours." },
      { text: "Score de fiabilité minimal : 75/100." },
      { text: "Toujours vérifier image + variante avant message." },
      { text: "Toujours demander confirmation prix + stock." },
    ],
  },
  {
    id: "sav",
    title: "Règles SAV",
    icon: "LifeBuoy",
    accent: "rose",
    description: "Cadre de réponse aux clients.",
    rules: [
      { text: "Ton poli et rassurant." },
      { text: "Ne jamais promettre un remboursement sans validation." },
      { text: "Ne jamais envoyer un mail client sans validation." },
      { text: "Escalader immédiatement les clients très énervés." },
    ],
  },
];

export interface AutonomyLevel {
  level: number;
  title: string;
  description: string;
}

export const AUTONOMY_LEVELS: AutonomyLevel[] = [
  { level: 1, title: "Lecture seule", description: "Les agents analysent et rapportent, sans rien préparer." },
  { level: 2, title: "Brouillons uniquement", description: "Les agents préparent des brouillons, aucune action appliquée." },
  { level: 3, title: "Actions faibles avec validation", description: "Actions à faible risque appliquées après validation humaine." },
  { level: 4, title: "Modifications Shopify validées", description: "Modifications produit appliquées après validation explicite." },
  { level: 5, title: "Autopilot limité", description: "Actions sûres appliquées automatiquement dans un périmètre restreint." },
];

// V1 : niveau 3 recommandé.
export const CURRENT_AUTONOMY = 3;

// ─────────────────────────────────────────────────────────────────────────────
// Mémoire boutique machine — réellement consommée par les agents.
// Le router, les quality checks et l'Agent Anti-Bêtise lisent ces seuils.
// ─────────────────────────────────────────────────────────────────────────────

export const SHOP_MEMORY = {
  brandTone: "premium, clair, naturel",
  language: "fr",
  forbiddenWords: ["pas cher", "promo choc", "incroyable", "révolutionnaire", "magique"],
  minimumMargin: 45,
  minimumConfidenceForAction: 80,
  maximumSupplierDelayDays: 18,
  preferredSuppliers: ["Chen", "Lisa"],
  lockedProducts: ["LUM-SUS-014", "LUM-FLR-002", "LUM-LST-006", "LUM-SUS-021"],
  priorityCollections: ["Lampes de chevet", "Suspensions"],
  autonomyLevel: CURRENT_AUTONOMY,
  forbiddenActionsV1: [
    "refund",
    "cancel_order",
    "delete_product",
    "publish_theme_change",
    "send_whatsapp_without_approval",
    "send_customer_email_without_approval",
    "mass_edit_without_simulation",
  ],
  seoRules: {
    maxMetaDescriptionLength: 160,
    noKeywordStuffing: true,
    doNotInventDimensions: true,
    doNotInventMaterials: true,
    requiredTone: "premium",
  },
  supplierRules: {
    blockIfSupplierReliabilityBelow: 75,
    blockIfPriceIncreaseAbovePercent: 15,
    preferKnownSupplierWithinPriceDeltaPercent: 8,
  },
  savRules: {
    neverPromiseRefundWithoutApproval: true,
    escalateAngryCustomers: true,
    neverInventTracking: true,
  },
} as const;

export type ShopMemory = typeof SHOP_MEMORY;

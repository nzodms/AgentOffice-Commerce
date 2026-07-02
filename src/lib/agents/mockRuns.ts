import type { RiskLevel } from "./risk";

// ─────────────────────────────────────────────────────────────────────────────
// Sorties structurées mock + scorecards — ce que produirait chaque agent sur
// la boutique Lumio aujourd'hui. Même contrat que le futur branchement modèle.
// ─────────────────────────────────────────────────────────────────────────────

export interface ProposedAction {
  type: string;
  title: string;
  requiresApproval: boolean;
}

export interface AgentStructuredOutput {
  agentId: string;
  status: "completed" | "blocked" | "in_progress";
  confidence: number;
  riskLevel: RiskLevel;
  humanMessage: string;
  evidence: string[];
  proposedActions: ProposedAction[];
  blockedItems: string[];
  /** payload spécifique métier (le JSON « brut » de l'agent) */
  raw: unknown;
}

export const AGENT_OUTPUTS: Record<string, AgentStructuredOutput> = {
  chef: {
    agentId: "chef",
    status: "completed",
    confidence: 95,
    riskLevel: "low",
    humanMessage: "Mission planifiée : 9 agents mobilisés, 6 étapes, 3 types d'actions attendues.",
    evidence: ["Instruction comprise : commandes du jour + messages fournisseurs", "Agents SEO et Pages non mobilisés (hors périmètre)"],
    proposedActions: [{ type: "mission_plan", title: "Exécuter le plan en 6 étapes", requiresApproval: false }],
    blockedItems: [],
    raw: {
      missionTitle: "Récap commandes du jour",
      selectedAgents: ["commandes", "produits", "variantes", "sheets", "fournisseurs", "prix", "whatsapp", "anti-betise", "rapport"],
      steps: ["Lire les commandes non traitées", "Vérifier produits et variantes", "Comparer les fournisseurs", "Préparer les messages", "Vérifier les risques", "Envoyer au centre de validation"],
      expectedActions: ["supplier_messages", "sheets_updates", "blocked_orders_review"],
    },
  },
  commandes: {
    agentId: "commandes",
    status: "completed",
    confidence: 93,
    riskLevel: "low",
    humanMessage: "12 commandes payées non traitées : 9 prêtes, 3 nécessitent une vérification.",
    evidence: ["12 commandes payées sans fulfillment", "#1071 expédiée sans tracking", "#1069 payée hier, toujours non préparée"],
    proposedActions: [{ type: "order_list", title: "Transmettre 9 commandes aux fournisseurs", requiresApproval: false }],
    blockedItems: ["#1061 — variante ambiguë", "#1065 — variante par défaut en rupture"],
    raw: {
      ordersFound: 12,
      readyOrders: 9,
      blockedOrders: 3,
      orders: [{ orderNumber: "#1059", productTitle: "Plafonnier ventilateur noir", variant: "Noir / 52 cm", quantity: 1, sku: "LUM-PLF-052", riskFlags: ["variant_check_required"], confidence: 91 }],
    },
  },
  produits: {
    agentId: "produits",
    status: "completed",
    confidence: 94,
    riskLevel: "low",
    humanMessage: "32 produits analysés : 14 fiches incomplètes, 4 verrouillés par la mémoire boutique.",
    evidence: ["12 meta descriptions manquantes", "7 titres trop génériques", "SKU LUM-CHV-007 sans correspondance fournisseur claire"],
    proposedActions: [{ type: "clean_base", title: "Fournir la base propre aux agents SEO / Fournisseurs", requiresApproval: false }],
    blockedItems: ["LUM-CHV-007 — deux variantes possibles"],
    raw: { productsAnalyzed: 32, incompleteProducts: 14, locked: 4, issues: [{ sku: "LUM-CHV-001", problems: ["meta_missing", "title_generic", "alt_missing"] }] },
  },
  variantes: {
    agentId: "variantes",
    status: "blocked",
    confidence: 73,
    riskLevel: "high",
    humanMessage: "Correspondance incertaine sur #1061 : validation humaine requise.",
    evidence: ["Image produit non concluante (noir mat vs noir brillant)", "Variante commandée absente du Sheets fournisseur"],
    proposedActions: [{ type: "human_review", title: "Vérifier manuellement la variante #1061", requiresApproval: true }],
    blockedItems: ["#1061"],
    raw: { variantConfidence: 73, status: "blocked", reason: "L'image produit ne permet pas de confirmer la variante noire commandée.", recommendedAction: "validation_humaine" },
  },
  sheets: {
    agentId: "sheets",
    status: "completed",
    confidence: 92,
    riskLevel: "medium",
    humanMessage: "27 lignes lues, 8 colonnes mappées, 1 anomalie de prix détectée (+18 %).",
    evidence: ["Mapping complet produit / SKU / prix / délai / WhatsApp / fiabilité", "Lustre laiton : 78,00 € → 92,00 € chez Wang"],
    proposedActions: [{ type: "sheets_updates", title: "Mettre à jour 6 statuts de commande", requiresApproval: true }],
    blockedItems: ["LUM-LST-006 — hausse de prix à confirmer"],
    raw: { rowsRead: 27, mappedColumns: 8, anomalies: [{ sku: "LUM-LST-006", type: "price_increase", from: 78.0, to: 92.0, deltaPercent: 18 }], pendingWrites: 6 },
  },
  fournisseurs: {
    agentId: "fournisseurs",
    status: "completed",
    confidence: 94,
    riskLevel: "medium",
    humanMessage: "Chen est recommandé pour 8 commandes.",
    evidence: ["Prix le plus bas sur 6 produits", "Fiabilité fournisseur 92/100", "Délai moyen 8-12 jours", "14 commandes passées sans incident"],
    proposedActions: [{ type: "whatsapp_draft", title: "Envoyer message à Chen", requiresApproval: true }],
    blockedItems: [],
    raw: {
      recommendedSupplier: "Chen",
      reason: "Prix le plus bas, fiabilité 92/100, utilisé 14 fois sans problème.",
      price: 41.8,
      delay: "8-12 jours",
      marginEstimate: 53,
      confidence: 94,
      alternatives: [{ supplier: "Lisa", price: 44.2, delay: "6-10 jours", confidence: 87 }],
    },
  },
  prix: {
    agentId: "prix",
    status: "blocked",
    confidence: 71,
    riskLevel: "high",
    humanMessage: "Hausse fournisseur de 18 % sur le lustre laiton : marge 42 %, sous le seuil de 45 %.",
    evidence: ["Wang : 78,00 € → 92,00 € (+18 %)", "Marge estimée : 51 % → 42 %", "Seuil mémoire boutique : 45 % minimum"],
    proposedActions: [
      { type: "negotiate", title: "Demander une négociation à Wang", requiresApproval: true },
      { type: "switch_supplier", title: "Consulter Supplier Pro en alternative", requiresApproval: true },
    ],
    blockedItems: ["#1062 — commande suspendue en attente de décision"],
    raw: { sku: "LUM-LST-006", sellPrice: 159.9, supplierPrice: 92.0, previousSupplierPrice: 78.0, marginEstimate: 42, threshold: 45, decision: "validation_required" },
  },
  whatsapp: {
    agentId: "whatsapp",
    status: "completed",
    confidence: 91,
    riskLevel: "medium",
    humanMessage: "8 brouillons prêts, regroupés par fournisseur. Aucun envoi sans validation.",
    evidence: ["Images Shopify jointes sur 8/8", "Demande de confirmation prix / délai / stock incluse", "2 commandes exclues (variante incertaine)"],
    proposedActions: [{ type: "whatsapp_draft", title: "Valider les 8 messages fournisseurs", requiresApproval: true }],
    blockedItems: ["#1061", "#1065"],
    raw: { supplier: "Chen", channel: "whatsapp", status: "draft_ready", message: "Bonjour Chen, nouvelle commande à préparer…", attachedImage: "shopify_product_image_url", requiresApproval: true, blocked: false },
  },
  seo: {
    agentId: "seo",
    status: "completed",
    confidence: 88,
    riskLevel: "medium",
    humanMessage: "12 meta descriptions rédigées, 2 produits écartés faute de données suffisantes.",
    evidence: ["Ton premium respecté, 0 mot interdit", "Longueur meta : 128-158 caractères", "Aucune caractéristique inventée"],
    proposedActions: [{ type: "seo_update", title: "Modifier 12 meta descriptions", requiresApproval: true }],
    blockedItems: ["2 produits — dimensions absentes de la fiche"],
    raw: {
      productId: "gid://shopify/Product/8412…",
      currentIssues: ["meta_missing", "title_generic", "alt_missing"],
      proposedChanges: { title: "Lampe de chevet bois moderne", metaDescription: "Apportez une lumière douce et chaleureuse avec cette lampe de chevet en bois moderne. Design élégant pour chambre ou salon. ✓ Livraison gratuite." },
      confidence: 88,
      requiresApproval: true,
    },
  },
  conversion: {
    agentId: "conversion",
    status: "completed",
    confidence: 85,
    riskLevel: "medium",
    humanMessage: "Réassurance faible sur 5 best-sellers, page livraison incohérente.",
    evidence: ["Politique retours absente de 5 fiches", "Délais affichés 3-5 j vs réels 8-15 j"],
    proposedActions: [{ type: "page_fix", title: "Renforcer la réassurance de 5 fiches", requiresApproval: true }],
    blockedItems: [],
    raw: { pagesAnalyzed: 8, weakPoints: ["reassurance_missing", "delivery_confusing"], proposals: 5 },
  },
  sav: {
    agentId: "sav",
    status: "completed",
    confidence: 87,
    riskLevel: "high",
    humanMessage: "3 clients en attente > 24 h, 3 réponses préparées, 1 cas escaladé.",
    evidence: ["Réponses liées aux commandes exactes", "1 demande de remboursement routée vers Litiges"],
    proposedActions: [{ type: "customer_reply", title: "Valider 3 réponses clients", requiresApproval: true }],
    blockedItems: ["1 demande de remboursement — validation requise"],
    raw: { conversationsAnalyzed: 6, urgent: 3, drafts: 3, escalated: 1 },
  },
  litiges: {
    agentId: "litiges",
    status: "completed",
    confidence: 90,
    riskLevel: "high",
    humanMessage: "1 risque élevé détecté : mention « ma banque » sur une commande à 159,90 €.",
    evidence: ["Avis 1 étoile + mention banque", "Commande chère non livrée"],
    proposedActions: [{ type: "cautious_reply", title: "Valider la réponse prudente + geste proposé", requiresApproval: true }],
    blockedItems: [],
    raw: { risksDetected: 2, critical: 0, high: 1, recommendedGesture: "renvoi produit ou avoir 15 %" },
  },
  pages: {
    agentId: "pages",
    status: "completed",
    confidence: 90,
    riskLevel: "medium",
    humanMessage: "Page livraison incohérente et 1 reste d'anglais dans la FAQ.",
    evidence: ["Délais affichés 3-5 j vs réels 8-15 j", "Bloc « Shipping policy » non traduit"],
    proposedActions: [{ type: "page_fix", title: "Corriger les délais de la page Livraison", requiresApproval: true }],
    blockedItems: [],
    raw: { pagesChecked: 6, issues: ["delivery_delay_mismatch", "english_leftover_faq"], proposals: 2 },
  },
  collections: {
    agentId: "collections",
    status: "completed",
    confidence: 89,
    riskLevel: "low",
    humanMessage: "11 produits mal classés et 1 collection vide détectés.",
    evidence: ["11 produits publiés sans collection cohérente", "Collection « Promo hiver » vide"],
    proposedActions: [{ type: "reclassify", title: "Proposer 11 reclassements", requiresApproval: true }],
    blockedItems: [],
    raw: { collectionsChecked: 9, misfiled: 11, empty: 1 },
  },
  images: {
    agentId: "images",
    status: "blocked",
    confidence: 73,
    riskLevel: "high",
    humanMessage: "4 images de variantes ne confirment pas l'option vendue.",
    evidence: ["Plafonnier : image 3 montre la version 60 cm (vendue : 52 cm)", "9 alt images manquants"],
    proposedActions: [{ type: "image_fix", title: "Corriger 4 images de variantes", requiresApproval: true }],
    blockedItems: ["4 variantes — vérification visuelle humaine requise"],
    raw: { imagesChecked: 48, missingAlt: 9, mismatches: 4 },
  },
  rapport: {
    agentId: "rapport",
    status: "completed",
    confidence: 96,
    riskLevel: "low",
    humanMessage: "12 commandes analysées, 8 messages prêts, 2 commandes bloquées, 1 hausse de prix à trancher.",
    evidence: ["Chiffres consolidés depuis 8 agents", "Aucune action envoyée sans validation"],
    proposedActions: [{ type: "report", title: "Valider les 8 messages fournisseurs prêts", requiresApproval: true }],
    blockedItems: [],
    raw: {
      summary: "12 commandes analysées, 8 messages prêts, 2 commandes bloquées.",
      readyActions: 8,
      blockedActions: 2,
      highRiskItems: 1,
      nextBestAction: "Valider les 8 messages fournisseurs prêts.",
    },
  },
  "anti-betise": {
    agentId: "anti-betise",
    status: "completed",
    confidence: 96,
    riskLevel: "high",
    humanMessage: "2 blocages imposés, 1 validation exigée (prix), 12 modifications autorisées avec rollback.",
    evidence: ["#1061 : confiance variante 73/100 < seuil 80", "#1062 : hausse fournisseur +18 % > seuil 15 %", "12 meta : rollback complet vérifié"],
    proposedActions: [{ type: "human_review", title: "Trancher les 3 éléments en attente", requiresApproval: true }],
    blockedItems: ["#1061", "#1065", "#1062 (validation prix)"],
    raw: { decision: "blocked", reason: "La variante commandée ne correspond pas clairement à l'image produit.", requiredHumanAction: "Vérifier manuellement la variante avant envoi fournisseur.", riskLevel: "high", confidence: 73 },
  },
  shopify: {
    agentId: "shopify",
    status: "completed",
    confidence: 97,
    riskLevel: "low",
    humanMessage: "327 produits et 15 commandes lus, 12 écritures en attente de validation.",
    evidence: ["Lecture API Admin complète", "12 snapshots préparés"],
    proposedActions: [{ type: "apply_validated", title: "Appliquer les écritures validées", requiresApproval: true }],
    blockedItems: [],
    raw: { productsRead: 327, ordersRead: 15, pendingWrites: 12, snapshots: 12 },
  },
  fulfillment: {
    agentId: "fulfillment",
    status: "completed",
    confidence: 92,
    riskLevel: "medium",
    humanMessage: "1 commande sans tracking, 1 en retard détectées.",
    evidence: ["#1071 expédiée sans numéro de suivi", "#1069 payée hier, non préparée"],
    proposedActions: [{ type: "follow_up", title: "Préparer 2 relances de suivi", requiresApproval: true }],
    blockedItems: [],
    raw: { shipmentsTracked: 9, missingTracking: 1, late: 1 },
  },
  vip: {
    agentId: "vip",
    status: "completed",
    confidence: 88,
    riskLevel: "medium",
    humanMessage: "3 clients VIP identifiés, 1 geste commercial proposé.",
    evidence: ["Client à 4 commandes / 6 mois", "Panier moyen 84 €"],
    proposedActions: [{ type: "gesture", title: "Valider le code -10 % proposé", requiresApproval: true }],
    blockedItems: [],
    raw: { vipDetected: 3, gestures: 1 },
  },
};

// ── Scorecards ────────────────────────────────────────────────────────────────
export interface AgentScorecard {
  reliability: number;
  speed: number;
  evidenceQuality: number;
  prepared: number;
  blocked: number;
  revisions: number;
  risksDetected: number;
  avgConfidence: number;
  lastHighlight: string;
}

export const AGENT_SCORECARDS: Record<string, AgentScorecard> = {
  chef: { reliability: 95, speed: 93, evidenceQuality: 92, prepared: 24, blocked: 0, revisions: 2, risksDetected: 0, avgConfidence: 94, lastHighlight: "Plan « commandes du jour » en 6 étapes" },
  commandes: { reliability: 94, speed: 96, evidenceQuality: 91, prepared: 34, blocked: 3, revisions: 1, risksDetected: 5, avgConfidence: 92, lastHighlight: "12 commandes triées en 40 s" },
  produits: { reliability: 93, speed: 90, evidenceQuality: 94, prepared: 28, blocked: 2, revisions: 2, risksDetected: 6, avgConfidence: 93, lastHighlight: "14 fiches incomplètes documentées" },
  variantes: { reliability: 92, speed: 88, evidenceQuality: 95, prepared: 12, blocked: 4, revisions: 1, risksDetected: 7, avgConfidence: 84, lastHighlight: "Blocage #1061 (noir mat vs brillant)" },
  sheets: { reliability: 95, speed: 94, evidenceQuality: 90, prepared: 21, blocked: 1, revisions: 0, risksDetected: 3, avgConfidence: 93, lastHighlight: "Hausse Wang +18 % détectée" },
  fournisseurs: { reliability: 93, speed: 91, evidenceQuality: 93, prepared: 18, blocked: 1, revisions: 1, risksDetected: 2, avgConfidence: 91, lastHighlight: "Chen recommandé sur 8 commandes" },
  prix: { reliability: 94, speed: 92, evidenceQuality: 95, prepared: 9, blocked: 2, revisions: 0, risksDetected: 4, avgConfidence: 89, lastHighlight: "Marge lustre 42 % < seuil 45 %" },
  whatsapp: { reliability: 91, speed: 95, evidenceQuality: 89, prepared: 26, blocked: 2, revisions: 3, risksDetected: 2, avgConfidence: 90, lastHighlight: "8 brouillons regroupés par fournisseur" },
  seo: { reliability: 90, speed: 89, evidenceQuality: 92, prepared: 31, blocked: 4, revisions: 4, risksDetected: 2, avgConfidence: 88, lastHighlight: "12 meta sans mot interdit" },
  conversion: { reliability: 88, speed: 87, evidenceQuality: 88, prepared: 11, blocked: 0, revisions: 2, risksDetected: 3, avgConfidence: 85, lastHighlight: "Réassurance absente de 5 best-sellers" },
  sav: { reliability: 91, speed: 93, evidenceQuality: 90, prepared: 14, blocked: 1, revisions: 1, risksDetected: 4, avgConfidence: 87, lastHighlight: "3 réponses > 24 h préparées" },
  litiges: { reliability: 93, speed: 90, evidenceQuality: 94, prepared: 5, blocked: 1, revisions: 0, risksDetected: 6, avgConfidence: 90, lastHighlight: "Chargeback potentiel repéré tôt" },
  pages: { reliability: 92, speed: 88, evidenceQuality: 91, prepared: 7, blocked: 0, revisions: 1, risksDetected: 2, avgConfidence: 90, lastHighlight: "Délais livraison incohérents corrigés" },
  collections: { reliability: 90, speed: 91, evidenceQuality: 88, prepared: 13, blocked: 0, revisions: 1, risksDetected: 1, avgConfidence: 89, lastHighlight: "11 produits reclassés proposés" },
  images: { reliability: 89, speed: 86, evidenceQuality: 93, prepared: 10, blocked: 4, revisions: 2, risksDetected: 5, avgConfidence: 82, lastHighlight: "Image 60 cm vs variante 52 cm" },
  rapport: { reliability: 96, speed: 94, evidenceQuality: 96, prepared: 19, blocked: 0, revisions: 0, risksDetected: 0, avgConfidence: 95, lastHighlight: "Récap lisible en 30 secondes" },
  "anti-betise": { reliability: 96, speed: 92, evidenceQuality: 97, prepared: 0, blocked: 7, revisions: 1, risksDetected: 11, avgConfidence: 94, lastHighlight: "Variante incertaine sur #1061" },
  shopify: { reliability: 97, speed: 95, evidenceQuality: 90, prepared: 40, blocked: 0, revisions: 0, risksDetected: 0, avgConfidence: 96, lastHighlight: "12 snapshots avant écriture" },
  fulfillment: { reliability: 92, speed: 93, evidenceQuality: 89, prepared: 8, blocked: 0, revisions: 1, risksDetected: 3, avgConfidence: 91, lastHighlight: "#1071 sans tracking détectée" },
  vip: { reliability: 88, speed: 90, evidenceQuality: 86, prepared: 4, blocked: 0, revisions: 0, risksDetected: 0, avgConfidence: 88, lastHighlight: "3 VIP identifiés ce mois" },
};

// Note spécifique demandée : faux positifs de l'Anti-Bêtise (transparence).
export const ANTI_BETISE_STATS = {
  falsePositives: 1,
  criticalRisksAvoided: 2,
};

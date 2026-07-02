import type { MissionRun, MissionTemplate, ScheduledMission } from "./types";

// ─────────────────────────────────────────────────────────────────────────────
// Missions — templates immédiats, missions planifiées et exécutions scénarisées.
// ─────────────────────────────────────────────────────────────────────────────

export const MISSION_TEMPLATES: MissionTemplate[] = [
  {
    id: "commandes",
    title: "Récap commandes du jour",
    prompt: "Prépare le récap des commandes du jour et les messages fournisseurs.",
    description: "Analyse les commandes payées non traitées, compare les fournisseurs et prépare les messages à valider.",
    icon: "ShoppingCart",
    accent: "sky",
    tag: "commandes",
    estimatedAgents: ["chef", "commandes", "produits", "sheets", "fournisseurs", "prix", "whatsapp", "anti-betise", "rapport"],
  },
  {
    id: "audit",
    title: "Audit boutique complet",
    prompt: "Analyse ma boutique et dis-moi ce qui bloque, du catalogue au SAV.",
    description: "Passe en revue catalogue, SEO, commandes, pages et fournisseurs pour produire un état complet.",
    icon: "Gauge",
    accent: "brand",
    tag: "immediate",
    estimatedAgents: ["chef", "shopify", "produits", "seo", "commandes", "fournisseurs", "anti-betise", "rapport"],
  },
  {
    id: "catalogue",
    title: "Nettoyage catalogue",
    prompt: "Nettoie le catalogue et détecte les incohérences produits et variantes.",
    description: "Détecte produits mal classés, variantes ambiguës, images manquantes et incohérences.",
    icon: "Sparkles",
    accent: "emerald",
    tag: "catalogue",
    estimatedAgents: ["chef", "produits", "variantes", "collections", "images", "anti-betise", "rapport"],
  },
  {
    id: "seo",
    title: "Optimisation SEO produits",
    prompt: "Optimise les produits SEO faibles de la collection lampes de chevet.",
    description: "Détecte les fiches faibles et prépare titres, meta descriptions et descriptions HTML.",
    icon: "Search",
    accent: "violet",
    tag: "seo",
    estimatedAgents: ["chef", "shopify", "produits", "seo", "images", "collections", "anti-betise"],
  },
  {
    id: "fournisseurs",
    title: "Préparer messages fournisseurs",
    prompt: "Prépare les messages fournisseurs pour les commandes non traitées.",
    description: "Associe chaque commande au bon fournisseur et rédige les messages WhatsApp à valider.",
    icon: "MessageCircle",
    accent: "emerald",
    tag: "commandes",
    estimatedAgents: ["chef", "commandes", "produits", "sheets", "fournisseurs", "whatsapp", "anti-betise"],
  },
  {
    id: "warroom",
    title: "War Room : trouver ce qui bloque",
    prompt: "War Room : trouve ce qui bloque les ventes en ce moment.",
    description: "Analyse 360° pour identifier les causes probables d'une baisse de performance.",
    icon: "Radar",
    accent: "amber",
    tag: "warroom",
    estimatedAgents: ["chef", "shopify", "produits", "variantes", "commandes", "pages", "prix", "conversion", "anti-betise", "rapport"],
  },
  {
    id: "prix",
    title: "Vérifier prix et marges",
    prompt: "Vérifie mes prix, mes marges et mes fournisseurs.",
    description: "Recalcule les marges, repère les prix incohérents et les hausses fournisseurs à risque.",
    icon: "BadgeEuro",
    accent: "amber",
    tag: "immediate",
    estimatedAgents: ["chef", "prix", "fournisseurs", "sheets", "produits", "anti-betise"],
  },
  {
    id: "sav",
    title: "Analyser SAV urgent",
    prompt: "Analyse le SAV urgent et prépare les réponses prioritaires.",
    description: "Identifie les clients en attente, les litiges sensibles et prépare des réponses à valider.",
    icon: "LifeBuoy",
    accent: "rose",
    tag: "immediate",
    estimatedAgents: ["chef", "sav", "litiges", "vip", "commandes", "anti-betise"],
  },
  {
    id: "risque",
    title: "Analyse produits à risque",
    prompt: "Repère les produits à risque : ruptures, marges faibles, fournisseurs peu fiables.",
    description: "Croise stock, marge et fiabilité fournisseur pour isoler les produits sensibles.",
    icon: "AlertTriangle",
    accent: "amber",
    tag: "immediate",
    estimatedAgents: ["chef", "produits", "prix", "fournisseurs", "variantes", "anti-betise"],
  },
];

export const MISSION_TEMPLATES_BY_ID = Object.fromEntries(MISSION_TEMPLATES.map((m) => [m.id, m]));

// Suggestions affichées sous le champ de lancement (Dashboard)
export const SUGGESTIONS = ["commandes", "audit", "catalogue", "seo", "fournisseurs", "warroom", "prix", "sav"];

// ── Missions planifiées ──────────────────────────────────────────────────────
export const SCHEDULED_MISSIONS: ScheduledMission[] = [
  {
    id: "sched-1",
    title: "Brief du jour",
    schedule: "Tous les matins à 9h",
    cadence: "quotidien",
    description: "Préparer le brief du jour : commandes, SAV, produits faibles et actions urgentes.",
    enabled: true,
    nextRun: "Demain 09:00",
    lastResult: "6 actions préparées ce matin",
  },
  {
    id: "sched-2",
    title: "Audit SEO hebdomadaire",
    schedule: "Chaque lundi à 8h",
    cadence: "lundi",
    description: "Auditer les fiches produits au SEO faible et préparer les corrections.",
    enabled: true,
    nextRun: "Lundi 08:00",
    lastResult: "14 fiches faibles, 10 corrections prêtes",
  },
  {
    id: "sched-3",
    title: "Contrôle du soir",
    schedule: "Chaque soir à 19h",
    cadence: "soir",
    description: "Vérifier commandes non traitées, tracking manquant et messages fournisseurs.",
    enabled: true,
    nextRun: "Ce soir 19:00",
    lastResult: "3 commandes sans tracking signalées",
  },
  {
    id: "sched-4",
    title: "Revue fournisseurs mensuelle",
    schedule: "Le 1er de chaque mois",
    cadence: "mensuel",
    description: "Comparer prix, délais et fiabilité de tous les fournisseurs et signaler les dérives.",
    enabled: false,
    nextRun: "1er juillet 08:00",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Exécutions scénarisées (mission_runs)
// ─────────────────────────────────────────────────────────────────────────────

const COMMANDES_RUN: MissionRun = {
  id: "run-commandes",
  templateId: "commandes",
  title: "Récap commandes du jour",
  subtext: "Les agents analysent les commandes Shopify, les fournisseurs Google Sheets et préparent les actions à valider.",
  status: "en-cours",
  startedAt: "09:12",
  agentIds: ["chef", "commandes", "produits", "sheets", "fournisseurs", "prix", "whatsapp", "anti-betise", "rapport"],
  workStates: [
    { agentId: "chef", status: "Coordination", detail: "Mission lancée, 8 agents mobilisés.", done: false },
    { agentId: "commandes", status: "Lecture Shopify", detail: "12 commandes non traitées trouvées.", source: "Shopify", done: false },
    { agentId: "produits", status: "Vérification", detail: "Titres, images, SKU et variantes comparés.", source: "Catalogue", done: false },
    { agentId: "sheets", status: "Comparaison fournisseurs", detail: "27 lignes analysées dans le fichier fournisseurs.", source: "Google Sheets", done: false },
    { agentId: "fournisseurs", status: "Comparaison", detail: "Prix, délai et fiabilité comparés pour 9 commandes.", done: false },
    { agentId: "prix", status: "Calcul marge", detail: "Chen 53 % validé · alerte #1062 : marge 42 % < seuil.", done: false },
    { agentId: "whatsapp", status: "Préparation", detail: "8 messages fournisseurs prêts.", source: "WhatsApp", done: false },
    { agentId: "anti-betise", status: "Vérification", detail: "2 commandes bloquées : variante produit incertaine.", done: false },
    { agentId: "rapport", status: "Préparation", detail: "Résumé de mission en cours.", done: false },
  ],
  conversation: [
    { id: "m1", agentId: "chef", kind: "coordinate", text: "Je lance la mission commandes du jour. Agent Commandes, récupère les commandes non traitées. Agent Sheets, prépare les fournisseurs disponibles. Agent Anti-Bêtise, vérifie les correspondances produit avant tout message." },
    { id: "m2", agentId: "commandes", kind: "normal", source: "Shopify", text: "J'ai trouvé 12 commandes payées et non traitées. 9 sont simples, 3 nécessitent une vérification de variante." },
    { id: "m3", agentId: "produits", kind: "normal", source: "Catalogue", text: "Je compare titres Shopify, images, SKU et variantes. La commande #1059 correspond au plafonnier noir 52 cm, confiance 94/100." },
    { id: "m4", agentId: "sheets", kind: "normal", source: "Google Sheets", text: "Pour le plafonnier noir 52 cm, j'ai 2 fournisseurs : Chen à 41,80 € et Lisa à 44,20 €." },
    { id: "m5", agentId: "fournisseurs", kind: "normal", text: "Chen est moins cher, Lisa a un délai plus court (8-12 j contre 12-15 j). Les deux sont au-dessus du seuil de fiabilité." },
    { id: "m6", agentId: "prix", kind: "recommend", text: "Chen conserve une marge estimée de 53 %. Lisa descend à 49 %. Je recommande Chen sauf urgence client." },
    { id: "m6b", agentId: "prix", kind: "block", source: "Google Sheets", text: "Alerte sur #1062 : Wang passe le lustre laiton de 78,00 € à 92,00 € (+18 %). Marge estimée 42 %, sous le seuil de 45 %. Je suspends la commande et je demande une décision : négocier, changer de fournisseur ou ajuster le prix." },
    { id: "m7", agentId: "whatsapp", kind: "normal", source: "WhatsApp", text: "Message fournisseur prêt avec nom produit, variante, quantité et image Shopify. 8 brouillons au total." },
    { id: "m8", agentId: "anti-betise", kind: "block", text: "Je bloque 2 commandes pour variante incertaine (#1061, #1065) et je confirme la suspension de #1062 : hausse fournisseur > 15 % et marge sous seuil. Validation humaine requise sur les trois." },
    { id: "m9", agentId: "chef", kind: "coordinate", text: "Mission presque prête. 9 actions peuvent être validées, 3 restent à trancher : 2 variantes incertaines et 1 hausse de prix." },
    { id: "m10", agentId: "rapport", kind: "validate", text: "Rapport prêt : 12 commandes analysées, 8 messages fournisseurs, 6 écritures Google Sheets, 2 variantes bloquées, 1 décision prix en attente. Aucune action envoyée sans validation." },
  ],
  timeline: [
    { id: "t1", time: "09:12", agentId: "commandes", text: "a détecté 12 commandes non traitées", kind: "info" },
    { id: "t2", time: "09:14", agentId: "sheets", text: "a trouvé 3 fournisseurs possibles pour #1059", kind: "info" },
    { id: "t3", time: "09:15", agentId: "fournisseurs", text: "a comparé prix, délai et fiabilité", kind: "info" },
    { id: "t3b", time: "09:15", agentId: "prix", text: "a suspendu #1062 : hausse Wang +18 %, marge 42 %", kind: "block" },
    { id: "t4", time: "09:16", agentId: "anti-betise", text: "a bloqué 2 correspondances incertaines", kind: "block" },
    { id: "t5", time: "09:18", agentId: "whatsapp", text: "a préparé 8 messages fournisseurs", kind: "success" },
    { id: "t6", time: "09:20", agentId: "sheets", text: "a préparé 6 écritures Google Sheets", kind: "success" },
  ],
  sources: [
    { id: "src-shopify", label: "Shopify", icon: "Store", detail: "12 commandes lues" },
    { id: "src-sheets", label: "Google Sheets", icon: "Sheet", detail: "27 lignes fournisseurs" },
    { id: "src-catalogue", label: "Catalogue", icon: "Package", detail: "Variantes vérifiées" },
    { id: "src-whatsapp", label: "WhatsApp", icon: "MessageCircle", detail: "8 brouillons" },
  ],
  simulation: {
    title: "Simulation avant application",
    globalRisk: "moyen",
    humanValidationRequired: true,
    lines: [
      { label: "Messages fournisseurs préparés", value: "8", tone: "neutre" },
      { label: "Messages envoyés sans validation", value: "0", tone: "positif" },
      { label: "Commandes bloquées pour contrôle", value: "2", tone: "attention" },
      { label: "Commandes écrites dans Google Sheets", value: "6", tone: "neutre" },
      { label: "Images Shopify attachées aux brouillons", value: "8", tone: "neutre" },
      { label: "Produits Shopify modifiés", value: "0", tone: "positif" },
    ],
  },
  result: {
    summary:
      "12 commandes analysées, 9 prêtes à traiter, 2 bloquées (variante incertaine) et 1 suspendue (hausse de prix fournisseur). Aucune action n'a été envoyée sans validation.",
    stats: [
      { label: "Commandes analysées", value: "12", tone: "neutre" },
      { label: "Commandes prêtes", value: "9", tone: "positif" },
      { label: "Messages fournisseurs", value: "8", tone: "neutre" },
      { label: "Bloquées / à trancher", value: "3", tone: "risque" },
      { label: "Écritures Google Sheets", value: "6", tone: "neutre" },
      { label: "Envoyées sans validation", value: "0", tone: "positif" },
    ],
    table: {
      columns: ["Commande", "Produit", "Variante", "Fournisseur", "Prix", "Délai", "Confiance", "Statut"],
      rows: [
        { order: "#1058", product: "Lampe bois moderne", variant: "Blanc chaud", supplier: "Chen", price: "18,40 €", delay: "8-12 j", confidence: 94, status: "pret" },
        { order: "#1059", product: "Plafonnier noir", variant: "Noir 52 cm", supplier: "Chen", price: "41,80 €", delay: "12-15 j", confidence: 91, status: "pret" },
        { order: "#1060", product: "Suspension verre", variant: "Doré", supplier: "Lisa", price: "27,10 €", delay: "6-10 j", confidence: 87, status: "pret" },
        { order: "#1061", product: "Lampe chevet métal", variant: "Noir", supplier: "À vérifier", price: "—", delay: "—", confidence: 62, status: "bloque" },
        { order: "#1062", product: "Lustre laiton", variant: "Laiton", supplier: "Wang (+18 %)", price: "92,00 €", delay: "12-15 j", confidence: 71, status: "verifier" },
      ],
    },
    proposedActions: [
      "Envoyer 8 messages fournisseurs",
      "Mettre à jour 6 lignes Google Sheets",
      "Demander vérification manuelle pour 2 commandes",
      "Trancher la hausse de prix Wang (+18 %) sur #1062",
      "Créer un rapport commandes du jour",
    ],
  },
  actionIds: ["a-001", "a-004", "a-007"],
};

const SEO_RUN: MissionRun = {
  id: "run-seo",
  templateId: "seo",
  title: "Optimisation SEO produits",
  subtext: "Les agents auditent la collection lampes de chevet et préparent des corrections SEO avec rollback.",
  status: "en-cours",
  startedAt: "10:02",
  agentIds: ["chef", "shopify", "produits", "seo", "images", "collections", "anti-betise"],
  workStates: [
    { agentId: "chef", status: "Coordination", detail: "Mission SEO lancée sur la collection lampes de chevet.", done: false },
    { agentId: "shopify", status: "Lecture Shopify", detail: "Collection récupérée : 32 produits.", source: "Shopify", done: false },
    { agentId: "produits", status: "Analyse", detail: "32 produits listés, champs manquants détectés.", source: "Catalogue", done: false },
    { agentId: "seo", status: "Préparation", detail: "14 fiches faibles, 10 optimisations prêtes.", done: false },
    { agentId: "images", status: "Vérification", detail: "Alt images contrôlés sur 32 produits.", done: false },
    { agentId: "collections", status: "Analyse", detail: "Maillage interne vérifié.", done: false },
    { agentId: "anti-betise", status: "Vérification", detail: "4 produits bloqués (déjà validés ou incertains).", done: false },
  ],
  conversation: [
    { id: "m1", agentId: "chef", kind: "coordinate", text: "Mission SEO sur la collection lampes de chevet. Agent Shopify, récupère la collection. Agent SEO, repère les fiches faibles. Agent Anti-Bêtise, protège les produits déjà validés." },
    { id: "m2", agentId: "shopify", kind: "normal", source: "Shopify", text: "Collection récupérée : 32 produits actifs dans « Lampes de chevet »." },
    { id: "m3", agentId: "produits", kind: "normal", source: "Catalogue", text: "14 produits ont une meta description manquante ou un titre trop générique." },
    { id: "m4", agentId: "seo", kind: "normal", text: "Je prépare des titres naturels et des meta descriptions sous 160 caractères, ton premium conforme à la mémoire boutique." },
    { id: "m5", agentId: "images", kind: "normal", text: "9 produits ont un alt image vide. Je prépare des textes alternatifs cohérents avec la variante." },
    { id: "m6", agentId: "anti-betise", kind: "block", text: "Je bloque 4 produits : 2 verrouillés (déjà validés récemment) et 2 avec données insuffisantes — dimensions absentes, je refuse d'inventer. Rollback préparé pour les 10 autres." },
    { id: "m7", agentId: "seo", kind: "validate", text: "10 optimisations prêtes, score de confiance moyen 89/100. Avant/après disponible pour chaque fiche." },
  ],
  timeline: [
    { id: "t1", time: "10:02", agentId: "shopify", text: "a récupéré la collection (32 produits)", kind: "info" },
    { id: "t2", time: "10:04", agentId: "seo", text: "a détecté 14 fiches faibles", kind: "info" },
    { id: "t3", time: "10:06", agentId: "anti-betise", text: "a bloqué 4 produits", kind: "block" },
    { id: "t4", time: "10:08", agentId: "seo", text: "a préparé 10 optimisations", kind: "success" },
    { id: "t5", time: "10:09", agentId: "seo", text: "rollback sauvegardé pour 10 produits", kind: "rollback" },
  ],
  sources: [
    { id: "src-shopify", label: "Shopify", icon: "Store", detail: "32 produits" },
    { id: "src-catalogue", label: "Catalogue", icon: "Package", detail: "14 fiches faibles" },
    { id: "src-memory", label: "Mémoire boutique", icon: "BrainCircuit", detail: "Règles SEO" },
  ],
  simulation: {
    title: "Simulation avant application",
    globalRisk: "moyen",
    humanValidationRequired: true,
    lines: [
      { label: "Produits qui seront modifiés", value: "10", tone: "neutre" },
      { label: "Prix changés", value: "0", tone: "positif" },
      { label: "Meta descriptions remplacées", value: "10", tone: "neutre" },
      { label: "Alt images ajoutés", value: "9", tone: "neutre" },
      { label: "Collections impactées", value: "1", tone: "neutre" },
      { label: "Rollbacks préparés", value: "10", tone: "positif" },
    ],
  },
  result: {
    summary:
      "32 produits analysés, 14 fiches faibles détectées, 10 optimisations prêtes et 4 produits bloqués. Score de confiance moyen : 89/100.",
    stats: [
      { label: "Produits analysés", value: "32", tone: "neutre" },
      { label: "Fiches faibles", value: "14", tone: "attention" },
      { label: "Optimisations prêtes", value: "10", tone: "positif" },
      { label: "Produits bloqués", value: "4", tone: "risque" },
      { label: "Rollbacks préparés", value: "10", tone: "positif" },
      { label: "Confiance moyenne", value: "89/100", tone: "positif" },
    ],
    proposedActions: [
      "Modifier 10 meta descriptions",
      "Ajouter 9 alt images",
      "Réécrire 6 titres trop génériques",
      "Préparer 10 rollbacks",
      "Créer un rapport SEO collection",
    ],
  },
  actionIds: ["a-002"],
};

const WARROOM_RUN: MissionRun = {
  id: "run-warroom",
  templateId: "warroom",
  title: "War Room : trouver ce qui bloque",
  subtext: "Analyse 360° de la boutique pour identifier les causes probables d'une baisse de performance.",
  status: "en-cours",
  startedAt: "11:30",
  agentIds: ["chef", "shopify", "produits", "variantes", "commandes", "pages", "prix", "conversion", "anti-betise", "rapport"],
  workStates: [
    { agentId: "chef", status: "Coordination", detail: "War Room ouverte, 8 agents en analyse parallèle.", done: false },
    { agentId: "shopify", status: "Lecture Shopify", detail: "Produits, collections et pages chargés.", source: "Shopify", done: false },
    { agentId: "produits", status: "Analyse", detail: "3 best-sellers indisponibles détectés.", done: false },
    { agentId: "variantes", status: "Vérification", detail: "7 variantes par défaut en rupture.", done: false },
    { agentId: "commandes", status: "Analyse", detail: "Volume commandes en baisse de 14 %.", source: "Shopify", done: false },
    { agentId: "pages", status: "Vérification", detail: "Page livraison incohérente.", done: false },
    { agentId: "prix", status: "Analyse", detail: "Aucune anomalie de prix majeure.", done: false },
    { agentId: "conversion", status: "Analyse", detail: "Réassurance faible sur 5 fiches.", done: false },
    { agentId: "anti-betise", status: "Vérification", detail: "Vérifie les preuves avant conclusions.", done: false },
    { agentId: "rapport", status: "Préparation", detail: "Synthèse des causes en cours.", done: false },
  ],
  conversation: [
    { id: "m1", agentId: "chef", kind: "coordinate", text: "War Room ouverte. Chaque agent analyse son périmètre : produits, variantes, commandes, pages, prix et conversion. On cherche ce qui bloque les ventes." },
    { id: "m2", agentId: "produits", kind: "normal", source: "Catalogue", text: "3 produits best-sellers sont indisponibles. Impact estimé élevé sur le chiffre." },
    { id: "m3", agentId: "variantes", kind: "normal", text: "7 produits ont une variante par défaut en rupture. Le client tombe sur « indisponible » par défaut." },
    { id: "m4", agentId: "pages", kind: "normal", text: "La page livraison annonce 3-5 jours alors que les délais réels sont de 8-15 jours. Incohérence de réassurance." },
    { id: "m5", agentId: "conversion", kind: "normal", text: "Réassurance faible sur 5 fiches best-sellers : pas de mention retours ni de garantie visible." },
    { id: "m6", agentId: "anti-betise", kind: "block", text: "Je confirme les preuves avant de conclure. La baisse de commandes (-14 %) est corrélée aux ruptures best-sellers, pas à un problème de prix." },
    { id: "m7", agentId: "rapport", kind: "validate", text: "War Room terminée. 4 causes probables classées par impact, avec actions prêtes à préparer." },
  ],
  timeline: [
    { id: "t1", time: "11:30", agentId: "produits", text: "a détecté 3 best-sellers indisponibles", kind: "block" },
    { id: "t2", time: "11:32", agentId: "variantes", text: "a détecté 7 variantes par défaut en rupture", kind: "block" },
    { id: "t3", time: "11:34", agentId: "pages", text: "a relevé une page livraison incohérente", kind: "info" },
    { id: "t4", time: "11:36", agentId: "anti-betise", text: "a corrélé la baisse aux ruptures best-sellers", kind: "info" },
    { id: "t5", time: "11:38", agentId: "rapport", text: "a synthétisé 4 causes probables", kind: "success" },
  ],
  sources: [
    { id: "src-shopify", label: "Shopify", icon: "Store", detail: "Produits & pages" },
    { id: "src-catalogue", label: "Catalogue", icon: "Package", detail: "Best-sellers" },
    { id: "src-orders", label: "Commandes", icon: "ShoppingCart", detail: "-14 % volume" },
  ],
  simulation: {
    title: "Simulation des corrections proposées",
    globalRisk: "moyen",
    humanValidationRequired: true,
    lines: [
      { label: "Variantes par défaut à réactiver", value: "7", tone: "neutre" },
      { label: "Best-sellers à réapprovisionner", value: "3", tone: "attention" },
      { label: "Page livraison à corriger", value: "1", tone: "neutre" },
      { label: "Fiches à renforcer (réassurance)", value: "5", tone: "neutre" },
      { label: "Prix modifiés", value: "0", tone: "positif" },
    ],
  },
  result: {
    summary:
      "War Room terminée. 4 causes probables identifiées, classées par impact, avec des actions prêtes à préparer pour le centre de validation.",
    stats: [
      { label: "Causes identifiées", value: "4", tone: "attention" },
      { label: "Best-sellers indisponibles", value: "3", tone: "risque" },
      { label: "Variantes en rupture", value: "7", tone: "attention" },
      { label: "Pages incohérentes", value: "1", tone: "neutre" },
      { label: "Anomalies de prix", value: "0", tone: "positif" },
      { label: "Actions prêtes à préparer", value: "4", tone: "neutre" },
    ],
    causes: [
      { title: "3 produits best-sellers sont indisponibles", impact: "eleve", action: "Vérifier les variantes et réactiver les options disponibles." },
      { title: "7 produits ont une variante par défaut en rupture", impact: "moyen", action: "Changer la variante par défaut ou masquer les variantes indisponibles." },
      { title: "Page livraison incohérente", impact: "moyen", action: "Corriger les délais affichés (3-5 j → 8-15 j)." },
      { title: "12 produits sans meta description", impact: "faible", action: "Préparer les corrections SEO." },
    ],
    proposedActions: [
      "Réactiver la variante par défaut de 7 produits",
      "Corriger les délais de la page Livraison",
      "Préparer le réapprovisionnement de 3 best-sellers",
      "Renforcer la réassurance de 5 fiches",
    ],
  },
  actionIds: ["a-005", "a-006"],
};

export const RUNS_BY_TEMPLATE: Record<string, MissionRun> = {
  commandes: COMMANDES_RUN,
  fournisseurs: COMMANDES_RUN,
  seo: SEO_RUN,
  warroom: WARROOM_RUN,
};

// Retourne l'exécution scénarisée la plus proche d'un template ou prompt.
export function buildRunForTemplate(templateId: string): MissionRun {
  return RUNS_BY_TEMPLATE[templateId] ?? COMMANDES_RUN;
}

export { COMMANDES_RUN, SEO_RUN, WARROOM_RUN };

// ─────────────────────────────────────────────────────────────────────────────
// AgentOffice Commerce — modèle de données
// Architecture pensée autour des entités décrites dans la spec : shops, agents,
// missions, mission_runs, agent_messages, tool_calls, approvals, action_drafts,
// rollback_snapshots, shop_memory, connectors, supplier_rows, supplier_matches,
// whatsapp_drafts, shopify_changes, activity_log.
// ─────────────────────────────────────────────────────────────────────────────

export type Risk = "faible" | "moyen" | "eleve";

export type AgentCategory = "direction" | "shopify" | "seo" | "ops" | "sav";

export type AgentAccent =
  | "brand"
  | "violet"
  | "emerald"
  | "amber"
  | "sky"
  | "rose"
  | "teal"
  | "indigo"
  | "slate";

export type AgentStatusKey =
  | "disponible"
  | "analyse"
  | "lecture-shopify"
  | "lecture-sheets"
  | "preparation"
  | "verification"
  | "bloque"
  | "attente-validation"
  | "termine";

export interface Agent {
  id: string;
  name: string;
  category: AgentCategory;
  accent: AgentAccent;
  icon: string; // clé d'icône lucide, résolue dans la couche UI
  role: string; // une ligne
  description: string; // paragraphe
  access: string[];
  allowed: string[];
  forbidden: string[];
  riskLevel: Risk;
  lastActivity: string;
  status: AgentStatusKey;
}

// ── Scores boutique ──────────────────────────────────────────────────────────
export interface SubScore {
  key: string;
  label: string;
  score: number;
  trend: number; // évolution depuis hier
  icon: string;
  explanation: string;
  factors: string[]; // ce qui fait baisser le score
  agentId: string; // agent en charge de cette dimension
}

export interface ShopScore {
  overall: number;
  trend: number;
  label: string;
  lastScan: string;
  subscores: SubScore[];
}

// ── Brief du jour ────────────────────────────────────────────────────────────
export type BriefTone = "neutre" | "positif" | "attention" | "risque";
export interface BriefItem {
  id: string;
  count: number;
  label: string;
  detail: string;
  tone: BriefTone;
  icon: string;
}

// ── Catalogue Shopify ────────────────────────────────────────────────────────
export type ProductStatus = "actif" | "brouillon" | "archive";
export interface Product {
  id: string;
  handle: string;
  title: string;
  sku: string;
  variant: string;
  collection: string;
  price: number;
  cost: number;
  supplierId: string;
  status: ProductStatus;
  gradient: [string, string]; // visuel produit (placeholder premium)
  emoji: string;
  seoScore: number;
  metaDescription: string | null;
  altImage: string | null;
  inventory: number;
  issues: string[];
}

// ── Commandes ────────────────────────────────────────────────────────────────
export type OrderStatus =
  | "a-traiter"
  | "pret"
  | "bloque"
  | "en-retard"
  | "expedie"
  | "sans-tracking";
export interface Order {
  id: string; // ex #1058
  customer: string;
  country: string;
  productTitle: string;
  variant: string;
  qty: number;
  amount: number;
  paidAt: string;
  status: OrderStatus;
  supplierRecommended: string | null;
  supplierPrice: number | null;
  delay: string | null;
  confidence: number;
  note?: string;
}

// ── Fournisseurs ─────────────────────────────────────────────────────────────
export interface Supplier {
  id: string;
  name: string;
  country: string;
  whatsapp: string;
  reliability: number;
  avgDelay: string;
  notes: string;
}

// Lignes du Google Sheets fournisseurs
export interface SupplierRow {
  productName: string;
  sku: string;
  supplier: string;
  price: number;
  delay: string;
  whatsapp: string;
  reliability: number;
  status: string;
}

export interface SupplierOption {
  supplier: string;
  price: number;
  delay: string;
  margin: number;
  reliability: number;
}

export interface SupplierMatch {
  orderId: string;
  productMatch: string;
  confidence: number;
  recommended: string | null;
  reason: string;
  options: SupplierOption[];
}

// ── Brouillons WhatsApp ──────────────────────────────────────────────────────
export type DraftStatus = "pret" | "bloque" | "valide" | "modifie";
export interface WhatsAppDraft {
  id: string;
  orderId: string;
  supplier: string;
  productTitle: string;
  variant: string;
  qty: number;
  country: string;
  expectedPrice: number | null;
  requestedDelay: string;
  body: string;
  status: DraftStatus;
  emoji: string;
}

// ── Actions à valider (approvals / action_drafts) ────────────────────────────
export type ActionSource =
  | "shopify"
  | "sheets"
  | "whatsapp"
  | "seo"
  | "commandes"
  | "prix";

export type ActionStatus =
  | "brouillon"
  | "simulation-prete"
  | "a-valider"
  | "valide"
  | "applique"
  | "refuse"
  | "bloque"
  | "restaure";

export interface BeforeAfterField {
  field: string;
  before: string;
  after: string;
}

export interface BeforeAfter {
  productTitle: string;
  emoji: string;
  fields: BeforeAfterField[];
  seoImpact: string;
}

// Journal d'outils (tool_calls) attaché à une action
export interface ActionLog {
  time: string;
  agentId: string;
  text: string;
  kind: "read" | "prepare" | "check" | "block" | "rollback";
}

// Élément concerné par une action (produit, commande, ligne…)
export interface ActionElement {
  label: string;
  detail: string;
  emoji?: string;
  gradient?: [string, string];
}

// Détail de simulation propre à une action (ce qui change / ne change pas)
export interface ActionSimulation {
  willChange: { label: string; value: string }[];
  wontChange: string[];
  globalRisk: Risk;
  rollbackAvailable: boolean;
  impact?: string;
}

export interface ApprovalAction {
  id: string;
  title: string;
  source: ActionSource;
  agentId: string;
  verifiedById: string;
  risk: Risk;
  confidence: number;
  rollbackAvailable: boolean;
  status: ActionStatus;
  itemCount: number;
  missionId: string;
  missionTitle: string;
  proofs: string[];
  beforeAfter?: BeforeAfter[];
  blockedReason?: string;
  description?: string;
  elements?: ActionElement[];
  simulation?: ActionSimulation;
  logs?: ActionLog[];
}

// ── Historique & rollback ────────────────────────────────────────────────────
export interface HistoryEntry {
  id: string;
  date: string;
  missionTitle: string;
  agentId: string;
  verifiedById: string;
  action: string;
  itemsCount: number;
  validatedBy: string;
  snapshotAvailable: boolean;
  status: "applique" | "restaure";
}

// ── Activité ─────────────────────────────────────────────────────────────────
export interface ActivityEntry {
  id: string;
  time: string;
  agentId: string;
  text: string;
  type: "info" | "block" | "success" | "rollback";
}

// ── Conversation d'équipe ────────────────────────────────────────────────────
export type MessageKind = "normal" | "block" | "recommend" | "validate" | "coordinate";
export interface AgentMessage {
  id: string;
  agentId: string;
  text: string;
  kind: MessageKind;
  source?: string; // source consultée (Shopify, Google Sheets…)
}

// ── Étapes d'une mission (timeline + statut agent en direct) ──────────────────
export interface AgentWorkState {
  agentId: string;
  status: string; // libellé de statut (ex "Lecture Shopify")
  detail: string;
  source?: string;
  done: boolean;
}

export interface TimelineStep {
  id: string;
  time: string;
  agentId: string;
  text: string;
  kind: "info" | "block" | "success" | "rollback";
}

// ── Simulation avant application ──────────────────────────────────────────────
export interface SimulationLine {
  label: string;
  value: string;
  tone: BriefTone;
}
export interface Simulation {
  title: string;
  lines: SimulationLine[];
  globalRisk: Risk;
  humanValidationRequired: boolean;
}

// ── Résultat de mission ──────────────────────────────────────────────────────
export interface ResultStat {
  label: string;
  value: string;
  tone: BriefTone;
}
export interface ResultTableRow {
  order: string;
  product: string;
  variant: string;
  supplier: string;
  price: string;
  delay: string;
  confidence: number;
  status: "pret" | "bloque" | "verifier";
}
export interface MissionResult {
  summary: string;
  stats: ResultStat[];
  table?: {
    columns: string[];
    rows: ResultTableRow[];
  };
  proposedActions: string[];
  causes?: {
    title: string;
    impact: Risk;
    action: string;
  }[];
}

// ── Templates de mission ─────────────────────────────────────────────────────
export type MissionTag = "immediate" | "warroom" | "seo" | "commandes" | "catalogue";
export interface MissionTemplate {
  id: string;
  title: string;
  prompt: string;
  description: string;
  icon: string;
  accent: AgentAccent;
  tag: MissionTag;
  estimatedAgents: string[];
}

// ── Missions planifiées ──────────────────────────────────────────────────────
export type Cadence = "quotidien" | "lundi" | "soir" | "hebdo" | "mensuel";
export interface ScheduledMission {
  id: string;
  title: string;
  schedule: string;
  cadence: Cadence;
  description: string;
  enabled: boolean;
  nextRun: string;
  lastResult?: string;
  time?: string;
  agentIds?: string[];
  autonomy?: number;
  requireValidation?: boolean;
  notify?: boolean;
}

export type MissionStatus =
  | "en-attente"
  | "en-cours"
  | "en-verification"
  | "actions-pretes"
  | "validation-requise"
  | "terminee"
  | "bloquee"
  | "annulee";

// L'exécution scénarisée d'une mission (mission_run)
export interface MissionRun {
  id: string;
  templateId: string;
  title: string;
  subtext: string;
  status: MissionStatus;
  startedAt: string;
  agentIds: string[];
  workStates: AgentWorkState[];
  conversation: AgentMessage[];
  timeline: TimelineStep[];
  sources: { id: string; label: string; icon: string; detail: string }[];
  simulation: Simulation;
  result: MissionResult;
  actionIds: string[];
}

// ── Connecteurs ──────────────────────────────────────────────────────────────
export type ConnectorStatus = "connecte" | "erreur" | "permissions" | "sync";
export interface ConnectorScope {
  label: string;
  granted: boolean;
}

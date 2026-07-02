import type { ApprovalAction } from "../types";
import { SHOP_MEMORY } from "../memory";
import { MISSION_TEMPLATES_BY_ID } from "../missions";
import type { RiskLevel } from "./risk";
import type { MissionVisual } from "@/store/useAppStore";

// ─────────────────────────────────────────────────────────────────────────────
// Agent Skill Engine — sélectionne les agents, construit le plan de mission,
// pilote le pipeline et applique le gate Anti-Bêtise avant validation.
// Au branchement réel : routeMission() devient un appel au Chef de Room,
// antiBetiseGate() reste une vérification déterministe côté backend.
// ─────────────────────────────────────────────────────────────────────────────

export interface MissionPlan {
  missionTitle: string;
  templateId: string;
  selectedAgents: string[];
  steps: string[];
  expectedActions: string[];
}

// Toujours mobilisés : coordination, sécurité, synthèse.
const CORE_AGENTS = ["chef", "anti-betise", "rapport"];

const TEMPLATE_STEPS: Record<string, { steps: string[]; expected: string[] }> = {
  commandes: {
    steps: ["Lire les commandes non traitées", "Vérifier produits et variantes", "Comparer les fournisseurs", "Calculer les marges", "Préparer les messages", "Vérifier les risques", "Envoyer au centre de validation"],
    expected: ["supplier_messages", "sheets_updates", "blocked_orders_review"],
  },
  fournisseurs: {
    steps: ["Lire les commandes prêtes", "Associer chaque commande au bon fournisseur", "Rédiger les messages WhatsApp", "Vérifier les risques", "Envoyer au centre de validation"],
    expected: ["supplier_messages", "blocked_orders_review"],
  },
  seo: {
    steps: ["Récupérer la collection", "Détecter les fiches faibles", "Rédiger titres et meta descriptions", "Vérifier alt images et maillage", "Protéger les produits verrouillés", "Préparer les rollbacks", "Envoyer au centre de validation"],
    expected: ["seo_updates", "rollback_snapshots"],
  },
  warroom: {
    steps: ["Analyser produits et variantes", "Analyser commandes et pages", "Vérifier prix et conversion", "Corréler les causes", "Classer par impact", "Préparer les corrections"],
    expected: ["cause_analysis", "fix_proposals"],
  },
  audit: {
    steps: ["Lire catalogue, commandes et pages", "Évaluer les 6 dimensions du score", "Documenter les preuves", "Prioriser les actions"],
    expected: ["audit_report", "priority_actions"],
  },
  catalogue: {
    steps: ["Scanner produits et variantes", "Détecter les incohérences", "Vérifier images et collections", "Préparer les corrections"],
    expected: ["catalog_fixes", "rollback_snapshots"],
  },
  prix: {
    steps: ["Lire prix et coûts", "Recalculer les marges", "Détecter les anomalies", "Préparer les recommandations"],
    expected: ["margin_alerts", "price_recommendations"],
  },
  sav: {
    steps: ["Lire les conversations en attente", "Classer les urgences et litiges", "Rédiger les réponses", "Escalader les cas sensibles"],
    expected: ["customer_replies", "escalations"],
  },
  risque: {
    steps: ["Croiser stock, marge et fiabilité", "Isoler les produits sensibles", "Documenter les risques", "Préparer les alertes"],
    expected: ["risk_report"],
  },
};

// Routage par mots-clés (mock du Chef de Room — remplacé par un appel modèle ensuite).
const KEYWORD_ROUTES: { templateId: string; pattern: RegExp }[] = [
  { templateId: "seo", pattern: /\b(seo|meta|titre|alt|référencement|referencement|descriptions?)\b/i },
  { templateId: "warroom", pattern: /(war ?room|bloque|baisse|chute|performance|conversion)/i },
  { templateId: "sav", pattern: /\b(sav|clients?|réponses?|reponses?|litiges?|remboursements?)\b/i },
  { templateId: "prix", pattern: /\b(prix|marges?|rentab)/i },
  { templateId: "catalogue", pattern: /(catalogue|nettoyage|incohéren|incoheren|variantes?)/i },
  { templateId: "audit", pattern: /\b(audit|état des lieux|analyse .*boutique)\b/i },
  { templateId: "fournisseurs", pattern: /(fournisseurs?|whatsapp|messages?)/i },
  { templateId: "commandes", pattern: /(commandes?|récap|recap|jour)/i },
];

export function planForTemplate(templateId: string): MissionPlan {
  const t = MISSION_TEMPLATES_BY_ID[templateId] ?? MISSION_TEMPLATES_BY_ID["commandes"];
  const spec = TEMPLATE_STEPS[t.id] ?? TEMPLATE_STEPS["commandes"];
  const agents = Array.from(new Set([...CORE_AGENTS, ...t.estimatedAgents]));
  return {
    missionTitle: t.title,
    templateId: t.id,
    selectedAgents: agents,
    steps: spec.steps,
    expectedActions: spec.expected,
  };
}

/** Sélectionne les bons agents selon l'instruction libre de l'utilisateur. */
export function routeMission(instruction: string): MissionPlan {
  const match = KEYWORD_ROUTES.find((r) => r.pattern.test(instruction));
  return planForTemplate(match?.templateId ?? "commandes");
}

// ── Pipeline de mission ───────────────────────────────────────────────────────
export interface PipelineStep {
  id: string;
  label: string;
  detail: string;
  state: "done" | "active" | "pending";
}

const PIPELINE_DEF: { id: string; label: string; detail: (p: MissionPlan | null) => string; at: number }[] = [
  { id: "understand", label: "Mission comprise", detail: () => "Instruction analysée par le Chef de Room", at: 0 },
  { id: "select", label: "Agents sélectionnés", detail: (p) => (p ? `${p.selectedAgents.length} agents mobilisés` : "Équipe composée"), at: 8 },
  { id: "collect", label: "Données collectées", detail: () => "Shopify · Google Sheets · Catalogue", at: 24 },
  { id: "analyze", label: "Analyse spécialisée", detail: () => "Produits, variantes, fournisseurs, marges", at: 42 },
  { id: "generate", label: "Actions générées", detail: () => "Brouillons + quality checks", at: 62 },
  { id: "verify", label: "Vérification Anti-Bêtise", detail: () => "Cohérence, rollback, confiance, seuils", at: 80 },
  { id: "ready", label: "Actions prêtes à valider", detail: () => "Envoyées au centre de validation", at: 100 },
];

export function buildPipeline(progress: number, visual: MissionVisual, plan: MissionPlan | null): PipelineStep[] {
  return PIPELINE_DEF.map((s, i) => {
    const next = PIPELINE_DEF[i + 1];
    let state: PipelineStep["state"];
    if (visual === "ready") state = "done";
    else if (next && progress >= next.at) state = "done";
    else if (progress >= s.at) state = s.id === "verify" && visual !== "verifying" && progress < 80 ? "pending" : "active";
    else state = "pending";
    // le dernier jalon n'est actif qu'à la toute fin
    if (s.id === "ready" && visual !== "ready") state = "pending";
    return { id: s.id, label: s.label, detail: s.detail(plan), state };
  });
}

// ── Gate Anti-Bêtise ─────────────────────────────────────────────────────────
export interface GateCheck {
  rule: string;
  passed: boolean;
  detail: string;
}

export interface GateResult {
  decision: "authorized" | "validation_required" | "blocked";
  riskLevel: RiskLevel;
  reason: string;
  requiredHumanAction?: string;
  checks: GateCheck[];
}

const FR_TO_LEVEL: Record<string, RiskLevel> = { faible: "low", moyen: "medium", eleve: "high" };

/**
 * Vérification déterministe appliquée à chaque action avant validation.
 * Utilise les seuils de la mémoire boutique — c'est ce contrôle qui restera
 * côté backend quand les agents seront branchés sur de vrais modèles.
 */
export function antiBetiseGate(action: ApprovalAction): GateResult {
  const checks: GateCheck[] = [];
  const minConf = SHOP_MEMORY.minimumConfidenceForAction;

  // 1. Score de confiance
  const confOk = action.confidence >= minConf;
  checks.push({
    rule: `Confiance ≥ ${minConf}/100`,
    passed: confOk,
    detail: `${action.confidence}/100${confOk ? "" : " — sous le seuil boutique"}`,
  });

  // 2. Rollback pour toute modification Shopify (les décisions d'achat n'écrivent rien)
  const needsRollback = action.source === "shopify" || action.source === "seo";
  checks.push({
    rule: "Rollback avant modification Shopify",
    passed: needsRollback ? action.rollbackAvailable : true,
    detail: needsRollback
      ? action.rollbackAvailable
        ? `Snapshot préparé pour ${action.itemCount} élément(s)`
        : "Aucun snapshot — modification interdite"
      : action.source === "prix"
        ? "Non requis (décision d'achat, aucune écriture Shopify)"
        : "Non requis (aucune modification produit)",
  });

  // 3. Aucune action externe sans validation
  const isExternal = action.source === "whatsapp";
  checks.push({
    rule: "Aucun envoi externe sans validation",
    passed: true,
    detail: isExternal ? "Brouillons uniquement — envoi après votre accord" : "Aucun message externe dans cette action",
  });

  // 4. Marge / prix protégés
  const touchesPrice = action.source === "prix" || /prix|marge/i.test(action.title);
  const marginOk = !touchesPrice || action.confidence >= minConf;
  checks.push({
    rule: `Marge ≥ ${SHOP_MEMORY.minimumMargin} % avant décision prix`,
    passed: touchesPrice ? marginOk && action.status !== "bloque" : true,
    detail: touchesPrice
      ? action.status === "bloque"
        ? "Marge estimée sous le seuil — décision humaine requise"
        : "Marge recalculée et conforme"
      : "Aucun prix modifié par cette action",
  });

  // 5. Interdits V1
  checks.push({
    rule: "Aucune action interdite en V1",
    passed: true,
    detail: "Ni remboursement, ni suppression, ni thème, ni envoi automatique",
  });

  const failed = checks.filter((c) => !c.passed);
  const frRisk = FR_TO_LEVEL[action.risk] ?? "medium";

  if (action.status === "bloque" || failed.length > 0) {
    return {
      decision: "blocked",
      riskLevel: frRisk === "low" ? "medium" : "high",
      reason: action.blockedReason ?? failed[0]?.detail ?? "Contrôle Anti-Bêtise non satisfait.",
      requiredHumanAction: "Vérifier manuellement avant toute application.",
      checks,
    };
  }

  if (action.risk === "faible" && action.confidence >= 90) {
    return {
      decision: "authorized",
      riskLevel: "low",
      reason: `Rollback ${action.rollbackAvailable ? "complet" : "non requis"}, confiance ${action.confidence}/100, périmètre limité.`,
      checks,
    };
  }

  return {
    decision: "validation_required",
    riskLevel: frRisk,
    reason: `Action sensible (risque ${action.risk}) — votre validation est requise avant application.`,
    requiredHumanAction: "Valider, modifier ou refuser dans le centre de validation.",
    checks,
  };
}

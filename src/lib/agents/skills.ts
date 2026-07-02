import type { RiskLevel } from "./risk";

// ─────────────────────────────────────────────────────────────────────────────
// Skills — la compétence unitaire d'un agent : entrées requises, schéma de
// sortie, niveau de risque et besoin de validation. Prêt à brancher sur un
// vrai appel modèle (Claude / OpenAI) : chaque skill devient un tool call.
// ─────────────────────────────────────────────────────────────────────────────

export interface AgentSkill {
  id: string;
  name: string;
  description: string;
  requiredInputs: string[];
  /** schéma de sortie (représentation compacte, remplacée par un JSON Schema au branchement) */
  outputSchema: unknown;
  riskLevel: RiskLevel;
  requiresApproval: boolean;
}

/** Petit constructeur pour garder les définitions lisibles. */
export function skill(
  id: string,
  name: string,
  description: string,
  opts: {
    inputs?: string[];
    output?: unknown;
    risk?: RiskLevel;
    approval?: boolean;
  } = {},
): AgentSkill {
  return {
    id,
    name,
    description,
    requiredInputs: opts.inputs ?? [],
    outputSchema: opts.output ?? { status: "string", details: "string[]" },
    riskLevel: opts.risk ?? "low",
    requiresApproval: opts.approval ?? false,
  };
}

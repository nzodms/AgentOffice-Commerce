import clsx, { type ClassValue } from "clsx";
import type {
  AgentAccent,
  ActionStatus,
  BriefTone,
  MissionStatus,
  Risk,
} from "./types";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

// ── Accents agents → classes Tailwind ────────────────────────────────────────
export interface AccentTheme {
  text: string;
  bg: string;
  softBg: string;
  ring: string;
  dot: string;
  grad: string; // dégradé hex "from,to"
  from: string;
  to: string;
}

export const ACCENTS: Record<AgentAccent, AccentTheme> = {
  brand: { text: "text-brand-600", bg: "bg-brand-500", softBg: "bg-brand-50", ring: "ring-brand-200", dot: "bg-brand-500", grad: "from-brand-400 to-brand-600", from: "#5a7bff", to: "#3450e6" },
  violet: { text: "text-violet-600", bg: "bg-violet-500", softBg: "bg-violet-50", ring: "ring-violet-200", dot: "bg-violet-500", grad: "from-violet-400 to-violet-600", from: "#a78bfa", to: "#7c3aed" },
  emerald: { text: "text-emerald-600", bg: "bg-emerald-500", softBg: "bg-emerald-50", ring: "ring-emerald-200", dot: "bg-emerald-500", grad: "from-emerald-400 to-emerald-600", from: "#34d399", to: "#059669" },
  amber: { text: "text-amber-600", bg: "bg-amber-500", softBg: "bg-amber-50", ring: "ring-amber-200", dot: "bg-amber-500", grad: "from-amber-400 to-amber-600", from: "#fbbf24", to: "#d97706" },
  sky: { text: "text-sky-600", bg: "bg-sky-500", softBg: "bg-sky-50", ring: "ring-sky-200", dot: "bg-sky-500", grad: "from-sky-400 to-sky-600", from: "#38bdf8", to: "#0284c7" },
  rose: { text: "text-rose-600", bg: "bg-rose-500", softBg: "bg-rose-50", ring: "ring-rose-200", dot: "bg-rose-500", grad: "from-rose-400 to-rose-600", from: "#fb7185", to: "#e11d48" },
  teal: { text: "text-teal-600", bg: "bg-teal-500", softBg: "bg-teal-50", ring: "ring-teal-200", dot: "bg-teal-500", grad: "from-teal-400 to-teal-600", from: "#2dd4bf", to: "#0d9488" },
  indigo: { text: "text-indigo-600", bg: "bg-indigo-500", softBg: "bg-indigo-50", ring: "ring-indigo-200", dot: "bg-indigo-500", grad: "from-indigo-400 to-indigo-600", from: "#818cf8", to: "#4f46e5" },
  slate: { text: "text-slate-600", bg: "bg-slate-500", softBg: "bg-slate-100", ring: "ring-slate-200", dot: "bg-slate-500", grad: "from-slate-400 to-slate-600", from: "#94a3b8", to: "#475569" },
};

export function accent(a: AgentAccent): AccentTheme {
  return ACCENTS[a] ?? ACCENTS.brand;
}

// ── Risque ───────────────────────────────────────────────────────────────────
export const RISK_LABEL: Record<Risk, string> = {
  faible: "Risque faible",
  moyen: "Risque moyen",
  eleve: "Risque élevé",
};

export const RISK_THEME: Record<Risk, { text: string; bg: string; dot: string; border: string }> = {
  faible: { text: "text-emerald-700", bg: "bg-emerald-50", dot: "bg-emerald-500", border: "border-emerald-200" },
  moyen: { text: "text-amber-700", bg: "bg-amber-50", dot: "bg-amber-500", border: "border-amber-200" },
  eleve: { text: "text-rose-700", bg: "bg-rose-50", dot: "bg-rose-500", border: "border-rose-200" },
};

// ── Tons (brief / simulation) ────────────────────────────────────────────────
export const TONE_THEME: Record<BriefTone, { text: string; bg: string; dot: string }> = {
  neutre: { text: "text-ink-soft", bg: "bg-slate-100", dot: "bg-slate-400" },
  positif: { text: "text-emerald-700", bg: "bg-emerald-50", dot: "bg-emerald-500" },
  attention: { text: "text-amber-700", bg: "bg-amber-50", dot: "bg-amber-500" },
  risque: { text: "text-rose-700", bg: "bg-rose-50", dot: "bg-rose-500" },
};

// ── Scores ───────────────────────────────────────────────────────────────────
export function scoreColor(score: number): { stroke: string; text: string; label: string } {
  if (score >= 85) return { stroke: "#1f9d57", text: "text-emerald-600", label: "Excellent" };
  if (score >= 70) return { stroke: "#4a6cf5", text: "text-brand-600", label: "Bon" };
  if (score >= 55) return { stroke: "#e0871f", text: "text-amber-600", label: "À surveiller" };
  return { stroke: "#dc4c44", text: "text-rose-600", label: "Faible" };
}

// ── Statuts mission ──────────────────────────────────────────────────────────
export const MISSION_STATUS: Record<MissionStatus, { label: string; theme: string; dot: string }> = {
  "en-attente": { label: "En attente", theme: "text-ink-muted bg-slate-100", dot: "bg-slate-400" },
  "en-cours": { label: "En cours", theme: "text-brand-700 bg-brand-50", dot: "bg-brand-500" },
  "en-verification": { label: "En vérification", theme: "text-amber-700 bg-amber-50", dot: "bg-amber-500" },
  "actions-pretes": { label: "Actions prêtes", theme: "text-emerald-700 bg-emerald-50", dot: "bg-emerald-500" },
  "validation-requise": { label: "Validation requise", theme: "text-amber-700 bg-amber-50", dot: "bg-amber-500" },
  terminee: { label: "Terminée", theme: "text-emerald-700 bg-emerald-50", dot: "bg-emerald-500" },
  bloquee: { label: "Bloquée", theme: "text-rose-700 bg-rose-50", dot: "bg-rose-500" },
  annulee: { label: "Annulée", theme: "text-ink-muted bg-slate-100", dot: "bg-slate-400" },
};

// ── Statuts action ───────────────────────────────────────────────────────────
export const ACTION_STATUS: Record<ActionStatus, { label: string; theme: string; dot: string }> = {
  brouillon: { label: "Brouillon", theme: "text-ink-muted bg-slate-100", dot: "bg-slate-400" },
  "simulation-prete": { label: "Simulation prête", theme: "text-brand-700 bg-brand-50", dot: "bg-brand-500" },
  "a-valider": { label: "À valider", theme: "text-amber-700 bg-amber-50", dot: "bg-amber-500" },
  valide: { label: "Validée", theme: "text-emerald-700 bg-emerald-50", dot: "bg-emerald-500" },
  applique: { label: "Appliquée", theme: "text-emerald-700 bg-emerald-50", dot: "bg-emerald-500" },
  refuse: { label: "Refusée", theme: "text-ink-muted bg-slate-100", dot: "bg-slate-400" },
  bloque: { label: "Bloquée", theme: "text-rose-700 bg-rose-50", dot: "bg-rose-500" },
  restaure: { label: "Restaurée", theme: "text-brand-700 bg-brand-50", dot: "bg-brand-500" },
};

export const SOURCE_LABEL: Record<string, string> = {
  shopify: "Shopify",
  sheets: "Google Sheets",
  whatsapp: "WhatsApp",
  seo: "SEO",
  commandes: "Commandes",
  prix: "Prix",
};

export function formatEuro(n: number): string {
  return n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
}

export function initials(name: string): string {
  return name
    .replace(/^Agent\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

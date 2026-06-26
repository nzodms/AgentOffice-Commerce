import { create } from "zustand";
import type { ApprovalAction, HistoryEntry, MissionRun } from "@/lib/types";
import { APPROVALS, HISTORY } from "@/lib/data";
import { buildRunForTemplate, MISSION_TEMPLATES_BY_ID } from "@/lib/missions";

export type MissionPhase = "idle" | "working" | "done";

export interface Toast {
  id: number;
  title: string;
  detail?: string;
  tone: "success" | "info" | "warn" | "danger";
}

interface AppState {
  // ── Mission active ─────────────────────────────────────────────────────────
  run: MissionRun | null;
  phase: MissionPhase;
  progress: number; // 0 → 100
  revealed: number; // nombre de messages de conversation révélés
  paused: boolean;

  launch: (opts: { templateId?: string; prompt?: string }) => void;
  tick: () => void;
  togglePause: () => void;
  stop: () => void;
  finishNow: () => void;
  clearRun: () => void;

  // ── Centre de validation ───────────────────────────────────────────────────
  approvals: ApprovalAction[];
  decideApproval: (id: string, decision: "valide" | "refuse" | "revision") => void;

  // ── Historique & rollback ──────────────────────────────────────────────────
  history: HistoryEntry[];
  restoreHistory: (id: string) => void;

  // ── Toasts ─────────────────────────────────────────────────────────────────
  toasts: Toast[];
  pushToast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: number) => void;
}

let toastSeq = 1;

// Combien d'agents sont marqués "terminés" en fonction de l'avancement.
export function agentsDone(run: MissionRun, progress: number): number {
  const n = run.workStates.length;
  // Le dernier agent ne se termine qu'à 100 %.
  return Math.min(n, Math.floor((progress / 100) * (n + 0.5)));
}

export const useAppStore = create<AppState>((set, get) => ({
  run: null,
  phase: "idle",
  progress: 0,
  revealed: 0,
  paused: false,

  launch: ({ templateId, prompt }) => {
    const base = buildRunForTemplate(templateId ?? "commandes");
    // Clone profond léger pour éviter de muter les constantes.
    const run: MissionRun = JSON.parse(JSON.stringify(base));
    if (prompt && !templateId) {
      run.subtext = run.subtext;
    }
    // Si un template précis est choisi, on garde son titre.
    if (templateId && MISSION_TEMPLATES_BY_ID[templateId]) {
      run.title = MISSION_TEMPLATES_BY_ID[templateId].title;
    }
    run.status = "en-cours";
    set({
      run,
      phase: "working",
      progress: 7,
      revealed: 1,
      paused: false,
    });
  },

  tick: () => {
    const { run, phase, paused, progress, revealed } = get();
    if (!run || phase !== "working" || paused) return;
    const convoLen = run.conversation.length;
    const nextRevealed = Math.min(convoLen, revealed + 1);
    // Progression non linéaire : avance vite au début, ralentit vers la fin.
    const remaining = 100 - progress;
    const step = Math.max(3, Math.round(remaining * 0.16));
    const nextProgress = Math.min(100, progress + step);
    const finished = nextRevealed >= convoLen && nextProgress >= 99;
    set({
      revealed: nextRevealed,
      progress: finished ? 100 : nextProgress,
      phase: finished ? "done" : "working",
    });
    if (finished) {
      const r = get().run;
      if (r) {
        r.status = "actions-pretes";
        set({ run: { ...r } });
      }
    }
  },

  togglePause: () => set((s) => ({ paused: !s.paused })),

  stop: () => set({ run: null, phase: "idle", progress: 0, revealed: 0, paused: false }),

  finishNow: () => {
    const { run } = get();
    if (!run) return;
    run.status = "actions-pretes";
    set({
      run: { ...run },
      phase: "done",
      progress: 100,
      revealed: run.conversation.length,
      paused: false,
    });
  },

  clearRun: () => set({ run: null, phase: "idle", progress: 0, revealed: 0, paused: false }),

  approvals: APPROVALS.map((a) => ({ ...a })),
  decideApproval: (id, decision) => {
    set((s) => ({
      approvals: s.approvals.map((a) => {
        if (a.id !== id) return a;
        if (decision === "valide") return { ...a, status: "valide" };
        if (decision === "refuse") return { ...a, status: "refuse" };
        return a; // révision : on garde le statut, on notifie seulement
      }),
    }));
    const action = get().approvals.find((a) => a.id === id);
    if (!action) return;
    if (decision === "valide") {
      get().pushToast({
        title: "Action validée",
        detail: `${action.title} — ${action.rollbackAvailable ? "rollback sauvegardé." : "aucune modification produit."}`,
        tone: "success",
      });
    } else if (decision === "refuse") {
      get().pushToast({ title: "Action refusée", detail: action.title, tone: "warn" });
    } else {
      get().pushToast({
        title: "Révision demandée",
        detail: `Les agents revérifient : ${action.title}`,
        tone: "info",
      });
    }
  },

  history: HISTORY.map((h) => ({ ...h })),
  restoreHistory: (id) => {
    set((s) => ({
      history: s.history.map((h) => (h.id === id ? { ...h, status: "restaure" } : h)),
    }));
    const entry = get().history.find((h) => h.id === id);
    if (entry) {
      get().pushToast({
        title: "Version précédente restaurée",
        detail: `${entry.action} — vérifié par l'Agent Anti-Bêtise.`,
        tone: "success",
      });
    }
  },

  toasts: [],
  pushToast: (t) => {
    const id = toastSeq++;
    set((s) => ({ toasts: [...s.toasts, { ...t, id }] }));
    setTimeout(() => get().dismissToast(id), 4200);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

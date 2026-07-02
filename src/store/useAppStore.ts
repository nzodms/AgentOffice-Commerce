import { create } from "zustand";
import type { ActivityEntry, ApprovalAction, HistoryEntry, MissionRun, ScheduledMission } from "@/lib/types";
import { ACTIVITY, APPROVALS, HISTORY } from "@/lib/data";
import { buildRunForTemplate, MISSION_TEMPLATES_BY_ID, SCHEDULED_MISSIONS } from "@/lib/missions";
import { planForTemplate, routeMission, type MissionPlan } from "@/lib/agents/router";

export type MissionPhase = "idle" | "working" | "done";
export type MissionVisual = "idle" | "paused" | "working" | "verifying" | "ready";

export type ToastTone = "success" | "info" | "warn" | "danger" | "block" | "rollback";
export interface Toast {
  id: number;
  title: string;
  detail?: string;
  tone: ToastTone;
}

interface AppState {
  // ── Mission active ─────────────────────────────────────────────────────────
  run: MissionRun | null;
  plan: MissionPlan | null;
  phase: MissionPhase;
  progress: number;
  revealed: number;
  paused: boolean;
  blockNotified: boolean;

  launch: (opts: { templateId?: string; prompt?: string }) => void;
  tick: () => void;
  togglePause: () => void;
  stop: () => void;
  finishNow: () => void;
  clearRun: () => void;

  // ── Centre de validation ───────────────────────────────────────────────────
  approvals: ApprovalAction[];
  reviewingIds: string[];
  decideApproval: (id: string, decision: "valide" | "refuse" | "revision", note?: string) => void;

  // ── Historique & rollback ──────────────────────────────────────────────────
  history: HistoryEntry[];
  restoreHistory: (id: string) => void;

  // ── Missions planifiées ────────────────────────────────────────────────────
  scheduled: ScheduledMission[];
  addScheduled: (m: ScheduledMission) => void;
  toggleScheduled: (id: string) => void;

  // ── Activité ───────────────────────────────────────────────────────────────
  activity: ActivityEntry[];
  pushActivity: (e: Omit<ActivityEntry, "id">) => void;

  // ── Command palette ────────────────────────────────────────────────────────
  commandOpen: boolean;
  setCommandOpen: (v: boolean) => void;

  // ── Toasts ─────────────────────────────────────────────────────────────────
  toasts: Toast[];
  pushToast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: number) => void;
}

let seq = 1;

// Nombre d'agents marqués "terminés" selon l'avancement.
export function agentsDone(run: MissionRun, progress: number): number {
  const n = run.workStates.length;
  return Math.min(n, Math.floor((progress / 100) * (n + 0.5)));
}

// État visuel de la mission (pour l'animation et les statuts).
export function missionVisual(phase: MissionPhase, progress: number, paused: boolean): MissionVisual {
  if (phase === "idle") return "idle";
  if (paused) return "paused";
  if (phase === "done") return "ready";
  if (progress >= 55 && progress < 92) return "verifying";
  return "working";
}

const VISUAL_STATUS: Record<MissionVisual, MissionRun["status"]> = {
  idle: "en-attente",
  paused: "en-attente",
  working: "en-cours",
  verifying: "en-verification",
  ready: "actions-pretes",
};

export const useAppStore = create<AppState>((set, get) => ({
  run: null,
  plan: null,
  phase: "idle",
  progress: 0,
  revealed: 0,
  paused: false,
  blockNotified: false,

  launch: ({ templateId, prompt }) => {
    // Le Skill Engine sélectionne les agents : template explicite ou routage
    // de l'instruction libre (mock du Chef de Room).
    const plan = templateId ? planForTemplate(templateId) : routeMission(prompt ?? "");
    const base = buildRunForTemplate(plan.templateId);
    const run: MissionRun = JSON.parse(JSON.stringify(base));
    if (MISSION_TEMPLATES_BY_ID[plan.templateId]) {
      run.title = MISSION_TEMPLATES_BY_ID[plan.templateId].title;
    }
    run.status = "en-cours";
    set({ run, plan, phase: "working", progress: 7, revealed: 1, paused: false, blockNotified: false });
    get().pushActivity({ time: "maintenant", agentId: "chef", text: `a lancé la mission « ${run.title} »`, type: "info" });
    get().pushToast({ title: "Mission lancée", detail: `${run.title} — ${plan.selectedAgents.length} agents sélectionnés par le Chef de Room.`, tone: "info" });
  },

  tick: () => {
    const { run, phase, paused, progress, revealed, blockNotified } = get();
    if (!run || phase !== "working" || paused) return;
    const convoLen = run.conversation.length;
    const nextRevealed = Math.min(convoLen, revealed + 1);
    const remaining = 100 - progress;
    const step = Math.max(3, Math.round(remaining * 0.17));
    const nextProgress = Math.min(100, progress + step);
    const finished = nextRevealed >= convoLen && nextProgress >= 99;

    // Notification de blocage Anti-Bêtise au passage en phase vérification.
    if (!blockNotified && nextProgress >= 55) {
      const blockMsg = run.conversation.find((m) => m.kind === "block");
      if (blockMsg) {
        set({ blockNotified: true });
        get().pushToast({ title: "Agent Anti-Bêtise", detail: "2 actions bloquées : variante produit incertaine.", tone: "block" });
        get().pushActivity({ time: "maintenant", agentId: "anti-betise", text: "a bloqué 2 correspondances incertaines", type: "block" });
      }
    }

    run.status = VISUAL_STATUS[missionVisual("working", nextProgress, false)];
    set({ revealed: nextRevealed, progress: finished ? 100 : nextProgress, phase: finished ? "done" : "working", run: { ...run } });

    if (finished) {
      run.status = "actions-pretes";
      set({ run: { ...run } });
      get().pushActivity({ time: "maintenant", agentId: "rapport", text: `a terminé « ${run.title} » — actions prêtes`, type: "success" });
      get().pushToast({ title: "Actions prêtes", detail: `${run.title} — prêtes à valider.`, tone: "success" });
    }
  },

  togglePause: () => {
    const next = !get().paused;
    set({ paused: next });
    get().pushToast({ title: next ? "Mission en pause" : "Mission reprise", tone: "info" });
  },

  stop: () => set({ run: null, plan: null, phase: "idle", progress: 0, revealed: 0, paused: false, blockNotified: false }),

  finishNow: () => {
    const { run } = get();
    if (!run) return;
    run.status = "actions-pretes";
    set({ run: { ...run }, phase: "done", progress: 100, revealed: run.conversation.length, paused: false });
  },

  clearRun: () => set({ run: null, plan: null, phase: "idle", progress: 0, revealed: 0, paused: false, blockNotified: false }),

  approvals: APPROVALS.map((a) => ({ ...a })),
  reviewingIds: [],
  decideApproval: (id, decision, note) => {
    const action = get().approvals.find((a) => a.id === id);
    if (!action) return;

    if (decision === "valide") {
      set((s) => ({ approvals: s.approvals.map((a) => (a.id === id ? { ...a, status: "valide" } : a)) }));
      get().pushToast({
        title: "Action validée",
        detail: `${action.title} — ${action.rollbackAvailable ? "rollback sauvegardé." : "aucune modification produit."}`,
        tone: action.rollbackAvailable ? "rollback" : "success",
      });
      get().pushActivity({ time: "maintenant", agentId: action.agentId, text: `action validée : ${action.title}`, type: "success" });
    } else if (decision === "refuse") {
      set((s) => ({ approvals: s.approvals.map((a) => (a.id === id ? { ...a, status: "refuse" } : a)) }));
      get().pushToast({ title: "Action refusée", detail: note ? `Raison : ${note}` : action.title, tone: "warn" });
      get().pushActivity({ time: "maintenant", agentId: action.agentId, text: `action refusée : ${action.title}`, type: "info" });
    } else {
      // révision : mini état "révision en cours", puis retour à "prêt"
      set((s) => ({ reviewingIds: [...s.reviewingIds, id] }));
      get().pushToast({ title: "Révision demandée", detail: `Les agents revérifient : ${action.title}`, tone: "info" });
      get().pushActivity({ time: "maintenant", agentId: action.verifiedById, text: `révision demandée : ${action.title}`, type: "info" });
      setTimeout(() => {
        set((s) => ({ reviewingIds: s.reviewingIds.filter((x) => x !== id) }));
        get().pushToast({ title: "Révision terminée", detail: `${action.title} — de nouveau prête à valider.`, tone: "success" });
      }, 2800);
    }
  },

  history: HISTORY.map((h) => ({ ...h })),
  restoreHistory: (id) => {
    set((s) => ({ history: s.history.map((h) => (h.id === id ? { ...h, status: "restaure" } : h)) }));
    const entry = get().history.find((h) => h.id === id);
    if (entry) {
      get().pushToast({ title: "Version précédente restaurée", detail: `${entry.action} — vérifié par l'Agent Anti-Bêtise.`, tone: "rollback" });
      get().pushActivity({ time: "maintenant", agentId: entry.agentId, text: `a restauré : ${entry.action}`, type: "rollback" });
    }
  },

  scheduled: SCHEDULED_MISSIONS.map((m) => ({ ...m })),
  addScheduled: (m) => {
    set((s) => ({ scheduled: [m, ...s.scheduled] }));
    get().pushToast({ title: "Mission planifiée créée", detail: `${m.title} — ${m.schedule}.`, tone: "success" });
  },
  toggleScheduled: (id) =>
    set((s) => ({ scheduled: s.scheduled.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)) })),

  activity: ACTIVITY.map((a) => ({ ...a })),
  pushActivity: (e) => {
    const entry: ActivityEntry = { ...e, id: `act-${seq++}` };
    set((s) => ({ activity: [entry, ...s.activity].slice(0, 30) }));
  },

  commandOpen: false,
  setCommandOpen: (v) => set({ commandOpen: v }),

  toasts: [],
  pushToast: (t) => {
    const id = seq++;
    set((s) => ({ toasts: [...s.toasts.slice(-4), { ...t, id }] }));
    setTimeout(() => get().dismissToast(id), 4200);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { AgentAvatar } from "@/components/ui/AgentAvatar";
import { SegmentedControl } from "@/components/ui/primitives";
import { AGENTS } from "@/lib/agents";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import type { Cadence, ScheduledMission } from "@/lib/types";

// Compteur stable au niveau module → identifiants déterministes (pas de hasard).
let scheduledCounter = 0;

const CADENCE_OPTIONS: { id: Cadence; label: string }[] = [
  { id: "quotidien", label: "Quotidien" },
  { id: "lundi", label: "Chaque lundi" },
  { id: "soir", label: "Chaque soir" },
  { id: "hebdo", label: "Hebdo" },
  { id: "mensuel", label: "Mensuel" },
];

const AUTONOMY_HINT: Record<number, string> = {
  1: "Niveau 1 · Lecture seule, aucune action préparée",
  2: "Niveau 2 · Prépare un rapport, sans actions",
  3: "Niveau 3 · Actions faibles avec validation",
  4: "Niveau 4 · Actions moyennes avec validation",
  5: "Niveau 5 · Prépare tout, validation toujours requise",
};

// Suggère une agence d'agents par défaut, lisible et concrète.
const DEFAULT_AGENTS = ["chef", "commandes", "produits", "anti-betise", "rapport"];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function humanizeSchedule(cadence: Cadence, time: string): string {
  const t = time.trim() || "09:00";
  switch (cadence) {
    case "quotidien":
      return `Tous les jours à ${t}`;
    case "lundi":
      return `Chaque lundi à ${t}`;
    case "soir":
      return `Chaque soir à ${t}`;
    case "hebdo":
      return `Chaque semaine à ${t}`;
    case "mensuel":
      return `Le 1er de chaque mois à ${t}`;
    default:
      return `À ${t}`;
  }
}

function nextRunLabel(cadence: Cadence, time: string): string {
  const t = time.trim() || "09:00";
  switch (cadence) {
    case "quotidien":
      return `Demain ${t}`;
    case "lundi":
      return `Lundi ${t}`;
    case "soir":
      return `Ce soir ${t}`;
    case "hebdo":
      return `La semaine prochaine ${t}`;
    case "mensuel":
      return `Le 1er du mois prochain ${t}`;
    default:
      return `Prochainement ${t}`;
  }
}

export function ScheduledMissionModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const addScheduled = useAppStore((s) => s.addScheduled);
  const pushToast = useAppStore((s) => s.pushToast);

  const [name, setName] = useState("");
  const [instruction, setInstruction] = useState("");
  const [cadence, setCadence] = useState<Cadence>("quotidien");
  const [time, setTime] = useState("09:00");
  const [agentIds, setAgentIds] = useState<string[]>(DEFAULT_AGENTS);
  const [autonomy, setAutonomy] = useState(3);
  const [notify, setNotify] = useState(true);
  const [active, setActive] = useState(true);

  // Réinitialise le formulaire à chaque ouverture.
  useEffect(() => {
    if (open) {
      setName("");
      setInstruction("");
      setCadence("quotidien");
      setTime("09:00");
      setAgentIds(DEFAULT_AGENTS);
      setAutonomy(3);
      setNotify(true);
      setActive(true);
    }
  }, [open]);

  // Fermeture à la touche Échap.
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  function toggleAgent(id: string) {
    setAgentIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function submit() {
    const title = name.trim() || "Mission planifiée";
    if (!name.trim() || !instruction.trim()) {
      pushToast({
        title: "Champs manquants",
        detail: "Donnez un nom et une instruction à la mission.",
        tone: "warn",
      });
      return;
    }
    scheduledCounter += 1;
    const mission: ScheduledMission = {
      id: `sched-${slugify(title)}-${scheduledCounter}`,
      title,
      schedule: humanizeSchedule(cadence, time),
      cadence,
      description: instruction.trim(),
      enabled: active,
      nextRun: nextRunLabel(cadence, time),
      time: time.trim() || "09:00",
      agentIds,
      autonomy,
      requireValidation: true,
      notify,
    };
    addScheduled(mission);
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          {/* Fond */}
          <button
            type="button"
            aria-label="Fermer"
            onClick={onClose}
            className="absolute inset-0 bg-ink/30 backdrop-blur-[3px]"
          />

          {/* Panneau */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Nouvelle mission planifiée"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-lg"
          >
            <GlassCard variant="glass-strong" className="flex max-h-[88vh] flex-col overflow-hidden">
              {/* En-tête */}
              <div className="flex items-start justify-between gap-4 border-b border-line p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-glass-sm">
                    <Icon name="CalendarClock" className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-[16px] font-semibold tracking-tight text-ink">Nouvelle mission planifiée</h2>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-ink-muted">
                      Les agents la prépareront automatiquement, à valider avant application.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fermer"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-faint transition hover:bg-ink/[0.045] hover:text-ink"
                >
                  <Icon name="X" className="h-4 w-4" />
                </button>
              </div>

              {/* Corps */}
              <div className="flex-1 space-y-5 overflow-y-auto p-5">
                {/* Nom */}
                <Field label="Nom de la mission">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Exemple : Contrôle du soir"
                    className="w-full rounded-xl border border-line bg-white/70 px-3.5 py-2.5 text-[13.5px] text-ink shadow-glass-sm outline-none transition placeholder:text-ink-faint focus:border-brand-300 focus:ring-4 focus:ring-brand-100"
                  />
                </Field>

                {/* Instruction */}
                <Field label="Instruction">
                  <textarea
                    value={instruction}
                    onChange={(e) => setInstruction(e.target.value)}
                    rows={3}
                    placeholder="Exemple : vérifie les commandes non traitées, le tracking manquant et prépare les messages fournisseurs."
                    className="w-full resize-none rounded-xl border border-line bg-white/70 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-ink shadow-glass-sm outline-none transition placeholder:text-ink-faint focus:border-brand-300 focus:ring-4 focus:ring-brand-100"
                  />
                </Field>

                {/* Fréquence + heure */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto]">
                  <Field label="Fréquence">
                    <SegmentedControl
                      size="sm"
                      options={CADENCE_OPTIONS.map((o) => ({ id: o.id, label: o.label }))}
                      value={cadence}
                      onChange={(id) => setCadence(id as Cadence)}
                      className="flex-wrap"
                    />
                  </Field>
                  <Field label="Heure">
                    <div className="relative">
                      <Icon name="Clock" className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
                      <input
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        placeholder="09:00"
                        inputMode="numeric"
                        className="w-28 rounded-xl border border-line bg-white/70 py-2.5 pl-8 pr-3 text-[13.5px] tabular text-ink shadow-glass-sm outline-none transition placeholder:text-ink-faint focus:border-brand-300 focus:ring-4 focus:ring-brand-100"
                      />
                    </div>
                  </Field>
                </div>

                {/* Agents concernés */}
                <Field label="Agents concernés" hint={`${agentIds.length} sélectionné${agentIds.length > 1 ? "s" : ""}`}>
                  <div className="flex flex-wrap gap-1.5">
                    {AGENTS.map((agent) => {
                      const selected = agentIds.includes(agent.id);
                      return (
                        <button
                          key={agent.id}
                          type="button"
                          onClick={() => toggleAgent(agent.id)}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 text-[12px] font-medium transition",
                            selected
                              ? "border-brand-300 bg-brand-50 text-brand-700"
                              : "border-line bg-white/60 text-ink-soft hover:border-line-strong hover:bg-white",
                          )}
                        >
                          <AgentAvatar agent={agent} size={18} />
                          {agent.name.replace(/^Agent\s+/, "")}
                          {selected && <Icon name="Check" className="h-3 w-3 text-brand-600" />}
                        </button>
                      );
                    })}
                  </div>
                </Field>

                {/* Autonomie */}
                <Field label="Niveau d'autonomie" hint={AUTONOMY_HINT[autonomy]}>
                  <select
                    value={autonomy}
                    onChange={(e) => setAutonomy(Number(e.target.value))}
                    className="w-full rounded-xl border border-line bg-white/70 px-3.5 py-2.5 text-[13.5px] text-ink shadow-glass-sm outline-none transition focus:border-brand-300 focus:ring-4 focus:ring-brand-100"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        Niveau {n}
                      </option>
                    ))}
                  </select>
                </Field>

                {/* Note de réassurance */}
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-[12.5px] leading-snug text-amber-800">
                  <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                    <Icon name="ShieldCheck" className="h-3.5 w-3.5" />
                  </div>
                  <span>
                    <span className="font-semibold">Les agents prépareront les actions.</span> Vous validerez avant
                    application. En V1, aucune mission planifiée n'applique de modification automatiquement.
                  </span>
                </div>

                {/* Bascules */}
                <div className="space-y-1 rounded-xl border border-line bg-white/50 p-1.5">
                  <ToggleRow
                    icon="ShieldCheck"
                    title="Validation requise"
                    hint="Toujours actif en V1"
                    on
                    locked
                  />
                  <ToggleRow
                    icon="Bell"
                    title="Notification"
                    hint="Être prévenu quand les actions sont prêtes."
                    on={notify}
                    onChange={setNotify}
                  />
                  <ToggleRow
                    icon="Zap"
                    title="Mission active"
                    hint="Planifier dès maintenant."
                    on={active}
                    onChange={setActive}
                  />
                </div>
              </div>

              {/* Pied */}
              <div className="flex items-center justify-end gap-2 border-t border-line p-4">
                <Button variant="ghost" onClick={onClose}>
                  Annuler
                </Button>
                <Button variant="primary" icon="Check" onClick={submit}>
                  Créer la mission
                </Button>
              </div>
            </GlassCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Sous-composants ────────────────────────────────────────────────────────────
function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label className="text-[12.5px] font-medium text-ink-soft">{label}</label>
        {hint && <span className="text-[11.5px] text-ink-faint">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function ToggleRow({
  icon,
  title,
  hint,
  on,
  onChange,
  locked,
}: {
  icon: string;
  title: string;
  hint: string;
  on: boolean;
  onChange?: (v: boolean) => void;
  locked?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2">
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-ink-soft ring-1 ring-line">
          <Icon name={icon} className="h-3.5 w-3.5" />
        </div>
        <div>
          <p className="flex items-center gap-1.5 text-[13px] font-medium text-ink">
            {title}
            {locked && <Icon name="Lock" className="h-3 w-3 text-ink-faint" />}
          </p>
          <p className="text-[11.5px] leading-snug text-ink-muted">{hint}</p>
        </div>
      </div>
      <ModalToggle on={on} onChange={onChange} locked={locked} label={title} />
    </div>
  );
}

function ModalToggle({
  on,
  onChange,
  locked,
  label,
}: {
  on: boolean;
  onChange?: (v: boolean) => void;
  locked?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      disabled={locked}
      onClick={() => onChange?.(!on)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300",
        on ? "bg-brand-500" : "bg-slate-300",
        locked && "cursor-not-allowed opacity-70",
      )}
      role="switch"
      aria-checked={on}
      aria-label={label}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
        className={cn("inline-block h-5 w-5 rounded-full bg-white shadow-sm", on ? "ml-[22px]" : "ml-0.5")}
      />
    </button>
  );
}

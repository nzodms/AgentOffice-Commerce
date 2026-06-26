import { useId, type ReactNode } from "react";
import { motion } from "framer-motion";
import { cn, RISK_THEME, RISK_LABEL } from "@/lib/utils";
import type { Risk } from "@/lib/types";
import { Icon } from "./Icon";

// ── Pill / Badge ─────────────────────────────────────────────────────────────
export function Pill({
  children,
  className,
  dot,
}: {
  children: ReactNode;
  className?: string;
  dot?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium", className)}>
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />}
      {children}
    </span>
  );
}

// ── Risque ───────────────────────────────────────────────────────────────────
export function RiskBadge({ risk, className }: { risk: Risk; className?: string }) {
  const t = RISK_THEME[risk];
  return (
    <Pill className={cn(t.bg, t.text, "ring-1", t.border, className)} dot={t.dot}>
      {RISK_LABEL[risk]}
    </Pill>
  );
}

export function RiskDot({ risk, className }: { risk: Risk; className?: string }) {
  const t = RISK_THEME[risk];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[12px] font-medium", t.text, className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", t.dot)} />
      {RISK_LABEL[risk]}
    </span>
  );
}

// ── Statut générique ─────────────────────────────────────────────────────────
export function StatusPill({
  label,
  theme,
  dot,
  className,
  pulse,
}: {
  label: string;
  theme: string;
  dot: string;
  className?: string;
  pulse?: boolean;
}) {
  return (
    <Pill className={cn(theme, className)}>
      <span className="relative flex h-1.5 w-1.5">
        {pulse && <span className={cn("absolute h-1.5 w-1.5 animate-ping rounded-full opacity-70", dot)} />}
        <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />
      </span>
      {label}
    </Pill>
  );
}

// ── Agent Anti-Bêtise — badge reconnaissable, présent partout où il y a risque ──
type AntiVariant = "verified" | "blocked" | "review" | "authorized";
const ANTI: Record<AntiVariant, { cls: string; icon: string; label: string; dot: string }> = {
  verified: { cls: "bg-amber-50 text-amber-700 ring-amber-100", icon: "ShieldCheck", label: "Vérifié par l'Agent Anti-Bêtise", dot: "bg-amber-500" },
  blocked: { cls: "bg-amber-50 text-amber-800 ring-amber-200", icon: "Lock", label: "Bloqué par l'Agent Anti-Bêtise", dot: "bg-amber-500" },
  review: { cls: "bg-amber-50 text-amber-700 ring-amber-100", icon: "ShieldCheck", label: "Validation requise", dot: "bg-amber-500" },
  authorized: { cls: "bg-emerald-50 text-emerald-700 ring-emerald-100", icon: "ShieldCheck", label: "Action autorisée", dot: "bg-emerald-500" },
};

export function AntiBetiseTag({
  variant = "verified",
  message,
  halo,
  className,
}: {
  variant?: AntiVariant;
  message?: string;
  halo?: boolean;
  className?: string;
}) {
  const a = ANTI[variant];
  return (
    <span className={cn("relative inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium ring-1", a.cls, className)}>
      {halo && <span className={cn("absolute -inset-0.5 -z-10 rounded-full opacity-50 blur-[3px]", a.dot)} />}
      <Icon name={a.icon} className="h-3.5 w-3.5" />
      {message ?? a.label}
    </span>
  );
}

// Bannière Anti-Bêtise (bloc complet, pour drawers / cartes)
export function AntiBetiseBanner({ variant = "blocked", message }: { variant?: AntiVariant; message: string }) {
  const a = ANTI[variant];
  const tone = variant === "authorized" ? "border-emerald-200 bg-emerald-50/60 text-emerald-800" : "border-amber-200 bg-amber-50/60 text-amber-800";
  return (
    <div className={cn("flex items-start gap-2.5 rounded-xl border p-3 text-[12.5px] leading-snug", tone)}>
      <div className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md", variant === "authorized" ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600")}>
        <Icon name={a.icon} className="h-3.5 w-3.5" />
      </div>
      <span>
        <span className="font-semibold">Agent Anti-Bêtise — </span>
        {message}
      </span>
    </div>
  );
}

// ── Rollback disponible ──────────────────────────────────────────────────────
export function RollbackBadge({ available, className }: { available: boolean; className?: string }) {
  if (available) {
    return (
      <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[12px] font-medium text-brand-700 ring-1 ring-brand-100", className)}>
        <Icon name="RotateCcw" className="h-3.5 w-3.5" />
        Rollback disponible
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[12px] font-medium text-ink-muted", className)}>
      <Icon name="Circle" className="h-3 w-3" />
      Rollback non requis
    </span>
  );
}

// ── Tendance (+4, -2…) ───────────────────────────────────────────────────────
export function TrendBadge({ delta, suffix, className }: { delta: number; suffix?: string; className?: string }) {
  const up = delta >= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11.5px] font-semibold tabular",
        up ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600",
        className,
      )}
    >
      <Icon name={up ? "TrendingUp" : "TrendingUp"} className={cn("h-3 w-3", !up && "rotate-180")} />
      {up ? "+" : ""}{delta}{suffix}
    </span>
  );
}

// ── En-tête de section (typographie premium) ─────────────────────────────────
export function SectionHeader({
  title,
  subtitle,
  icon,
  action,
  className,
}: {
  title: string;
  subtitle?: string;
  icon?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className="flex items-start gap-3">
        {icon && (
          <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-white/70 ring-1 ring-line shadow-glass-sm">
            <Icon name={icon} className="h-[18px] w-[18px] text-ink-soft" />
          </div>
        )}
        <div>
          <h2 className="text-[15.5px] font-semibold tracking-tight text-ink">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[13px] leading-snug text-ink-muted">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

// ── Jauge de confiance ───────────────────────────────────────────────────────
export function ConfidenceMeter({
  value,
  className,
  showLabel = true,
}: {
  value: number;
  className?: string;
  showLabel?: boolean;
}) {
  const color = value >= 85 ? "bg-emerald-500" : value >= 70 ? "bg-brand-500" : value >= 55 ? "bg-amber-500" : "bg-rose-500";
  const text = value >= 85 ? "text-emerald-600" : value >= 70 ? "text-brand-600" : value >= 55 ? "text-amber-600" : "text-rose-600";
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
        <motion.div
          className={cn("h-full rounded-full", color)}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      {showLabel && <span className={cn("tabular text-[12px] font-semibold", text)}>{value}</span>}
    </div>
  );
}

// ── Segmented control / filtres ──────────────────────────────────────────────
export interface SegOption {
  id: string;
  label: string;
  count?: number;
  icon?: string;
}
export function SegmentedControl({
  options,
  value,
  onChange,
  size = "md",
  className,
}: {
  options: SegOption[];
  value: string;
  onChange: (id: string) => void;
  size?: "sm" | "md";
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("inline-flex items-center gap-1 rounded-xl border border-line bg-white/60 p-1 shadow-glass-sm", className)}>
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            className={cn(
              "relative inline-flex items-center gap-1.5 rounded-lg font-medium transition-colors duration-200",
              size === "sm" ? "px-2.5 py-1 text-[12px]" : "px-3 py-1.5 text-[12.5px]",
              active ? "text-ink" : "text-ink-muted hover:text-ink-soft",
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 rounded-lg bg-white shadow-glass-sm ring-1 ring-line"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {o.icon && <Icon name={o.icon} className="h-3.5 w-3.5" />}
              {o.label}
              {o.count !== undefined && (
                <span className={cn("tabular rounded-full px-1.5 text-[10.5px]", active ? "bg-brand-50 text-brand-600" : "bg-slate-100 text-ink-faint")}>
                  {o.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ── Stat compacte ────────────────────────────────────────────────────────────
export function StatTile({
  label,
  value,
  icon,
  tone = "slate",
  trend,
  className,
}: {
  label: string;
  value: ReactNode;
  icon: string;
  tone?: "brand" | "amber" | "rose" | "emerald" | "slate";
  trend?: number;
  className?: string;
}) {
  const map: Record<string, string> = {
    brand: "bg-brand-50 text-brand-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
    emerald: "bg-emerald-50 text-emerald-600",
    slate: "bg-slate-100 text-ink-soft",
  };
  return (
    <div className={cn("surface flex items-center gap-3 rounded-2xl p-3.5", className)}>
      <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", map[tone])}>
        <Icon name={icon} className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="tabular text-[20px] font-semibold leading-none text-ink">{value}</p>
          {trend !== undefined && <TrendBadge delta={trend} />}
        </div>
        <p className="mt-1 text-[12px] text-ink-muted">{label}</p>
      </div>
    </div>
  );
}

// ── Ligne clé/valeur ─────────────────────────────────────────────────────────
export function MetaRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 text-[13px]">
      <span className="text-ink-muted">{label}</span>
      <span className="font-medium text-ink-soft">{children}</span>
    </div>
  );
}

// ── État vide ────────────────────────────────────────────────────────────────
export function EmptyState({
  icon,
  title,
  hint,
  action,
  tone = "emerald",
}: {
  icon: string;
  title: string;
  hint?: string;
  action?: ReactNode;
  tone?: "emerald" | "brand" | "slate";
}) {
  const map: Record<string, string> = {
    emerald: "bg-emerald-50 text-emerald-500",
    brand: "bg-brand-50 text-brand-500",
    slate: "bg-slate-100 text-ink-faint",
  };
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className={cn("mb-3 flex h-12 w-12 items-center justify-center rounded-2xl", map[tone])}>
        <Icon name={icon} className="h-6 w-6" />
      </div>
      <p className="text-[14px] font-semibold text-ink">{title}</p>
      {hint && <p className="mt-1 max-w-sm text-[13px] text-ink-muted">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ── Skeleton ─────────────────────────────────────────────────────────────────
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} />;
}

// ── Divider ──────────────────────────────────────────────────────────────────
export function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px w-full bg-line", className)} />;
}

// ── Vérifié par Agent Anti-Bêtise (rétro-compat) ─────────────────────────────
export function VerifiedBadge({ className }: { className?: string }) {
  return <AntiBetiseTag variant="verified" className={className} />;
}

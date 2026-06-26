import type { ReactNode } from "react";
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
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium",
        className,
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />}
      {children}
    </span>
  );
}

// ── Risque ───────────────────────────────────────────────────────────────────
export function RiskBadge({ risk, className }: { risk: Risk; className?: string }) {
  const t = RISK_THEME[risk];
  return (
    <Pill className={cn(t.bg, t.text, className)} dot={t.dot}>
      {RISK_LABEL[risk]}
    </Pill>
  );
}

// ── Statut générique ─────────────────────────────────────────────────────────
export function StatusPill({
  label,
  theme,
  dot,
  className,
}: {
  label: string;
  theme: string;
  dot: string;
  className?: string;
}) {
  return (
    <Pill className={cn(theme, className)} dot={dot}>
      {label}
    </Pill>
  );
}

// ── Vérifié par Agent Anti-Bêtise ────────────────────────────────────────────
export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[12px] font-medium text-amber-700 ring-1 ring-amber-100",
        className,
      )}
    >
      <Icon name="ShieldCheck" className="h-3.5 w-3.5" />
      Vérifié par l'Agent Anti-Bêtise
    </span>
  );
}

// ── Rollback disponible ──────────────────────────────────────────────────────
export function RollbackBadge({ available, className }: { available: boolean; className?: string }) {
  if (available) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[12px] font-medium text-brand-700 ring-1 ring-brand-100",
          className,
        )}
      >
        <Icon name="RotateCcw" className="h-3.5 w-3.5" />
        Rollback disponible
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[12px] font-medium text-ink-muted",
        className,
      )}
    >
      <Icon name="Circle" className="h-3 w-3" />
      Rollback non requis
    </span>
  );
}

// ── En-tête de section ───────────────────────────────────────────────────────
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
          <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-white/70 ring-1 ring-[#e7e9f2] shadow-glass-sm">
            <Icon name={icon} className="h-4.5 w-4.5 text-ink-soft" />
          </div>
        )}
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-ink">{title}</h2>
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
        <div className={cn("h-full rounded-full transition-all duration-700", color)} style={{ width: `${value}%` }} />
      </div>
      {showLabel && <span className={cn("tabular text-[12px] font-semibold", text)}>{value}</span>}
    </div>
  );
}

// ── Petite ligne clé/valeur ──────────────────────────────────────────────────
export function MetaRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 text-[13px]">
      <span className="text-ink-muted">{label}</span>
      <span className="font-medium text-ink-soft">{children}</span>
    </div>
  );
}

// ── Divider ──────────────────────────────────────────────────────────────────
export function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px w-full bg-[#e7e9f2]", className)} />;
}

import { useEffect, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  eyebrow?: string;
  icon?: string;
  iconClassName?: string;
  width?: number;
  footer?: ReactNode;
  children: ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  eyebrow,
  icon,
  iconClassName,
  width = 460,
  footer,
  children,
}: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]">
          <motion.div
            className="absolute inset-0 bg-ink/25 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: width + 40, opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: width + 40, opacity: 0.4 }}
            transition={{ type: "spring", stiffness: 320, damping: 36 }}
            style={{ width }}
            className="glass-strong absolute right-0 top-0 flex h-full max-w-[92vw] flex-col border-l border-white/70"
          >
            {(title || icon) && (
              <div className="flex items-start gap-3 border-b border-line px-5 py-4">
                {icon && (
                  <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-glass-sm", iconClassName ?? "bg-gradient-to-br from-brand-400 to-brand-600")}>
                    <Icon name={icon} className="h-5 w-5" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  {eyebrow && <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">{eyebrow}</p>}
                  {title && <h2 className="mt-0.5 text-[16px] font-semibold tracking-tight text-ink">{title}</h2>}
                  {subtitle && <p className="mt-1 text-[12.5px] leading-snug text-ink-muted">{subtitle}</p>}
                </div>
                <button onClick={onClose} className="-mr-1 rounded-lg p-1.5 text-ink-faint transition hover:bg-ink/[0.05] hover:text-ink-soft">
                  <Icon name="X" className="h-4.5 w-4.5" />
                </button>
              </div>
            )}

            <div className="no-scrollbar flex-1 overflow-y-auto px-5 py-5">{children}</div>

            {footer && <div className="border-t border-line bg-white/50 px-5 py-3.5">{footer}</div>}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

// Petit bloc de section réutilisable dans les drawers
export function DrawerSection({ title, icon, children, action }: { title: string; icon?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-5">
      <div className="mb-2 flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-ink-faint">
          {icon && <Icon name={icon} className="h-3.5 w-3.5" />}
          {title}
        </p>
        {action}
      </div>
      {children}
    </div>
  );
}

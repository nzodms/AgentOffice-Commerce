import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

type Variant = "primary" | "secondary" | "ghost" | "soft" | "danger" | "success" | "amber";
type Size = "xs" | "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: string;
  iconRight?: string;
  block?: boolean;
  loading?: boolean;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    "text-white shadow-ring bg-gradient-to-b from-brand-500 to-brand-600 hover:from-brand-400 hover:to-brand-600 active:from-brand-600 active:to-brand-700 [box-shadow:0_0_0_1px_rgba(74,108,245,0.2),inset_0_1px_0_rgba(255,255,255,0.28),0_10px_28px_-12px_rgba(74,108,245,0.55)]",
  secondary:
    "bg-white/80 text-ink-soft border border-line hover:bg-white hover:border-line-strong hover:text-ink shadow-glass-sm",
  ghost: "text-ink-soft hover:bg-ink/[0.045] hover:text-ink",
  soft: "bg-brand-50 text-brand-700 hover:bg-brand-100",
  danger: "bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-100",
  success: "bg-emerald-500 text-white hover:bg-emerald-600 shadow-glass-sm",
  amber: "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-100",
};

const SIZES: Record<Size, string> = {
  xs: "h-7 px-2.5 text-[12.5px] gap-1.5 rounded-lg",
  sm: "h-8 px-3 text-[13px] gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-xl",
  lg: "h-12 px-5 text-[15px] gap-2 rounded-xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "secondary", size = "md", icon, iconRight, block, loading, disabled, children, ...props }, ref) => {
    const iconSize = size === "sm" || size === "xs" ? "w-3.5 h-3.5" : "w-4 h-4";
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "group/btn relative inline-flex items-center justify-center font-medium whitespace-nowrap select-none",
          "transition-[transform,background-color,box-shadow,border-color] duration-200 ease-premium active:scale-[0.97]",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300/60 focus-visible:ring-offset-1 focus-visible:ring-offset-white/40",
          "disabled:opacity-50 disabled:pointer-events-none",
          VARIANTS[variant],
          SIZES[size],
          block && "w-full",
          className,
        )}
        {...props}
      >
        {loading ? (
          <Icon name="RefreshCw" className={cn(iconSize, "animate-spin")} />
        ) : (
          icon && <Icon name={icon} className={iconSize} />
        )}
        {children}
        {iconRight && !loading && (
          <Icon name={iconRight} className={cn(iconSize, "transition-transform duration-200 group-hover/btn:translate-x-0.5")} />
        )}
      </button>
    );
  },
);
Button.displayName = "Button";

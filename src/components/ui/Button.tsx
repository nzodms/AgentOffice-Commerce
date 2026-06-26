import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

type Variant = "primary" | "secondary" | "ghost" | "soft" | "danger" | "success";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: string;
  iconRight?: string;
  block?: boolean;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-gradient-to-b from-brand-500 to-brand-600 text-white shadow-ring hover:from-brand-400 hover:to-brand-600 active:scale-[0.985]",
  secondary:
    "bg-white/80 text-ink-soft border border-[#e3e6f0] hover:bg-white hover:border-[#d2d7e6] shadow-glass-sm active:scale-[0.985]",
  ghost: "text-ink-soft hover:bg-black/[0.04] active:scale-[0.985]",
  soft: "bg-brand-50 text-brand-700 hover:bg-brand-100 active:scale-[0.985]",
  danger: "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-100 active:scale-[0.985]",
  success: "bg-emerald-500 text-white hover:bg-emerald-600 shadow-glass-sm active:scale-[0.985]",
};

const SIZES: Record<Size, string> = {
  sm: "h-8 px-3 text-[13px] gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-xl",
  lg: "h-12 px-5 text-[15px] gap-2 rounded-xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "secondary", size = "md", icon, iconRight, block, children, ...props }, ref) => {
    const iconSize = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-all duration-200 select-none whitespace-nowrap",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300/60 disabled:opacity-50 disabled:pointer-events-none",
          VARIANTS[variant],
          SIZES[size],
          block && "w-full",
          className,
        )}
        {...props}
      >
        {icon && <Icon name={icon} className={iconSize} />}
        {children}
        {iconRight && <Icon name={iconRight} className={iconSize} />}
      </button>
    );
  },
);
Button.displayName = "Button";

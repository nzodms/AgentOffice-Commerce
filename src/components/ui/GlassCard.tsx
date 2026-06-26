import { forwardRef, type HTMLAttributes } from "react";
import { cn, accent as accentTheme } from "@/lib/utils";
import type { AgentAccent } from "@/lib/types";

type Variant = "panel" | "surface" | "glass" | "glass-strong";

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: Variant;
  hover?: boolean;
  accent?: AgentAccent;
  glow?: "brand" | "amber" | "emerald" | "none";
  /** rétro-compat V1 */
  strong?: boolean;
  inset?: boolean;
}

const VARIANT_CLASS: Record<Variant, string> = {
  panel: "panel",
  surface: "surface",
  glass: "glass",
  "glass-strong": "glass-strong",
};

const GLOW: Record<string, string> = {
  brand: "shadow-glow",
  amber: "shadow-glow-amber",
  emerald: "shadow-glow-emerald",
  none: "",
};

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, variant, hover, accent, glow = "none", strong, inset, children, ...props }, ref) => {
    const v: Variant = variant ?? (strong ? "glass-strong" : "panel");
    const a = accent ? accentTheme(accent) : null;
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-2xl",
          VARIANT_CLASS[v],
          hover && "glass-hover",
          glow !== "none" && GLOW[glow],
          a && cn("ring-1", a.ring),
          inset && "bg-white/45",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);
GlassCard.displayName = "GlassCard";

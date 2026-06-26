import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

interface ProductThumbProps {
  gradient: [string, string];
  emoji?: string;
  size?: number;
  className?: string;
  rounded?: string;
}

// Vignette produit premium (placeholder dégradé + pictogramme luminaire).
export function ProductThumb({ gradient, emoji, size = 44, className, rounded = "rounded-xl" }: ProductThumbProps) {
  return (
    <div
      className={cn("relative flex items-center justify-center overflow-hidden ring-1 ring-black/5 shadow-glass-sm", rounded, className)}
      style={{
        width: size,
        height: size,
        backgroundImage: `linear-gradient(140deg, ${gradient[0]}, ${gradient[1]})`,
      }}
    >
      <div className="absolute inset-0 opacity-30 mix-blend-overlay" style={{ backgroundImage: "radial-gradient(circle at 30% 25%, white, transparent 55%)" }} />
      {emoji ? (
        <span style={{ fontSize: size * 0.42 }} className="drop-shadow-sm">
          {emoji}
        </span>
      ) : (
        <Icon name="Lightbulb" className="text-white/90" size={size * 0.4} />
      )}
    </div>
  );
}

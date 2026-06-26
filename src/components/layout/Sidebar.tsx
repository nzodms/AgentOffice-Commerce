import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { SHOP } from "@/lib/data";
import { useAppStore, missionVisual } from "@/store/useAppStore";

interface NavItem {
  to: string;
  label: string;
  icon: string;
  end?: boolean;
}

const PRIMARY: NavItem[] = [
  { to: "/", label: "Dashboard", icon: "LayoutDashboard", end: true },
  { to: "/missions", label: "Missions", icon: "ListChecks" },
  { to: "/workspace", label: "Espace de travail", icon: "Radar" },
  { to: "/validation", label: "Centre de validation", icon: "ShieldCheck" },
];

const SECONDARY: NavItem[] = [
  { to: "/agents", label: "Agents", icon: "Users" },
  { to: "/memory", label: "Mémoire boutique", icon: "BrainCircuit" },
  { to: "/history", label: "Historique & Rollback", icon: "History" },
  { to: "/connectors", label: "Connecteurs", icon: "Plug" },
  { to: "/settings", label: "Paramètres", icon: "Settings" },
];

function NavRow({ item, badge, dot }: { item: NavItem; badge?: number; dot?: boolean }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        cn(
          "group relative flex items-center gap-3 rounded-xl px-3 py-[9px] text-[13.5px] font-medium transition-colors duration-200",
          isActive ? "text-brand-700" : "text-ink-soft hover:text-ink",
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive ? (
            <motion.div
              layoutId="nav-active"
              className="absolute inset-0 rounded-xl border border-brand-100 bg-gradient-to-r from-brand-50 to-white shadow-glass-sm"
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
            >
              <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-brand-500" />
            </motion.div>
          ) : (
            <span className="absolute inset-0 rounded-xl opacity-0 transition-opacity duration-200 group-hover:bg-ink/[0.035] group-hover:opacity-100" />
          )}
          <span className="relative z-10 flex items-center gap-3">
            <Icon name={item.icon} className={cn("h-[18px] w-[18px] transition-colors", isActive ? "text-brand-600" : "text-ink-muted group-hover:text-ink-soft")} />
            {item.label}
          </span>
          <span className="relative z-10 ml-auto flex items-center gap-2">
            {dot && (
              <span className="relative flex h-2 w-2">
                <span className="absolute h-2 w-2 animate-ping rounded-full bg-brand-400 opacity-60" />
                <span className="h-2 w-2 rounded-full bg-brand-500" />
              </span>
            )}
            {badge !== undefined && badge > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-100 px-1.5 text-[11px] font-semibold text-amber-700">
                {badge}
              </span>
            )}
          </span>
        </>
      )}
    </NavLink>
  );
}

export function Sidebar() {
  const navigate = useNavigate();
  const approvals = useAppStore((s) => s.approvals);
  const run = useAppStore((s) => s.run);
  const phase = useAppStore((s) => s.phase);
  const progress = useAppStore((s) => s.progress);
  const paused = useAppStore((s) => s.paused);
  const pending = approvals.filter((a) => ["a-valider", "simulation-prete", "bloque"].includes(a.status)).length;
  const visual = run ? missionVisual(phase, progress, paused) : "idle";

  return (
    <aside className="sticky top-0 hidden h-screen w-[268px] shrink-0 flex-col border-r border-line bg-white/55 px-3.5 pb-4 pt-5 backdrop-blur-xl lg:flex">
      {/* Marque */}
      <div className="flex items-center gap-2.5 px-2">
        <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-ring">
          <Icon name="Compass" className="h-5 w-5 text-white" strokeWidth={2.2} />
          <span className="absolute -inset-1 -z-10 rounded-2xl bg-brand-400/30 blur-md" />
        </div>
        <div className="leading-tight">
          <p className="text-[14.5px] font-semibold tracking-tight text-ink">AgentOffice</p>
          <p className="text-[11px] font-medium text-ink-faint">Commerce</p>
        </div>
      </div>

      <nav className="mt-6 flex flex-col gap-0.5">
        {PRIMARY.map((item) => (
          <NavRow key={item.to} item={item} badge={item.to === "/validation" ? pending : undefined} dot={item.to === "/workspace" && !!run} />
        ))}
      </nav>

      <div className="mt-6 flex items-center gap-2 px-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">Configuration</span>
        <span className="h-px flex-1 bg-line" />
      </div>
      <nav className="mt-2 flex flex-col gap-0.5">
        {SECONDARY.map((item) => (
          <NavRow key={item.to} item={item} />
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-2.5">
        {/* Mini-carte mission active */}
        {run && (
          <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => navigate("/workspace")}
            className="overflow-hidden rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50 to-white p-3 text-left shadow-glass-sm transition hover:shadow-glass"
          >
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                {visual !== "ready" && visual !== "paused" && <span className="absolute h-2 w-2 animate-ping rounded-full bg-brand-400 opacity-70" />}
                <span className={cn("h-2 w-2 rounded-full", visual === "ready" ? "bg-emerald-500" : visual === "paused" ? "bg-amber-500" : "bg-brand-500")} />
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-brand-600">
                {visual === "ready" ? "Actions prêtes" : visual === "verifying" ? "Vérification" : visual === "paused" ? "En pause" : "Mission en cours"}
              </span>
            </div>
            <p className="mt-1 truncate text-[12.5px] font-semibold text-ink">{run.title}</p>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/80">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600" animate={{ width: `${progress}%` }} transition={{ duration: 0.8 }} />
            </div>
          </motion.button>
        )}

        {/* Boutique connectée */}
        <div className="rounded-2xl border border-line bg-white/70 p-3 shadow-glass-sm">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-glass-sm">
              <Icon name="Store" className="h-4 w-4 text-white" />
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[13px] font-semibold text-ink">{SHOP.name}</p>
              <p className="truncate text-[11px] text-ink-faint">{SHOP.catalogSize} produits</p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-3 border-t border-line-soft pt-2.5 text-[11px]">
            <span className="flex items-center gap-1 text-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Shopify</span>
            <span className="flex items-center gap-1 text-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Sheets</span>
            <span className="flex items-center gap-1 text-amber-600"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> WhatsApp</span>
          </div>
        </div>

        {/* Utilisateur */}
        <button onClick={() => navigate("/settings")} className="flex items-center gap-2.5 rounded-2xl px-2 py-1.5 text-left transition hover:bg-ink/[0.035]">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-ink-soft to-ink text-[12px] font-semibold text-white">EN</div>
          <div className="flex-1 leading-tight">
            <p className="text-[13px] font-medium text-ink">{SHOP.owner}</p>
            <p className="text-[11px] text-ink-faint">Propriétaire</p>
          </div>
          <Icon name="Settings" className="h-4 w-4 text-ink-faint" />
        </button>
      </div>
    </aside>
  );
}

import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { SHOP } from "@/lib/data";
import { useAppStore } from "@/store/useAppStore";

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
          "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-all duration-200",
          isActive ? "text-brand-700" : "text-ink-soft hover:text-ink hover:bg-black/[0.035]",
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.div
              layoutId="nav-active"
              className="absolute inset-0 rounded-xl bg-white shadow-glass-sm ring-1 ring-[#e7e9f2]"
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
            />
          )}
          <span className="relative z-10 flex items-center gap-3">
            <Icon name={item.icon} className={cn("h-[18px] w-[18px]", isActive ? "text-brand-600" : "text-ink-muted group-hover:text-ink-soft")} />
            {item.label}
          </span>
          <span className="relative z-10 ml-auto flex items-center gap-2">
            {dot && <span className="flex h-2 w-2"><span className="absolute h-2 w-2 animate-ping rounded-full bg-brand-400 opacity-60" /><span className="h-2 w-2 rounded-full bg-brand-500" /></span>}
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
  const approvals = useAppStore((s) => s.approvals);
  const run = useAppStore((s) => s.run);
  const pending = approvals.filter((a) => ["a-valider", "simulation-prete", "bloque"].includes(a.status)).length;

  return (
    <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col border-r border-[#e9ebf3] bg-white/55 px-4 pb-4 pt-5 backdrop-blur-xl lg:flex">
      {/* Marque */}
      <div className="flex items-center gap-2.5 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-ring">
          <Icon name="Compass" className="h-5 w-5 text-white" strokeWidth={2.2} />
        </div>
        <div className="leading-tight">
          <p className="text-[14px] font-semibold tracking-tight text-ink">AgentOffice</p>
          <p className="text-[11px] font-medium text-ink-faint">Commerce</p>
        </div>
      </div>

      <nav className="mt-6 flex flex-col gap-0.5">
        {PRIMARY.map((item) => (
          <NavRow
            key={item.to}
            item={item}
            badge={item.to === "/validation" ? pending : undefined}
            dot={item.to === "/workspace" && !!run}
          />
        ))}
      </nav>

      <div className="mt-6 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">Configuration</div>
      <nav className="mt-2 flex flex-col gap-0.5">
        {SECONDARY.map((item) => (
          <NavRow key={item.to} item={item} />
        ))}
      </nav>

      <div className="mt-auto">
        {/* Carte boutique connectée */}
        <div className="rounded-2xl border border-[#e7e9f2] bg-white/70 p-3 shadow-glass-sm">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600">
              <Icon name="Store" className="h-4 w-4 text-white" />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[13px] font-semibold text-ink">{SHOP.name}</p>
              <p className="flex items-center gap-1 text-[11px] text-emerald-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Shopify connecté
              </p>
            </div>
          </div>
        </div>

        <div className="mt-2 flex items-center gap-2.5 rounded-2xl px-2 py-1.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-ink-soft to-ink text-[12px] font-semibold text-white">
            EN
          </div>
          <div className="leading-tight">
            <p className="text-[13px] font-medium text-ink">{SHOP.owner}</p>
            <p className="text-[11px] text-ink-faint">Propriétaire</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

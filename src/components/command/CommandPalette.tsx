import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { cn, accent, formatEuro } from "@/lib/utils";
import { MISSION_TEMPLATES } from "@/lib/missions";
import { AGENTS } from "@/lib/agents";
import { ORDERS, PRODUCTS } from "@/lib/data";
import { useAppStore } from "@/store/useAppStore";
import type { AgentAccent } from "@/lib/types";

interface CmdItem {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  icon: string;
  accent: AgentAccent;
  run?: string;
  to?: string;
  toast?: { title: string; detail?: string };
}

export function CommandPalette() {
  const navigate = useNavigate();
  const open = useAppStore((s) => s.commandOpen);
  const setOpen = useAppStore((s) => s.setCommandOpen);
  const launch = useAppStore((s) => s.launch);
  const pushToast = useAppStore((s) => s.pushToast);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const items = useMemo<CmdItem[]>(() => {
    const nav: CmdItem[] = [
      { id: "nav-validation", group: "Aller à", title: "Centre de validation", subtitle: "Actions à valider", icon: "ShieldCheck", accent: "brand", to: "/validation" },
      { id: "nav-workspace", group: "Aller à", title: "Espace de travail", subtitle: "Mission en cours", icon: "Radar", accent: "brand", to: "/workspace" },
      { id: "nav-memory", group: "Aller à", title: "Mémoire boutique", subtitle: "Règles et marque", icon: "BrainCircuit", accent: "violet", to: "/memory" },
      { id: "nav-history", group: "Aller à", title: "Historique & Rollback", subtitle: "Restaurer une version", icon: "History", accent: "brand", to: "/history" },
      { id: "nav-agents", group: "Aller à", title: "Votre équipe IA", subtitle: "Les 20 agents", icon: "Users", accent: "sky", to: "/agents" },
      { id: "nav-connectors", group: "Aller à", title: "Connecteurs", subtitle: "Shopify, Sheets, WhatsApp", icon: "Plug", accent: "emerald", to: "/connectors" },
    ];
    const missions: CmdItem[] = MISSION_TEMPLATES.map((m) => ({
      id: `m-${m.id}`, group: "Lancer une mission", title: m.title, subtitle: m.description, icon: m.icon, accent: m.accent, run: m.id,
    }));
    const agents: CmdItem[] = AGENTS.map((a) => ({
      id: `ag-${a.id}`, group: "Agents", title: a.name, subtitle: a.role, icon: a.icon, accent: a.accent, to: "/agents", toast: { title: a.name, detail: a.role },
    }));
    const orders: CmdItem[] = ORDERS.slice(0, 14).map((o) => ({
      id: `o-${o.id}`, group: "Commandes Shopify", title: `${o.id} · ${o.productTitle}`, subtitle: `${o.customer} · ${o.variant} · ${formatEuro(o.amount)}`, icon: "ShoppingCart", accent: "sky", to: "/workspace", toast: { title: `Commande ${o.id}`, detail: `${o.productTitle} — ${o.customer}` },
    }));
    const products: CmdItem[] = PRODUCTS.map((p) => ({
      id: `p-${p.id}`, group: "Produits", title: p.title, subtitle: `${p.sku} · ${p.variant} · ${formatEuro(p.price)}`, icon: "Package", accent: "emerald", to: "/validation", toast: { title: p.title, detail: `${p.sku} — SEO ${p.seoScore}/100` },
    }));
    return [...missions, ...nav, ...agents, ...orders, ...products];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // sélection par défaut : missions + navigation
      return items.filter((i) => i.group === "Lancer une mission" || i.group === "Aller à");
    }
    return items.filter((i) => (i.title + " " + i.subtitle).toLowerCase().includes(q)).slice(0, 24);
  }, [items, query]);

  // Groupes ordonnés
  const groups = useMemo(() => {
    const order = ["Lancer une mission", "Aller à", "Actions", "Agents", "Commandes Shopify", "Produits"];
    const map = new Map<string, CmdItem[]>();
    filtered.forEach((i) => {
      if (!map.has(i.group)) map.set(i.group, []);
      map.get(i.group)!.push(i);
    });
    return order.filter((g) => map.has(g)).map((g) => ({ group: g, items: map.get(g)! }));
  }, [filtered]);

  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  useEffect(() => {
    if (active >= flat.length) setActive(0);
  }, [flat.length, active]);

  function execute(item: CmdItem) {
    setOpen(false);
    if (item.run) {
      launch({ templateId: item.run });
      navigate("/workspace");
      return;
    }
    if (item.toast) pushToast({ title: item.toast.title, detail: item.toast.detail, tone: "info" });
    if (item.to) navigate(item.to);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(flat.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); if (flat[active]) execute(flat[active]); }
    else if (e.key === "Escape") setOpen(false);
  }

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[85] flex items-start justify-center px-4 pt-[11vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-ink/25 backdrop-blur-[3px]" onClick={() => setOpen(false)} />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="glass-strong relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl"
            onKeyDown={onKeyDown}
          >
            {/* Champ */}
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              <Icon name="Search" className="h-[18px] w-[18px] text-ink-faint" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                placeholder="Rechercher une mission, une action, un agent, une commande…"
                className="flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-faint"
              />
              <kbd className="kbd">Échap</kbd>
            </div>

            {/* Résultats */}
            <div ref={listRef} className="no-scrollbar max-h-[52vh] overflow-y-auto p-2">
              {groups.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Icon name="Search" className="mb-2 h-6 w-6 text-ink-faint" />
                  <p className="text-[13.5px] font-medium text-ink-soft">Aucun résultat pour « {query} »</p>
                  <p className="mt-1 text-[12.5px] text-ink-muted">Essayez « commandes », « SEO », « Chen » ou « #1059 ».</p>
                </div>
              )}
              {groups.map((g) => (
                <div key={g.group} className="mb-1">
                  <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">{g.group}</p>
                  {g.items.map((item) => {
                    const idx = flat.indexOf(item);
                    const a = accent(item.accent);
                    const isActive = idx === active;
                    return (
                      <button
                        key={item.id}
                        data-idx={idx}
                        onMouseMove={() => setActive(idx)}
                        onClick={() => execute(item)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition",
                          isActive ? "bg-white shadow-glass-sm ring-1 ring-line" : "hover:bg-white/50",
                        )}
                      >
                        <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white", a.grad)}>
                          <Icon name={item.icon} className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13.5px] font-medium text-ink">{item.title}</p>
                          <p className="truncate text-[12px] text-ink-muted">{item.subtitle}</p>
                        </div>
                        {item.run && (
                          <span className="hidden shrink-0 items-center gap-1 rounded-md bg-brand-50 px-1.5 py-0.5 text-[10.5px] font-medium text-brand-600 sm:flex">
                            <Icon name="Zap" className="h-3 w-3" /> Lancer
                          </span>
                        )}
                        {isActive && <kbd className="kbd hidden sm:inline-flex">↵</kbd>}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-line px-5 py-2.5 text-[11.5px] text-ink-faint">
              <span className="flex items-center gap-1.5">
                <Icon name="ShieldCheck" className="h-3.5 w-3.5 text-amber-500" />
                Rien n'est appliqué sans votre validation.
              </span>
              <span className="flex items-center gap-2">
                <span className="flex items-center gap-1"><kbd className="kbd">↑</kbd><kbd className="kbd">↓</kbd> naviguer</span>
                <span className="flex items-center gap-1"><kbd className="kbd">↵</kbd> ouvrir</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

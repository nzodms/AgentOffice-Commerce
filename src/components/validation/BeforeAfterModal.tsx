import { AnimatePresence, motion } from "framer-motion";
import type { ApprovalAction } from "@/lib/types";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { RiskBadge, RollbackBadge } from "@/components/ui/primitives";
import { ProductThumb } from "@/components/ui/ProductThumb";

export function BeforeAfterModal({ action, onClose }: { action: ApprovalAction | null; onClose: () => void }) {
  return (
    <AnimatePresence>
      {action && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto px-4 py-[6vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-ink/25 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="glass-strong relative z-10 w-full max-w-3xl overflow-hidden rounded-3xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#e9ebf3] px-6 py-4">
              <div>
                <p className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-faint">Avant / Après</p>
                <h3 className="mt-0.5 text-[16px] font-semibold text-ink">{action.title}</h3>
              </div>
              <button onClick={onClose} className="rounded-xl p-1.5 text-ink-faint transition hover:bg-black/[0.04] hover:text-ink-soft">
                <Icon name="X" className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="max-h-[64vh] overflow-y-auto px-6 py-5">
              <div className="flex flex-col gap-6">
                {action.beforeAfter?.map((ba, idx) => (
                  <div key={idx}>
                    <div className="mb-3 flex items-center gap-3">
                      <ProductThumb gradient={["#e9edf6", "#cfd6e6"]} emoji={ba.emoji} size={38} />
                      <div>
                        <p className="text-[14px] font-semibold text-ink">{ba.productTitle}</p>
                        <p className="text-[12px] text-ink-muted">{ba.fields.length} champs modifiés</p>
                      </div>
                    </div>
                    <div className="overflow-hidden rounded-2xl border border-[#e7e9f2]">
                      {ba.fields.map((f, i) => (
                        <div key={i} className="grid grid-cols-1 gap-px bg-[#eef0f6] sm:grid-cols-2">
                          <div className="bg-rose-50/40 px-4 py-3">
                            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-rose-500">
                              <Icon name="Circle" className="h-2.5 w-2.5" /> Avant · {f.field}
                            </div>
                            <p className="text-[12.5px] leading-relaxed text-ink-soft">{f.before}</p>
                          </div>
                          <div className="bg-emerald-50/40 px-4 py-3">
                            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-600">
                              <Icon name="Check" className="h-2.5 w-2.5" strokeWidth={3} /> Après · {f.field}
                            </div>
                            <p className="text-[12.5px] leading-relaxed text-ink-soft">{f.after}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-brand-50/60 px-3.5 py-2.5 text-[12.5px] text-brand-700">
                      <Icon name="TrendingUp" className="h-4 w-4 shrink-0" />
                      {ba.seoImpact}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e9ebf3] px-6 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <RiskBadge risk={action.risk} />
                <RollbackBadge available={action.rollbackAvailable} />
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={onClose}>Fermer</Button>
                <Button variant="primary" icon="Check" onClick={onClose}>Valider la modification</Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

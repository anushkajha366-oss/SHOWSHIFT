import { useMemo } from "react";
import type { Festival } from "@/types/festival";
import { getResourceCategories, getResourceLines } from "@/lib/selectors";
import { formatNumber } from "@/lib/time";
import { PALETTE } from "@/lib/theme";

const CAT_COLOR: Record<string, string> = {
  audio: PALETTE.signal,
  lighting: PALETTE.volt,
  video: PALETTE.rose,
  staging: PALETTE.chalk,
  power: PALETTE.cobalt,
  backline: "#9FA0FF",
  safety: PALETTE.signal,
  comms: PALETTE.rose,
  transport: PALETTE.volt,
};

/** Inventory in stock vs. peak simultaneous commitment, computed from every event's equipment rider. */
export function ResourceOverview({ festival }: { festival: Festival }) {
  const lines = useMemo(() => getResourceLines(festival), [festival]);
  const cats = useMemo(() => getResourceCategories(festival), [festival]);
  const tightest = useMemo(
    () => [...lines].sort((a, b) => a.headroom / a.total - b.headroom / b.total).slice(0, 6),
    [lines],
  );

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="border-[3px] border-chalk bg-ink lg:col-span-7">
        <div className="flex items-baseline justify-between border-b-[3px] border-chalk px-3 py-2">
          <h3 className="font-display text-2xl leading-none tracking-wide">Inventory by category</h3>
          <span className="label-mono text-[0.6rem] text-chalk/55">IN STOCK vs PEAK COMMITTED</span>
        </div>
        <ul className="divide-y-2 divide-chalk/15">
          {cats.map((c) => {
            const pct = Math.round((c.peakCommitted / c.units) * 100);
            return (
              <li key={c.category} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 px-3 py-2.5">
                <div>
                  <div className="label-mono text-[0.68rem]">{c.category}</div>
                  <div className="label-mono text-[0.55rem] text-chalk/50">{c.types} TYPES</div>
                </div>
                <div className="relative h-6 bg-chalk/10">
                  <div className="absolute inset-y-0 left-0 stripe-ink" style={{ width: "100%", background: `${CAT_COLOR[c.category]}33` }} />
                  <div className="absolute inset-y-0 left-0" style={{ width: `${Math.min(100, pct)}%`, background: CAT_COLOR[c.category] }} />
                </div>
                <div className="text-right">
                  <div className="font-display text-xl leading-none">{formatNumber(c.units)}</div>
                  <div className="label-mono text-[0.55rem] text-chalk/55">{pct}% PEAK</div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="border-[3px] border-chalk bg-ink lg:col-span-5">
        <div className="flex items-baseline justify-between border-b-[3px] border-chalk px-3 py-2">
          <h3 className="font-display text-2xl leading-none tracking-wide">Tightest stock</h3>
          <span className="label-mono text-[0.6rem] text-chalk/55">LOWEST HEADROOM</span>
        </div>
        <ul>
          {tightest.map((l) => {
            const pct = Math.round((l.headroom / l.total) * 100);
            return (
              <li key={l.resource.id} className="flex items-center gap-3 border-b-2 border-chalk/15 px-3 py-2.5 last:border-b-0">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold">{l.resource.name}</div>
                  <div className="label-mono text-[0.58rem] text-chalk/55">
                    {l.peakCommitted} / {l.total} {l.resource.unit.toUpperCase()} AT PEAK
                  </div>
                </div>
                <div
                  className="label-mono min-w-[4.2rem] border-2 px-1.5 py-1 text-center text-[0.65rem]"
                  style={{
                    background: pct <= 5 ? PALETTE.signal : pct <= 20 ? PALETTE.volt : "transparent",
                    color: pct <= 20 ? PALETTE.ink : PALETTE.chalk,
                    borderColor: pct <= 20 ? "transparent" : "rgba(244,239,230,0.4)",
                  }}
                >
                  {l.headroom} SPARE
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

import { formatMinutesOfDay } from "@/lib/time";
import type { VenueDayAvailability } from "@/lib/selectors";
import { cn } from "@/utils/cn";

/**
 * A venue-day timeline: open → close window with setup (hatched), show (solid) and teardown (hatched)
 * blocks drawn from the dataset. Free time is the dark track.
 */
export function AvailabilityBar({
  availability,
  color,
  nowMin,
  highlightEventId,
  height = "h-7",
  showAxis = true,
  className,
}: {
  availability: VenueDayAvailability;
  color: string;
  /** Minutes after 00:00 on this day for the "now" cursor. */
  nowMin?: number | null;
  highlightEventId?: string | null;
  height?: string;
  showAxis?: boolean;
  className?: string;
}) {
  const { openMin, closeMin, windowMinutes, blocks } = availability;
  const pct = (m: number) => `${(Math.min(Math.max(m - openMin, 0), windowMinutes) / windowMinutes) * 100}%`;
  const w = (a: number, b: number) =>
    `${((Math.min(Math.max(b, openMin), closeMin) - Math.min(Math.max(a, openMin), closeMin)) / windowMinutes) * 100}%`;

  // axis ticks every 3 hours aligned to the clock
  const ticks: number[] = [];
  for (let m = Math.ceil(openMin / 180) * 180; m <= closeMin; m += 180) ticks.push(m);

  return (
    <div className={cn("w-full", className)}>
      <div className={cn("relative w-full overflow-hidden border-2 border-chalk/60 bg-ink-3", height)}>
        {ticks.map((t) => (
          <span key={t} className="absolute inset-y-0 w-px bg-chalk/10" style={{ left: pct(t) }} />
        ))}
        {blocks.map((b) => {
          const hl = highlightEventId === b.event.id;
          return (
            <div key={b.event.id}>
              <span
                className="stripe-ink absolute inset-y-0"
                style={{ left: pct(b.setupFrom), width: w(b.setupFrom, b.from), background: `${color}66` }}
                title={`Setup ${b.event.setupMinutes}m`}
              />
              <span
                className={cn("absolute inset-y-0 border-x-2 border-ink transition-[filter]", hl && "brightness-125")}
                style={{
                  left: pct(b.from),
                  width: w(b.from, b.to),
                  background: color,
                  outline: hl ? "2px solid #F4EFE6" : undefined,
                  outlineOffset: hl ? "-2px" : undefined,
                }}
                title={`${b.event.title} · ${formatMinutesOfDay(b.from)}–${formatMinutesOfDay(b.to)}`}
              />
              <span
                className="stripe-ink absolute inset-y-0"
                style={{ left: pct(b.to), width: w(b.to, b.teardownTo), background: `${color}66` }}
                title={`Teardown ${b.event.teardownMinutes}m`}
              />
            </div>
          );
        })}
        {nowMin != null && nowMin >= openMin && nowMin <= closeMin && (
          <span className="absolute inset-y-0 z-10 w-[3px] bg-chalk" style={{ left: pct(nowMin) }} />
        )}
      </div>
      {showAxis && (
        <div className="label-mono relative mt-1 h-3 text-[0.58rem] text-chalk/55">
          {ticks.map((t) => (
            <span key={t} className="absolute -translate-x-1/2" style={{ left: pct(t) }}>
              {formatMinutesOfDay(t).slice(0, 2)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

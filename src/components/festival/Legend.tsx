import { useState } from "react";
import type { Festival } from "@/types/festival";
import { DAY_COLORS, VENUE_TYPE_META } from "@/lib/theme";
import { cn } from "@/utils/cn";
import { VenueGlyph } from "@/components/ui/Icons";

/** Legend + day filter for the festival environment. Doubles as venue navigation. */
export function Legend({
  festival,
  activeDay,
  onDay,
  selectedVenueId,
  onSelectVenue,
  className,
}: {
  festival: Festival;
  activeDay: number | null;
  onDay: (d: number | null) => void;
  selectedVenueId: string | null;
  onSelectVenue: (id: string) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(() => typeof window === "undefined" || window.innerWidth >= 1024);
  return (
    <aside className={cn("border-[3px] border-chalk bg-ink/95 backdrop-blur", className)} aria-label="Map legend">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between bg-chalk px-3 py-2 text-ink"
        aria-expanded={open}
      >
        <span className="font-display text-xl tracking-wide">Legend</span>
        <span className="label-mono">{open ? "HIDE —" : "SHOW +"}</span>
      </button>
      {open && (
        <div className="max-h-[46dvh] space-y-4 overflow-y-auto p-3 lg:max-h-none">
          <div>
            <div className="label-mono mb-1.5 text-chalk/55">Venues · type</div>
            <ul className="space-y-1">
              {festival.venues.map((v) => {
                const meta = VENUE_TYPE_META[v.type];
                const sel = selectedVenueId === v.id;
                return (
                  <li key={v.id}>
                    <button
                      onClick={() => onSelectVenue(v.id)}
                      className={cn(
                        "flex w-full items-center gap-2.5 border-2 px-1.5 py-1 text-left transition-colors",
                        sel ? "border-volt bg-chalk/10" : "border-transparent hover:border-chalk/40",
                      )}
                    >
                      <span className="grid h-7 w-7 shrink-0 place-items-center" style={{ background: meta.color, color: meta.onColor }}>
                        <VenueGlyph type={v.type} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold leading-tight">{v.name}</span>
                        <span className="label-mono block text-[0.58rem] text-chalk/50">{meta.label}</span>
                      </span>
                      <span className="label-mono text-[0.6rem] text-chalk/60">{v.code}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <div className="label-mono mb-1.5 text-chalk/55">Event markers · day</div>
            <div className="grid grid-cols-4 gap-1">
              <DayButton active={activeDay === null} onClick={() => onDay(null)} label="ALL" color="#F4EFE6" />
              {festival.days.map((d) => (
                <DayButton
                  key={d.index}
                  active={activeDay === d.index}
                  onClick={() => onDay(activeDay === d.index ? null : d.index)}
                  label={`D${d.index + 1}`}
                  color={DAY_COLORS[d.index]}
                />
              ))}
            </div>
          </div>

          <div className="label-mono space-y-1.5 text-[0.62rem] text-chalk/70">
            <div className="flex items-center gap-2">
              <svg width="30" height="8" aria-hidden><line x1="0" y1="4" x2="30" y2="4" stroke="#E6FF50" strokeWidth="3" strokeDasharray="6 4" /></svg>
              Main spoke from Central Plaza
            </div>
            <div className="flex items-center gap-2">
              <svg width="30" height="8" aria-hidden><line x1="0" y1="4" x2="30" y2="4" stroke="#F4EFE6" strokeWidth="2" strokeDasharray="3 4" /></svg>
              Cross-site link path
            </div>
            <div className="flex items-center gap-2">
              <svg width="30" height="12" aria-hidden><path d="M15 1 L22 6 L15 11 L8 6 Z" fill="#E6FF50" /></svg>
              Event marker (one per scheduled set)
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

function DayButton({ active, onClick, label, color }: { active: boolean; onClick: () => void; label: string; color: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "label-mono border-2 px-1 py-1.5 text-center transition-colors",
        active ? "text-ink" : "border-chalk/35 text-chalk hover:border-chalk",
      )}
      style={active ? { background: color, borderColor: color } : undefined}
    >
      {!active && <span className="mr-1 inline-block h-2 w-2" style={{ background: color }} />}
      {label}
    </button>
  );
}

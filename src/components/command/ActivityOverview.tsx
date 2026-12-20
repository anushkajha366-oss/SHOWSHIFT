import { useMemo } from "react";
import type { Festival } from "@/types/festival";
import {
  getActivityHeatmap,
  getEventsPerVenue,
  getGenreBreakdown,
  getStaffByRole,
} from "@/lib/selectors";
import { formatMinutesOfDay, formatNumber } from "@/lib/time";
import { DAY_COLORS, PALETTE, VENUE_TYPE_META } from "@/lib/theme";

const HEAT = ["#262631", PALETTE.cobalt, PALETTE.rose, PALETTE.signal, PALETTE.volt];

function Panel({ title, tag, children, className }: { title: string; tag?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`border-[3px] border-chalk bg-ink ${className ?? ""}`}>
      <div className="flex items-baseline justify-between border-b-[3px] border-chalk px-3 py-2">
        <h3 className="font-display text-2xl leading-none tracking-wide">{title}</h3>
        {tag && <span className="label-mono text-[0.6rem] text-chalk/55">{tag}</span>}
      </div>
      <div className="p-3">{children}</div>
    </div>
  );
}

/** Festival-wide activity: hourly concurrency heatmap, per-venue load, genre mix and crew roles. */
export function ActivityOverview({ festival }: { festival: Festival }) {
  const heat = useMemo(() => getActivityHeatmap(festival), [festival]);
  const perVenue = useMemo(() => getEventsPerVenue(festival), [festival]);
  const genres = useMemo(() => getGenreBreakdown(festival).slice(0, 6), [festival]);
  const roles = useMemo(() => getStaffByRole(festival), [festival]);
  const maxHours = Math.max(...perVenue.map((p) => p.hours));
  const maxGenre = Math.max(...genres.map((g) => g.count));
  const maxRole = Math.max(...roles.map((r) => r.count));

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <Panel
        title="Live sets per hour"
        tag={`PEAK ${heat.peak.count} CONCURRENT · ${festival.days[heat.peak.day].label} ${formatMinutesOfDay(heat.peak.hour * 60)}`}
        className="lg:col-span-12"
      >
        <div className="overflow-x-auto no-scrollbar">
          <div className="min-w-[640px]">
            <div className="ml-24 grid" style={{ gridTemplateColumns: `repeat(${heat.hours.length}, minmax(0, 1fr))` }}>
              {heat.hours.map((h) => (
                <div key={h} className="label-mono pb-1 text-center text-[0.58rem] text-chalk/55">
                  {formatMinutesOfDay(h * 60).slice(0, 2)}
                </div>
              ))}
            </div>
            {heat.rows.map((row) => (
              <div key={row.day} className="mb-1 flex items-stretch gap-0">
                <div className="flex w-24 shrink-0 flex-col justify-center pr-2">
                  <span className="label-mono flex items-center gap-1.5 text-[0.65rem]">
                    <i className="inline-block h-2 w-2" style={{ background: DAY_COLORS[row.day] }} />
                    {festival.days[row.day].label}
                  </span>
                  <span className="label-mono text-[0.55rem] text-chalk/50">{formatNumber(row.attendance)} EXP.</span>
                </div>
                <div className="grid flex-1 gap-1" style={{ gridTemplateColumns: `repeat(${heat.hours.length}, minmax(0, 1fr))` }}>
                  {row.counts.map((c, i) => (
                    <div
                      key={i}
                      className="grid h-11 place-items-center font-display text-xl transition-transform hover:scale-110"
                      style={{
                        background: HEAT[Math.min(c, HEAT.length - 1)],
                        color: c >= 4 || c === 2 ? PALETTE.ink : PALETTE.chalk,
                        opacity: c === 0 ? 0.6 : 1,
                      }}
                      title={`${festival.days[row.day].label} ${formatMinutesOfDay(heat.hours[i] * 60)} — ${c} live`}
                    >
                      {c || ""}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className="label-mono mt-2 ml-24 flex items-center gap-3 text-[0.6rem] text-chalk/60">
              CONCURRENT SETS
              {HEAT.map((c, i) => (
                <span key={c} className="flex items-center gap-1">
                  <i className="inline-block h-3 w-3" style={{ background: c }} /> {i === HEAT.length - 1 ? `${i}+` : i}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Panel>

      <Panel title="Programme load" tag="HOURS ON STAGE" className="lg:col-span-5">
        <ul className="space-y-2.5">
          {perVenue.map(({ venue, events, hours }) => (
            <li key={venue.id}>
              <div className="label-mono mb-1 flex justify-between text-[0.62rem]">
                <span>{venue.name}</span>
                <span className="text-chalk/60">{events} SETS · {hours}H</span>
              </div>
              <div className="h-3.5 bg-chalk/10">
                <div
                  className="h-full transition-[width] duration-1000"
                  style={{ width: `${(hours / maxHours) * 100}%`, background: VENUE_TYPE_META[venue.type].color }}
                />
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Sound of the weekend" tag="SETS BY GENRE" className="lg:col-span-4">
        <ul className="space-y-1.5">
          {genres.map((g, i) => (
            <li key={g.genre} className="grid grid-cols-[1fr_auto] items-center gap-3">
              <div className="relative h-7 bg-chalk/10">
                <div
                  className="absolute inset-y-0 left-0"
                  style={{ width: `${(g.count / maxGenre) * 100}%`, background: [PALETTE.rose, PALETTE.volt, PALETTE.cobalt, PALETTE.signal, PALETTE.chalk, "#9FA0FF"][i] }}
                />
                <span className="label-mono absolute inset-y-0 left-2 flex items-center text-[0.62rem] text-ink mix-blend-normal">
                  {g.genre}
                </span>
              </div>
              <span className="font-display text-xl">{g.count}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Crew roster" tag={`${festival.staff.length} STAFF`} className="lg:col-span-3">
        <ul className="space-y-2">
          {roles.map((r) => (
            <li key={r.role} className="flex items-center gap-2">
              <span className="label-mono w-28 shrink-0 truncate text-[0.58rem] text-chalk/70">{r.role.replace("-", " ")}</span>
              <span className="flex flex-1 gap-0.5">
                {Array.from({ length: r.count }, (_, i) => (
                  <i key={i} className="h-4 flex-1 bg-chalk" style={{ opacity: 0.35 + (i / maxRole) * 0.65, maxWidth: 14 }} />
                ))}
              </span>
              <span className="font-display text-lg">{r.count}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

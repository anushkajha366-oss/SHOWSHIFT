import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Festival } from "@/types/festival";
import { getVenueDayAvailability, getVenueLiveState, LIVE_STATE_LABEL } from "@/lib/selectors";
import { dateToEpochMin, formatNumber, toEpochMin } from "@/lib/time";
import { DAY_COLORS, VENUE_TYPE_META } from "@/lib/theme";
import { cn } from "@/utils/cn";
import { AvailabilityBar } from "@/components/festival/AvailabilityBar";
import { VenueGlyph } from "@/components/ui/Icons";
import { useFestival } from "@/state/FestivalContext";

/** One row per venue: live state, capacity and a day timeline of committed vs free time. */
export function VenueAvailabilityOverview({ festival }: { festival: Festival }) {
  const [day, setDay] = useState(0);
  const navigate = useNavigate();
  const { selectVenue } = useFestival();
  const nowEpoch = toEpochMin(festival.referenceTime);
  const dayStart = dateToEpochMin(festival.days[day].date);

  const rows = useMemo(
    () =>
      festival.venues.map((venue) => ({
        venue,
        avail: getVenueDayAvailability(festival, venue.id, day),
        live: getVenueLiveState(festival, venue.id),
      })),
    [festival, day],
  );

  return (
    <div className="border-[3px] border-chalk bg-ink">
      <div className="flex items-stretch border-b-[3px] border-chalk">
        {festival.days.map((d) => (
          <button
            key={d.index}
            onClick={() => setDay(d.index)}
            className={cn(
              "label-mono flex flex-1 items-center justify-center gap-2 border-r-[3px] border-chalk py-3 transition-colors last:border-r-0",
              day === d.index ? "text-ink" : "hover:bg-chalk/15",
            )}
            style={day === d.index ? { background: DAY_COLORS[d.index] } : undefined}
          >
            {d.label} · {d.weekday}
          </button>
        ))}
      </div>
      <ul>
        {rows.map(({ venue, avail, live }) => {
          const meta = VENUE_TYPE_META[venue.type];
          const free = Math.round((1 - avail.utilisation) * 100);
          return (
            <li key={venue.id} className="border-b-2 border-chalk/15 last:border-b-0">
              <button
                onClick={() => {
                  selectVenue(venue.id);
                  navigate("/festival");
                }}
                className="group w-full p-3 text-left transition-colors hover:bg-chalk/10"
              >
                <div className="mb-2 flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center" style={{ background: meta.color, color: meta.onColor }}>
                    <VenueGlyph type={venue.type} className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-display text-2xl leading-none tracking-wide">{venue.name}</div>
                    <div className="label-mono mt-1 text-[0.6rem] text-chalk/55">
                      CAP {formatNumber(venue.capacity)} · {meta.label.toUpperCase()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className="label-mono inline-block border-2 px-1.5 py-0.5 text-[0.6rem]"
                      style={
                        live.state === "live"
                          ? { background: "#E6FF50", color: "#17171D", borderColor: "#E6FF50" }
                          : { borderColor: "rgba(244,239,230,0.4)" }
                      }
                    >
                      {LIVE_STATE_LABEL[live.state]}
                    </div>
                    <div className="label-mono mt-1 text-[0.6rem] text-chalk/60">
                      {avail.blocks.length ? `${free}% FREE` : "FULLY FREE"}
                    </div>
                  </div>
                </div>
                <AvailabilityBar
                  availability={avail}
                  color={meta.color}
                  nowMin={nowEpoch - dayStart}
                  height="h-5"
                />
              </button>
            </li>
          );
        })}
      </ul>
      <div className="label-mono flex flex-wrap gap-x-5 gap-y-1 border-t-[3px] border-chalk bg-chalk/5 px-3 py-2 text-[0.6rem] text-chalk/65">
        <span>■ SHOW</span>
        <span>▨ SETUP / TEARDOWN</span>
        <span>□ FREE</span>
        <span>│ FESTIVAL CLOCK</span>
      </div>
    </div>
  );
}

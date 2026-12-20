import { useMemo } from "react";
import type { Festival, Venue } from "@/types/festival";
import {
  getIndex,
  getVenueDayAvailability,
  getVenueLiveState,
  eventsForVenue,
  LIVE_STATE_LABEL,
} from "@/lib/selectors";
import { dateToEpochMin, formatMinutesOfDay, formatNumber, toEpochMin } from "@/lib/time";
import { DAY_COLORS, VENUE_TYPE_META } from "@/lib/theme";
import { cn } from "@/utils/cn";
import { Close, VenueGlyph } from "@/components/ui/Icons";
import { Chip } from "@/components/ui/Primitives";
import { AvailabilityBar } from "./AvailabilityBar";
import { EventRow } from "./EventRow";

/** Venue information drawer shared by the 3D environment and the 2D fallback. */
export function VenuePanel({
  festival,
  venue,
  selectedEventId,
  activeDay,
  onSelectEvent,
  onClose,
  className,
}: {
  festival: Festival;
  venue: Venue;
  selectedEventId: string | null;
  activeDay: number | null;
  onSelectEvent: (id: string | null) => void;
  onClose: () => void;
  className?: string;
}) {
  const meta = VENUE_TYPE_META[venue.type];
  const idx = getIndex(festival);
  const events = eventsForVenue(festival, venue.id);
  const live = getVenueLiveState(festival, venue.id);
  const maxCapacity = Math.max(...festival.venues.map((v) => v.capacity));
  const days = useMemo(
    () => festival.days.map((d) => getVenueDayAvailability(festival, venue.id, d.index)),
    [festival, venue.id],
  );
  const nowEpoch = toEpochMin(festival.referenceTime);
  const crew = festival.staff.filter((s) => s.homeVenueId === venue.id);
  const totalFree = days.reduce((n, d) => n + d.freeMinutes, 0);
  const totalWindow = days.reduce((n, d) => n + d.windowMinutes, 0);
  const visibleEvents = activeDay == null ? events : events.filter((e) => e.day === activeDay);

  return (
    <section
      className={cn("flex min-h-0 flex-col border-[3px] border-chalk bg-ink text-chalk", className)}
      aria-label={`${venue.name} details`}
    >
      {/* header */}
      <header className="relative flex items-start gap-3 p-4" style={{ background: meta.color, color: meta.onColor }}>
        <div className="font-display text-6xl leading-[0.8] opacity-90">{venue.code}</div>
        <div className="min-w-0 flex-1">
          <div className="label-mono flex items-center gap-1.5">
            <VenueGlyph type={venue.type} className="h-3.5 w-3.5" />
            {meta.label}
          </div>
          <h2 className="font-display text-4xl leading-[0.95] tracking-wide">{venue.name}</h2>
        </div>
        <button
          onClick={onClose}
          className="grid h-9 w-9 shrink-0 place-items-center border-[3px] border-current transition-colors hover:bg-ink hover:text-chalk"
          aria-label="Close venue panel"
        >
          <Close className="h-4 w-4" />
        </button>
      </header>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4">\n        {venue.status === "closed" && (\n          <div className="border-[3px] border-signal bg-signal/10 p-3">\n            <div className="label-mono text-signal">ACTIVE INCIDENT · VENUE CLOSED</div>\n            <p className="mt-1 text-sm text-chalk/80">Operations at this venue are suspended. Events remain on the original schedule until a recovery plan is generated.</p>\n          </div>\n        )}
        <p className="text-[0.95rem] leading-relaxed text-chalk/80">{venue.description}</p>

        {/* capacity + state */}
        <div className="grid grid-cols-2 gap-px bg-chalk/25">
          <div className="bg-ink p-3">
            <div className="label-mono text-chalk/55">Capacity</div>
            <div className="font-display text-5xl leading-none" style={{ color: meta.color }}>
              {formatNumber(venue.capacity)}
            </div>
            <div className="mt-2 h-1.5 w-full bg-chalk/15">
              <div className="h-full" style={{ width: `${(venue.capacity / maxCapacity) * 100}%`, background: meta.color }} />
            </div>
            <div className="label-mono mt-1 text-[0.58rem] text-chalk/45">
              {Math.round((venue.capacity / festival.venues.reduce((n, v) => n + v.capacity, 0)) * 100)}% of site capacity
            </div>
          </div>
          <div className="bg-ink p-3">
            <div className="label-mono text-chalk/55">Status @ {festival.referenceTime.slice(11, 16)}</div>
            <div className="mt-1 font-display text-3xl leading-none">{LIVE_STATE_LABEL[live.state]}</div>
            <div className="label-mono mt-2 text-[0.6rem] text-volt">
              ● {venue.status.toUpperCase()}
            </div>
            {live.event && <div className="mt-1 truncate text-xs text-chalk/65">{live.event.title}</div>}
          </div>
        </div>

        {/* facts */}
        <dl className="label-mono grid grid-cols-2 gap-x-4 gap-y-2 text-[0.65rem]">
          <Fact k="Environment" v={venue.indoor ? "Indoor" : "Outdoor"} />
          <Fact k="Power" v={`${venue.powerKva} kVA`} />
          <Fact k="Step-free" v={venue.accessible ? "Yes" : "Limited"} />
          <Fact
            k="Hours"
            v={`${formatMinutesOfDay(venue.operatingHours.openMin)}–${formatMinutesOfDay(venue.operatingHours.closeMin)}`}
          />
          <Fact k="Events" v={String(events.length)} />
          <Fact k="Crew" v={`${crew.length} assigned`} />
        </dl>

        {/* availability */}
        <div>
          <div className="mb-2 flex items-end justify-between">
            <h3 className="font-display text-2xl tracking-wide">Availability</h3>
            <span className="label-mono text-[0.65rem] text-chalk/60">
              {Math.round((totalFree / totalWindow) * 100)}% FREE · {Math.round(totalFree / 60)}h OPEN
            </span>
          </div>
          <div className="space-y-3">
            {days.map((d) => {
              const dayStart = dateToEpochMin(festival.days[d.day].date);
              const dim = activeDay != null && activeDay !== d.day;
              return (
                <div key={d.day} className={cn("transition-opacity", dim && "opacity-35")}>
                  <div className="label-mono mb-1 flex items-center justify-between text-[0.62rem]">
                    <span className="flex items-center gap-2">
                      <span className="inline-block h-2 w-2" style={{ background: DAY_COLORS[d.day] }} />
                      {festival.days[d.day].label} · {festival.days[d.day].weekday}
                    </span>
                    <span className="text-chalk/55">
                      {d.blocks.length} {d.blocks.length === 1 ? "SET" : "SETS"} · {Math.round(d.freeMinutes / 60)}h free
                    </span>
                  </div>
                  <AvailabilityBar
                    availability={d}
                    color={meta.color}
                    nowMin={nowEpoch - dayStart}
                    highlightEventId={selectedEventId}
                  />
                </div>
              );
            })}
          </div>
          <div className="label-mono mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.58rem] text-chalk/55">
            <span className="flex items-center gap-1.5"><i className="inline-block h-2.5 w-4" style={{ background: meta.color }} /> SHOW</span>
            <span className="flex items-center gap-1.5"><i className="stripe-ink inline-block h-2.5 w-4" style={{ background: `${meta.color}66` }} /> SETUP / TEARDOWN</span>
            <span className="flex items-center gap-1.5"><i className="inline-block h-2.5 w-4 border border-chalk/40 bg-ink-3" /> FREE</span>
          </div>
        </div>

        {/* events */}
        <div>
          <div className="mb-1 flex items-end justify-between">
            <h3 className="font-display text-2xl tracking-wide">Scheduled events</h3>
            <span className="label-mono text-[0.65rem] text-chalk/60">{visibleEvents.length} / {events.length}</span>
          </div>
          <div className="border-t-2 border-chalk/15">
            {visibleEvents.map((e) => (
              <EventRow
                key={e.id}
                festival={festival}
                event={e}
                showVenue={false}
                showDay
                active={selectedEventId === e.id}
                onClick={() => onSelectEvent(selectedEventId === e.id ? null : e.id)}
              />
            ))}
            {visibleEvents.length === 0 && (
              <p className="label-mono py-4 text-chalk/50">NO EVENTS ON THIS DAY — VENUE FULLY AVAILABLE</p>
            )}
          </div>
          {selectedEventId && idx.events.get(selectedEventId)?.venueId === venue.id && (
            <EventDetail festival={festival} eventId={selectedEventId} />
          )}
        </div>

        {/* crew */}
        <div>
          <h3 className="mb-2 font-display text-2xl tracking-wide">Venue crew</h3>
          <div className="flex flex-wrap gap-1.5">
            {crew.map((s) => (
              <Chip key={s.id} outline color="#F4EFE6" className="text-[0.6rem]">
                {s.radioCallsign}
              </Chip>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between border-b border-chalk/20 pb-1">
      <dt className="text-chalk/50">{k}</dt>
      <dd className="text-chalk">{v}</dd>
    </div>
  );
}

function EventDetail({ festival, eventId }: { festival: Festival; eventId: string }) {
  const idx = getIndex(festival);
  const e = idx.events.get(eventId)!;
  const a = idx.artists.get(e.artistId)!;
  return (
    <div className="mt-3 border-2 border-volt bg-volt/5 p-3">
      <div className="label-mono text-volt">EVENT RIDER · {e.id.toUpperCase()}</div>
      <div className="mt-1 font-bold">{a.name} <span className="font-normal text-chalk/60">({a.country}, {a.performers} on stage)</span></div>
      <div className="label-mono mt-2 grid grid-cols-3 gap-2 text-[0.62rem]">
        <span>SETUP {e.setupMinutes}m</span>
        <span>SHOW {e.durationMinutes}m</span>
        <span>TEARDOWN {e.teardownMinutes}m</span>
      </div>
      <div className="label-mono mt-2 text-[0.62rem] text-chalk/70">
        EXPECTED {formatNumber(e.expectedAttendance)} · {e.staffIds.length} STAFF
      </div>
      <ul className="mt-2 grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        {e.equipment.slice(0, 8).map((r) => (
          <li key={r.resourceId} className="label-mono flex justify-between border-b border-chalk/15 py-0.5 text-[0.6rem]">
            <span className="truncate text-chalk/70">{idx.resources.get(r.resourceId)?.name}</span>
            <span>×{r.quantity}</span>
          </li>
        ))}
      </ul>
      {e.equipment.length > 8 && (
        <div className="label-mono mt-1 text-[0.58rem] text-chalk/50">+{e.equipment.length - 8} more equipment lines</div>
      )}
    </div>
  );
}

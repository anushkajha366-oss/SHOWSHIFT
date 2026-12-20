import type {
  Artist,
  EventId,
  Festival,
  FestivalEvent,
  Resource,
  ResourceCategory,
  Staff,
  StaffRole,
  Venue,
  VenueId,
} from "@/types/festival";
import { dateToEpochMin, toEpochMin } from "@/lib/time";

/* ------------------------------------------------------------------ index */

export interface FestivalIndex {
  venues: Map<string, Venue>;
  artists: Map<string, Artist>;
  staff: Map<string, Staff>;
  resources: Map<string, Resource>;
  events: Map<EventId, FestivalEvent>;
  eventsByVenue: Map<VenueId, FestivalEvent[]>;
}

const indexCache = new WeakMap<Festival, FestivalIndex>();

export function getIndex(f: Festival): FestivalIndex {
  const cached = indexCache.get(f);
  if (cached) return cached;
  const sorted = [...f.events].sort((a, b) => toEpochMin(a.start) - toEpochMin(b.start));
  const eventsByVenue = new Map<VenueId, FestivalEvent[]>();
  f.venues.forEach((v) => eventsByVenue.set(v.id, []));
  sorted.forEach((e) => eventsByVenue.get(e.venueId)?.push(e));
  const idx: FestivalIndex = {
    venues: new Map(f.venues.map((v) => [v.id, v])),
    artists: new Map(f.artists.map((a) => [a.id, a])),
    staff: new Map(f.staff.map((s) => [s.id, s])),
    resources: new Map(f.resources.map((r) => [r.id, r])),
    events: new Map(sorted.map((e) => [e.id, e])),
    eventsByVenue,
  };
  indexCache.set(f, idx);
  return idx;
}

export function sortedEvents(f: Festival): FestivalEvent[] {
  return [...getIndex(f).events.values()];
}

export function eventsForVenue(f: Festival, venueId: VenueId): FestivalEvent[] {
  return getIndex(f).eventsByVenue.get(venueId) ?? [];
}

/* ------------------------------------------------------------------ stats */

export interface FestivalStats {
  venues: number;
  events: number;
  artists: number;
  staff: number;
  volunteers: number;
  resourceTypes: number;
  resourceUnits: number;
  totalCapacity: number;
  expectedAttendance: number;
  scheduledHours: number;
  days: number;
}

export function getFestivalStats(f: Festival): FestivalStats {
  return {
    venues: f.venues.length,
    events: f.events.length,
    artists: f.artists.length,
    staff: f.staff.length,
    volunteers: f.volunteers?.length ?? 0,
    resourceTypes: f.resources.length,
    resourceUnits: f.resources.reduce((n, r) => n + r.totalQuantity, 0),
    totalCapacity: f.venues.reduce((n, v) => n + v.capacity, 0),
    expectedAttendance: f.events.reduce((n, e) => n + e.expectedAttendance, 0),
    scheduledHours: f.events.reduce((n, e) => n + e.durationMinutes, 0) / 60,
    days: f.days.length,
  };
}

/* -------------------------------------------------------- operating status */

export type OperatingPhase = "pre-gates" | "live" | "wrapped";

export interface OperatingStatus {
  phase: OperatingPhase;
  label: string;
  detail: string;
  venuesOperational: number;
  venuesTotal: number;
  nominal: boolean;
  dayIndex: number | null;
}

export function getOperatingStatus(f: Festival, nowIso = f.referenceTime): OperatingStatus {
  const now = toEpochMin(nowIso);
  const firstGate = dateToEpochMin(f.days[0].date) + f.gatesOpenMin;
  const events = sortedEvents(f);
  const lastEnd = Math.max(...events.map((e) => toEpochMin(e.end) + e.teardownMinutes));
  const dayIndex = f.days.findIndex((d) => {
    const s = dateToEpochMin(d.date);
    return now >= s && now < s + 1440;
  });
  const venuesOperational = f.venues.filter((v) => v.status === "operational").length;
  const nominal = venuesOperational === f.venues.length;

  let phase: OperatingPhase = "live";
  let label = "FESTIVAL LIVE";
  let detail = dayIndex >= 0 ? `${f.days[dayIndex].label} · GATES OPEN` : "GATES OPEN";
  if (now < firstGate) {
    phase = "pre-gates";
    label = "PRE-SHOW";
    detail = "GATES NOT YET OPEN";
  } else if (now > lastEnd) {
    phase = "wrapped";
    label = "FESTIVAL WRAPPED";
    detail = "ALL SETS COMPLETE";
  }
  return {
    phase,
    label,
    detail,
    venuesOperational,
    venuesTotal: f.venues.length,
    nominal,
    dayIndex: dayIndex >= 0 ? dayIndex : null,
  };
}

/* -------------------------------------------------------------- schedule */

export function getUpcomingEvents(
  f: Festival,
  opts: { from?: string; day?: number | null; limit?: number } = {},
): FestivalEvent[] {
  const from = toEpochMin(opts.from ?? f.referenceTime);
  const list = sortedEvents(f).filter(
    (e) => toEpochMin(e.start) >= from && (opts.day == null || e.day === opts.day),
  );
  return opts.limit ? list.slice(0, opts.limit) : list;
}

export function formatCountdown(f: Festival, e: FestivalEvent, nowIso = f.referenceTime): string {
  const diff = toEpochMin(e.start) - toEpochMin(nowIso);
  if (diff <= 0) return "NOW";
  if (diff < 60) return `T–${diff}m`;
  const h = Math.floor(diff / 60);
  if (h < 48) return `T–${h}h${String(diff % 60).padStart(2, "0")}`;
  return `T–${Math.round(diff / 1440)}d`;
}

/* ----------------------------------------------------------- availability */

export interface ScheduleBlock {
  event: FestivalEvent;
  /** Minutes after 00:00 of the festival day. */
  setupFrom: number;
  from: number;
  to: number;
  teardownTo: number;
}

export interface VenueDayAvailability {
  venueId: VenueId;
  day: number;
  openMin: number;
  closeMin: number;
  windowMinutes: number;
  blocks: ScheduleBlock[];
  freeWindows: { from: number; to: number }[];
  bookedMinutes: number;
  freeMinutes: number;
  /** 0..1 share of the operating window that is committed (setup + show + teardown). */
  utilisation: number;
  nextFree: number | null;
}

export function getVenueDayAvailability(
  f: Festival,
  venueId: VenueId,
  day: number,
): VenueDayAvailability {
  const venue = getIndex(f).venues.get(venueId)!;
  const dayStart = dateToEpochMin(f.days[day].date);
  const { openMin, closeMin } = venue.operatingHours;
  const blocks: ScheduleBlock[] = eventsForVenue(f, venueId)
    .filter((e) => e.day === day)
    .map((event) => {
      const from = toEpochMin(event.start) - dayStart;
      const to = toEpochMin(event.end) - dayStart;
      return {
        event,
        setupFrom: from - event.setupMinutes,
        from,
        to,
        teardownTo: to + event.teardownMinutes,
      };
    });

  // merge busy intervals clipped to the operating window
  const busy = blocks
    .map((b) => ({ from: Math.max(b.setupFrom, openMin), to: Math.min(b.teardownTo, closeMin) }))
    .filter((b) => b.to > b.from)
    .sort((a, b) => a.from - b.from);
  const merged: { from: number; to: number }[] = [];
  for (const b of busy) {
    const last = merged[merged.length - 1];
    if (last && b.from <= last.to) last.to = Math.max(last.to, b.to);
    else merged.push({ ...b });
  }
  const freeWindows: { from: number; to: number }[] = [];
  let cursor = openMin;
  for (const b of merged) {
    if (b.from > cursor) freeWindows.push({ from: cursor, to: b.from });
    cursor = Math.max(cursor, b.to);
  }
  if (cursor < closeMin) freeWindows.push({ from: cursor, to: closeMin });

  const windowMinutes = closeMin - openMin;
  const bookedMinutes = merged.reduce((n, b) => n + (b.to - b.from), 0);
  return {
    venueId,
    day,
    openMin,
    closeMin,
    windowMinutes,
    blocks,
    freeWindows,
    bookedMinutes,
    freeMinutes: windowMinutes - bookedMinutes,
    utilisation: windowMinutes > 0 ? bookedMinutes / windowMinutes : 0,
    nextFree: freeWindows[0]?.from ?? null,
  };
}

export type VenueLiveState = "standby" | "open" | "setup" | "live" | "teardown" | "closed";

export function getVenueLiveState(
  f: Festival,
  venueId: VenueId,
  nowIso = f.referenceTime,
): { state: VenueLiveState; event: FestivalEvent | null } {
  const now = toEpochMin(nowIso);
  const venue = getIndex(f).venues.get(venueId)!;
  if (venue.status === "closed") return { state: "closed", event: null };
  for (const e of eventsForVenue(f, venueId)) {
    const s = toEpochMin(e.start);
    const en = toEpochMin(e.end);
    if (now >= s - e.setupMinutes && now < s) return { state: "setup", event: e };
    if (now >= s && now < en) return { state: "live", event: e };
    if (now >= en && now < en + e.teardownMinutes) return { state: "teardown", event: e };
  }
  let futureWindow = false;
  for (const d of f.days) {
    const base = dateToEpochMin(d.date);
    const open = base + venue.operatingHours.openMin;
    const close = base + venue.operatingHours.closeMin;
    if (now >= open && now < close) return { state: "open", event: null };
    if (open > now) futureWindow = true;
  }
  return { state: futureWindow ? "standby" : "closed", event: null };
}

export const LIVE_STATE_LABEL: Record<VenueLiveState, string> = {
  standby: "STANDBY",
  open: "OPEN · IDLE",
  setup: "SETUP",
  live: "LIVE",
  teardown: "TEARDOWN",
  closed: "CLOSED FOR FESTIVAL",
};

/* --------------------------------------------------------------- activity */

export interface ActivityHeatmap {
  startHour: number;
  hours: number[];
  rows: { day: number; counts: number[]; attendance: number; events: number }[];
  max: number;
  peak: { day: number; hour: number; count: number };
}

export function getActivityHeatmap(f: Festival, startHour = 13, endHour = 28): ActivityHeatmap {
  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i);
  let max = 0;
  let peak = { day: 0, hour: startHour, count: 0 };
  const rows = f.days.map((d) => {
    const dayStart = dateToEpochMin(d.date);
    const events = f.events.filter((e) => e.day === d.index);
    const counts = hours.map((h) => {
      const from = dayStart + h * 60;
      const to = from + 60;
      return events.filter((e) => toEpochMin(e.start) < to && toEpochMin(e.end) > from).length;
    });
    counts.forEach((c, i) => {
      if (c > max) max = c;
      if (c > peak.count) peak = { day: d.index, hour: hours[i], count: c };
    });
    return {
      day: d.index,
      counts,
      attendance: events.reduce((n, e) => n + e.expectedAttendance, 0),
      events: events.length,
    };
  });
  return { startHour, hours, rows, max, peak };
}

export function getEventsPerVenue(f: Festival) {
  return f.venues.map((v) => ({
    venue: v,
    events: eventsForVenue(f, v.id).length,
    hours: eventsForVenue(f, v.id).reduce((n, e) => n + e.durationMinutes, 0) / 60,
  }));
}

export function getGenreBreakdown(f: Festival): { genre: string; count: number }[] {
  const idx = getIndex(f);
  const map = new Map<string, number>();
  f.events.forEach((e) => {
    const g = idx.artists.get(e.artistId)?.genre ?? "Unknown";
    map.set(g, (map.get(g) ?? 0) + 1);
  });
  return [...map.entries()].map(([genre, count]) => ({ genre, count })).sort((a, b) => b.count - a.count);
}

export function getStaffByRole(f: Festival): { role: StaffRole; count: number }[] {
  const map = new Map<StaffRole, number>();
  f.staff.forEach((s) => map.set(s.role, (map.get(s.role) ?? 0) + 1));
  return [...map.entries()].map(([role, count]) => ({ role, count }));
}

/* -------------------------------------------------------------- resources */

export interface ResourceLine {
  resource: Resource;
  total: number;
  /** Highest simultaneous commitment across all event windows (setup → teardown). */
  peakCommitted: number;
  headroom: number;
}

export function getResourceLines(f: Festival): ResourceLine[] {
  // sweep-line over event windows per resource
  const deltas = new Map<string, { t: number; d: number }[]>();
  f.events.forEach((e) => {
    const from = toEpochMin(e.start) - e.setupMinutes;
    const to = toEpochMin(e.end) + e.teardownMinutes;
    e.equipment.forEach((r) => {
      const list = deltas.get(r.resourceId) ?? [];
      list.push({ t: from, d: r.quantity }, { t: to, d: -r.quantity });
      deltas.set(r.resourceId, list);
    });
  });
  return f.resources.map((resource) => {
    const list = (deltas.get(resource.id) ?? []).sort((a, b) => a.t - b.t || a.d - b.d);
    let cur = 0;
    let peak = 0;
    for (const x of list) {
      cur += x.d;
      if (cur > peak) peak = cur;
    }
    return { resource, total: resource.totalQuantity, peakCommitted: peak, headroom: resource.totalQuantity - peak };
  });
}

export interface ResourceCategorySummary {
  category: ResourceCategory;
  types: number;
  units: number;
  peakCommitted: number;
}

export function getResourceCategories(f: Festival): ResourceCategorySummary[] {
  const lines = getResourceLines(f);
  const map = new Map<ResourceCategory, ResourceCategorySummary>();
  lines.forEach((l) => {
    const c = map.get(l.resource.category) ?? {
      category: l.resource.category,
      types: 0,
      units: 0,
      peakCommitted: 0,
    };
    c.types += 1;
    c.units += l.total;
    c.peakCommitted += l.peakCommitted;
    map.set(l.resource.category, c);
  });
  return [...map.values()];
}

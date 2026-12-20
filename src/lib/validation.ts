import type { Festival } from "@/types/festival";
import { dateToEpochMin, toEpochMin } from "@/lib/time";
import { getIndex, getResourceLines } from "@/lib/selectors";

const idxVenueExists = (festival: Festival, venueId: string) => festival.venues.some((venue) => venue.id === venueId);

export interface ValidationReport {
  ok: boolean;
  checks: number;
  issues: string[];
}

/**
 * Structural integrity checks for the festival dataset. Later phases must keep these passing
 * (or extend them) whenever they mutate the data.
 */
export function validateFestival(f: Festival): ValidationReport {
  const issues: string[] = [];
  let checks = 0;
  const check = (cond: boolean, msg: string) => {
    checks++;
    if (!cond) issues.push(msg);
  };

  // unique ids across each collection
  const uniq = (label: string, ids: string[]) =>
    check(new Set(ids).size === ids.length, `Duplicate ${label} ids`);
  uniq("venue", f.venues.map((v) => v.id));
  uniq("event", f.events.map((v) => v.id));
  uniq("artist", f.artists.map((v) => v.id));
  uniq("staff", f.staff.map((v) => v.id));
  uniq("resource", f.resources.map((v) => v.id));
  uniq("volunteer", (f.volunteers ?? []).map((v) => v.id));
  check(f.venues.length === 10, `Challenge dataset requires 10 venues; found ${f.venues.length}`);
  check(f.events.length === 30, `Challenge dataset requires 30 events; found ${f.events.length}`);
  check((f.volunteers ?? []).length === 50, `Challenge dataset requires 50 volunteers; found ${(f.volunteers ?? []).length}`);
  (f.volunteers ?? []).forEach((volunteer) => {
    check(idxVenueExists(f, volunteer.homeVenueId), `${volunteer.id}: unknown home venue ${volunteer.homeVenueId}`);
    check(volunteer.day >= 0 && volunteer.day < f.days.length, `${volunteer.id}: invalid shift day`);
    check(volunteer.shiftStartMin < volunteer.shiftEndMin, `${volunteer.id}: invalid shift window`);
  });

  const idx = getIndex(f);

  f.events.forEach((e) => {
    check(idx.venues.has(e.venueId), `${e.id}: unknown venue ${e.venueId}`);
    check(idx.artists.has(e.artistId), `${e.id}: unknown artist ${e.artistId}`);
    check(
      toEpochMin(e.end) - toEpochMin(e.start) === e.durationMinutes,
      `${e.id}: duration does not match start/end`,
    );
    e.staffIds.forEach((s) => check(idx.staff.has(s), `${e.id}: unknown staff ${s}`));
    e.equipment.forEach((r) => check(idx.resources.has(r.resourceId), `${e.id}: unknown resource ${r.resourceId}`));

    const venue = idx.venues.get(e.venueId);
    if (venue) {
      check(e.expectedAttendance <= venue.capacity, `${e.id}: attendance exceeds capacity`);
      const base = dateToEpochMin(f.days[e.day].date);
      const from = toEpochMin(e.start) - e.setupMinutes - base;
      const to = toEpochMin(e.end) - base;
      check(
        from >= venue.operatingHours.openMin && to <= venue.operatingHours.closeMin,
        `${e.id}: outside operating hours of ${venue.name}`,
      );
    }
  });

  // no venue double-booking (including setup / teardown)
  f.venues.forEach((v) => {
    const list = idx.eventsByVenue.get(v.id) ?? [];
    for (let i = 1; i < list.length; i++) {
      const prev = list[i - 1];
      const cur = list[i];
      check(
        toEpochMin(cur.start) - cur.setupMinutes >= toEpochMin(prev.end) + prev.teardownMinutes,
        `${v.name}: ${prev.id} → ${cur.id} changeover overlaps`,
      );
    }
  });

  // staff are not in two venues at once
  const byStaff = new Map<string, { from: number; to: number; id: string }[]>();
  f.events.forEach((e) =>
    e.staffIds.forEach((s) => {
      const l = byStaff.get(s) ?? [];
      l.push({ from: toEpochMin(e.start) - e.setupMinutes, to: toEpochMin(e.end) + e.teardownMinutes, id: e.id });
      byStaff.set(s, l);
    }),
  );
  byStaff.forEach((l, s) => {
    l.sort((a, b) => a.from - b.from);
    for (let i = 1; i < l.length; i++) check(l[i].from >= l[i - 1].to, `Staff ${s} double-booked: ${l[i - 1].id}/${l[i].id}`);
  });

  // inventory covers peak demand
  getResourceLines(f).forEach((l) =>
    check(l.peakCommitted <= l.total, `Resource ${l.resource.id}: peak ${l.peakCommitted} exceeds stock ${l.total}`),
  );

  // site graph references
  const nodes = new Set([f.site.hub.id, ...f.venues.map((v) => v.id)]);
  f.site.paths.forEach((p) => {
    check(nodes.has(p.from) && nodes.has(p.to), `Path ${p.id} references unknown node`);
  });

  return { ok: issues.length === 0, checks, issues };
}

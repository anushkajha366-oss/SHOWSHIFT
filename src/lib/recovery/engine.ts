import type { Disruption, RecoveryChange, RecoveryEvent, RecoveryResult, RecoveryScenario, RecoveryVenue } from "./types";

const overlaps = (aStart: number, aEnd: number, bStart: number, bEnd: number) => aStart < bEnd && bStart < aEnd;
const windowOf = (e: RecoveryEvent) => ({ from: e.startMin - e.setupMin, to: e.startMin + e.durationMin + e.teardownMin });

function fits(event: RecoveryEvent, venue: RecoveryVenue, placed: RecoveryEvent[], all: RecoveryEvent[]): boolean {
  if (venue.closed || event.attendance > venue.capacity) return false;
  const w = windowOf(event);
  if (w.from < venue.openMin || w.to > venue.closeMin) return false;
  if (placed.some((other) => other.venueId === venue.id && other.day === event.day && overlaps(w.from, w.to, windowOf(other).from, windowOf(other).to))) return false;
  const staff = new Set(event.staffIds);
  return !placed.some((other) => other.day === event.day && overlaps(w.from, w.to, windowOf(other).from, windowOf(other).to) && other.staffIds.some((id) => staff.has(id)));
}

/** Applies disruptions in explicit order, never mutates completed events, and only moves to a fully feasible venue. */
export function buildRecoveryPlan(scenario: RecoveryScenario): RecoveryResult {
  const venues = new Map(scenario.venues.map((v) => [v.id, { ...v }]));
  let events = scenario.events.map((e) => ({ ...e, staffIds: [...e.staffIds] }));
  let budget = Math.max(0, scenario.budget);
  const changes: RecoveryChange[] = [];
  const issues: string[] = [];
  const ordered = [...scenario.disruptions].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

  for (const disruption of ordered) {
    if (disruption.type === "sponsor-withdrawn") {
      budget = Math.max(0, budget - Math.max(0, disruption.amount));
      changes.push({ sequence: changes.length + 1, disruptionId: disruption.id, action: "budget-revised", reason: disruption.reason, costDelta: 0 });
      continue;
    }
    if (disruption.type === "venue-closed") {
      const venue = venues.get(disruption.venueId);
      if (!venue) { issues.push(`Unknown closed venue: ${disruption.venueId}`); continue; }
      venue.closed = true;
      const impacted = events.filter((e) => e.venueId === venue.id && e.status !== "completed" && e.status !== "cancelled");
      for (const event of impacted) {
        const candidates = [...venues.values()].filter((v) => v.id !== venue.id && fits(event, v, events.filter((x) => x.id !== event.id && x.status !== "cancelled"), events));
        candidates.sort((a, b) => a.capacity - b.capacity || a.id.localeCompare(b.id));
        const target = candidates.find((v) => event.baseCost + event.relocationCost <= budget);
        if (!target) {
          events = events.map((e) => e.id === event.id ? { ...e, status: "cancelled" } : e);
          changes.push({ sequence: changes.length + 1, disruptionId: disruption.id, eventId: event.id, action: "cancelled", fromVenueId: venue.id, reason: candidates.length ? "Relocation would exceed the available budget." : "No open venue satisfies capacity, operating hours, setup/teardown, and staff-conflict constraints.", costDelta: 0 });
        } else {
          const moved = { ...event, venueId: target.id, status: "moved" as const };
          events = events.map((e) => e.id === event.id ? moved : e);
          changes.push({ sequence: changes.length + 1, disruptionId: disruption.id, eventId: event.id, action: "moved", fromVenueId: venue.id, toVenueId: target.id, reason: `Moved to ${target.name}; capacity, hours and staff checks passed.`, costDelta: event.relocationCost });
          budget -= event.relocationCost;
        }
      }
      continue;
    }
    const impacted = events.filter((e) => e.artistId === disruption.artistId && e.status !== "completed" && e.status !== "cancelled");
    for (const event of impacted) {
      events = events.map((e) => e.id === event.id ? { ...e, status: "cancelled" } : e);
      changes.push({ sequence: changes.length + 1, disruptionId: disruption.id, eventId: event.id, action: "cancelled", fromVenueId: event.venueId, reason: disruption.reason || "Artist unavailable.", costDelta: 0 });
    }
  }

  const active = events.filter((e) => e.status !== "cancelled");
  const spend = active.reduce((sum, e) => sum + e.baseCost, 0) + changes.reduce((sum, c) => sum + Math.max(0, c.costDelta), 0);
  if (spend > budget) issues.push(`Planned spend ₹${spend} exceeds revised budget ₹${budget}.`);
  for (const event of active) {
    const venue = venues.get(event.venueId);
    if (!venue || venue.closed) issues.push(`${event.id}: assigned venue is unavailable.`);
    else if (!fits(event, venue, active.filter((e) => e.id !== event.id), events)) issues.push(`${event.id}: final assignment conflicts with venue, time, capacity or staff constraints.`);
    if (event.staffIds.length < event.requiredStaff) issues.push(`${event.id}: minimum staffing not met.`);
  }
  return { events, budget, spend, remaining: budget - spend, changes, cancelledEventIds: events.filter((e) => e.status === "cancelled").map((e) => e.id), feasible: issues.length === 0, issues };
}

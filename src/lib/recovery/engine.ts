import type { Disruption, RecoveryChange, RecoveryEvent, RecoveryResult, RecoveryScenario, RecoveryVenue } from "./types";

const overlaps = (aStart: number, aEnd: number, bStart: number, bEnd: number) => aStart < bEnd && bStart < aEnd;
const windowOf = (e: RecoveryEvent) => ({ from: e.startMin - e.setupMin, to: e.startMin + e.durationMin + e.teardownMin });

function fits(event: RecoveryEvent, venue: RecoveryVenue, placed: RecoveryEvent[], volunteerRoster: RecoveryScenario["volunteers"] = [], resources: RecoveryScenario["resources"] = []): boolean {
  if (venue.closed || event.attendance > venue.capacity || event.staffIds.length < event.requiredStaff) return false;
  const w = windowOf(event);
  if (w.from < venue.openMin || w.to > venue.closeMin) return false;
  if (placed.some((other) => other.venueId === venue.id && other.day === event.day && overlaps(w.from, w.to, windowOf(other).from, windowOf(other).to))) return false;
  const volunteerById = new Map((volunteerRoster ?? []).map((volunteer) => [volunteer.id, volunteer]));
  for (const id of event.volunteerIds ?? []) {
    const volunteer = volunteerById.get(id);
    if (!volunteer || volunteer.day !== event.day || volunteer.shiftStartMin > w.from || volunteer.shiftEndMin < w.to) return false;
  }
  const resourceStock = new Map((resources ?? []).map((resource) => [resource.id, resource.quantity]));
  for (const need of event.resourceNeeds ?? []) {
    const concurrent = placed.filter((other) => other.day === event.day && overlaps(w.from, w.to, windowOf(other).from, windowOf(other).to))
      .reduce((sum, other) => sum + (other.resourceNeeds ?? []).filter((item) => item.resourceId === need.resourceId).reduce((n, item) => n + item.quantity, 0), need.quantity);
    if (concurrent > (resourceStock.get(need.resourceId) ?? 0)) return false;
  }
  const staff = new Set(event.staffIds);
  const volunteers = new Set(event.volunteerIds ?? []);
  return !placed.some((other) => other.day === event.day && overlaps(w.from, w.to, windowOf(other).from, windowOf(other).to) && (other.staffIds.some((id) => staff.has(id)) || (other.volunteerIds ?? []).some((id) => volunteers.has(id))));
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
        const placed = events.filter((x) => x.id !== event.id && x.status !== "cancelled");
        const earliest = event.earliestStartMin ?? event.startMin;
        const latest = event.latestStartMin ?? event.startMin;
        const step = Math.max(5, event.slotStepMinutes ?? 15);
        const slots: number[] = [];
        for (let minute = earliest; minute <= latest; minute += step) slots.push(minute);
        if (!slots.includes(event.startMin)) slots.push(event.startMin);
        slots.sort((a, b) => Math.abs(a - event.startMin) - Math.abs(b - event.startMin) || a - b);
        const options = [...venues.values()]
          .filter((v) => v.id !== venue.id)
          .flatMap((v) => slots.map((startMin) => ({ venue: v, event: { ...event, startMin } })))
          .filter(({ venue: candidateVenue, event: candidateEvent }) => fits(candidateEvent, candidateVenue, placed, scenario.volunteers, scenario.resources))
          .sort((a, b) => a.venue.capacity - b.venue.capacity || Math.abs(a.event.startMin - event.startMin) - Math.abs(b.event.startMin - event.startMin) || a.venue.id.localeCompare(b.venue.id));
        const choice = options.find(({ event: candidate }) => event.baseCost + event.relocationCost <= budget);
        if (!choice) {
          events = events.map((e) => e.id === event.id ? { ...e, status: "cancelled" } : e);
          changes.push({ sequence: changes.length + 1, disruptionId: disruption.id, eventId: event.id, action: "cancelled", fromVenueId: venue.id, fromStartMin: event.startMin, reason: options.length ? "Relocation would exceed the available budget." : "No venue/time slot satisfies capacity, operating hours, setup/teardown, and staff-conflict constraints.", costDelta: 0 });
        } else {
          const moved = { ...event, venueId: choice.venue.id, startMin: choice.event.startMin, status: "moved" as const };
          events = events.map((e) => e.id === event.id ? moved : e);
          const timeNote = choice.event.startMin === event.startMin ? "same time" : `rescheduled to minute ${choice.event.startMin}`;
          changes.push({ sequence: changes.length + 1, disruptionId: disruption.id, eventId: event.id, action: "moved", fromVenueId: venue.id, toVenueId: choice.venue.id, fromStartMin: event.startMin, toStartMin: choice.event.startMin, reason: `Moved to ${choice.venue.name} (${timeNote}); capacity, hours and staff checks passed.`, costDelta: event.relocationCost });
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

  const activeSpend = () => {
    const activeIds = new Set(events.filter((e) => e.status !== "cancelled").map((e) => e.id));
    const base = events.filter((e) => e.status !== "cancelled").reduce((sum, e) => sum + e.baseCost, 0);
    const relocation = changes
      .filter((change) => change.action === "moved" && change.eventId && activeIds.has(change.eventId))
      .reduce((sum, change) => sum + Math.max(0, change.costDelta), 0);
    return base + relocation;
  };

  // Protect completed events; if the revised budget is still exceeded, cancel the
  // lowest-priority upcoming events first (higher priority number means more important).
  while (activeSpend() > budget) {
    const candidate = events
      .filter((event) => event.status !== "completed" && event.status !== "cancelled")
      .sort((a, b) => a.priority - b.priority || b.baseCost - a.baseCost || a.id.localeCompare(b.id))[0];
    if (!candidate) break;
    events = events.map((event) => event.id === candidate.id ? { ...event, status: "cancelled" } : event);
    changes.push({
      sequence: changes.length + 1,
      disruptionId: "budget-recovery",
      eventId: candidate.id,
      action: "cancelled",
      fromVenueId: candidate.venueId,
      fromStartMin: candidate.startMin,
      reason: "Cancelled as a last-resort budget adjustment; completed events were protected and lower-priority upcoming events were considered first.",
      costDelta: 0,
    });
  }

  const active = events.filter((e) => e.status !== "cancelled");
  const spend = activeSpend();
  if (spend > budget) issues.push(`Planned spend ₹${spend} exceeds revised budget ₹${budget}; completed events cannot be changed.`);
  for (const event of active) {
    if (event.status === "completed") continue;
    const venue = venues.get(event.venueId);
    if (!venue || venue.closed) issues.push(`${event.id}: assigned venue is unavailable.`);
    else if (!fits(event, venue, active.filter((e) => e.id !== event.id), scenario.volunteers, scenario.resources)) issues.push(`${event.id}: final assignment conflicts with venue, time, capacity or staff constraints.`);
    if (event.staffIds.length < event.requiredStaff) issues.push(`${event.id}: minimum staffing not met.`);
  }
  return { events, budget, spend, remaining: budget - spend, changes, cancelledEventIds: events.filter((e) => e.status === "cancelled").map((e) => e.id), feasible: issues.length === 0, issues };
}

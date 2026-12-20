import type { Disruption, RecoveryChange, RecoveryEvent, RecoveryResult, RecoveryScenario, RecoveryVenue } from "./types";

const overlaps = (aStart: number, aEnd: number, bStart: number, bEnd: number) => aStart < bEnd && bStart < aEnd;
const windowOf = (e: RecoveryEvent) => ({ from: e.startMin - e.setupMin, to: e.startMin + e.durationMin + e.teardownMin });

function allocateVolunteers(event: RecoveryEvent, placed: RecoveryEvent[], roster: RecoveryScenario["volunteers"] = []): string[] {
  const w = windowOf(event);
  return (roster ?? []).filter((volunteer) => {
    if (volunteer.day !== event.day || volunteer.shiftStartMin > w.from || volunteer.shiftEndMin < w.to) return false;
    if ((event.requiredVolunteerRoles ?? []).length && !event.requiredVolunteerRoles!.some((role) => volunteer.roles.includes(role))) return false;
    return !placed.some((other) => other.day === event.day &&
      overlaps(w.from, w.to, windowOf(other).from, windowOf(other).to) &&
      (other.volunteerIds ?? []).includes(volunteer.id));
  }).slice(0, Math.max(2, event.minimumVolunteers ?? 0)).map((volunteer) => volunteer.id);
}

function fits(event: RecoveryEvent, venue: RecoveryVenue, placed: RecoveryEvent[], volunteerRoster: RecoveryScenario["volunteers"] = [], resources: RecoveryScenario["resources"] = []): boolean {
  if (venue.closed || event.attendance > venue.capacity || event.staffIds.length < event.requiredStaff) return false;
  if ((event.volunteerIds ?? []).length < (event.minimumVolunteers ?? 0)) return false;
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
  const releaseRelocationEstimate = (event: RecoveryEvent, disruptionId: string) => {
    const amount = event.relocationSpend ?? 0;
    if (amount <= 0) return;
    changes.push({ sequence: changes.length + 1, disruptionId, eventId: event.id, action: "cost-released", reason: `Released ₹${amount.toLocaleString("en-IN")} of provisional relocation estimates because ${event.id} is cancelled before the revised plan is approved. No relocation cost is treated as committed in this planning simulation.`, costDelta: -amount });
  };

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
          .filter((v) => v.id !== venue.id && !v.closed)
          .flatMap((v) => slots.map((startMin) => {
            const candidate = { ...event, startMin };
            candidate.volunteerIds = allocateVolunteers(candidate, placed, scenario.volunteers);
            return { venue: v, event: candidate };
          }))
          .filter(({ venue: candidateVenue, event: candidateEvent }) => fits(candidateEvent, candidateVenue, placed, scenario.volunteers, scenario.resources))
          .sort((a, b) => a.venue.capacity - b.venue.capacity || Math.abs(a.event.startMin - event.startMin) - Math.abs(b.event.startMin - event.startMin) || a.venue.id.localeCompare(b.venue.id));
        const choice = options.find(({ event: candidate }) => event.baseCost + event.relocationCost <= budget);
        if (!choice) {
          events = events.map((e) => e.id === event.id ? { ...e, status: "cancelled" } : e);
          changes.push({ sequence: changes.length + 1, disruptionId: disruption.id, eventId: event.id, action: "cancelled", fromVenueId: venue.id, fromStartMin: event.startMin, reason: options.length ? "A feasible open replacement was found, but relocation would exceed the available budget." : "No open venue/time slot satisfies capacity, operating hours, setup/teardown, specialist staffing, volunteer coverage, equipment and conflict constraints. Closed venues are excluded before allocation.", costDelta: 0 });
          releaseRelocationEstimate(event, disruption.id);
        } else {
          const moved = { ...event, venueId: choice.venue.id, startMin: choice.event.startMin, volunteerIds: choice.event.volunteerIds, relocationSpend: (event.relocationSpend ?? 0) + event.relocationCost, status: "moved" as const };
          events = events.map((e) => e.id === event.id ? moved : e);
          const timeNote = choice.event.startMin === event.startMin ? "same time" : `rescheduled to minute ${choice.event.startMin}`;
          changes.push({ sequence: changes.length + 1, disruptionId: disruption.id, eventId: event.id, action: "moved", fromVenueId: venue.id, toVenueId: choice.venue.id, fromStartMin: event.startMin, toStartMin: choice.event.startMin, reason: `Moved to ${choice.venue.name} (${timeNote}); capacity, hours and staff checks passed.`, costDelta: event.relocationCost });
        }
      }
      continue;
    }
    const impacted = events.filter((e) => (disruption.affectedEventIds ? disruption.affectedEventIds.includes(e.id) : e.artistId === disruption.artistId) && e.status !== "completed" && e.status !== "cancelled");
    for (const event of impacted) {
      events = events.map((e) => e.id === event.id ? { ...e, status: "cancelled" } : e);
      changes.push({ sequence: changes.length + 1, disruptionId: disruption.id, eventId: event.id, action: "cancelled", fromVenueId: event.venueId, reason: disruption.reason || "Artist unavailable.", costDelta: 0 });
      releaseRelocationEstimate(event, disruption.id);
    }
  }

  const activeSpend = () => {
    const activeIds = new Set(events.filter((e) => e.status !== "cancelled").map((e) => e.id));
    const base = events.filter((e) => e.status !== "cancelled").reduce((sum, e) => sum + e.baseCost, 0);
    const relocation = events.filter((event) => activeIds.has(event.id)).reduce((sum, event) => sum + (event.relocationSpend ?? 0), 0);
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
    releaseRelocationEstimate(candidate, "budget-recovery");
  }

  const active = events.filter((e) => e.status !== "cancelled");
  const spend = activeSpend();
  if (spend > budget) issues.push(`Planned spend ₹${spend} exceeds revised budget ₹${budget}; completed events cannot be changed.`);
  for (const event of active) {
    if (event.status === "completed") continue;
    const venue = venues.get(event.venueId);
    const w = windowOf(event);
    if (!venue || venue.closed) {
      issues.push(`${event.id}: assigned venue is unavailable.`);
      continue;
    }
    if (event.attendance > venue.capacity) issues.push(`${event.id}: capacity shortfall — ${event.attendance} attendees for ${venue.capacity} seats at ${venue.name}.`);
    if (w.from < venue.openMin || w.to > venue.closeMin) issues.push(`${event.id}: operating-hours violation — setup/teardown window falls outside ${venue.name} hours.`);
    if (event.staffIds.length < event.requiredStaff) issues.push(`${event.id}: specialist staffing shortfall — requires ${event.requiredStaff}, assigned ${event.staffIds.length}.`);
    if ((event.volunteerIds ?? []).length < (event.minimumVolunteers ?? 0)) issues.push(`${event.id}: volunteer shortfall — requires ${event.minimumVolunteers ?? 0}, assigned ${(event.volunteerIds ?? []).length}.`);
    for (const id of event.volunteerIds ?? []) {
      const volunteer = (scenario.volunteers ?? []).find((item) => item.id === id);
      if (!volunteer || volunteer.day !== event.day || volunteer.shiftStartMin > w.from || volunteer.shiftEndMin < w.to) {
        issues.push(`${event.id}: volunteer shift violation — ${id} is not available for the full setup/event/teardown window.`);
      }
    }
    for (const need of event.resourceNeeds ?? []) {
      const stock = (scenario.resources ?? []).find((item) => item.id === need.resourceId)?.quantity ?? 0;
      if (need.quantity > stock) issues.push(`${event.id}: equipment shortage — needs ${need.quantity} of ${need.resourceId}, inventory is ${stock}.`);
      const concurrent = active.filter((other) => other.id !== event.id && other.day === event.day &&
        overlaps(w.from, w.to, windowOf(other).from, windowOf(other).to))
        .reduce((sum, other) => sum + (other.resourceNeeds ?? []).filter((item) => item.resourceId === need.resourceId).reduce((n, item) => n + item.quantity, 0), need.quantity);
      if (concurrent > stock) issues.push(`${event.id}: concurrent equipment shortage — ${concurrent} of ${need.resourceId} required at once, inventory is ${stock}.`);
    }
    for (const other of active) {
      if (other.id === event.id || other.day !== event.day) continue;
      const otherWindow = windowOf(other);
      if (!overlaps(w.from, w.to, otherWindow.from, otherWindow.to)) continue;
      if (other.venueId === event.venueId && event.id < other.id) issues.push(`${event.id}/${other.id}: venue overlap at ${venue.name} during setup, event or teardown.`);
      const sharedStaff = event.staffIds.filter((id) => other.staffIds.includes(id));
      if (sharedStaff.length && event.id < other.id) issues.push(`${event.id}/${other.id}: staff double-booking — ${sharedStaff.join(", ")}.`);
      const sharedVolunteers = (event.volunteerIds ?? []).filter((id) => (other.volunteerIds ?? []).includes(id));
      if (sharedVolunteers.length && event.id < other.id) issues.push(`${event.id}/${other.id}: volunteer double-booking — ${sharedVolunteers.join(", ")}.`);
    }
  }
  return { events, budget, spend, remaining: budget - spend, changes, cancelledEventIds: events.filter((e) => e.status === "cancelled").map((e) => e.id), feasible: issues.length === 0, issues };
}

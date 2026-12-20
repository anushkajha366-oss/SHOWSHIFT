import type { RecoveryEvent, RecoveryScenario, RecoveryVenue } from "./types";

export interface RecoveryConstraintReport {
  valid: boolean;
  issues: string[];
}
const overlaps = (a: number, b: number, c: number, d: number) => a < d && c < b;
const windowOf = (e: RecoveryEvent) => [e.startMin - e.setupMin, e.startMin + e.durationMin + e.teardownMin] as const;

/** Validates a complete candidate plan. Completed events are included because their resources remain committed. */
export function validateRecoveryScenario(scenario: RecoveryScenario): RecoveryConstraintReport {
  const issues: string[] = [];
  const venues = new Map<string, RecoveryVenue>(scenario.venues.map((v) => [v.id, v]));
  const ids = new Set<string>();
  const volunteers = new Map((scenario.volunteers ?? []).map((volunteer) => [volunteer.id, volunteer]));
  const resources = new Map((scenario.resources ?? []).map((resource) => [resource.id, resource]));
  const active = scenario.events.filter((e) => e.status !== "cancelled");
  for (const event of scenario.events) {
    if (ids.has(event.id)) issues.push(`Duplicate event id: ${event.id}`);
    ids.add(event.id);
    const venue = venues.get(event.venueId);
    if (!venue) { issues.push(`${event.id}: unknown venue ${event.venueId}`); continue; }
    const [from, to] = windowOf(event);
    if (event.status !== "completed") {
      if (venue.closed) issues.push(`${event.id}: venue ${venue.name} is closed`);
      if (event.attendance > venue.capacity) issues.push(`${event.id}: attendance ${event.attendance} exceeds ${venue.name} capacity ${venue.capacity}`);
      if (from < venue.openMin || to > venue.closeMin) issues.push(`${event.id}: setup/event/teardown falls outside ${venue.name} operating hours`);
    }
    if (event.staffIds.length < event.requiredStaff) issues.push(`${event.id}: requires ${event.requiredStaff} staff; assigned ${event.staffIds.length}`);
    if ((event.volunteerIds ?? []).length < (event.minimumVolunteers ?? 0)) issues.push(`${event.id}: requires ${event.minimumVolunteers ?? 0} volunteers; assigned ${(event.volunteerIds ?? []).length}`);
    for (const volunteerId of event.volunteerIds ?? []) {
      const volunteer = volunteers.get(volunteerId);
      if (!volunteer) issues.push(`${event.id}: unknown volunteer ${volunteerId}`);
      else {
        if (volunteer.day !== event.day || volunteer.shiftStartMin > from || volunteer.shiftEndMin < to) issues.push(`${event.id}: volunteer ${volunteerId} is outside their shift`);
        if ((event.requiredVolunteerRoles ?? []).length && !event.requiredVolunteerRoles!.some((role) => volunteer.roles.includes(role))) issues.push(`${event.id}: volunteer ${volunteerId} lacks a required role`);
      }
    }
    for (const need of event.resourceNeeds ?? []) {
      const resource = resources.get(need.resourceId);
      if (!resource) issues.push(`${event.id}: unknown resource ${need.resourceId}`);
      else if (need.quantity > resource.quantity) issues.push(`${event.id}: needs ${need.quantity} of ${need.resourceId}; inventory is ${resource.quantity}`);
    }
  }
  for (let i = 0; i < active.length; i++) {
    const a = active[i], [a0, a1] = windowOf(a);
    for (let j = i + 1; j < active.length; j++) {
      const b = active[j];
      if (a.day !== b.day) continue;
      const [b0, b1] = windowOf(b);
      if (!overlaps(a0, a1, b0, b1)) continue;
      if (a.venueId === b.venueId) issues.push(`${a.id}/${b.id}: venue changeover overlap`);
      const shared = a.staffIds.filter((id) => b.staffIds.includes(id));
      if (shared.length) issues.push(`${a.id}/${b.id}: staff double-booked (${shared.join(", ")})`);
      const sharedVolunteers = (a.volunteerIds ?? []).filter((id) => (b.volunteerIds ?? []).includes(id));
      if (sharedVolunteers.length) issues.push(`${a.id}/${b.id}: volunteers double-booked (${sharedVolunteers.join(", ")})`);
    }
  }
  for (const resource of scenario.resources ?? []) {
    const demand = active.flatMap((event) => (event.resourceNeeds ?? []).filter((need) => need.resourceId === resource.id).map((need) => ({ event, quantity: need.quantity })));
    const peak = demand.reduce((max, item) => Math.max(max, demand.filter((other) => other.event.day === item.event.day && overlaps(...windowOf(other.event), ...windowOf(item.event))).reduce((sum, other) => sum + other.quantity, 0)), 0);
    if (peak > resource.quantity) issues.push(`Resource ${resource.id}: peak concurrent demand ${peak} exceeds inventory ${resource.quantity}`);
  }
  const spend = active.reduce((sum, event) => sum + event.baseCost, 0);
  if (spend > scenario.budget) issues.push(`Base event costs ₹${spend} exceed budget ₹${scenario.budget}`);
  return { valid: issues.length === 0, issues };
}

/** Returns open venues that can host the event in the same slot, smallest sufficient capacity first. */
export function findAlternativeVenues(event: RecoveryEvent, venues: RecoveryVenue[]): RecoveryVenue[] {
  return venues
    .filter((venue) => !venue.closed && event.attendance <= venue.capacity &&
      event.startMin - event.setupMin >= venue.openMin &&
      event.startMin + event.durationMin + event.teardownMin <= venue.closeMin)
    .sort((a, b) => a.capacity - b.capacity || a.id.localeCompare(b.id));
}

import type { Festival, FestivalIncident } from "@/types/festival";
import { dateToEpochMin, toEpochMin } from "@/lib/time";
import type { Disruption, RecoveryEvent, RecoveryScenario, RecoveryVenue } from "./types";

/**
 * Converts the live festival source of truth into the recovery engine's planning
 * model. Monetary values are transparent scenario estimates until actual event
 * budgets are supplied by the organiser; they are never presented as invoices.
 */
export function createFestivalRecoveryScenario(
  festival: Festival,
  incidents: FestivalIncident[],
  budget = 500_000,
): RecoveryScenario {
  const active = incidents.filter((incident) => incident.status === "active");
  const closedVenueIds = new Set(active.flatMap((incident) => incident.affectedVenueIds));
  const venues: RecoveryVenue[] = festival.venues.map((venue) => ({
    id: venue.id,
    name: venue.name,
    capacity: venue.capacity,
    openMin: venue.operatingHours.openMin,
    closeMin: venue.operatingHours.closeMin,
    closed: closedVenueIds.has(venue.id),
  }));
  const volunteers = (festival.volunteers ?? []).map((volunteer) => ({
    id: volunteer.id,
    roles: volunteer.skills,
    shiftStartMin: volunteer.shiftStartMin,
    shiftEndMin: volunteer.shiftEndMin,
    day: volunteer.day,
  }));
  const events: RecoveryEvent[] = festival.events.map((event) => {
    const dayDate = festival.days[event.day]?.date;
    const startMin = dayDate ? Math.round((toEpochMin(event.start) - dateToEpochMin(dayDate)) % 1440) : 0;
    const staffIds = [...event.staffIds];
    // These transparent planning estimates are placeholders pending organiser cost data.
    const baseCost = 8_000 + event.expectedAttendance * 2;
    return {
      id: event.id,
      title: event.title,
      artistId: event.artistId,
      venueId: event.venueId,
      day: event.day,
      startMin,
      durationMin: event.durationMinutes,
      setupMin: event.setupMinutes,
      teardownMin: event.teardownMinutes,
      attendance: event.expectedAttendance,
      priority: event.kind === "live-set" ? 3 : event.kind === "showcase" ? 2 : 1,
      baseCost,
      relocationCost: 5_000 + event.expectedAttendance,
      staffIds,
      requiredStaff: event.kind === "live-set" ? 2 : 1,
      resourceNeeds: event.equipment.map((item) => ({ resourceId: item.resourceId, quantity: item.quantity })),
      volunteerIds: [],
      minimumVolunteers: event.kind === "showcase" ? 1 : 0,
      requiredVolunteerRoles: event.kind === "showcase" ? ["registration", "guest-support", "accessibility-support"] : [],
      earliestStartMin: Math.max(0, startMin - 60),
      latestStartMin: Math.min(1439, startMin + 60),
      slotStepMinutes: 15,
      // Preserve completed events as immutable records in every recovery replay.
      status: event.status === "completed" ? "completed" : "scheduled",
    };
  });
  // Allocate specialist crew globally by event time. Never reuse a person across overlapping setup/event/teardown windows.
  const staffBookings = new Map<string, Array<{ day: number; from: number; to: number }>>();
  for (const event of [...events].sort((a, b) => a.day - b.day || a.startMin - b.startMin)) {
    const from = event.startMin - event.setupMin;
    const to = event.startMin + event.durationMin + event.teardownMin;
    const required = event.requiredStaff;
    const preferred = event.staffIds;
    const candidates = [...preferred, ...festival.staff.map((member) => member.id).filter((id) => !preferred.includes(id))];
    const assigned = candidates.filter((id) => !(staffBookings.get(id) ?? []).some((booking) => booking.day === event.day && from < booking.to && booking.from < to)).slice(0, required);
    event.staffIds = assigned;
    for (const id of assigned) {
      const bookings = staffBookings.get(id) ?? [];
      bookings.push({ day: event.day, from, to });
      staffBookings.set(id, bookings);
    }
  }
  // Greedily allocate two distinct volunteers per event without overlapping shifts.
  const volunteerBookings = new Map<string, Array<{ day: number; from: number; to: number }>>();
  for (const event of [...events].sort((a, b) => a.day - b.day || a.startMin - b.startMin)) {
    const from = event.startMin - event.setupMin;
    const to = event.startMin + event.durationMin + event.teardownMin;
    const available = volunteers.filter((volunteer) => {
      if (volunteer.day !== event.day || volunteer.shiftStartMin > from || volunteer.shiftEndMin < to) return false;
      if ((event.requiredVolunteerRoles ?? []).length && !event.requiredVolunteerRoles!.some((role) => volunteer.roles.includes(role))) return false;
      return !(volunteerBookings.get(volunteer.id) ?? []).some((booking) => booking.day === event.day && from < booking.to && booking.from < to);
    }).slice(0, 2);
    event.volunteerIds = available.map((volunteer) => volunteer.id);
    for (const volunteer of available) {
      const bookings = volunteerBookings.get(volunteer.id) ?? [];
      bookings.push({ day: event.day, from, to });
      volunteerBookings.set(volunteer.id, bookings);
    }
  }
  const disruptions: Disruption[] = active.flatMap((incident, index) => incident.affectedVenueIds.map((venueId, venueIndex) => ({
    id: `${incident.id}-${venueId}`,
    order: index * 10 + venueIndex + 1,
    type: "venue-closed" as const,
    venueId,
    reason: `${incident.title}: ${incident.notes || incident.reason}`,
  })));
  return {
    budget,
    venues,
    events,
    disruptions,
    volunteers,
    resources: festival.resources.map((resource) => ({ id: resource.id, quantity: resource.totalQuantity })),
  };
}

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
    const assignedVolunteers = volunteers
      .filter((volunteer) => volunteer.day === event.day && volunteer.shiftStartMin <= startMin - event.setupMinutes && volunteer.shiftEndMin >= startMin + event.durationMinutes + event.teardownMinutes)
      .slice(0, 2)
      .map((volunteer) => volunteer.id);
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
      requiredStaff: staffIds.length,
      resourceNeeds: event.equipment.map((item) => ({ resourceId: item.resourceId, quantity: item.quantity })),
      volunteerIds: assignedVolunteers,
      earliestStartMin: Math.max(0, startMin - 60),
      latestStartMin: Math.min(1439, startMin + 60),
      slotStepMinutes: 15,
      status: "scheduled",
    };
  });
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

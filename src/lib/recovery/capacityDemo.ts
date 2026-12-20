import type { RecoveryScenario } from "./types";

/**
 * Challenge capacity demonstration:
 * - The original room closes.
 * - A 120-seat room cannot host 200 attendees.
 * - A 220-seat room is selected only when open, staffed and affordable.
 * Monetary event-cost values below are illustrative test inputs, not organiser-published prices.
 */
export function createCapacityDemo(options: {
  largeRoomClosed?: boolean;
  largeRoomStaffed?: boolean;
  relocationCost?: number;
} = {}): RecoveryScenario {
  return {
    budget: 350_000,
    venues: [
      { id: "room-original", name: "Original Workshop Hall", capacity: 240, openMin: 480, closeMin: 1320 },
      { id: "room-120", name: "Replacement Room A", capacity: 120, openMin: 480, closeMin: 1320 },
      { id: "room-220", name: "Replacement Room B", capacity: 220, openMin: 480, closeMin: 1320, closed: options.largeRoomClosed ?? false },
    ],
    events: [
      {
        id: "evt-workshop-200",
        title: "Featured Workshop",
        artistId: "speaker-workshop",
        venueId: "room-original",
        day: 0,
        startMin: 600,
        durationMin: 90,
        setupMin: 30,
        teardownMin: 15,
        attendance: 200,
        priority: 5,
        baseCost: 40_000,
        relocationCost: options.relocationCost ?? 12_000,
        staffIds: options.largeRoomStaffed === false ? [] : ["crew-workshop-01", "crew-workshop-02"],
        requiredStaff: 2,
        status: "scheduled",
      },
    ],
    disruptions: [
      { id: "incident-room-closure", order: 1, type: "venue-closed", venueId: "room-original", reason: "Original workshop venue closed." },
    ],
  };
}

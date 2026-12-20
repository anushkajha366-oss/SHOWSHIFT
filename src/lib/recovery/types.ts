/** Deterministic recovery-planning contracts. Kept separate from the live festival UI model. */
export type RecoveryEventStatus = "scheduled" | "completed" | "moved" | "cancelled";
export type Disruption =
  | { id: string; order: number; type: "speaker-cancelled"; artistId: string; affectedEventIds?: string[]; reason: string }
  | { id: string; order: number; type: "venue-closed"; venueId: string; reason: string }
  | { id: string; order: number; type: "sponsor-withdrawn"; amount: number; reason: string };

export interface RecoveryVenue {
  id: string;
  name: string;
  capacity: number;
  openMin: number;
  closeMin: number;
  closed?: boolean;
}
export interface RecoveryEvent {
  id: string;
  title: string;
  artistId: string;
  venueId: string;
  day: number;
  startMin: number;
  durationMin: number;
  setupMin: number;
  teardownMin: number;
  attendance: number;
  /** Higher values are more important; budget cuts cancel the lowest values first. */
  priority: number;
  baseCost: number;
  relocationCost: number;
  /** Cumulative relocation spend across every successful move in this replay. */
  relocationSpend?: number;
  staffIds: string[];
  requiredStaff: number;
  resourceNeeds?: Array<{ resourceId: string; quantity: number }>;
  volunteerIds?: string[];
  minimumVolunteers?: number;
  requiredVolunteerRoles?: string[];
  /** Optional allowed start-time window for deterministic rescheduling. */
  earliestStartMin?: number;
  latestStartMin?: number;
  slotStepMinutes?: number;
  status: RecoveryEventStatus;
}
export interface RecoveryVolunteer {
  id: string;
  roles: string[];
  shiftStartMin: number;
  shiftEndMin: number;
  day: number;
}
export interface RecoveryResource {
  id: string;
  quantity: number;
}
export interface RecoveryScenario {
  budget: number;
  venues: RecoveryVenue[];
  events: RecoveryEvent[];
  disruptions: Disruption[];
  volunteers?: RecoveryVolunteer[];
  resources?: RecoveryResource[];
}
export interface RecoveryChange {
  sequence: number;
  disruptionId: string;
  eventId?: string;
  action: "kept" | "moved" | "cancelled" | "budget-revised" | "cost-released";
  fromVenueId?: string;
  toVenueId?: string;
  fromStartMin?: number;
  toStartMin?: number;
  reason: string;
  costDelta: number;
}
export interface RecoveryResult {
  events: RecoveryEvent[];
  budget: number;
  spend: number;
  remaining: number;
  changes: RecoveryChange[];
  cancelledEventIds: string[];
  feasible: boolean;
  issues: string[];
}

/**
 * SHOWSHIFT — core domain types.
 *
 * Every entity carries a unique string `id`. Cross-references are always by id
 * (never by embedding objects) so later phases can add incidents, recovery plans
 * and schedule revisions as separate collections that point at these entities.
 */

/** ISO-8601 local timestamp with no zone designator, e.g. "2026-06-12T21:30:00". */
export type LocalISO = string;

export type VenueId = string;
export type EventId = string;
export type ArtistId = string;
export type StaffId = string;
export type ResourceId = string;
export type NodeId = string;

/* ------------------------------------------------------------------ venues */

export type VenueType =
  | "main-stage"
  | "dome"
  | "warehouse"
  | "open-air"
  | "tent"
  | "rooftop";

/** Operational state of a venue. Later phases extend this (e.g. "closed", "degraded"). */
export type VenueStatus = "operational" | "closed";

export interface OperatingHours {
  /** Minutes after 00:00 of the festival day. May exceed 1440 for after-midnight closes. */
  openMin: number;
  closeMin: number;
}

export interface Venue {
  id: VenueId;
  code: string;
  name: string;
  type: VenueType;
  status: VenueStatus;
  capacity: number;
  description: string;
  indoor: boolean;
  powerKva: number;
  accessible: boolean;
  operatingHours: OperatingHours;
  /** Position on the shared site plan (metres, origin at the central plaza). */
  position: { x: number; z: number };
}

/* ----------------------------------------------------------------- artists */

export type ArtistTier = "headliner" | "support" | "emerging";

export interface Artist {
  id: ArtistId;
  name: string;
  genre: string;
  country: string;
  tier: ArtistTier;
  performers: number;
}

/* ------------------------------------------------------------------- staff */

export type StaffRole =
  | "stage-manager"
  | "audio-engineer"
  | "lighting-technician"
  | "security-lead"
  | "rigger"
  | "medic"
  | "artist-liaison";

export interface Staff {
  id: StaffId;
  name: string;
  role: StaffRole;
  homeVenueId: VenueId;
  certifications: string[];
  radioCallsign: string;
}

/* --------------------------------------------------------------- resources */

export type ResourceCategory =
  | "audio"
  | "lighting"
  | "video"
  | "staging"
  | "power"
  | "backline"
  | "safety"
  | "comms"
  | "transport";

export interface Resource {
  id: ResourceId;
  name: string;
  category: ResourceCategory;
  unit: string;
  totalQuantity: number;
  homeBase: string;
}

export interface EquipmentRequirement {
  resourceId: ResourceId;
  quantity: number;
}

/* ------------------------------------------------------------------ events */

export type EventKind = "live-set" | "dj-set" | "showcase";
export type EventStatus = "scheduled" | "completed";

export interface FestivalEvent {
  id: EventId;
  title: string;
  kind: EventKind;
  venueId: VenueId;
  artistId: ArtistId;
  status: EventStatus;
  /** Zero-based festival day index. */
  day: number;
  start: LocalISO;
  end: LocalISO;
  durationMinutes: number;
  setupMinutes: number;
  teardownMinutes: number;
  expectedAttendance: number;
  equipment: EquipmentRequirement[];
  staffIds: StaffId[];
}

/* -------------------------------------------------------------- site layout */

export interface SiteHub {
  id: NodeId;
  name: string;
  position: { x: number; z: number };
}

export interface SitePath {
  id: string;
  /** Venue id or hub id. */
  from: NodeId;
  to: NodeId;
  kind: "main" | "link";
  /** Walking distance in metres. */
  lengthMetres: number;
}

export interface SiteLayout {
  hub: SiteHub;
  paths: SitePath[];
}

/* --------------------------------------------------------------- incidents */

export type IncidentSeverity = "critical" | "high" | "moderate";
export type IncidentReason = "severe-weather" | "structural-safety" | "power-failure" | "medical-emergency" | "security-incident" | "other";
export type IncidentStatus = "active" | "resolved";

export interface FestivalIncident {
  id: string;
  title: string;
  reason: IncidentReason;
  severity: IncidentSeverity;
  affectedVenueIds: VenueId[];
  notes: string;
  reportedAt: string;
  status: IncidentStatus;
  resolvedAt?: string;
}

/* ---------------------------------------------------------------- festival */

export interface FestivalDay {
  index: number;
  /** YYYY-MM-DD */
  date: string;
  label: string;
  weekday: string;
}

export interface Volunteer {
  id: string;
  name: string;
  skills: string[];
  shiftStartMin: number;
  shiftEndMin: number;
  day: number;
  homeVenueId: VenueId;
}

export interface Festival {
  id: string;
  name: string;
  edition: string;
  tagline: string;
  location: string;
  days: FestivalDay[];
  /** The "festival clock" the command centre reads from before live clocks exist. */
  referenceTime: LocalISO;
  gatesOpenMin: number;
  venues: Venue[];
  events: FestivalEvent[];
  artists: Artist[];
  staff: Staff[];
  volunteers?: Volunteer[];
  resources: Resource[];
  site: SiteLayout;
}

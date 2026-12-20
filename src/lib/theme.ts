import type { VenueType } from "@/types/festival";

export const PALETTE = {
  ink: "#17171D",
  signal: "#FF513D",
  cobalt: "#494BFF",
  volt: "#E6FF50",
  rose: "#FF78B8",
  chalk: "#F4EFE6",
} as const;

export interface VenueTypeMeta {
  label: string;
  short: string;
  color: string;
  /** Hex colour that reads on top of `color`. */
  onColor: string;
  blurb: string;
}

/** One visual language per venue type — shared by the 3D scene, 2D map, legend and UI chips. */
export const VENUE_TYPE_META: Record<VenueType, VenueTypeMeta> = {
  "main-stage": {
    label: "Main Stage",
    short: "MAIN",
    color: PALETTE.signal,
    onColor: PALETTE.ink,
    blurb: "Steel stage, LED wall, light beams",
  },
  dome: {
    label: "Indoor Dome",
    short: "DOME",
    color: PALETTE.cobalt,
    onColor: PALETTE.chalk,
    blurb: "Geodesic arena with laser rig",
  },
  warehouse: {
    label: "Warehouse Club",
    short: "CLUB",
    color: PALETTE.volt,
    onColor: PALETTE.ink,
    blurb: "Sawtooth-roof after-hours room",
  },
  "open-air": {
    label: "Open-Air Terrace",
    short: "AIR",
    color: PALETTE.rose,
    onColor: PALETTE.ink,
    blurb: "Tiered amphitheatre, sail canopy",
  },
  tent: {
    label: "Big Top Tent",
    short: "TENT",
    color: PALETTE.chalk,
    onColor: PALETTE.ink,
    blurb: "Striped canvas showcase tent",
  },
  rooftop: {
    label: "Rooftop Tower",
    short: "ROOF",
    color: "#9FA0FF",
    onColor: PALETTE.ink,
    blurb: "Glass tower with sky deck",
  },
};

export const DAY_COLORS = [PALETTE.volt, PALETTE.rose, "#7E80FF"] as const;

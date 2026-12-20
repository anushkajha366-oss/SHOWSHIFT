import type {
  EquipmentRequirement,
  EventKind,
  FestivalEvent,
  VenueId,
  ArtistId,
} from "@/types/festival";
import { addMinutes } from "@/lib/time";
import { crewForVenue } from "./staff";

export const DAY_DATES = ["2026-06-12", "2026-06-13", "2026-06-14"] as const;

/* -------------------------------------------------------- equipment profiles */

type Spec = Record<string, number>;

const eq = (spec: Spec): EquipmentRequirement[] =>
  Object.entries(spec)
    .filter(([, quantity]) => quantity > 0)
    .map(([slug, quantity]) => ({ resourceId: `res-${slug}`, quantity }));

/** Reusable rider templates, scaled to venue size and act type. */
const PROFILES = {
  foundrySupport: eq({
    "line-array": 40, sub: 12, foh: 1, wedge: 12, mic: 4, "moving-head": 48, laser: 2,
    led: 100, truss: 30, deck: 24, generator: 2, distro: 8, drum: 1, amp: 3,
    barrier: 100, firstaid: 3, radio: 18, cart: 2,
  }),
  foundryHeadliner: eq({
    "line-array": 64, sub: 24, foh: 2, wedge: 20, mic: 8, "moving-head": 96, laser: 6,
    led: 180, truss: 56, deck: 30, generator: 4, distro: 14, drum: 1, amp: 5,
    barrier: 140, firstaid: 4, radio: 24, cart: 3,
  }),
  domeLive: eq({
    "line-array": 24, sub: 8, foh: 1, wedge: 10, mic: 6, "moving-head": 40, laser: 2,
    led: 60, truss: 24, generator: 1, distro: 6, drum: 1, amp: 3, barrier: 60,
    firstaid: 2, radio: 14,
  }),
  domeDj: eq({
    "line-array": 24, sub: 12, foh: 1, wedge: 2, mic: 2, "moving-head": 52, laser: 4,
    led: 80, truss: 24, generator: 1, distro: 6, cdj: 1, barrier: 60, firstaid: 2, radio: 14,
  }),
  warehouseDj: eq({
    "line-array": 16, sub: 12, foh: 1, mic: 2, "moving-head": 28, laser: 4, led: 40,
    truss: 12, generator: 1, distro: 4, cdj: 1, barrier: 40, firstaid: 1, radio: 10,
  }),
  terraceAcoustic: eq({
    "line-array": 12, sub: 2, foh: 1, wedge: 6, mic: 6, "moving-head": 12, truss: 8,
    deck: 10, generator: 1, distro: 3, amp: 2, drum: 1, barrier: 40, firstaid: 1,
    radio: 8, cart: 1,
  }),
  terraceDj: eq({
    "line-array": 12, sub: 6, foh: 1, mic: 2, "moving-head": 16, truss: 8, deck: 6,
    generator: 1, distro: 3, cdj: 1, barrier: 40, firstaid: 1, radio: 8,
  }),
  bigTopLive: eq({
    "line-array": 12, sub: 4, foh: 1, wedge: 8, mic: 6, "moving-head": 16, truss: 10,
    deck: 12, distro: 3, drum: 1, amp: 3, barrier: 30, firstaid: 1, radio: 8,
  }),
  bigTopChoir: eq({
    "line-array": 10, sub: 2, foh: 1, wedge: 4, mic: 12, "moving-head": 12, truss: 10,
    deck: 16, distro: 3, barrier: 30, firstaid: 1, radio: 8,
  }),
  towerDj: eq({
    "line-array": 6, sub: 4, foh: 1, mic: 2, "moving-head": 12, led: 16, truss: 4,
    distro: 2, cdj: 1, barrier: 12, firstaid: 1, radio: 6,
  }),
};

type ProfileKey = keyof typeof PROFILES;

/* --------------------------------------------------------------- builder */

interface EventSeed {
  n: number;
  title: string;
  kind: EventKind;
  venueId: VenueId;
  artistId: ArtistId;
  day: 0 | 1 | 2;
  time: string; // "HH:MM"
  duration: number; // minutes
  setup: number;
  teardown: number;
  attendance: number; // expected attendance
  profile: ProfileKey;
}

const VENUE_CAPACITY: Record<VenueId, number> = {
  "ven-foundry": 20000, "ven-cobalt": 6500, "ven-warehouse": 3500, "ven-terrace": 4200,
  "ven-bigtop": 2200, "ven-signal": 800, "ven-pulse": 1200, "ven-arcade": 900,
  "ven-garden": 1500, "ven-lab": 600,
};

function build(seed: EventSeed): FestivalEvent {
  const start = `${DAY_DATES[seed.day]}T${seed.time}:00`;
  return {
    id: `evt-${String(seed.n).padStart(2, "0")}`,
    title: seed.title,
    kind: seed.kind,
    venueId: seed.venueId,
    artistId: seed.artistId,
    status: "scheduled",
    day: seed.day,
    start,
    end: addMinutes(start, seed.duration),
    durationMinutes: seed.duration,
    setupMinutes: seed.setup,
    teardownMinutes: seed.teardown,
    expectedAttendance: Math.min(seed.attendance, Math.floor((VENUE_CAPACITY[seed.venueId] ?? seed.attendance) * 0.9)),
    equipment: PROFILES[seed.profile].map((r) => ({ ...r })),
    staffIds: crewForVenue(seed.venueId),
  };
}

const F = "ven-foundry";
const C = "ven-cobalt";
const W = "ven-warehouse";
const T = "ven-terrace";
const B = "ven-bigtop";
const S = "ven-signal";
const P = "ven-pulse";
const A = "ven-arcade";
const G = "ven-garden";
const L = "ven-lab";

const SEEDS: EventSeed[] = [
  // ───────── DAY 1 · FRI 12 JUN
  { n: 1, title: "Golden Hour Opening", kind: "live-set", venueId: T, artistId: "art-01", day: 0, time: "14:00", duration: 60, setup: 30, teardown: 20, attendance: 1800, profile: "terraceAcoustic" },
  { n: 2, title: "Tidal Hymns", kind: "live-set", venueId: T, artistId: "art-02", day: 0, time: "18:30", duration: 75, setup: 30, teardown: 20, attendance: 3600, profile: "terraceAcoustic" },
  { n: 3, title: "Brass Revival", kind: "live-set", venueId: B, artistId: "art-03", day: 0, time: "15:30", duration: 90, setup: 30, teardown: 20, attendance: 1700, profile: "bigTopLive" },
  { n: 4, title: "Gates Open: Sirens", kind: "live-set", venueId: F, artistId: "art-04", day: 0, time: "17:00", duration: 60, setup: 45, teardown: 30, attendance: 9500, profile: "foundrySupport" },
  { n: 5, title: "Vanta Row: Night One", kind: "live-set", venueId: F, artistId: "art-05", day: 0, time: "21:30", duration: 90, setup: 60, teardown: 30, attendance: 19400, profile: "foundryHeadliner" },
  { n: 6, title: "Hyperlight Live", kind: "live-set", venueId: C, artistId: "art-06", day: 0, time: "20:00", duration: 90, setup: 45, teardown: 20, attendance: 6200, profile: "domeLive" },
  { n: 7, title: "Concrete Hours", kind: "dj-set", venueId: W, artistId: "art-07", day: 0, time: "23:00", duration: 180, setup: 30, teardown: 20, attendance: 3400, profile: "warehouseDj" },
  { n: 8, title: "Skyline Sessions", kind: "dj-set", venueId: S, artistId: "art-08", day: 0, time: "22:00", duration: 90, setup: 30, teardown: 20, attendance: 780, profile: "towerDj" },

  // ───────── DAY 2 · SAT 13 JUN
  { n: 9, title: "Flamenco Circuit", kind: "showcase", venueId: B, artistId: "art-09", day: 1, time: "16:00", duration: 60, setup: 30, teardown: 20, attendance: 1500, profile: "bigTopLive" },
  { n: 10, title: "Rose Hour", kind: "live-set", venueId: T, artistId: "art-10", day: 1, time: "17:30", duration: 75, setup: 30, teardown: 20, attendance: 3900, profile: "terraceAcoustic" },
  { n: 11, title: "Prism Theory Live", kind: "live-set", venueId: C, artistId: "art-11", day: 1, time: "19:00", duration: 75, setup: 30, teardown: 20, attendance: 5200, profile: "domeLive" },
  { n: 12, title: "Bassline Cathedral", kind: "dj-set", venueId: C, artistId: "art-12", day: 1, time: "22:00", duration: 105, setup: 30, teardown: 20, attendance: 6400, profile: "domeDj" },
  { n: 13, title: "Cassius Wren: Wrenfall", kind: "live-set", venueId: F, artistId: "art-13", day: 1, time: "21:00", duration: 90, setup: 60, teardown: 30, attendance: 19800, profile: "foundryHeadliner" },
  { n: 14, title: "Subfloor Sessions", kind: "dj-set", venueId: W, artistId: "art-14", day: 1, time: "20:00", duration: 120, setup: 30, teardown: 20, attendance: 2600, profile: "warehouseDj" },
  { n: 15, title: "Machine Hearts", kind: "dj-set", venueId: W, artistId: "art-15", day: 1, time: "23:00", duration: 180, setup: 30, teardown: 20, attendance: 3500, profile: "warehouseDj" },
  { n: 16, title: "Rooftop Reverie", kind: "dj-set", venueId: S, artistId: "art-16", day: 1, time: "21:30", duration: 90, setup: 30, teardown: 20, attendance: 760, profile: "towerDj" },

  // ───────── DAY 3 · SUN 14 JUN
  { n: 17, title: "Aurelia Voss: Closing Ceremony", kind: "live-set", venueId: F, artistId: "art-17", day: 2, time: "20:30", duration: 120, setup: 75, teardown: 30, attendance: 20000, profile: "foundryHeadliner" },
  { n: 18, title: "Chromatic Collapse", kind: "live-set", venueId: C, artistId: "art-18", day: 2, time: "19:30", duration: 90, setup: 30, teardown: 20, attendance: 4800, profile: "domeLive" },
  { n: 19, title: "Last Light Marathon", kind: "dj-set", venueId: W, artistId: "art-07", day: 2, time: "22:00", duration: 210, setup: 30, teardown: 20, attendance: 3500, profile: "warehouseDj" },
  { n: 20, title: "Sunday Slow Burn", kind: "dj-set", venueId: T, artistId: "art-08", day: 2, time: "16:30", duration: 90, setup: 30, teardown: 20, attendance: 3200, profile: "terraceDj" },
  { n: 21, title: "Little Echoes: Family Jam", kind: "live-set", venueId: B, artistId: "art-19", day: 2, time: "14:30", duration: 75, setup: 30, teardown: 20, attendance: 1400, profile: "bigTopLive" },
  { n: 22, title: "Dockside Gospel", kind: "live-set", venueId: B, artistId: "art-20", day: 2, time: "18:00", duration: 90, setup: 30, teardown: 20, attendance: 2100, profile: "bigTopChoir" },
  { n: 23, title: "Golden Hour Decks", kind: "dj-set", venueId: S, artistId: "art-14", day: 2, time: "19:00", duration: 75, setup: 30, teardown: 20, attendance: 700, profile: "towerDj" },
  { n: 24, title: "Final Transmission", kind: "dj-set", venueId: S, artistId: "art-16", day: 2, time: "22:30", duration: 120, setup: 30, teardown: 20, attendance: 800, profile: "towerDj" },

  // ───────── ADDITIONAL VENUES · CHALLENGE DATASET EXPANSION
  { n: 25, title: "Future Forms Workshop", kind: "showcase", venueId: P, artistId: "art-11", day: 0, time: "10:00", duration: 90, setup: 20, teardown: 15, attendance: 900, profile: "bigTopLive" },
  { n: 26, title: "Arcade Afterimage", kind: "dj-set", venueId: A, artistId: "art-12", day: 0, time: "19:00", duration: 90, setup: 20, teardown: 15, attendance: 850, profile: "warehouseDj" },
  { n: 27, title: "Garden Frequencies", kind: "live-set", venueId: G, artistId: "art-02", day: 1, time: "12:00", duration: 75, setup: 20, teardown: 15, attendance: 1400, profile: "terraceAcoustic" },
  { n: 28, title: "Signal Lab: Sound Futures", kind: "showcase", venueId: L, artistId: "art-18", day: 1, time: "11:00", duration: 60, setup: 15, teardown: 15, attendance: 500, profile: "domeLive" },
  { n: 29, title: "Pulse of the Docks", kind: "live-set", venueId: P, artistId: "art-19", day: 2, time: "15:00", duration: 75, setup: 20, teardown: 15, attendance: 1100, profile: "bigTopLive" },
  { n: 30, title: "Closing Signal Sessions", kind: "dj-set", venueId: A, artistId: "art-16", day: 2, time: "20:00", duration: 90, setup: 20, teardown: 15, attendance: 850, profile: "warehouseDj" },
];

export const EVENTS: FestivalEvent[] = SEEDS.map(build);

import type { Staff, StaffRole, VenueId } from "@/types/festival";

/** Compact authoring helper — the exported STAFF array is fully explicit data. */
function s(
  n: number,
  name: string,
  role: StaffRole,
  homeVenueId: VenueId,
  certifications: string[],
  callsign: string,
): Staff {
  return {
    id: `stf-${String(n).padStart(2, "0")}`,
    name,
    role,
    homeVenueId,
    certifications,
    radioCallsign: callsign,
  };
}

export const STAFF: Staff[] = [
  // The Foundry
  s(1, "Dara Whitlock", "stage-manager", "ven-foundry", ["IOSH", "Pyro-aware"], "FOUNDRY-1"),
  s(2, "Reuben Achterberg", "audio-engineer", "ven-foundry", ["Dante L3", "SPL Compliance"], "FOUNDRY-FOH"),
  s(3, "Yuki Tanabe", "lighting-technician", "ven-foundry", ["grandMA3", "Working at Height"], "FOUNDRY-LX"),
  s(4, "Imani Okafor", "security-lead", "ven-foundry", ["SIA", "Crowd Dynamics"], "FOUNDRY-SEC"),
  // Cobalt Dome
  s(5, "Lukas Brandt", "stage-manager", "ven-cobalt", ["IOSH", "Laser Safety"], "COBALT-1"),
  s(6, "Priya Raman", "audio-engineer", "ven-cobalt", ["Dante L2", "d&b Certified"], "COBALT-FOH"),
  s(7, "Tomas Eriksen", "lighting-technician", "ven-cobalt", ["grandMA3", "Laser Safety"], "COBALT-LX"),
  s(8, "Noor Haddad", "security-lead", "ven-cobalt", ["SIA", "First Aid"], "COBALT-SEC"),
  // Warehouse 9
  s(9, "Kit Moreau", "stage-manager", "ven-warehouse", ["IOSH", "Night Operations"], "WH9-1"),
  s(10, "Sven Lindqvist", "audio-engineer", "ven-warehouse", ["Funktion-One", "SPL Compliance"], "WH9-FOH"),
  s(11, "Jade Oduya", "lighting-technician", "ven-warehouse", ["Strobe Safety", "Working at Height"], "WH9-LX"),
  s(12, "Marcus Feld", "security-lead", "ven-warehouse", ["SIA", "Crowd Dynamics"], "WH9-SEC"),
  // Rose Terrace
  s(13, "Elodie Marchand", "stage-manager", "ven-terrace", ["IOSH", "Weather Protocol"], "TERRACE-1"),
  s(14, "Bashir Naidoo", "audio-engineer", "ven-terrace", ["Dante L2", "Acoustic Mixing"], "TERRACE-FOH"),
  s(15, "Greta Vos", "lighting-technician", "ven-terrace", ["grandMA2", "Working at Height"], "TERRACE-LX"),
  s(16, "Ollie Prendergast", "security-lead", "ven-terrace", ["SIA", "First Aid"], "TERRACE-SEC"),
  // Chalk Big Top
  s(17, "Hana Kowalczyk", "stage-manager", "ven-bigtop", ["IOSH", "Tent Safety"], "BIGTOP-1"),
  s(18, "Dev Malhotra", "audio-engineer", "ven-bigtop", ["Dante L2", "Choir Mixing"], "BIGTOP-FOH"),
  s(19, "Saoirse Quinn", "lighting-technician", "ven-bigtop", ["grandMA2", "Rigging Basic"], "BIGTOP-LX"),
  s(20, "Callum Reyes", "security-lead", "ven-bigtop", ["SIA", "Child Safeguarding"], "BIGTOP-SEC"),
  // Signal Tower
  s(21, "Freya Lindholm", "stage-manager", "ven-signal", ["IOSH", "Rooftop Access"], "SIGNAL-1"),
  s(22, "Anil Chaudhry", "audio-engineer", "ven-signal", ["Dante L2", "SPL Compliance"], "SIGNAL-FOH"),
  s(23, "Wren Castellano", "lighting-technician", "ven-signal", ["grandMA2", "Working at Height"], "SIGNAL-LX"),
  s(24, "Tobias Mwangi", "security-lead", "ven-signal", ["SIA", "Rooftop Access"], "SIGNAL-SEC"),
  // Specialists attached to venues
  s(25, "Ingrid Solheim", "rigger", "ven-foundry", ["IRATA", "ETCP Rigger"], "RIG-A"),
  s(26, "Dr. Amara Lewis", "medic", "ven-foundry", ["HCPC Paramedic", "Major Incident"], "MED-A"),
  s(27, "Joaquin Perez", "artist-liaison", "ven-foundry", ["Artist Hospitality", "Advance Lead"], "LIAISON-1"),
  s(28, "Mateo Greco", "rigger", "ven-cobalt", ["IRATA", "ETCP Rigger"], "RIG-B"),
  s(29, "Zainab Osei", "medic", "ven-warehouse", ["Paramedic", "Harm Reduction"], "MED-B"),
  s(30, "Henrik Dahl", "medic", "ven-terrace", ["Paramedic", "Heat Illness"], "MED-C"),
  s(31, "Lucia Ferreira", "medic", "ven-bigtop", ["Paramedic", "Paediatric First Aid"], "MED-D"),
  s(32, "Ravi Bhatt", "medic", "ven-signal", ["Paramedic", "High-Access Rescue"], "MED-E"),
];

export function crewForVenue(venueId: VenueId): string[] {
  return STAFF.filter((m) => m.homeVenueId === venueId).map((m) => m.id);
}

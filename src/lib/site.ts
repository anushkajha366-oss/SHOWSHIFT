import type { Festival, NodeId } from "@/types/festival";

export interface Point2 {
  x: number;
  z: number;
}

export interface ResolvedPath {
  id: string;
  kind: "main" | "link";
  from: NodeId;
  to: NodeId;
  /** Sampled polyline (x,z) along a gentle curve between the nodes. */
  points: Point2[];
  lengthMetres: number;
}

export function nodePosition(festival: Festival, id: NodeId): Point2 {
  if (id === festival.site.hub.id) return festival.site.hub.position;
  const venue = festival.venues.find((v) => v.id === id);
  if (!venue) throw new Error(`Unknown site node: ${id}`);
  return venue.position;
}

/** Stand-off distance so paths stop at a venue's apron instead of its centre. */
const APRON = 4.2;

export function resolvePaths(festival: Festival, samples = 24): ResolvedPath[] {
  return festival.site.paths.map((path, i) => {
    const a = nodePosition(festival, path.from);
    const b = nodePosition(festival, path.to);
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1;
    const ux = dx / len;
    const uz = dz / len;
    const startGap = path.from === festival.site.hub.id ? 2.6 : APRON;
    const endGap = path.to === festival.site.hub.id ? 2.6 : APRON;
    const p0 = { x: a.x + ux * startGap, z: a.z + uz * startGap };
    const p2 = { x: b.x - ux * endGap, z: b.z - uz * endGap };
    // perpendicular bow — link paths bend more than spokes, alternating side
    const bow = (path.kind === "link" ? 0.18 : 0.05) * len * (i % 2 === 0 ? 1 : -1);
    const mx = (p0.x + p2.x) / 2 + -uz * bow;
    const mz = (p0.z + p2.z) / 2 + ux * bow;
    const points: Point2[] = [];
    for (let s = 0; s <= samples; s++) {
      const t = s / samples;
      const it = 1 - t;
      points.push({
        x: it * it * p0.x + 2 * it * t * mx + t * t * p2.x,
        z: it * it * p0.z + 2 * it * t * mz + t * t * p2.z,
      });
    }
    return { id: path.id, kind: path.kind, from: path.from, to: path.to, points, lengthMetres: path.lengthMetres };
  });
}

/** Rotation (about Y) so a model's local +Z faces the central plaza. */
export function facingHub(festival: Festival, p: Point2): number {
  const hub = festival.site.hub.position;
  return Math.atan2(hub.x - p.x, hub.z - p.z);
}

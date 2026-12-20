import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ResolvedPath } from "@/lib/site";
import { PALETTE } from "@/lib/theme";

/** Flat ribbon geometry that follows a sampled polyline on the ground plane. */
function ribbon(points: { x: number; z: number }[], width: number, y: number) {
  const pos: number[] = [];
  const idx: number[] = [];
  points.forEach((p, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    let dx = b.x - a.x;
    let dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;
    const nx = -dz * (width / 2);
    const nz = dx * (width / 2);
    pos.push(p.x + nx, y, p.z + nz, p.x - nx, y, p.z - nz);
    if (i < points.length - 1) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function PathRibbon({ path }: { path: ResolvedPath }) {
  const main = path.kind === "main";
  const { base, edgeL, center, curve } = useMemo(() => {
    const pts = path.points;
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.x, 0.12, p.z)));
    // dashed centre line as short quads
    const dashes: { x: number; z: number }[][] = [];
    const n = main ? 34 : 26;
    for (let i = 0; i < n; i += 2) {
      const a = curve.getPoint(i / n);
      const b = curve.getPoint(Math.min(1, (i + 1) / n));
      dashes.push([{ x: a.x, z: a.z }, { x: b.x, z: b.z }]);
    }
    const centerGeos = dashes.map((d) => ribbon(d, main ? 0.26 : 0.16, 0.085));
    return {
      base: ribbon(pts, main ? 1.7 : 1.15, 0.04),
      edgeL: ribbon(pts, main ? 1.95 : 1.35, 0.025),
      center: centerGeos,
      curve,
    };
  }, [path, main]);

  const pulses = useRef<THREE.Mesh[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    pulses.current.forEach((m, i) => {
      if (!m) return;
      const u = (t * (main ? 0.1 : 0.07) + i / 3) % 1;
      const p = curve.getPoint(u);
      m.position.set(p.x, 0.32, p.z);
    });
  });

  return (
    <group>
      <mesh geometry={edgeL} receiveShadow>
        <meshStandardMaterial color={main ? PALETTE.volt : PALETTE.chalk} roughness={0.8} transparent opacity={0.28} />
      </mesh>
      <mesh geometry={base} receiveShadow>
        <meshStandardMaterial color="#34343f" roughness={0.9} />
      </mesh>
      {center.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial color={main ? PALETTE.volt : PALETTE.chalk} />
        </mesh>
      ))}
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(el) => { if (el) pulses.current[i] = el; }}>
          <sphereGeometry args={[main ? 0.22 : 0.16, 10, 10]} />
          <meshBasicMaterial color={main ? PALETTE.rose : PALETTE.volt} />
        </mesh>
      ))}
    </group>
  );
}

export function Paths3D({ paths }: { paths: ResolvedPath[] }) {
  return (
    <group>
      {paths.map((p) => (
        <PathRibbon key={p.id} path={p} />
      ))}
    </group>
  );
}

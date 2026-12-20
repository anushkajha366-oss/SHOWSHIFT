import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { VenueType } from "@/types/festival";
import { PALETTE } from "@/lib/theme";

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

type Layout = (r: () => number) => [number, number, number];

/** Where the audience stands, in the venue's local space (+z faces the plaza). */
const LAYOUTS: Record<VenueType, Layout> = {
  "main-stage": (r) => [(r() - 0.5) * 9.4, 0.3, 5.4 + r() * 4],
  dome: (r) => [(r() - 0.5) * 6.4, 0.3, 5 + r() * 2.8],
  warehouse: (r) => [(r() - 0.5) * 6, 0.3, 4.3 + r() * 2.4],
  "open-air": (r) => {
    const radius = 2.6 + r() * 3.0;
    const theta = Math.PI / 2 + r() * Math.PI;
    const tier = Math.min(3, Math.floor((radius - 2.5) / 0.85));
    return [Math.sin(theta) * radius, 0.4 + tier * 0.42 + 0.3, Math.cos(theta) * radius];
  },
  tent: (r) => [(r() - 0.5) * 5, 0.3, 4.2 + r() * 2.2],
  rooftop: (r) => [(r() - 0.5) * 3.6, 7.4, -0.2 + r() * 1.8],
};

const COLORS = [PALETTE.chalk, PALETTE.volt, PALETTE.rose, PALETTE.signal, "#9FA0FF"];

export function Crowd({ venueId, type, capacity }: { venueId: string; type: VenueType; capacity: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = Math.max(8, Math.min(220, Math.round(capacity / 90)));

  const data = useMemo(() => {
    const r = rng(hash(venueId));
    return Array.from({ length: count }, () => {
      const [x, y, z] = LAYOUTS[type](r);
      return { x, y, z, phase: r() * 6.28, speed: 2 + r() * 3, color: COLORS[Math.floor(r() * COLORS.length)] };
    });
  }, [venueId, type, count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const c = new THREE.Color();
    data.forEach((d, i) => {
      mesh.setColorAt(i, c.set(d.color));
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [data]);

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    for (let i = 0; i < data.length; i++) {
      const d = data[i];
      dummy.position.set(d.x, d.y + Math.abs(Math.sin(t * d.speed + d.phase)) * 0.18, d.z);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <capsuleGeometry args={[0.1, 0.34, 2, 6]} />
      <meshStandardMaterial roughness={0.7} />
    </instancedMesh>
  );
}

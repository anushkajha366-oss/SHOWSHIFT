import { useMemo, useRef } from "react";
import { Grid, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Festival } from "@/types/festival";
import { PALETTE, VENUE_TYPE_META } from "@/lib/theme";
import { Box, Cyl } from "./primitives";

/** Site ground: slab, grid, hazard-taped boundary, docks water, plaza totem and lighting. */
export function Environment3D({ festival }: { festival: Festival }) {
  const hub = festival.site.hub.position;
  return (
    <group>
      <color attach="background" args={[PALETTE.ink]} />
      <fog attach="fog" args={[PALETTE.ink, 70, 150]} />

      {/* lights */}
      <ambientLight intensity={0.85} color="#e9e6ff" />
      <hemisphereLight args={["#c9caff", "#2a1c2b", 0.55]} />
      <directionalLight
        position={[24, 38, 18]}
        intensity={1.9}
        color="#fff4e6"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={34}
        shadow-camera-bottom={-34}
        shadow-camera-near={5}
        shadow-camera-far={110}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-22, 16, -20]} intensity={0.55} color={PALETTE.cobalt} />

      {/* slab */}
      <mesh position={[0, -0.2, -2]} receiveShadow>
        <boxGeometry args={[56, 0.4, 38]} />
        <meshStandardMaterial color="#1d1d26" roughness={0.95} />
      </mesh>
      <Grid
        position={[0, 0.012, -2]}
        args={[56, 38]}
        cellSize={2}
        cellThickness={0.7}
        cellColor="#34358f"
        sectionSize={10}
        sectionThickness={1.3}
        sectionColor="#5557ff"
        fadeDistance={120}
        fadeStrength={0.5}
      />

      {/* hazard boundary */}
      <Box p={[0, 0.1, -21]} s={[56, 0.25, 0.5]} c={PALETTE.volt} e={PALETTE.volt} ei={0.3} shadow={false} />
      <Box p={[0, 0.1, 17]} s={[56, 0.25, 0.5]} c={PALETTE.volt} e={PALETTE.volt} ei={0.3} shadow={false} />
      <Box p={[-28, 0.1, -2]} s={[0.5, 0.25, 38]} c={PALETTE.volt} e={PALETTE.volt} ei={0.3} shadow={false} />
      <Box p={[28, 0.1, -2]} s={[0.5, 0.25, 38]} c={PALETTE.volt} e={PALETTE.volt} ei={0.3} shadow={false} />
      {[-28, 28].flatMap((x) => [-21, 17].map((z) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <Cyl p={[0, 1.6, 0]} r={0.22} h={3.2} c={PALETTE.chalk} seg={8} />
          <mesh position={[0, 3.4, 0]}>
            <sphereGeometry args={[0.32, 12, 12]} />
            <meshStandardMaterial color={PALETTE.signal} emissive={PALETTE.signal} emissiveIntensity={1.8} />
          </mesh>
        </group>
      )))}

      <Water />

      <PlazaTotem festival={festival} x={hub.x} z={hub.z} />

      <Sparkles count={140} scale={[54, 16, 40]} position={[0, 8, -2]} size={3.2} speed={0.35} color={PALETTE.volt} opacity={0.8} />
      <Sparkles count={60} scale={[54, 12, 40]} position={[0, 6, -2]} size={4} speed={0.25} color={PALETTE.rose} opacity={0.7} />
    </group>
  );
}

function Water() {
  const ref = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.emissiveIntensity = 0.35 + Math.sin(clock.elapsedTime * 1.2) * 0.1;
  });
  return (
    <group position={[0, 0, 24.5]}>
      <mesh position={[0, -0.28, 0]} receiveShadow>
        <boxGeometry args={[56, 0.3, 15]} />
        <meshStandardMaterial ref={ref} color="#2224a8" emissive={PALETTE.cobalt} emissiveIntensity={0.35} roughness={0.25} metalness={0.6} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[0, -0.1, -6 + i * 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[56, 0.05]} />
          <meshBasicMaterial color={PALETTE.chalk} transparent opacity={0.1 + (i % 3) * 0.05} />
        </mesh>
      ))}
    </group>
  );
}

/** Wayfinding totem: one arrow-plate per venue, pointing at it, stacked on a column. */
function PlazaTotem({ festival, x, z }: { festival: Festival; x: number; z: number }) {
  const rings = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (rings.current) rings.current.rotation.y = clock.elapsedTime * 0.5;
  });
  const plates = useMemo(
    () =>
      festival.venues.map((v, i) => {
        const dx = v.position.x - x;
        const dz = v.position.z - z;
        return { v, yaw: Math.atan2(dx, dz), y: 1.0 + i * 0.52 };
      }),
    [festival, x, z],
  );
  return (
    <group position={[x, 0, z]}>
      <Cyl p={[0, 0.2, 0]} r={2.4} h={0.4} c="#262631" seg={40} />
      <mesh position={[0, 0.43, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.1, 2.4, 48]} />
        <meshBasicMaterial color={PALETTE.volt} />
      </mesh>
      <Cyl p={[0, 2.2, 0]} r={0.28} h={4} c={PALETTE.chalk} m={0.5} seg={12} />
      {plates.map(({ v, yaw, y }) => {
        const meta = VENUE_TYPE_META[v.type];
        return (
          <group key={v.id} position={[0, y, 0]} rotation={[0, yaw, 0]}>
            <Box p={[0, 0, 0.95]} s={[1.5, 0.4, 0.1]} c={meta.color} e={meta.color} ei={0.5} />
            <mesh position={[0, 0, 1.78]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.26, 0.4, 3]} />
              <meshStandardMaterial color={meta.color} emissive={meta.color} emissiveIntensity={0.5} />
            </mesh>
          </group>
        );
      })}
      <group ref={rings} position={[0, 4.6, 0]}>
        {[0.9, 1.3].map((r, i) => (
          <mesh key={r} rotation={[Math.PI / 2 + i * 0.5, i * 0.7, 0]}>
            <torusGeometry args={[r, 0.04, 8, 48]} />
            <meshBasicMaterial color={i ? PALETTE.rose : PALETTE.volt} />
          </mesh>
        ))}
        <mesh>
          <icosahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial color={PALETTE.chalk} emissive={PALETTE.chalk} emissiveIntensity={0.8} flatShading />
        </mesh>
      </group>
    </group>
  );
}

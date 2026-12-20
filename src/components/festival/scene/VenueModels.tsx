import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { VenueType } from "@/types/festival";
import { PALETTE } from "@/lib/theme";
import { BeamMat, Box, Cyl, Mat } from "./primitives";

const STEEL = "#2a2a35";
const DARK = "#101015";

/** Height of each model's silhouette — used to place labels and markers. */
export const MODEL_HEIGHT: Record<VenueType, number> = {
  "main-stage": 6.4,
  dome: 4.6,
  warehouse: 4.9,
  "open-air": 4.0,
  tent: 4.9,
  rooftop: 10.4,
};

interface ModelProps {
  color: string;
  glow: number; // 0..1 hover/selected boost
}

/* ---------------------------------------------------------------- main stage */

function MainStage({ color, glow }: ModelProps) {
  const beams = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    beams.current?.children.forEach((g, i) => {
      g.rotation.x = -0.55 + Math.sin(t * 0.9 + i * 1.7) * 0.22;
      g.rotation.z = Math.sin(t * 0.6 + i * 2.1) * 0.45;
    });
  });
  const beamColors = [PALETTE.volt, PALETTE.rose, PALETTE.chalk, PALETTE.cobalt, PALETTE.volt, PALETTE.rose];
  return (
    <group>
      <Box p={[0, 0.3, 0]} s={[9, 0.6, 5.2]} c={STEEL} m={0.4} r={0.5} />
      <Box p={[0, 0.65, 2.5]} s={[9, 0.1, 0.2]} c={color} e={color} ei={0.8 + glow} />
      {/* LED wall */}
      <Box p={[0, 3, -2.3]} s={[7.6, 4.2, 0.3]} c={DARK} />
      <Box p={[0, 3, -2.12]} s={[7.2, 3.8, 0.1]} c={color} e={color} ei={0.9 + glow * 0.8} />
      <Box p={[0, 3.9, -2.05]} s={[7.2, 0.35, 0.05]} c={PALETTE.volt} e={PALETTE.volt} ei={1.2} />
      <Box p={[0, 2.9, -2.05]} s={[7.2, 0.9, 0.05]} c={PALETTE.ink} e={PALETTE.ink} ei={0.2} />
      <Box p={[-1.8, 2.9, -2.0]} s={[1.5, 0.9, 0.04]} c={PALETTE.chalk} e={PALETTE.chalk} ei={0.8} />
      <Box p={[1.6, 2.2, -2.0]} s={[2.4, 0.3, 0.04]} c={PALETTE.rose} e={PALETTE.rose} ei={0.9} />
      {/* roof truss + towers */}
      <Box p={[0, 5.4, 0.1]} s={[9, 0.45, 5.6]} c={STEEL} m={0.6} r={0.35} />
      <Box p={[0, 5.7, 0.1]} s={[9.2, 0.14, 0.2]} c={PALETTE.chalk} e={PALETTE.chalk} ei={0.4} />
      {[-4.3, 4.3].flatMap((x) => [-2.5, 2.5].map((z) => (
        <Box key={`${x}${z}`} p={[x, 2.9, z]} s={[0.4, 5.4, 0.4]} c={STEEL} m={0.6} r={0.4} />
      )))}
      {/* PA wings */}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * 5.5, 0, 0.5]}>
          {[0, 1, 2, 3].map((i) => (
            <Box key={i} p={[0, 4.6 - i * 0.95, 0]} s={[1.1 - i * 0.04, 0.85, 1.1]} c={DARK} rot={[0, sx * 0.12, 0]} />
          ))}
          <Box p={[0, 5.15, 0.58]} s={[0.9, 0.04, 0.04]} c={color} e={color} ei={1.2} />
        </group>
      ))}
      {/* FOH tower + barrier */}
      <Box p={[0, 0.7, 10.2]} s={[1.6, 1.4, 1.4]} c={STEEL} />
      <Box p={[0, 1.5, 10.2]} s={[1.9, 0.12, 1.7]} c={color} e={color} ei={0.8} />
      <Box p={[0, 0.35, 4.6]} s={[9.4, 0.7, 0.12]} c={PALETTE.chalk} e={PALETTE.chalk} ei={0.15} />
      {/* moving beams */}
      <group ref={beams}>
        {[-3.4, -1.7, 0, 1.7, 3.4, 0.8].map((x, i) => (
          <group key={i} position={[x, 5.15, 1.4 - (i % 2) * 1.2]} rotation={[-0.55, 0, 0]}>
            <mesh position={[0, -4.2, 0]}>
              <coneGeometry args={[1.25, 8.4, 20, 1, true]} />
              <BeamMat color={beamColors[i]} opacity={0.12 + glow * 0.06} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/* ---------------------------------------------------------------------- dome */

function Dome({ color, glow }: ModelProps) {
  const lasers = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (lasers.current) lasers.current.rotation.y = clock.elapsedTime * 0.7;
  });
  return (
    <group>
      <Cyl p={[0, 0.25, 0]} r={4.6} h={0.5} c={STEEL} m={0.4} />
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <sphereGeometry args={[4.1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Mat c={color} e={color} ei={0.18 + glow * 0.25} r={0.28} m={0.35} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <sphereGeometry args={[4.16, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial color={PALETTE.chalk} wireframe transparent opacity={0.5} />
      </mesh>
      <mesh position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.4, 0.07, 8, 64]} />
        <meshStandardMaterial color={PALETTE.volt} emissive={PALETTE.volt} emissiveIntensity={1.6} />
      </mesh>
      {/* entrance portal */}
      <Box p={[0, 0.95, 3.95]} s={[2.1, 1.5, 0.9]} c={DARK} />
      <Box p={[0, 0.85, 4.42]} s={[1.5, 1.1, 0.05]} c={PALETTE.rose} e={PALETTE.rose} ei={1.4} />
      {/* oculus + lasers */}
      <Cyl p={[0, 4.6, 0]} r={0.55} h={0.25} c={PALETTE.volt} e={PALETTE.volt} ei={1.8} />
      <group ref={lasers} position={[0, 4.7, 0]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation={[0, (i * Math.PI) / 2, 0.55]} position={[0, 2.1, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 7, 5]} />
            <meshBasicMaterial color={i % 2 ? PALETTE.rose : PALETTE.volt} transparent opacity={0.85} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ warehouse */

function Warehouse({ color, glow }: ModelProps) {
  const sawtooth = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(2.3, 0);
    shape.lineTo(2.3, 1.3);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 4.8, bevelEnabled: false });
  }, []);
  return (
    <group>
      <Box p={[0, 1.55, 0]} s={[7, 3.1, 4.8]} c={color} r={0.7} m={0.05} e={color} ei={0.06 + glow * 0.2} />
      <Box p={[0, 1.0, 0]} s={[7.06, 0.5, 4.86]} c={PALETTE.ink} />
      {[-2.3, 0, 2.3].map((x, i) => (
        <mesh key={i} geometry={sawtooth} position={[x - 3.45, 3.1, -2.4]} castShadow>
          <Mat c={STEEL} m={0.5} r={0.4} />
        </mesh>
      ))}
      {/* glazing on the vertical faces of the sawtooth */}
      {[-2.3, 0, 2.3].map((x, i) => (
        <Box key={i} p={[x - 1.15, 3.75, 0]} s={[0.05, 1.1, 4.5]} c={PALETTE.chalk} e={PALETTE.chalk} ei={0.9} shadow={false} />
      ))}
      <Cyl p={[-2.4, 4.4, -1.4]} r={0.24} h={2.6} c={STEEL} m={0.6} />
      <Cyl p={[2.6, 4.2, -1.6]} r={0.2} h={2.2} c={STEEL} m={0.6} />
      {/* roller door + glow spill */}
      <Box p={[0, 0.95, 2.43]} s={[2.4, 1.9, 0.08]} c={PALETTE.rose} e={PALETTE.rose} ei={1.3 + glow * 0.5} />
      <Box p={[0, 0.02, 3.6]} s={[3.2, 0.04, 2.4]} c={PALETTE.rose} e={PALETTE.rose} ei={0.6} shadow={false} />
      {/* side windows */}
      {[-1.6, -0.8, 0, 0.8, 1.6].map((z) => (
        <Box key={z} p={[3.52, 2.2, z]} s={[0.05, 0.5, 0.5]} c={PALETTE.ink} e={PALETTE.chalk} ei={0.5} shadow={false} />
      ))}
      <Box p={[0, 0.12, 3.0]} s={[1, 0.2, 1]} c="#000" shadow={false} />
      {/* loading dock */}
      <Box p={[-3.0, 0.5, 3.2]} s={[1.8, 1, 1.4]} c={STEEL} />
    </group>
  );
}

/* ------------------------------------------------------------------- open air */

function OpenAir({ color, glow }: ModelProps) {
  const tiers = useMemo(() => {
    return Array.from({ length: 4 }, (_, i) => {
      const rIn = 2.5 + i * 0.85;
      const rOut = rIn + 0.85;
      const h = 0.4 + i * 0.42;
      const shape = new THREE.Shape();
      shape.moveTo(rOut, 0);
      shape.absarc(0, 0, rOut, 0, Math.PI, false);
      shape.lineTo(-rIn, 0);
      shape.absarc(0, 0, rIn, Math.PI, 0, true);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 40 });
      return { geo, h, i };
    });
  }, []);
  return (
    <group>
      {tiers.map(({ geo, i }) => (
        <mesh key={i} geometry={geo} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <Mat c={i % 2 ? PALETTE.chalk : color} r={0.7} e={color} ei={i % 2 ? 0 : 0.12 + glow * 0.25} />
        </mesh>
      ))}
      {/* stage */}
      <Cyl p={[0, 0.25, 0]} r={2.0} h={0.5} c={STEEL} m={0.4} seg={32} />
      <mesh position={[0, 0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.45, 1.6, 40]} />
        <meshBasicMaterial color={PALETTE.volt} />
      </mesh>
      {/* sail canopy on two masts */}
      {[-1.9, 1.9].map((x) => (
        <Cyl key={x} p={[x, 1.8, -0.3]} r={0.09} h={3.6} c={PALETTE.chalk} m={0.5} seg={8} />
      ))}
      <mesh position={[0, 3.45, -0.3]} rotation={[0.28, 0, 0]} castShadow>
        <boxGeometry args={[4.6, 0.07, 3.2]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35 + glow * 0.3} roughness={0.6} />
      </mesh>
      {/* festoon bulbs */}
      {Array.from({ length: 14 }, (_, i) => {
        const a = Math.PI + (i / 13) * Math.PI;
        return (
          <mesh key={i} position={[Math.cos(a) * 5.9 * -1, 1.6 + Math.sin(i * 1.3) * 0.12, Math.sin(a) * 5.9]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshBasicMaterial color={PALETTE.volt} />
          </mesh>
        );
      })}
    </group>
  );
}

/* ------------------------------------------------------------------------ tent */

function Tent({ color, glow }: ModelProps) {
  const stripes = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 384;
    c.height = 8;
    const ctx = c.getContext("2d")!;
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = i % 2 ? PALETTE.chalk : PALETTE.signal;
      ctx.fillRect(i * 32, 0, 32, 8);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    return t;
  }, []);
  const flag = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (flag.current) flag.current.rotation.y = Math.sin(clock.elapsedTime * 3) * 0.35;
  });
  return (
    <group>
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.1, 3.1, 1.8, 36, 1, true]} />
        <meshStandardMaterial map={stripes} roughness={0.85} side={THREE.DoubleSide} emissive={color} emissiveIntensity={glow * 0.2} />
      </mesh>
      <mesh position={[0, 3.0, 0]} castShadow>
        <coneGeometry args={[3.5, 2.6, 36, 1, false]} />
        <meshStandardMaterial map={stripes} roughness={0.85} emissive={color} emissiveIntensity={glow * 0.2} />
      </mesh>
      <mesh position={[0, 1.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.15, 0.09, 8, 48]} />
        <meshStandardMaterial color={PALETTE.volt} emissive={PALETTE.volt} emissiveIntensity={1} />
      </mesh>
      <Cyl p={[0, 4.55, 0]} r={0.04} h={1.4} c={PALETTE.chalk} seg={6} />
      <mesh ref={flag} position={[0.28, 5.05, 0]}>
        <boxGeometry args={[0.55, 0.3, 0.03]} />
        <meshStandardMaterial color={PALETTE.volt} emissive={PALETTE.volt} emissiveIntensity={0.9} />
      </mesh>
      {/* entrance */}
      <Box p={[0, 0.8, 3.06]} s={[1.5, 1.6, 0.12]} c={DARK} />
      <Box p={[0, 0.8, 3.14]} s={[1.1, 1.3, 0.04]} c={PALETTE.volt} e={PALETTE.volt} ei={1.0 + glow * 0.5} />
      {/* guy-line stakes */}
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        return <Box key={i} p={[Math.cos(a) * 4.5, 0.15, Math.sin(a) * 4.5]} s={[0.18, 0.3, 0.18]} c={PALETTE.signal} shadow={false} />;
      })}
    </group>
  );
}

/* --------------------------------------------------------------------- rooftop */

function Rooftop({ color, glow }: ModelProps) {
  const beacon = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const m = beacon.current?.material as THREE.MeshStandardMaterial | undefined;
    if (m) m.emissiveIntensity = Math.sin(clock.elapsedTime * 4) > 0 ? 3 : 0.2;
  });
  return (
    <group>
      <Box p={[0, 3.4, 0]} s={[2.8, 6.8, 2.8]} c="#20202b" m={0.7} r={0.2} />
      {[1, 2, 3, 4, 5, 6].map((y) => (
        <Box key={y} p={[0, y - 0.1, 0]} s={[2.86, 0.14, 2.86]} c={color} e={color} ei={0.9 + glow * 0.9} shadow={false} />
      ))}
      {/* vertical mullions */}
      {[-1.4, 1.4].flatMap((x) => [-1.4, 1.4].map((z) => (
        <Box key={`${x}${z}`} p={[x, 3.4, z]} s={[0.12, 6.9, 0.12]} c={PALETTE.chalk} m={0.5} shadow={false} />
      )))}
      {/* sky deck */}
      <Box p={[0, 7.0, 0]} s={[4.8, 0.35, 4.8]} c={STEEL} m={0.5} />
      <Box p={[0, 7.2, 2.36]} s={[4.8, 0.14, 0.08]} c={color} e={color} ei={1.4} shadow={false} />
      <Box p={[0, 7.2, -2.36]} s={[4.8, 0.14, 0.08]} c={color} e={color} ei={1.4} shadow={false} />
      <Box p={[2.36, 7.2, 0]} s={[0.08, 0.14, 4.8]} c={color} e={color} ei={1.4} shadow={false} />
      <Box p={[-2.36, 7.2, 0]} s={[0.08, 0.14, 4.8]} c={color} e={color} ei={1.4} shadow={false} />
      <Box p={[0, 7.6, -1.2]} s={[1.8, 0.7, 0.7]} c={DARK} />
      <Box p={[0, 8.0, -1.2]} s={[1.6, 0.06, 0.5]} c={PALETTE.volt} e={PALETTE.volt} ei={1.4} shadow={false} />
      {/* antenna + beacon */}
      <Cyl p={[1.6, 9.0, -1.6]} r={0.05} h={3.4} c={PALETTE.chalk} seg={6} />
      <mesh ref={beacon} position={[1.6, 10.8, -1.6]}>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshStandardMaterial color={PALETTE.signal} emissive={PALETTE.signal} emissiveIntensity={2} />
      </mesh>
      <mesh position={[0, 7.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.9, 0.05, 6, 48]} />
        <meshBasicMaterial color={PALETTE.chalk} transparent opacity={0.5} />
      </mesh>
      {/* sky beam */}
      <mesh position={[0, 14.5, 0]}>
        <cylinderGeometry args={[0.35, 1.5, 14, 20, 1, true]} />
        <BeamMat color={color} opacity={0.1 + glow * 0.06} />
      </mesh>
    </group>
  );
}

export function VenueModel({ type, color, glow }: { type: VenueType } & ModelProps) {
  switch (type) {
    case "main-stage":
      return <MainStage color={color} glow={glow} />;
    case "dome":
      return <Dome color={color} glow={glow} />;
    case "warehouse":
      return <Warehouse color={color} glow={glow} />;
    case "open-air":
      return <OpenAir color={color} glow={glow} />;
    case "tent":
      return <Tent color={color} glow={glow} />;
    case "rooftop":
      return <Rooftop color={color} glow={glow} />;
  }
}

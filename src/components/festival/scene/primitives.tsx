import type { ReactNode } from "react";
import type { Vector3Tuple } from "three";

/** Compact mesh helpers so venue models read like blueprints rather than boilerplate. */

interface MatProps {
  c: string;
  e?: string;
  ei?: number;
  r?: number;
  m?: number;
  opacity?: number;
  flat?: boolean;
}

export function Mat({ c, e, ei = 0, r = 0.55, m = 0.1, opacity = 1, flat }: MatProps) {
  return (
    <meshStandardMaterial
      color={c}
      emissive={e ?? "#000000"}
      emissiveIntensity={ei}
      roughness={r}
      metalness={m}
      transparent={opacity < 1}
      opacity={opacity}
      flatShading={flat}
    />
  );
}

export function Box({
  p = [0, 0, 0],
  s = [1, 1, 1],
  rot,
  shadow = true,
  ...mat
}: {
  p?: Vector3Tuple;
  s?: Vector3Tuple;
  rot?: Vector3Tuple;
  shadow?: boolean;
} & MatProps) {
  return (
    <mesh position={p} rotation={rot} castShadow={shadow} receiveShadow={shadow}>
      <boxGeometry args={s} />
      <Mat {...mat} />
    </mesh>
  );
}

export function Cyl({
  p = [0, 0, 0],
  r = 0.5,
  rb,
  h = 1,
  seg = 24,
  rot,
  shadow = true,
  ...mat
}: {
  p?: Vector3Tuple;
  r?: number;
  rb?: number;
  h?: number;
  seg?: number;
  rot?: Vector3Tuple;
  shadow?: boolean;
} & MatProps) {
  return (
    <mesh position={p} rotation={rot} castShadow={shadow} receiveShadow={shadow}>
      <cylinderGeometry args={[r, rb ?? r, h, seg]} />
      <Mat {...mat} />
    </mesh>
  );
}

export function Group({ p, rot, children }: { p?: Vector3Tuple; rot?: Vector3Tuple; children: ReactNode }) {
  return (
    <group position={p} rotation={rot}>
      {children}
    </group>
  );
}

/** Additive light-beam material (volumetric look without post-processing). */
export function BeamMat({ color, opacity = 0.16 }: { color: string; opacity?: number }) {
  return (
    <meshBasicMaterial
      color={color}
      transparent
      opacity={opacity}
      depthWrite={false}
      blending={2 /* AdditiveBlending */}
      side={2 /* DoubleSide */}
    />
  );
}

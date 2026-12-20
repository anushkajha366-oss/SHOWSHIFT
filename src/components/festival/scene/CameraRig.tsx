import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { ViewApi } from "../viewApi";

export const HOME_POSITION = new THREE.Vector3(28, 40, 52);
export const HOME_TARGET = new THREE.Vector3(-3, 0, 0);

interface Goal {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  started: number;
}

/**
 * OrbitControls (rotate / zoom / pan) with eased "fly-to" moves, a pan boundary and an imperative API.
 * In preview mode the camera simply orbits the site and no controls are mounted.
 */
export function CameraRig({
  focus,
  apiRef,
  preview,
}: {
  focus: { x: number; z: number; key: string } | null;
  apiRef?: Ref<ViewApi>;
  preview?: boolean;
}) {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const goal = useRef<Goal | null>(null);

  const flyTo = (pos: THREE.Vector3, target: THREE.Vector3) => {
    goal.current = { pos, target, started: performance.now() };
  };

  useImperativeHandle(
    apiRef,
    () => ({
      zoomIn: () => {
        const c = controls.current;
        if (!c) return;
        const dir = camera.position.clone().sub(c.target);
        const dist = Math.max(9, dir.length() * 0.72);
        flyTo(c.target.clone().add(dir.setLength(dist)), c.target.clone());
      },
      zoomOut: () => {
        const c = controls.current;
        if (!c) return;
        const dir = camera.position.clone().sub(c.target);
        const dist = Math.min(85, dir.length() * 1.38);
        flyTo(c.target.clone().add(dir.setLength(dist)), c.target.clone());
      },
      reset: () => flyTo(HOME_POSITION.clone(), HOME_TARGET.clone()),
    }),
    [camera],
  );

  // fly to a newly selected venue
  useEffect(() => {
    const c = controls.current;
    if (!focus || !c) return;
    const target = new THREE.Vector3(focus.x, 2, focus.z);
    const dir = camera.position.clone().sub(c.target);
    const dist = Math.min(Math.max(dir.length(), 20), 30);
    const pos = target.clone().add(dir.setLength(dist));
    pos.y = Math.max(pos.y, 12);
    flyTo(pos, target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus?.key]);

  useFrame(({ clock }, dt) => {
    if (preview) {
      const a = clock.elapsedTime * 0.11 + 0.6;
      camera.position.set(Math.sin(a) * 46, 25, Math.cos(a) * 46 + 2);
      camera.lookAt(0, 1, 0);
      return;
    }
    const c = controls.current;
    if (!c) return;

    const g = goal.current;
    if (g) {
      const k = 1 - Math.exp(-dt * 4.2);
      camera.position.lerp(g.pos, k);
      c.target.lerp(g.target, k);
      if (
        (camera.position.distanceTo(g.pos) < 0.08 && c.target.distanceTo(g.target) < 0.08) ||
        performance.now() - g.started > 3000
      )
        goal.current = null;
    }

    // keep the pan target inside the site, moving the camera by the same offset
    const t = c.target;
    const cx = THREE.MathUtils.clamp(t.x, -30, 30);
    const cz = THREE.MathUtils.clamp(t.z, -24, 24);
    const cy = THREE.MathUtils.clamp(t.y, 0, 8);
    if (cx !== t.x || cz !== t.z || cy !== t.y) {
      const off = new THREE.Vector3(cx - t.x, cy - t.y, cz - t.z);
      t.add(off);
      camera.position.add(off);
    }
    c.update();
  });

  if (preview) return null;
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={9}
      maxDistance={85}
      minPolarAngle={0.12}
      maxPolarAngle={Math.PI / 2.12}
      screenSpacePanning={false}
      panSpeed={0.9}
      rotateSpeed={0.7}
      zoomSpeed={0.9}
      target={HOME_TARGET}
      onStart={() => (goal.current = null)}
    />
  );
}

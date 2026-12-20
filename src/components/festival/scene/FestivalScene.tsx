import { Component, Suspense, useMemo, type ErrorInfo, type ReactNode, type Ref } from "react";
import { Canvas } from "@react-three/fiber";
import type { Festival } from "@/types/festival";
import { resolvePaths } from "@/lib/site";
import type { ViewApi } from "../viewApi";
import { CameraRig, HOME_POSITION } from "./CameraRig";
import { Environment3D } from "./Environment3D";
import { Paths3D } from "./Paths3D";
import { VenueNode } from "./VenueNode";

class SceneBoundary extends Component<{ onError?: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[SHOWSHIFT] 3D scene failed:", error, info.componentStack);
    this.props.onError?.();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export interface FestivalSceneProps {
  festival: Festival;
  selectedVenueId?: string | null;
  selectedEventId?: string | null;
  activeDay?: number | null;
  onSelectVenue?: (id: string | null, eventId?: string | null) => void;
  apiRef?: Ref<ViewApi>;
  /** Auto-orbit, no controls, no picking — used on the landing page. */
  preview?: boolean;
  onFail?: () => void;
  className?: string;
}

/** The interactive 3D festival site, driven entirely by the central festival dataset. */
export default function FestivalScene({
  festival,
  selectedVenueId = null,
  selectedEventId = null,
  activeDay = null,
  onSelectVenue,
  apiRef,
  preview = false,
  onFail,
  className,
}: FestivalSceneProps) {
  const paths = useMemo(() => resolvePaths(festival, 28), [festival]);
  const focusVenue = festival.venues.find((v) => v.id === selectedVenueId);
  const focus = focusVenue
    ? { x: focusVenue.position.x, z: focusVenue.position.z, key: focusVenue.id }
    : null;

  return (
    <div className={className}>
      <SceneBoundary onError={onFail}>
        <Canvas
          shadows={preview ? false : "soft"}
          flat
          dpr={[1, preview ? 1.4 : 1.75]}
          camera={{ position: HOME_POSITION.toArray(), fov: 38, near: 0.5, far: 400 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              onFail?.();
            });
          }}
          onPointerMissed={(e) => {
            // clicks on HTML labels bubble to the canvas container — they are not "misses"
            const target = e.target as HTMLElement | null;
            if (preview || target?.closest?.("[data-scene-ui]")) return;
            onSelectVenue?.(null);
          }}
        >
          <Suspense fallback={null}>
            <Environment3D festival={festival} />
            <Paths3D paths={paths} />
            {festival.venues.map((v) => (
              <VenueNode
                key={v.id}
                venue={v}
                festival={festival}
                selected={selectedVenueId === v.id}
                selectedEventId={selectedEventId}
                activeDay={activeDay}
                interactive={!preview}
                onSelect={(id, eventId) => onSelectVenue?.(id, eventId ?? null)}
              />
            ))}
          </Suspense>
          <CameraRig focus={focus} apiRef={apiRef} preview={preview} />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}

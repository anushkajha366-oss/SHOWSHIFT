import { useRef, useState } from "react";
import { Html, useCursor } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Festival, FestivalEvent, Venue } from "@/types/festival";
import { eventsForVenue, getIndex } from "@/lib/selectors";
import { facingHub } from "@/lib/site";
import { DAY_COLORS, PALETTE, VENUE_TYPE_META } from "@/lib/theme";
import { formatNumber, formatTime } from "@/lib/time";
import { Crowd } from "./Crowd";
import { MODEL_HEIGHT, VenueModel } from "./VenueModels";

/* ------------------------------------------------------------------ markers */

function EventMarker({
  event,
  festival,
  position,
  dimmed,
  highlighted,
  onSelect,
}: {
  event: FestivalEvent;
  festival: Festival;
  position: [number, number, number];
  dimmed: boolean;
  highlighted: boolean;
  onSelect: () => void;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  useCursor(hover);
  const color = DAY_COLORS[event.day];
  const phase = position[0] * 1.7;
  const artist = getIndex(festival).artists.get(event.artistId);

  useFrame(({ clock }, dt) => {
    const m = ref.current;
    if (!m) return;
    m.position.y = Math.sin(clock.elapsedTime * 1.6 + phase) * 0.18;
    m.rotation.y += dt * 1.4;
    const target = highlighted || hover ? 1.7 : dimmed ? 0.55 : 1.15;
    m.scale.x += (target - m.scale.x) * Math.min(1, dt * 10);
    m.scale.y = m.scale.z = m.scale.x;
  });

  return (
    <group position={position}>
      <mesh
        ref={ref}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
      >
        <octahedronGeometry args={[0.36, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={dimmed ? 0.15 : highlighted || hover ? 2.2 : 1.1}
          roughness={0.3}
          transparent
          opacity={dimmed ? 0.4 : 1}
        />
      </mesh>
      {(hover || highlighted) && (
        <Html position={[0, 1.0, 0]} center zIndexRange={[60, 40]} style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap border-2 border-ink bg-volt px-2 py-1 text-ink shadow-[4px_4px_0_0_#17171D]">
            <div className="font-display text-base leading-none tracking-wide">{event.title}</div>
            <div className="label-mono mt-0.5 text-[0.6rem]">
              {formatTime(event.start)}–{formatTime(event.end)} · {artist?.name}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

/* ---------------------------------------------------------------- venue node */

// Spread HTML callouts around the 3D site instead of stacking them over venue models.
const LABEL_OFFSETS: Record<string, [number, number, number]> = {
  "ven-foundry": [0, 4.2, -1],
  "ven-cobalt": [-8, 4.8, -3],
  "ven-warehouse": [8, 4.8, -3],
  "ven-terrace": [-8, 5.2, 4],
  "ven-bigtop": [0, 6.5, 8],
  "ven-signal": [8, 5.2, 4],
  "ven-pulse": [-10, 6.2, -8],
  "ven-arcade": [10, 6.2, -8],
  "ven-garden": [-10, 6.5, 9],
  "ven-lab": [10, 6.5, 9],
};

export function VenueNode({
  venue,
  festival,
  selected,
  selectedEventId,
  activeDay,
  onSelect,
  interactive = true,
}: {
  venue: Venue;
  festival: Festival;
  selected: boolean;
  selectedEventId: string | null;
  activeDay: number | null;
  onSelect: (venueId: string, eventId?: string | null) => void;
  interactive?: boolean;
}) {
  const meta = VENUE_TYPE_META[venue.type];
  const [hover, setHover] = useState(false);
  useCursor(hover && interactive);
  const events = eventsForVenue(festival, venue.id);
  const top = MODEL_HEIGHT[venue.type];
  const ring = useRef<THREE.Mesh>(null);
  const glowRef = useRef(0);
  const [glow, setGlow] = useState(0);

  useFrame((_, dt) => {
    const target = selected ? 1 : hover ? 0.7 : 0;
    glowRef.current += (target - glowRef.current) * Math.min(1, dt * 8);
    // re-render only when the value has meaningfully moved
    if (Math.abs(glowRef.current - glow) > 0.04) setGlow(glowRef.current);
    if (ring.current) {
      ring.current.rotation.z += dt * 0.5;
      const s = 1 + Math.sin(performance.now() / 400) * 0.02;
      ring.current.scale.set(s, s, 1);
      ring.current.visible = selected || hover;
    }
  });

  const rotationY = facingHub(festival, venue.position);
  const markerY = top + 1.3;
  const labelOffset = LABEL_OFFSETS[venue.id] ?? [0, 4.5, 0];

  return (
    <group position={[venue.position.x, 0, venue.position.z]}>
      {/* base disc + coloured ground ring (always visible) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
        <circleGeometry args={[6.4, 56]} />
        <meshStandardMaterial color="#24242e" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]}>
        <ringGeometry args={[6.2, 6.4, 64]} />
        <meshBasicMaterial color={meta.color} />
      </mesh>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]} visible={false}>
        <ringGeometry args={[6.7, 7.1, 6, 1]} />
        <meshBasicMaterial color={PALETTE.volt} />
      </mesh>

      {/* model — clickable */}
      <group
        rotation={[0, rotationY, 0]}
        onClick={(e) => {
          if (!interactive) return;
          e.stopPropagation();
          onSelect(venue.id);
        }}
        onPointerOver={(e) => {
          if (!interactive) return;
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
      >
        <VenueModel type={venue.type} color={venue.status === "closed" ? PALETTE.signal : meta.color} glow={glow} />
        {venue.status !== "closed" && <Crowd venueId={venue.id} type={venue.type} capacity={venue.capacity} />}
        {/* generous invisible hit-volume so small venues are easy to pick */}
        <mesh position={[0, top / 2, 1]} visible={false}>
          <cylinderGeometry args={[6, 6, top, 12]} />
        </mesh>
      </group>

      <pointLight color={meta.color} intensity={18 + glow * 30} distance={16} decay={2} position={[0, top * 0.8, 3]} />

      {venue.status === "closed" && (
        <Html position={[0, top + 2.6, 0]} center zIndexRange={[50, 20]} style={{ pointerEvents: "none" }}>
          <div className="border-[3px] border-ink bg-signal px-3 py-1 text-ink shadow-[4px_4px_0_0_#17171D]">
            <div className="font-display text-xl leading-none">VENUE CLOSED</div>
            <div className="label-mono text-[0.55rem]">INCIDENT ACTIVE</div>
          </div>
        </Html>
      )}

      {/* event markers */}
      {events.map((e, i) => (
        <EventMarker
          key={e.id}
          event={e}
          festival={festival}
          position={[(i - (events.length - 1) / 2) * 1.25, markerY, 0]}
          dimmed={venue.status === "closed" || (activeDay != null && e.day !== activeDay)}
          highlighted={selectedEventId === e.id}
          onSelect={() => interactive && onSelect(venue.id, e.id)}
        />
      ))}

      {/* label */}
      <Html position={[labelOffset[0], markerY + labelOffset[1], labelOffset[2]]} center zIndexRange={[30, 0]} style={{ pointerEvents: "none" }}>
        <button
          data-scene-ui
          tabIndex={interactive ? 0 : -1}
          onClick={() => interactive && onSelect(venue.id)}
          className="flex items-stretch border-[3px] border-ink text-left shadow-[5px_5px_0_0_rgba(23,23,29,0.9)] transition-transform hover:-translate-y-0.5"
          style={{
            pointerEvents: interactive ? "auto" : "none",
            background: venue.status === "closed" ? PALETTE.signal : selected ? PALETTE.volt : PALETTE.chalk,
            color: PALETTE.ink,
            transform: selected ? "scale(1.08)" : undefined,
          }}
        >
          <span className="grid w-9 place-items-center font-display text-xl" style={{ background: meta.color, color: meta.onColor }}>
            {venue.code}
          </span>
          <span className="px-2 py-1">
            <span className="block whitespace-nowrap font-display text-lg leading-none tracking-wide">{venue.name}</span>
            <span className="label-mono block whitespace-nowrap text-[0.58rem] opacity-70">
              {venue.status === "closed" ? "CLOSED · INCIDENT" : `CAP ${formatNumber(venue.capacity)} · ${events.length} SETS`}
            </span>
          </span>
        </button>
      </Html>
    </group>
  );
}

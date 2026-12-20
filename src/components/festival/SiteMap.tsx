import { useImperativeHandle, useMemo, useRef, useState, type Ref } from "react";
import type { Festival, Venue } from "@/types/festival";
import { facingHub, resolvePaths } from "@/lib/site";
import { DAY_COLORS, PALETTE, VENUE_TYPE_META } from "@/lib/theme";
import { eventsForVenue } from "@/lib/selectors";
import type { ViewApi } from "./viewApi";

const BASE_W = 56;
const BASE_H = 48;
const CENTER = { x: 0, z: 0 };

// Deliberately staggered callout positions keep all ten venue labels legible.
const VENUE_LABEL_OFFSETS: Record<string, { x: number; y: number }> = {
  "ven-foundry": { x: 0, y: -8.5 },
  "ven-cobalt": { x: -7.2, y: -6.8 },
  "ven-warehouse": { x: 7.2, y: -6.8 },
  "ven-terrace": { x: -7.5, y: 7.5 },
  "ven-bigtop": { x: 0, y: 9 },
  "ven-signal": { x: 7.5, y: 7.2 },
  "ven-pulse": { x: -6.8, y: -7.5 },
  "ven-arcade": { x: 6.8, y: -7.5 },
  "ven-garden": { x: -7.2, y: 8 },
  "ven-lab": { x: 7.2, y: 8 },
};

function VenueShape({ venue }: { venue: Venue }) {
  const c = VENUE_TYPE_META[venue.type].color;
  const ink = PALETTE.ink;
  switch (venue.type) {
    case "main-stage":
      return (
        <g>
          <rect x={-4.4} y={-2.4} width={8.8} height={4.8} fill={ink} stroke={c} strokeWidth={0.28} />
          <rect x={-3.8} y={-2} width={7.6} height={1.2} fill={c} />
          <rect x={-4.9} y={-2.8} width={1} height={5.6} fill={c} />
          <rect x={3.9} y={-2.8} width={1} height={5.6} fill={c} />
          <path d="M-3.5 2.8 L0 8 L3.5 2.8 Z" fill={c} opacity={0.18} />
          <path d="M-1.6 2.8 L0 6 L1.6 2.8 Z" fill={c} opacity={0.28} />
        </g>
      );
    case "dome":
      return (
        <g>
          <circle r={4} fill={c} />
          <circle r={4} fill="none" stroke={ink} strokeWidth={0.12} />
          <circle r={2.6} fill="none" stroke={ink} strokeWidth={0.12} />
          <circle r={1.2} fill={ink} />
          {[0, 45, 90, 135].map((a) => (
            <line key={a} x1={-4} x2={4} y1={0} y2={0} stroke={ink} strokeWidth={0.12} transform={`rotate(${a})`} />
          ))}
        </g>
      );
    case "warehouse":
      return (
        <g>
          <rect x={-4} y={-2.8} width={8} height={5.6} fill={c} />
          {[-2.6, -0.2, 2.2].map((x) => (
            <path key={x} d={`M${x} 2.4 L${x} -2.4 L${x + 2} -2.4 Z`} fill={ink} opacity={0.82} />
          ))}
          <rect x={-1.2} y={2.8} width={2.4} height={0.5} fill={PALETTE.rose} />
        </g>
      );
    case "open-air":
      return (
        <g>
          {[4.2, 3.4, 2.6].map((r, i) => (
            <path key={r} d={`M${-r} 0 A${r} ${r} 0 0 0 ${r} 0 Z`} fill={i % 2 ? PALETTE.chalk : c} transform="scale(1,-1)" />
          ))}
          <circle r={1.5} fill={ink} stroke={c} strokeWidth={0.22} />
          <circle r={0.45} fill={c} />
        </g>
      );
    case "tent":
      return (
        <g>
          <circle r={3.9} fill={c} />
          {Array.from({ length: 12 }, (_, i) => {
            const a0 = (i / 12) * Math.PI * 2;
            const a1 = ((i + 1) / 12) * Math.PI * 2;
            return i % 2 === 0 ? (
              <path key={i} d={`M0 0 L${Math.cos(a0) * 3.9} ${Math.sin(a0) * 3.9} A3.9 3.9 0 0 1 ${Math.cos(a1) * 3.9} ${Math.sin(a1) * 3.9} Z`} fill={PALETTE.signal} />
            ) : null;
          })}
          <circle r={0.7} fill={ink} />
        </g>
      );
    case "rooftop":
      return (
        <g>
          <rect x={-2.6} y={-2.6} width={5.2} height={5.2} fill={c} />
          <rect x={-1.7} y={-1.7} width={3.4} height={3.4} fill={ink} />
          <line x1={-2.6} y1={-2.6} x2={2.6} y2={2.6} stroke={ink} strokeWidth={0.14} />
          <line x1={2.6} y1={-2.6} x2={-2.6} y2={2.6} stroke={ink} strokeWidth={0.14} />
          <circle r={0.6} fill={PALETTE.signal} />
        </g>
      );
  }
}

export function SiteMap({
  festival,
  selectedVenueId,
  onSelectVenue,
  activeDay = null,
  selectedEventId = null,
  interactive = true,
  showLabels = true,
  apiRef,
  className,
}: {
  festival: Festival;
  selectedVenueId?: string | null;
  onSelectVenue?: (id: string | null, eventId?: string | null) => void;
  activeDay?: number | null;
  selectedEventId?: string | null;
  interactive?: boolean;
  showLabels?: boolean;
  apiRef?: Ref<ViewApi>;
  className?: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [view, setView] = useState({ x: CENTER.x, z: CENTER.z, zoom: 1 });
  const [hover, setHover] = useState<string | null>(null);
  const drag = useRef<{ px: number; py: number; moved: number } | null>(null);
  const paths = useMemo(() => resolvePaths(festival), [festival]);

  useImperativeHandle(
    apiRef,
    () => ({
      zoomIn: () => setView((v) => ({ ...v, zoom: Math.min(3.2, v.zoom * 1.3) })),
      zoomOut: () => setView((v) => ({ ...v, zoom: Math.max(0.8, v.zoom / 1.3) })),
      reset: () => setView({ x: CENTER.x, z: CENTER.z, zoom: 1 }),
    }),
    [],
  );

  const w = BASE_W / view.zoom;
  const h = BASE_H / view.zoom;
  const viewBox = `${view.x - w / 2} ${view.z - h / 2} ${w} ${h}`;
  const hub = festival.site.hub;

  const onPointerDown = (e: React.PointerEvent) => {
    if (!interactive) return;
    drag.current = { px: e.clientX, py: e.clientY, moved: 0 };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const svg = svgRef.current;
    if (!d || !svg) return;
    const rect = svg.getBoundingClientRect();
    const unitsPerPx = Math.max(w / rect.width, h / rect.height);
    const dx = e.clientX - d.px;
    const dy = e.clientY - d.py;
    d.moved += Math.abs(dx) + Math.abs(dy);
    d.px = e.clientX;
    d.py = e.clientY;
    if (d.moved > 4) {
      setView((v) => ({
        ...v,
        x: Math.max(-26, Math.min(26, v.x - dx * unitsPerPx)),
        z: Math.max(-22, Math.min(22, v.z - dy * unitsPerPx)),
      }));
    }
  };
  const onPointerUp = () => {
    window.setTimeout(() => (drag.current = null), 0);
  };
  const onWheel = (e: React.WheelEvent) => {
    if (!interactive) return;
    setView((v) => ({
      ...v,
      zoom: Math.max(0.8, Math.min(3.2, v.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12))),
    }));
  };
  const click = (id: string | null, eventId?: string | null) => {
    if (drag.current && drag.current.moved > 4) return;
    onSelectVenue?.(id, eventId);
  };

  return (
    <svg
      ref={svgRef}
      viewBox={viewBox}
      className={className}
      style={{ touchAction: interactive ? "none" : undefined, cursor: interactive ? (drag.current ? "grabbing" : "grab") : "default" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      onClick={() => interactive && click(null)}
      role="group"
      aria-label={`2D site plan of ${festival.name}`}
    >
      <defs>
        <pattern id="map-grid" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M4 0H0V4" fill="none" stroke={PALETTE.cobalt} strokeOpacity={0.28} strokeWidth={0.06} />
        </pattern>
        <pattern id="map-water" width="1.2" height="1.2" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
          <rect width="1.2" height="0.3" fill={PALETTE.cobalt} opacity={0.55} />
        </pattern>
      </defs>

      {/* ground */}
      <rect x={-60} y={-50} width={120} height={100} fill={PALETTE.ink} />
      <rect x={-26} y={-21} width={52} height={38} fill="#1d1d26" stroke={PALETTE.chalk} strokeWidth={0.2} />
      <rect x={-26} y={-21} width={52} height={38} fill="url(#map-grid)" />
      <rect x={-26} y={17} width={52} height={6} fill="url(#map-water)" />
      <line x1={-26} x2={26} y1={17} y2={17} stroke={PALETTE.cobalt} strokeWidth={0.3} />
      <text x={-24.6} y={20.4} fontSize={1} fill={PALETTE.chalk} opacity={0.6} style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.2em" }}>
        BRIGHTWATER DOCKS
      </text>
      {/* hazard boundary ticks */}
      {Array.from({ length: 27 }, (_, i) => (
        <rect key={i} x={-26 + i * 2} y={-21.5} width={1} height={0.5} fill={i % 2 ? PALETTE.volt : PALETTE.ink} />
      ))}

      {/* paths */}
      {paths.map((p) => {
        const d = p.points.map((pt, i) => `${i ? "L" : "M"}${pt.x.toFixed(2)} ${pt.z.toFixed(2)}`).join(" ");
        const main = p.kind === "main";
        return (
          <g key={p.id}>
            <path d={d} fill="none" stroke="#2f2f3c" strokeWidth={main ? 1.5 : 1} strokeLinecap="round" />
            <path
              d={d}
              fill="none"
              stroke={main ? PALETTE.volt : PALETTE.chalk}
              strokeWidth={main ? 0.3 : 0.2}
              strokeDasharray={main ? "1.2 1.2" : "0.6 1.2"}
              strokeLinecap="butt"
              className="animate-dash-map"
              opacity={main ? 1 : 0.75}
            />
          </g>
        );
      })}

      {/* hub */}
      <g transform={`translate(${hub.position.x} ${hub.position.z})`}>
        <circle r={3.2} fill="#16161c" stroke={PALETTE.chalk} strokeWidth={0.22} />
        <circle r={2.2} fill="none" stroke={PALETTE.volt} strokeWidth={0.18} strokeDasharray="0.5 0.5" className="animate-dash-map" />
        <circle r={0.7} fill={PALETTE.volt} />
        {showLabels && (
          <text y={4.6} textAnchor="middle" fontSize={0.9} fill={PALETTE.chalk} style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.18em" }}>
            CENTRAL PLAZA
          </text>
        )}
      </g>

      {/* venues */}
      {festival.venues.map((v) => {
        const meta = VENUE_TYPE_META[v.type];
        const sel = selectedVenueId === v.id;
        const hov = hover === v.id;
        const rot = (-facingHub(festival, v.position) * 180) / Math.PI;
        const evs = eventsForVenue(festival, v.id);
        return (
          <g
            key={v.id}
            transform={`translate(${v.position.x} ${v.position.z})`}
            style={{ cursor: interactive ? "pointer" : "inherit" }}
            onPointerEnter={() => interactive && setHover(v.id)}
            onPointerLeave={() => setHover(null)}
            onClick={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              click(v.id);
            }}
            role={interactive ? "button" : undefined}
            aria-label={interactive ? `${v.name}, capacity ${v.capacity}` : undefined}
            tabIndex={interactive ? 0 : undefined}
            onKeyDown={(e) => {
              if (interactive && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onSelectVenue?.(v.id);
              }
            }}
          >
            {v.status === "closed" && <circle r={7.1} fill="none" stroke={PALETTE.signal} strokeWidth={0.65} strokeDasharray="0.7 0.5" />}
            {(sel || hov) && (
              <circle r={6.4} fill="none" stroke={PALETTE.volt} strokeWidth={0.28} strokeDasharray="0.9 0.6" className="animate-dash-map" />
            )}
            {sel && <circle r={5.6} fill={meta.color} opacity={0.14} />}
            <g transform={`rotate(${rot}) scale(${hov ? 1.06 : 1})`} style={{ transition: "transform .2s" }}>
              <VenueShape venue={v} />
            </g>

            {showLabels && (() => {
              const offset = VENUE_LABEL_OFFSETS[v.id] ?? { x: 0, y: 7 };
              const labelWidth = Math.max(9.4, Math.min(12.2, 4.2 + v.name.length * 0.34));
              const labelX = offset.x - labelWidth / 2;
              const labelY = offset.y;
              return (
                <g>
                  <path d={`M0 0 L${offset.x} ${labelY + 1.2}`} fill="none" stroke={PALETTE.chalk} strokeWidth={0.12} strokeDasharray="0.35 0.3" opacity={0.8} />
                  <g transform={`translate(${offset.x} ${labelY})`}>
                    <rect x={-labelWidth / 2} y={0} width={labelWidth} height={2.8} fill={v.status === "closed" ? PALETTE.signal : sel ? PALETTE.volt : PALETTE.chalk} stroke={PALETTE.ink} strokeWidth={0.12} />
                    <rect x={-labelWidth / 2} y={0} width={1.7} height={2.8} fill={meta.color} />
                    <text x={-labelWidth / 2 + 0.85} y={1.8} fontSize={1.0} textAnchor="middle" fill={meta.onColor} style={{ fontFamily: "var(--font-display)" }}>{v.code}</text>
                    <text x={-labelWidth / 2 + 2.05} y={1.15} fontSize={0.88} fill={PALETTE.ink} style={{ fontFamily: "var(--font-display)", textTransform: "uppercase", letterSpacing: "0.01em" }}>{v.name}</text>
                    <text x={-labelWidth / 2 + 2.05} y={2.2} fontSize={0.56} fill={PALETTE.ink} opacity={0.75} style={{ fontFamily: "var(--font-mono)" }}>{v.status === "closed" ? "CLOSED · INCIDENT" : `CAP ${v.capacity.toLocaleString("en-GB")}`}</text>
                  </g>
                </g>
              );
            })()}

            {/* event markers */}
            {evs.map((e, i) => {
              const x = (i - (evs.length - 1) / 2) * 1.5;
              const on = activeDay == null || e.day === activeDay;
              const hl = selectedEventId === e.id;
              return (
                <g
                  key={e.id}
                  transform={`translate(${x} -5.4) scale(${hl ? 1.5 : on ? 1 : 0.6})`}
                  opacity={on && v.status !== "closed" ? 1 : 0.35}
                  style={{ cursor: interactive ? "pointer" : "inherit", transition: "transform .2s" }}
                  onClick={(ev) => {
                    if (!interactive) return;
                    ev.stopPropagation();
                    click(v.id, e.id);
                  }}
                >
                  <title>{`${e.title} · ${e.start.slice(11, 16)}`}</title>
                  <path d="M0 -0.8 L0.6 0 L0 0.8 L-0.6 0 Z" fill={DAY_COLORS[e.day]} stroke={PALETTE.ink} strokeWidth={0.12} />
                  <line x1={0} y1={0.8} x2={0} y2={1.6} stroke={DAY_COLORS[e.day]} strokeWidth={0.12} />
                </g>
              );
            })}
          </g>
        );
      })}

      {/* compass */}
      <g transform="translate(22.6 -18)">
        <circle r={1.8} fill={PALETTE.ink} stroke={PALETTE.chalk} strokeWidth={0.15} />
        <path d="M0 -1.3 L0.5 0.3 L0 0 L-0.5 0.3 Z" fill={PALETTE.signal} />
        <text y={3.4} textAnchor="middle" fontSize={0.8} fill={PALETTE.chalk} style={{ fontFamily: "var(--font-mono)" }}>N</text>
      </g>
    </svg>
  );
}

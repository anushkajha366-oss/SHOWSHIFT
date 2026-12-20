import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { AppFrame } from "@/components/layout/AppFrame";
import { Legend } from "@/components/festival/Legend";
import { SiteMap } from "@/components/festival/SiteMap";
import { VenuePanel } from "@/components/festival/VenuePanel";
import type { ViewApi } from "@/components/festival/viewApi";
import { Minus, Plus, Reset } from "@/components/ui/Icons";
import { StatusDot } from "@/components/ui/Primitives";
import { useWebGLSupport } from "@/hooks/useWebGL";
import { useFestival } from "@/state/FestivalContext";
import { formatDateShort } from "@/lib/time";
import { cn } from "@/utils/cn";

const FestivalScene = lazy(() => import("@/components/festival/scene/FestivalScene"));

type Mode = "3d" | "2d";

function SceneLoading({ venueCount, pathCount, eventCount }: { venueCount: number; pathCount: number; eventCount: number }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-ink">
      <div className="text-center">
        <div className="font-display text-6xl text-volt animate-blink">LOADING SITE</div>
        <div className="label-mono mt-2 text-chalk/60">BUILDING {venueCount} VENUES · {pathCount} PATHS · {eventCount} EVENTS</div>
      </div>
    </div>
  );
}

export default function FestivalPage() {
  const { festival, selectedVenueId, selectedEventId, activeDay, selectVenue, selectEvent, setActiveDay } = useFestival();
  const webgl = useWebGLSupport();
  const [mode, setMode] = useState<Mode>(webgl ? "3d" : "2d");
  const [sceneFailed, setSceneFailed] = useState(false);
  const [sceneAttempt, setSceneAttempt] = useState(0);
  const api3d = useRef<ViewApi>(null);
  const api2d = useRef<ViewApi>(null);

  const effectiveMode: Mode = webgl && !sceneFailed ? mode : "2d";
  const api = effectiveMode === "3d" ? api3d : api2d;
  const venue = festival.venues.find((v) => v.id === selectedVenueId) ?? null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && selectVenue(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectVenue]);

  return (
    <AppFrame>
      <div className="page-in flex h-[calc(100dvh-3.5rem)] flex-col lg:h-[100dvh]">
        {/* header strip */}
        <div className="flex flex-wrap items-stretch border-b-[3px] border-chalk bg-ink">
          <div className="flex items-center gap-4 px-4 py-2.5 sm:px-6">
            <span className="label-mono border-2 border-volt px-1.5 py-0.5 text-volt">02</span>
            <div>
              <h1 className="font-display text-3xl leading-none tracking-wide sm:text-4xl">Festival site</h1>
              <div className="label-mono mt-1 flex items-center gap-2 text-[0.62rem] text-chalk/60">
                <StatusDot className="mr-1" />
                {festival.name} {festival.edition} · {festival.location} · {formatDateShort(festival.days[0].date)}–
                {formatDateShort(festival.days[festival.days.length - 1].date)}
              </div>
            </div>
          </div>

          <div className="ml-auto flex items-stretch border-l-[3px] border-chalk">
            <div className="flex" role="tablist" aria-label="View mode">
              {(["3d", "2d"] as const).map((m) => {
                const disabled = m === "3d" && !webgl;
                return (
                  <button
                    key={m}
                    role="tab"
                    aria-selected={effectiveMode === m}
                    disabled={disabled}
                    onClick={() => {
                      if (m === "3d" && sceneFailed) {
                        setSceneFailed(false);
                        setSceneAttempt((attempt) => attempt + 1);
                      }
                      setMode(m);
                    }}
                    className={cn(
                      "font-display px-4 text-2xl tracking-wide transition-colors sm:px-6",
                      effectiveMode === m ? "bg-volt text-ink" : "hover:bg-chalk hover:text-ink",
                      disabled && "cursor-not-allowed opacity-30 hover:bg-transparent hover:text-chalk",
                    )}
                  >
                    {m === "3d" ? "3D WORLD" : "2D PLAN"}
                  </button>
                );
              })}
            </div>
            <div className="flex border-l-[3px] border-chalk">
              <CtlButton label="Zoom in" onClick={() => api.current?.zoomIn()}><Plus className="h-4 w-4" /></CtlButton>
              <CtlButton label="Zoom out" onClick={() => api.current?.zoomOut()}><Minus className="h-4 w-4" /></CtlButton>
              <CtlButton label="Reset view" onClick={() => api.current?.reset()}><Reset className="h-4 w-4" /></CtlButton>
            </div>
          </div>
        </div>

        {/* viewport */}
        <div className="relative min-h-0 flex-1 overflow-hidden bg-ink">
          {effectiveMode === "3d" ? (
            <Suspense fallback={<SceneLoading venueCount={festival.venues.length} pathCount={festival.site.paths.length} eventCount={festival.events.length} />}>
              <FestivalScene
                key={sceneAttempt}
                className="absolute inset-0"
                festival={festival}
                selectedVenueId={selectedVenueId}
                selectedEventId={selectedEventId}
                activeDay={activeDay}
                onSelectVenue={(id, eventId) => selectVenue(id, eventId)}
                apiRef={api3d}
                onFail={() => setSceneFailed(true)}
              />
            </Suspense>
          ) : (
            <div className="absolute inset-0">
              <SiteMap
                festival={festival}
                className="h-full w-full"
                selectedVenueId={selectedVenueId}
                selectedEventId={selectedEventId}
                activeDay={activeDay}
                onSelectVenue={(id, eventId) => selectVenue(id, eventId)}
                apiRef={api2d}
              />
            </div>
          )}

          {(!webgl || sceneFailed) && (
            <div className="absolute left-1/2 top-3 z-20 -translate-x-1/2 border-[3px] border-ink bg-signal px-3 py-1.5 text-ink">
              <span className="label-mono">
                {sceneFailed ? "3D CONTEXT LOST · SELECT 3D WORLD TO RETRY" : "WEBGL UNAVAILABLE"} — SHOWING 2D SITE PLAN
              </span>
            </div>
          )}

          {/* scanline vignette */}
          <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_120px_rgba(23,23,29,0.9)]" />

          {/* legend */}
          <Legend
            festival={festival}
            activeDay={activeDay}
            onDay={setActiveDay}
            selectedVenueId={selectedVenueId}
            onSelectVenue={(id) => selectVenue(id)}
            className={cn("absolute left-3 top-3 z-10 w-[min(17rem,calc(100%-1.5rem))]", venue && "hidden lg:block")}
          />

          {/* control hint */}
          <div className="label-mono pointer-events-none absolute bottom-3 left-3 z-10 hidden max-w-sm bg-ink/90 px-2.5 py-1.5 text-[0.62rem] text-chalk/80 sm:block">
            {effectiveMode === "3d"
              ? "DRAG ▸ ROTATE   ·   SCROLL / PINCH ▸ ZOOM   ·   RIGHT-DRAG / 2-FINGER ▸ PAN   ·   CLICK ▸ VENUE"
              : "DRAG ▸ PAN   ·   SCROLL ▸ ZOOM   ·   CLICK ▸ VENUE"}
          </div>

          {/* venue panel */}
          {venue && (
            <VenuePanel
              key={venue.id}
              festival={festival}
              venue={venue}
              selectedEventId={selectedEventId}
              activeDay={activeDay}
              onSelectEvent={selectEvent}
              onClose={() => selectVenue(null)}
              className="reveal absolute inset-x-2 bottom-2 z-20 max-h-[66%] shadow-[8px_8px_0_0_rgba(23,23,29,0.9)] lg:inset-x-auto lg:bottom-3 lg:right-3 lg:top-3 lg:max-h-none lg:w-[430px]"
            />
          )}

          {!venue && (
            <div className="pointer-events-none absolute bottom-3 right-3 z-10 hidden max-w-[16rem] border-[3px] border-chalk bg-ink/90 p-3 lg:block">
              <div className="font-display text-xl leading-none text-volt">SELECT A VENUE</div>
              <p className="mt-1 text-xs text-chalk/70">
                Click a venue, its label or a marker to open capacity, schedule and availability.
              </p>
            </div>
          )}
        </div>
      </div>
    </AppFrame>
  );
}

function CtlButton({ children, onClick, label }: { children: React.ReactNode; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid w-11 place-items-center border-r-[3px] border-chalk transition-colors last:border-r-0 hover:bg-chalk hover:text-ink sm:w-14"
    >
      {children}
    </button>
  );
}

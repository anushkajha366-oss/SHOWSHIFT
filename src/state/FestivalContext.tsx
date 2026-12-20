import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import type { EventId, Festival, FestivalIncident, IncidentReason, IncidentSeverity, VenueId } from "@/types/festival";
import { FESTIVAL } from "@/data/festival";

export interface CreateIncidentInput {
  title: string;
  reason: IncidentReason;
  severity: IncidentSeverity;
  affectedVenueIds: VenueId[];
  notes: string;
}

export interface FestivalState {
  festival: Festival;
  incidents: FestivalIncident[];
  selectedVenueId: VenueId | null;
  selectedEventId: EventId | null;
  activeDay: number | null;
}

export type FestivalAction =
  | { type: "venue/select"; venueId: VenueId | null; eventId?: EventId | null }
  | { type: "event/select"; eventId: EventId | null }
  | { type: "day/set"; day: number | null }
  | { type: "incident/create"; incident: FestivalIncident }
  | { type: "incident/resolve"; incidentId: string; resolvedAt: string }
  | { type: "incidents/restore"; incidents: FestivalIncident[] };

function withVenueStatuses(incidents: FestivalIncident[]): Festival {
  const closed = new Set(incidents.filter((i) => i.status === "active").flatMap((i) => i.affectedVenueIds));
  return {
    ...FESTIVAL,
    venues: FESTIVAL.venues.map((venue) => ({ ...venue, status: closed.has(venue.id) ? "closed" : "operational" })),
  };
}

function reducer(state: FestivalState, action: FestivalAction): FestivalState {
  switch (action.type) {
    case "venue/select":
      return { ...state, selectedVenueId: action.venueId, selectedEventId: action.eventId ?? null };
    case "event/select":
      return { ...state, selectedEventId: action.eventId };
    case "day/set":
      return { ...state, activeDay: action.day };
    case "incident/create": {
      const incidents = [action.incident, ...state.incidents];
      return { ...state, incidents, festival: withVenueStatuses(incidents) };
    }
    case "incident/resolve": {
      const incidents = state.incidents.map((incident) =>
        incident.id === action.incidentId && incident.status === "active"
          ? { ...incident, status: "resolved" as const, resolvedAt: action.resolvedAt }
          : incident,
      );
      return { ...state, incidents, festival: withVenueStatuses(incidents) };
    }
    case "incidents/restore":
      return { ...state, incidents: action.incidents, festival: withVenueStatuses(action.incidents) };
    default:
      return state;
  }
}

function createInitialState(): FestivalState {
  let incidents: FestivalIncident[] = [];
  try {
    const stored = localStorage.getItem("showshift:incidents:v1");
    if (stored) incidents = JSON.parse(stored) as FestivalIncident[];
  } catch {
    incidents = [];
  }
  return {
    festival: withVenueStatuses(incidents),
    incidents,
    selectedVenueId: null,
    selectedEventId: null,
    activeDay: null,
  };
}

interface FestivalContextValue extends FestivalState {
  selectVenue: (id: VenueId | null, eventId?: EventId | null) => void;
  selectEvent: (id: EventId | null) => void;
  setActiveDay: (day: number | null) => void;
  createIncident: (input: CreateIncidentInput) => void;
  resolveIncident: (id: string) => void;
}

const Ctx = createContext<FestivalContextValue | null>(null);

export function FestivalProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);

  useEffect(() => {
    try {
      localStorage.setItem("showshift:incidents:v1", JSON.stringify(state.incidents));
    } catch (error) {
      console.warn("[SHOWSHIFT] Could not persist incidents:", error);
    }
  }, [state.incidents]);

  const value = useMemo<FestivalContextValue>(
    () => ({
      ...state,
      selectVenue: (venueId, eventId) => dispatch({ type: "venue/select", venueId, eventId }),
      selectEvent: (eventId) => dispatch({ type: "event/select", eventId }),
      setActiveDay: (day) => dispatch({ type: "day/set", day }),
      createIncident: (input) => dispatch({
        type: "incident/create",
        incident: {
          ...input,
          id: `inc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
          reportedAt: new Date().toISOString(),
          status: "active",
        },
      }),
      resolveIncident: (id) => dispatch({ type: "incident/resolve", incidentId: id, resolvedAt: new Date().toISOString() }),
    }),
    [state],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFestival(): FestivalContextValue {
  const value = useContext(Ctx);
  if (!value) throw new Error("useFestival must be used inside <FestivalProvider>");
  return value;
}

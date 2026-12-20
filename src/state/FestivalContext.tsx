import { createContext, useContext, useMemo, useReducer, type ReactNode } from "react";
import type { EventId, Festival, VenueId } from "@/types/festival";
import { FESTIVAL } from "@/data/festival";

/**
 * Application state. Festival data is immutable in Part 1; UI selection state lives alongside it.
 * Later phases add incident / recovery slices to this reducer rather than introducing new stores.
 */
export interface FestivalState {
  festival: Festival;
  selectedVenueId: VenueId | null;
  selectedEventId: EventId | null;
  /** null = all days */
  activeDay: number | null;
}

export type FestivalAction =
  | { type: "venue/select"; venueId: VenueId | null; eventId?: EventId | null }
  | { type: "event/select"; eventId: EventId | null }
  | { type: "day/set"; day: number | null };

function reducer(state: FestivalState, action: FestivalAction): FestivalState {
  switch (action.type) {
    case "venue/select":
      return { ...state, selectedVenueId: action.venueId, selectedEventId: action.eventId ?? null };
    case "event/select":
      return { ...state, selectedEventId: action.eventId };
    case "day/set":
      return { ...state, activeDay: action.day };
    default:
      return state;
  }
}

interface FestivalContextValue extends FestivalState {
  selectVenue: (id: VenueId | null, eventId?: EventId | null) => void;
  selectEvent: (id: EventId | null) => void;
  setActiveDay: (day: number | null) => void;
}

const Ctx = createContext<FestivalContextValue | null>(null);

export function FestivalProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    festival: FESTIVAL,
    selectedVenueId: null,
    selectedEventId: null,
    activeDay: null,
  });

  const value = useMemo<FestivalContextValue>(
    () => ({
      ...state,
      selectVenue: (venueId, eventId) => dispatch({ type: "venue/select", venueId, eventId }),
      selectEvent: (eventId) => dispatch({ type: "event/select", eventId }),
      setActiveDay: (day) => dispatch({ type: "day/set", day }),
    }),
    [state],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFestival(): FestivalContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useFestival must be used inside <FestivalProvider>");
  return v;
}

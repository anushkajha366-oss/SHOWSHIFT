import type { Festival, FestivalDay } from "@/types/festival";
import { weekdayOf } from "@/lib/time";
import { ARTISTS } from "./artists";
import { DAY_DATES, EVENTS } from "./events";
import { RESOURCES } from "./resources";
import { SITE } from "./site";
import { STAFF } from "./staff";
import { VENUES } from "./venues";
import { VOLUNTEERS } from "./volunteers";

const DAYS: FestivalDay[] = DAY_DATES.map((date, index) => ({
  index,
  date,
  label: `DAY ${index + 1}`,
  weekday: weekdayOf(date),
}));

/**
 * The single source of truth for the whole application.
 * Future phases extend this object (incidents, revisions, recovery plans) — they do not replace it.
 */
export const FESTIVAL: Festival = {
  id: "fest-halflife-2026",
  name: "HALFLIFE",
  edition: "2026",
  tagline: "Three days. Ten venues. One grid.",
  location: "Brightwater Docklands",
  days: DAYS,
  referenceTime: "2026-06-12T15:10:00",
  gatesOpenMin: 13 * 60,
  venues: VENUES,
  events: EVENTS,
  artists: ARTISTS,
  staff: STAFF,
  volunteers: VOLUNTEERS,
  resources: RESOURCES,
  site: SITE,
};

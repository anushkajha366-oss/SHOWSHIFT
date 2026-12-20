import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Festival } from "@/types/festival";
import { formatCountdown, getUpcomingEvents } from "@/lib/selectors";
import { DAY_COLORS } from "@/lib/theme";
import { cn } from "@/utils/cn";
import { EventRow } from "@/components/festival/EventRow";
import { useFestival } from "@/state/FestivalContext";

const PAGE = 7;

/** Upcoming events after the festival clock, filterable by day. Selecting a row opens it on the site view. */
export function ScheduleList({ festival }: { festival: Festival }) {
  const [day, setDay] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();
  const { selectVenue } = useFestival();

  const all = useMemo(() => getUpcomingEvents(festival, { day }), [festival, day]);
  const list = expanded ? all : all.slice(0, PAGE);

  return (
    <div className="border-[3px] border-chalk bg-ink">
      <div className="flex flex-wrap items-stretch border-b-[3px] border-chalk">
        <button
          onClick={() => setDay(null)}
          className={cn(
            "font-display px-4 py-2 text-xl tracking-wide transition-colors",
            day === null ? "bg-chalk text-ink" : "hover:bg-chalk/15",
          )}
        >
          NEXT UP
        </button>
        {festival.days.map((d) => (
          <button
            key={d.index}
            onClick={() => setDay(d.index)}
            className={cn(
              "label-mono flex items-center gap-2 border-l-[3px] border-chalk px-4 transition-colors",
              day === d.index ? "text-ink" : "hover:bg-chalk/15",
            )}
            style={day === d.index ? { background: DAY_COLORS[d.index] } : undefined}
          >
            <i className="inline-block h-2 w-2" style={{ background: DAY_COLORS[d.index] }} />
            {d.label} {d.weekday}
          </button>
        ))}
        <div className="label-mono ml-auto hidden items-center px-4 text-[0.62rem] text-chalk/60 sm:flex">
          {all.length} UPCOMING
        </div>
      </div>
      <div>
        {list.map((e) => (
          <EventRow
            key={e.id}
            festival={festival}
            event={e}
            showDay
            countdown={formatCountdown(festival, e)}
            onClick={() => {
              selectVenue(e.venueId, e.id);
              navigate("/festival");
            }}
          />
        ))}
      </div>
      {all.length > PAGE && (
        <button
          onClick={() => setExpanded((x) => !x)}
          className="label-mono w-full border-t-[3px] border-chalk bg-chalk/5 px-4 py-3 text-left transition-colors hover:bg-volt hover:text-ink"
        >
          {expanded ? "▲ SHOW LESS" : `▼ SHOW ALL ${all.length} EVENTS`}
        </button>
      )}
    </div>
  );
}

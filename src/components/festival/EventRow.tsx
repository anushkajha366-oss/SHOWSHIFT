import type { Festival, FestivalEvent } from "@/types/festival";
import { getIndex } from "@/lib/selectors";
import { formatDuration, formatTime } from "@/lib/time";
import { DAY_COLORS, VENUE_TYPE_META } from "@/lib/theme";
import { cn } from "@/utils/cn";
import { VenueGlyph } from "@/components/ui/Icons";

export function EventRow({
  festival,
  event,
  showVenue = true,
  showDay = false,
  countdown,
  active,
  onClick,
}: {
  festival: Festival;
  event: FestivalEvent;
  showVenue?: boolean;
  showDay?: boolean;
  countdown?: string;
  active?: boolean;
  onClick?: () => void;
}) {
  const idx = getIndex(festival);
  const venue = idx.venues.get(event.venueId)!;
  const artist = idx.artists.get(event.artistId)!;
  const meta = VENUE_TYPE_META[venue.type];
  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      onClick={onClick}
      className={cn(
        "group grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-4 border-b-2 border-chalk/15 px-3 py-3 text-left transition-colors",
        onClick && "cursor-pointer hover:bg-chalk/10",
        active && "bg-chalk/10 shadow-[inset_4px_0_0_0_var(--row-accent)]",
      )}
      style={{ ["--row-accent" as string]: meta.color }}
    >
      <div className="w-[3.6rem]">
        <div className="font-display text-2xl leading-none tracking-wide">{formatTime(event.start)}</div>
        <div className="label-mono mt-1 text-[0.6rem] text-chalk/55">
          {showDay ? festival.days[event.day].label : `→ ${formatTime(event.end)}`}
        </div>
      </div>
      <div className="min-w-0">
        <div className="truncate font-bold leading-tight">{event.title}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-chalk/70">
          <span className="truncate">{artist.name}</span>
          <span className="label-mono text-[0.6rem] text-chalk/45">{artist.genre}</span>
        </div>
        {showVenue && (
          <div className="mt-1.5 inline-flex items-center gap-1.5 px-1.5 py-0.5 label-mono text-[0.6rem]" style={{ background: meta.color, color: meta.onColor }}>
            <VenueGlyph type={venue.type} className="h-3 w-3" />
            {venue.name}
          </div>
        )}
      </div>
      <div className="text-right">
        {countdown && <div className="label-mono text-volt">{countdown}</div>}
        <div className="label-mono mt-1 text-[0.6rem] text-chalk/55">{formatDuration(event.durationMinutes)}</div>
        <div className="mt-1 ml-auto h-1.5 w-6" style={{ background: DAY_COLORS[event.day] }} />
      </div>
    </Tag>
  );
}

import { useMemo } from "react";
import type { Festival } from "@/types/festival";
import { SiteMap } from "@/components/festival/SiteMap";
import { getFestivalStats } from "@/lib/selectors";
import { formatNumber } from "@/lib/time";

/** Stacked hard shadows turn the flat map into an extruded slab once it's tilted. */
const SLAB = Array.from({ length: 16 }, (_, i) => `${i + 1}px ${i + 1}px 0 #494BFF`).join(",");

export function RotatingBadge({ className }: { className?: string }) {
  return (
    <div className={className} aria-hidden>
      <div className="relative h-full w-full">
        <svg viewBox="0 0 200 200" className="absolute inset-0 animate-spin-slow">
          <defs>
            <path id="badge-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
          </defs>
          <circle cx="100" cy="100" r="98" fill="#FF78B8" stroke="#17171D" strokeWidth="3" />
          <text fontSize="15.5" fill="#17171D" style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>
            <textPath href="#badge-circle" textLength="486" lengthAdjust="spacing">
              VENUE CLOSED ✕ REROUTE ✕ RECOVER ✕ REBUILD ✕
            </textPath>
          </text>
        </svg>
        <div className="absolute inset-[27%] grid place-items-center rounded-full border-[3px] border-ink bg-ink font-display text-5xl text-volt">
          ✕
        </div>
      </div>
    </div>
  );
}

export function HeroMap({ festival }: { festival: Festival }) {
  const stats = useMemo(() => getFestivalStats(festival), [festival]);
  return (
    <div className="relative mx-auto w-full max-w-[640px]">
      <div className="[perspective:1600px]">
        <div className="animate-float">
          <div
            className="relative mx-auto aspect-[56/48] w-[92%] border-[3px] border-chalk bg-ink [transform:rotateX(56deg)_rotateZ(-30deg)]"
            style={{ boxShadow: SLAB }}
          >
            <SiteMap festival={festival} interactive={false} className="absolute inset-0 h-full w-full" />
            <div className="scanlines pointer-events-none absolute inset-0" />
          </div>
        </div>
      </div>

      {/* floating readouts — computed from the dataset */}
      <div className="reveal absolute -left-1 top-[8%] -rotate-6 border-[3px] border-ink bg-volt px-3 py-2 text-ink shadow-[5px_5px_0_0_#17171D] sm:left-[2%]" style={{ animationDelay: "700ms" }}>
        <div className="font-display text-5xl leading-none">{stats.venues}</div>
        <div className="label-mono text-[0.6rem]">VENUES</div>
      </div>
      <div className="reveal absolute right-0 top-[30%] rotate-3 border-[3px] border-ink bg-chalk px-3 py-2 text-ink shadow-[5px_5px_0_0_#FF513D] sm:right-[1%]" style={{ animationDelay: "850ms" }}>
        <div className="font-display text-5xl leading-none">{stats.events}</div>
        <div className="label-mono text-[0.6rem]">SCHEDULED SETS</div>
      </div>
      <div className="reveal absolute bottom-[8%] left-[6%] -rotate-2 border-[3px] border-ink bg-rose px-3 py-2 text-ink shadow-[5px_5px_0_0_#17171D]" style={{ animationDelay: "1000ms" }}>
        <div className="font-display text-4xl leading-none">{formatNumber(stats.totalCapacity)}</div>
        <div className="label-mono text-[0.6rem]">SITE CAPACITY</div>
      </div>
    </div>
  );
}

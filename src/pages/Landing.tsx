import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wordmark } from "@/components/brand/Wordmark";
import { HeroMap, RotatingBadge } from "@/components/landing/HeroArt";
import { PreviewViewport } from "@/components/landing/PreviewViewport";
import { LinkButton } from "@/components/ui/Button";
import { ArrowRight, VenueGlyph } from "@/components/ui/Icons";
import { Marquee } from "@/components/ui/Marquee";
import { SectionTag } from "@/components/ui/Primitives";
import { NAV_ITEMS } from "@/components/layout/nav";
import { eventsForVenue, getFestivalStats } from "@/lib/selectors";
import { formatDateShort, formatNumber } from "@/lib/time";
import { VENUE_TYPE_META } from "@/lib/theme";
import { useFestival } from "@/state/FestivalContext";

export default function LandingPage() {
  const { festival, selectVenue } = useFestival();
  const navigate = useNavigate();
  const stats = useMemo(() => getFestivalStats(festival), [festival]);
  const range = `${formatDateShort(festival.days[0].date)}–${formatDateShort(festival.days[festival.days.length - 1].date)}`;

  return (
    <div className="page-in relative overflow-x-clip bg-ink text-chalk">
      {/* ═════════════════ HERO ═════════════════ */}
      <section className="grain relative isolate overflow-hidden">
        <div className="grid-bg absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(ellipse_at_60%_40%,black_20%,transparent_75%)]" aria-hidden />
        {/* stage beams */}
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[90%] overflow-hidden mix-blend-screen" aria-hidden>
          <div
            className="absolute left-[18%] top-[-6%] h-[130%] w-[46%] origin-top opacity-35 [animation:beam-sway_9s_ease-in-out_infinite]"
            style={{ background: "linear-gradient(180deg,#FF78B8 0%,transparent 80%)", clipPath: "polygon(46% 0,54% 0,100% 100%,0 100%)" }}
          />
          <div
            className="absolute left-[44%] top-[-6%] h-[130%] w-[40%] origin-top opacity-30 [animation:beam-sway-rev_11s_ease-in-out_infinite]"
            style={{ background: "linear-gradient(180deg,#494BFF 0%,transparent 80%)", clipPath: "polygon(46% 0,54% 0,100% 100%,0 100%)" }}
          />
          <div
            className="absolute left-[62%] top-[-6%] h-[120%] w-[34%] origin-top opacity-25 [animation:beam-sway_13s_ease-in-out_infinite]"
            style={{ background: "linear-gradient(180deg,#E6FF50 0%,transparent 75%)", clipPath: "polygon(46% 0,54% 0,100% 100%,0 100%)" }}
          />
        </div>

        {/* nav */}
        <header className="relative z-30 flex items-center justify-between gap-4 px-4 py-4 sm:px-8 lg:px-10">
          <Link to="/" aria-label="SHOWSHIFT home">
            <Wordmark className="text-4xl sm:text-5xl" />
          </Link>
          <nav className="flex items-center gap-1.5 sm:gap-2" aria-label="Primary">
            {NAV_ITEMS.filter((n) => n.to !== "/").map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="label-mono flex items-center gap-2 border-2 border-chalk px-2.5 py-2 transition-colors hover:bg-chalk hover:text-ink sm:px-3.5"
              >
                <span className="text-volt">{n.code}</span>
                {n.label}
              </Link>
            ))}
          </nav>
        </header>

        <div className="relative mx-auto grid max-w-[1600px] gap-6 px-4 pb-16 pt-6 sm:px-8 lg:grid-cols-12 lg:gap-4 lg:px-10 lg:pb-24 lg:pt-10">
          <div className="lg:col-span-7">
            <div className="label-mono reveal flex flex-wrap items-center gap-x-3 gap-y-1 text-chalk/80">
              <span className="bg-signal px-1.5 py-0.5 text-ink">FESTIVAL CRISIS MANAGEMENT</span>
              <span>PART 01 · FOUNDATION</span>
              <span className="hidden sm:inline">/ {festival.name} {festival.edition} · {range}</span>
            </div>

            <h1 className="mt-5 font-display text-[clamp(3.6rem,10vw,11rem)] leading-[0.84] tracking-tight whitespace-nowrap">
              <span className="reveal block" style={{ animationDelay: "80ms" }}>WHEN PLANS</span>
              <span className="reveal block" style={{ animationDelay: "180ms" }}>
                <span className="glitch text-signal" data-text="BREAK.">BREAK.</span>
              </span>
              <span className="reveal mt-2 block" style={{ animationDelay: "300ms" }}>
                <span className="inline-block -rotate-1 bg-volt px-[0.12em] pb-[0.04em] text-ink shadow-[0.06em_0.06em_0_0_#FF78B8]">
                  WE REBUILD.
                </span>
              </span>
            </h1>

            <div className="reveal mt-9 grid max-w-2xl gap-6" style={{ animationDelay: "480ms" }}>
              <p className="text-lg leading-snug text-chalk/90 sm:text-xl">
                <strong className="font-bold text-chalk">SHOWSHIFT</strong> is the festival-operations platform for the
                moment everything goes wrong. When a venue closes unexpectedly — a storm, a structural fault, a safety
                call — organisers see the whole festival in one place and rebuild around it.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <LinkButton to="/command" variant="volt" size="lg">
                  Enter Command Centre
                </LinkButton>
                <LinkButton to="/festival" variant="outline" size="lg" className="sm:min-w-[19rem]">
                  Explore the Festival
                </LinkButton>
              </div>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <RotatingBadge className="absolute -top-4 right-0 z-20 h-28 w-28 sm:h-36 sm:w-36 lg:-top-10 lg:right-2" />
            <div className="pt-16 sm:pt-6 lg:pt-14">
              <HeroMap festival={festival} />
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════════ TICKER ═════════════════ */}
      <div className="relative z-10 -my-1 rotate-[-1.2deg] scale-[1.03]">
        <Marquee className="border-y-[3px] border-ink bg-signal py-2 text-ink">
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i} className="mx-4 flex items-center gap-4 font-display text-4xl sm:text-5xl">
              WHEN PLANS BREAK <span className="text-chalk">✕</span> WE REBUILD <span className="text-chalk">✦</span>
            </span>
          ))}
        </Marquee>
        <Marquee reverse className="border-b-[3px] border-ink bg-volt py-1.5 text-ink">
          {festival.venues.map((v) => (
            <span key={v.id} className="mx-5 flex items-center gap-3 font-display text-2xl">
              <VenueGlyph type={v.type} className="h-5 w-5" />
              {v.name}
              <span className="label-mono text-[0.65rem]">{formatNumber(v.capacity)}</span>
              <span>▸</span>
            </span>
          ))}
        </Marquee>
      </div>

      {/* ═════════════════ PURPOSE ═════════════════ */}
      <section className="grid-bg-chalk relative bg-chalk px-4 pb-20 pt-24 text-ink sm:px-8 lg:px-10 lg:pb-28 lg:pt-32">
        <div className="mx-auto max-w-[1600px]">
          <SectionTag index="01">What SHOWSHIFT is for</SectionTag>
          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <h2 className="font-display text-[clamp(3.4rem,9vw,8.5rem)] leading-[0.86] lg:col-span-8">
              One venue goes dark.
              <br />
              <span className="outline-text-ink">Everything else</span>
              <br />
              keeps moving.
            </h2>
            <p className="text-lg leading-snug lg:col-span-4 lg:pt-4 lg:text-xl">
              A festival is a machine with a hundred moving parts: artists on tight changeovers, crews on shared
              shifts, kit that can only be in one place, and crowds with tickets for a specific stage. SHOWSHIFT is
              built to hold all of it in one picture — so when a venue is lost, nothing about the rest of the
              festival is a guess.
            </p>
          </div>

          <div className="mt-16 grid gap-0 border-[3px] border-ink md:grid-cols-3">
            {[
              {
                n: "01",
                t: "A venue closes.",
                d: "Weather. A structural fault. A safety call forty minutes before doors. A stage disappears from the plan.",
                bg: "bg-chalk",
              },
              {
                n: "02",
                t: "Everything is linked.",
                d: "Every set depends on a venue, an artist, a crew and a rider of equipment — and every one of those is shared.",
                bg: "bg-rose",
              },
              {
                n: "03",
                t: "SHOWSHIFT rebuilds.",
                d: "One command centre that sees the whole site, so the plan can be rebuilt as fast as it broke.",
                bg: "bg-volt",
              },
            ].map((c) => (
              <article key={c.n} className={`${c.bg} relative min-h-[18rem] border-ink p-6 md:border-r-[3px] md:last:border-r-0 max-md:border-b-[3px] max-md:last:border-b-0`}>
                <div className="font-display text-[9rem] leading-[0.75] text-ink/90">{c.n}</div>
                <h3 className="mt-6 font-display text-4xl leading-none">{c.t}</h3>
                <p className="mt-3 max-w-xs leading-snug">{c.d}</p>
              </article>
            ))}
          </div>

          {/* what's live */}
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <Sign to="/command" tag="LIVE" title="Command Centre" desc={`${stats.venues} venues · ${stats.events} events · ${stats.artists} artists`} color="#FF513D" />
            <Sign to="/festival" tag="LIVE" title="Festival Site 3D" desc="Rotate · zoom · pan · select venues" color="#494BFF" onColor="#F4EFE6" />
            <div className="flex items-center justify-between gap-4 border-[3px] border-dashed border-ink/60 p-4 opacity-80">
              <div>
                <span className="label-mono bg-ink px-1.5 py-0.5 text-chalk">LOCKED</span>
                <div className="mt-2 font-display text-3xl leading-none">Incidents &amp; recovery</div>
                <div className="label-mono mt-1 text-[0.62rem]">ARRIVES IN LATER PHASES</div>
              </div>
              <span className="font-display text-5xl">✕</span>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════════ FESTIVAL PREVIEW ═════════════════ */}
      <section className="relative bg-ink px-4 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="grid-bg absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)]" aria-hidden />
        <div className="relative mx-auto max-w-[1600px]">
          <SectionTag index="02" className="text-chalk/80">Preview the festival</SectionTag>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-display text-[clamp(3.4rem,9vw,8.5rem)] leading-[0.86]">
              {festival.name} <span className="text-cobalt [-webkit-text-stroke:2px_#F4EFE6]">{festival.edition}</span>
            </h2>
            <div className="max-w-md pb-2">
              <p className="text-lg leading-snug text-chalk/85">
                A fictional docklands festival — {stats.venues} venues, {stats.events} sets, {stats.days} days — modelled
                in full. This is the site every future recovery plan will be built on.
              </p>
            </div>
          </div>

          <div className="mt-10">
            <PreviewViewport festival={festival} />
          </div>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {festival.venues.map((v) => {
              const meta = VENUE_TYPE_META[v.type];
              return (
                <li key={v.id}>
                  <button
                    onClick={() => {
                      selectVenue(v.id);
                      navigate("/festival");
                    }}
                    className="group flex h-full w-full flex-col justify-between border-[3px] border-chalk p-3 text-left transition-all hover:-translate-y-1 hover:shadow-[6px_6px_0_0_var(--c)]"
                    style={{ ["--c" as string]: meta.color }}
                  >
                    <div className="flex items-start justify-between">
                      <span className="grid h-9 w-9 place-items-center" style={{ background: meta.color, color: meta.onColor }}>
                        <VenueGlyph type={v.type} className="h-5 w-5" />
                      </span>
                      <span className="font-display text-3xl leading-none text-chalk/40 group-hover:text-chalk">{v.code}</span>
                    </div>
                    <div className="mt-4">
                      <div className="font-display text-2xl leading-none tracking-wide">{v.name}</div>
                      <div className="label-mono mt-1 text-[0.58rem] text-chalk/60">
                        {meta.label} · {formatNumber(v.capacity)} CAP · {eventsForVenue(festival, v.id).length} SETS
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-10 flex flex-wrap gap-4">
            <LinkButton to="/festival" variant="chalk" size="lg">Explore the Festival</LinkButton>
          </div>
        </div>
      </section>

      {/* ═════════════════ CLOSING ═════════════════ */}
      <section className="grain relative overflow-hidden border-y-[3px] border-ink bg-signal px-4 py-20 text-ink sm:px-8 lg:px-10 lg:py-28">
        <div className="hazard absolute inset-x-0 top-0 h-3" aria-hidden />
        <div className="mx-auto flex max-w-[1600px] flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="font-display text-[clamp(4rem,12vw,11rem)] leading-[0.84]">
            See the whole
            <br />
            festival. <span className="text-chalk">Now.</span>
          </h2>
          <div className="flex shrink-0 flex-col gap-4 sm:w-[24rem]">
            <LinkButton to="/command" variant="ink" size="lg">Enter Command Centre</LinkButton>
            <LinkButton to="/festival" variant="chalk" size="lg">Explore the Festival</LinkButton>
          </div>
        </div>
      </section>

      {/* ═════════════════ FOOTER ═════════════════ */}
      <footer className="bg-ink px-4 py-10 sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-end justify-between gap-6">
          <div>
            <Wordmark className="text-6xl" />
            <div className="label-mono mt-2 text-chalk/60">WHEN PLANS BREAK. WE REBUILD.</div>
          </div>
          <div className="label-mono space-y-1 text-right text-[0.62rem] text-chalk/55">
            <div>PART 01 · FOUNDATION</div>
            <div>{festival.name} {festival.edition} IS A FICTIONAL FESTIVAL</div>
            <div className="flex justify-end gap-4 pt-2 text-chalk">
              {NAV_ITEMS.map((n) => (
                <Link key={n.to} to={n.to} className="underline-offset-4 hover:text-volt hover:underline">
                  {n.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Sign({
  to,
  tag,
  title,
  desc,
  color,
  onColor = "#17171D",
}: {
  to: string;
  tag: string;
  title: string;
  desc: string;
  color: string;
  onColor?: string;
}) {
  return (
    <Link
      to={to}
      className="group flex items-center justify-between gap-4 border-[3px] border-ink p-4 transition-all hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#17171D]"
      style={{ background: color, color: onColor }}
    >
      <div>
        <span className="label-mono bg-ink px-1.5 py-0.5 text-volt">{tag}</span>
        <div className="mt-2 font-display text-3xl leading-none">{title}</div>
        <div className="label-mono mt-1 text-[0.62rem]">{desc}</div>
      </div>
      <ArrowRight className="h-8 w-8 shrink-0 transition-transform group-hover:translate-x-1.5" />
    </Link>
  );
}

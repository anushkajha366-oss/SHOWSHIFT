import { useEffect, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { AppFrame } from "@/components/layout/AppFrame";
import { StatBlock } from "@/components/command/StatBlock";
import { ScheduleList } from "@/components/command/ScheduleList";
import { VenueAvailabilityOverview } from "@/components/command/VenueAvailabilityOverview";
import { ActivityOverview } from "@/components/command/ActivityOverview";
import { ResourceOverview } from "@/components/command/ResourceOverview";
import { IncidentDesk } from "@/components/command/IncidentDesk";
import { RecoveryWorkbench } from "@/components/command/RecoveryWorkbench";
import { LiveRecoveryPanel } from "@/components/command/LiveRecoveryPanel";
import { OfficialScenarioWorkbench } from "@/components/command/OfficialScenarioWorkbench";
import { SiteMap } from "@/components/festival/SiteMap";
import { ArrowUpRight, VenueGlyph } from "@/components/ui/Icons";
import { Marquee } from "@/components/ui/Marquee";
import { SectionTag, StatusDot } from "@/components/ui/Primitives";
import { getFestivalStats, getOperatingStatus, getResourceLines } from "@/lib/selectors";
import { validateFestival } from "@/lib/validation";
import { formatDateShort, formatNumber, weekdayOf } from "@/lib/time";
import { PALETTE, VENUE_TYPE_META } from "@/lib/theme";
import { useFestival } from "@/state/FestivalContext";

export default function CommandPage() {
  const { festival, incidents } = useFestival();
  const location = useLocation();

  useEffect(() => {
    if (new URLSearchParams(location.search).get("focus") !== "incident-desk") return;
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById("incident-desk");
      if (!target) return;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.search]);
  const stats = useMemo(() => getFestivalStats(festival), [festival]);
  const status = useMemo(() => getOperatingStatus(festival), [festival]);
  const integrity = useMemo(() => validateFestival(festival), [festival]);
  const lines = useMemo(() => getResourceLines(festival), [festival]);
  const countries = useMemo(() => new Set(festival.artists.map((a) => a.country)).size, [festival]);
  const headliners = festival.artists.filter((a) => a.tier === "headliner").length;
  const spare = lines.reduce((n, l) => n + l.headroom, 0);
  const refDate = festival.referenceTime.slice(0, 10);
  const range = `${formatDateShort(festival.days[0].date)} – ${formatDateShort(festival.days[festival.days.length - 1].date)}`;

  return (
    <AppFrame>
      <div className="page-in">
        {/* ───────────── MASTHEAD ───────────── */}
        <section className="relative overflow-hidden border-b-[3px] border-chalk">
          <div className="grid-bg absolute inset-0 opacity-60" aria-hidden />
          <div className="relative grid lg:grid-cols-[1fr_minmax(20rem,26rem)]">
            <div className="p-4 sm:p-8 lg:p-10">
              <SectionTag index="01" className="text-chalk/70">
                Command centre · incident response
              </SectionTag>
              <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-2">
                <h1 className="font-display text-[clamp(5.5rem,17vw,15rem)] leading-[0.8] tracking-tight">
                  {festival.name}
                </h1>
                <span className="outline-text font-display pb-2 text-[clamp(3rem,9vw,7rem)] leading-none">
                  {festival.edition}
                </span>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="label-mono bg-chalk px-2 py-1 text-ink">{festival.location}</span>
                <span className="label-mono border-2 border-chalk px-2 py-1">{range}</span>
                <span className="label-mono border-2 border-chalk px-2 py-1">{festival.days.length} DAYS</span>
                <span className="label-mono text-chalk/60">“{festival.tagline}”</span>
              </div>
            </div>

            {/* operating status */}
            <div className="border-t-[3px] border-chalk bg-volt text-ink lg:border-l-[3px] lg:border-t-0">
              <div className="flex items-center justify-between border-b-[3px] border-ink px-5 py-2.5">
                <span className="label-mono">Operating status</span>
                <span className="label-mono flex items-center gap-2">
                  <StatusDot color="#17171D" /> {status.nominal ? "NOMINAL" : "ATTENTION"}
                </span>
              </div>
              <div className="p-5">
                <div className="font-display text-[clamp(3.2rem,6vw,4.8rem)] leading-[0.85]">{status.label}</div>
                <div className="label-mono mt-2">{status.detail}</div>
                <dl className="label-mono mt-5 space-y-2 text-[0.68rem]">
                  <Row k="Festival clock" v={`${weekdayOf(refDate)} ${formatDateShort(refDate)} · ${festival.referenceTime.slice(11, 16)}`} />
                  <Row k="Venues operational" v={`${status.venuesOperational} / ${status.venuesTotal}`} />
                  <Row k="Active incidents" v={String(incidents.filter((incident) => incident.status === "active").length)} />
                  <Row k="Data integrity" v={integrity.ok ? `PASS · ${integrity.checks} checks` : `${integrity.issues.length} ISSUES`} />
                </dl>
              </div>
              <div className="hazard h-3 border-t-[3px] border-ink" aria-hidden />
              <button
                type="button"
                onClick={() => {
                  const target = document.getElementById("incident-desk");
                  if (!target) {
                    console.error("SHOWSHIFT: Incident Desk target #incident-desk was not found.");
                    return;
                  }
                  const top = target.getBoundingClientRect().top + window.scrollY - 24;
                  window.scrollTo({ top, behavior: "smooth" });
                  target.setAttribute("tabindex", "-1");
                  target.focus({ preventScroll: true });
                }}
                className="group flex min-h-36 w-full flex-col justify-between border-t-[3px] border-chalk bg-ink p-5 text-left text-chalk transition-colors hover:bg-ink-2 focus-visible:outline focus-visible:outline-4 focus-visible:outline-volt"
                aria-label="Jump to the Incident Desk to register or resolve venue incidents"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="label-mono text-volt">INCIDENT RESPONSE · LIVE</span>
                  <span className="font-display text-3xl text-signal transition-transform group-hover:translate-x-1">↗</span>
                </div>
                <div>
                  <div className="font-display text-4xl leading-none">OPEN INCIDENT DESK</div>
                  <p className="label-mono mt-2 text-[0.62rem] text-chalk/60">REGISTER CLOSURES · REVIEW IMPACT · RESOLVE INCIDENTS</p>
                </div>
              </button>
            </div>
          </div>
          <Marquee className="relative border-t-[3px] border-chalk bg-chalk py-2 text-ink">
            {festival.venues.map((v) => (
              <span key={v.id} className="mx-5 flex items-center gap-3 font-display text-2xl tracking-wide">
                <VenueGlyph type={v.type} className="h-5 w-5" />
                {v.code} {v.name}
                <span className="label-mono text-[0.65rem]">CAP {formatNumber(v.capacity)}</span>
                <span className="text-signal">✦</span>
              </span>
            ))}
          </Marquee>
        </section>

        <div className="space-y-10 p-4 sm:p-8 lg:p-10">
          <nav aria-label="Command centre sections" className="sticky top-14 z-30 -mx-4 border-y-[3px] border-chalk bg-ink px-4 py-2 sm:-mx-8 sm:px-8 lg:top-0 lg:-mx-10 lg:px-10">
            <div className="label-mono mb-1 text-chalk/45">COMMAND CENTRE INDEX · JUMP TO A WORKSPACE</div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                ["overview", "01 OVERVIEW"],
                ["programme", "02 PROGRAMME"],
                ["site", "03 SITE MAP"],
                ["activity", "04 ACTIVITY"],
                ["resources", "05 RESOURCES"],
                ["live-recovery", "06 LIVE RECOVERY"],
                ["official-replay", "07 OFFICIAL REPLAY"],
                ["incident-desk", "08 INCIDENT DESK"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    const target = document.getElementById(id);
                    if (!target) {
                      console.error(`SHOWSHIFT: workspace target #${id} was not found.`);
                      return;
                    }
                    const top = target.getBoundingClientRect().top + window.scrollY - 88;
                    window.scrollTo({ top, behavior: "smooth" });
                  }}
                  className="shrink-0 border-2 border-cobalt bg-cobalt px-3 py-2 label-mono text-[0.62rem] font-semibold text-chalk shadow-[3px_3px_0_0_#F4EFE6] transition-all hover:-translate-y-0.5 hover:border-rose hover:bg-rose hover:text-ink hover:shadow-[4px_4px_0_0_#F4EFE6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-volt"
                >
                  {label}
                </button>
              ))}
            </div>
          </nav>
          {/* ───────────── KPI WALL ───────────── */}
          <section id="overview" aria-label="Festival totals" className="scroll-mt-24">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatBlock
                index="A"
                label="Total venues"
                value={stats.venues}
                bg={PALETTE.signal}
                fg={PALETTE.ink}
                delay={0}
                caption={`${formatNumber(stats.totalCapacity)} COMBINED CAPACITY`}
                watermark={<VenueGlyph type="main-stage" className="h-full w-full" />}
              />
              <StatBlock
                index="B"
                label="Scheduled events"
                value={stats.events}
                bg={PALETTE.cobalt}
                fg={PALETTE.chalk}
                delay={90}
                caption={`${stats.scheduledHours}H ON STAGE · ${stats.days} DAYS`}
                watermark={<VenueGlyph type="dome" className="h-full w-full" />}
              />
              <StatBlock
                index="C"
                label="Artists"
                value={stats.artists}
                bg={PALETTE.rose}
                fg={PALETTE.ink}
                delay={180}
                caption={`${countries} COUNTRIES · ${headliners} HEADLINERS`}
                watermark={<VenueGlyph type="open-air" className="h-full w-full" />}
              />
              <StatBlock
                index="D"
                label="Resource units"
                value={stats.resourceUnits}
                bg={PALETTE.volt}
                fg={PALETTE.ink}
                delay={270}
                caption={`${stats.resourceTypes} TYPES · ${formatNumber(spare)} SPARE AT PEAK`}
                watermark={<VenueGlyph type="warehouse" className="h-full w-full" />}
              />
            </div>
            <dl className="mt-4 grid grid-cols-2 border-[3px] border-chalk sm:grid-cols-4">
              <Mini k="Specialist crew" v={formatNumber(stats.staff)} />
              <Mini k="Volunteers" v={formatNumber(stats.volunteers)} sub="SHIFT ROSTER" />
              <Mini k="Festival attendees" v="5,000" sub="UNIQUE PEOPLE · CHALLENGE BRIEF" />\n              <Mini k="Cumulative event attendance" v={formatNumber(stats.expectedAttendance)} sub="SUM OF EXPECTED VISITS ACROSS ALL SETS · NOT UNIQUE PEOPLE" />
              <Mini k="Site capacity" v={formatNumber(stats.totalCapacity)} sub="ALL VENUES" />
              <Mini k="Programme" v={`${stats.scheduledHours}H`} sub="SCHEDULED ON STAGE" />
            </dl>
          </section>

          {/* ───────────── SCHEDULE + AVAILABILITY ───────────── */}
          <section id="programme" className="scroll-mt-24 grid gap-8 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <SectionHeading index="02" title="Upcoming schedule" note="FROM FESTIVAL CLOCK" />
              <ScheduleList festival={festival} />
            </div>
            <div className="xl:col-span-5">
              <SectionHeading index="03" title="Venue availability" note="COMMITTED vs FREE" />
              <VenueAvailabilityOverview festival={festival} />
            </div>
          </section>

          {/* ───────────── SITE PEEK ───────────── */}
          <section id="site" className="scroll-mt-24 grid border-[3px] border-chalk lg:grid-cols-[1.4fr_1fr]">
            <div className="relative min-h-[18rem] bg-ink-2">
              <SiteMap festival={festival} interactive={false} className="absolute inset-0 h-full w-full" />
              <div className="label-mono absolute left-3 top-3 bg-ink px-2 py-1 text-[0.62rem]">SITE PLAN · LIVE FROM DATASET</div>
            </div>
            <div className="flex flex-col justify-between gap-6 bg-cobalt p-6 text-chalk sm:p-8">
              <div>
                <div className="label-mono">Navigation</div>
                <h2 className="mt-2 font-display text-5xl leading-[0.9] sm:text-6xl">Walk the site in 3D</h2>
                <p className="mt-3 max-w-sm text-chalk/85">
                  Rotate, zoom and pan the festival grounds. Select any of the {stats.venues} venues for capacity,
                  schedule and availability.
                </p>
              </div>
              <ul className="label-mono grid grid-cols-2 gap-1.5 text-[0.62rem]">
                {Object.values(VENUE_TYPE_META).map((m) => (
                  <li key={m.label} className="flex items-center gap-2">
                    <i className="inline-block h-3 w-3 border border-ink" style={{ background: m.color }} /> {m.label}
                  </li>
                ))}
              </ul>
              <Link
                to="/festival"
                className="group flex items-center justify-between border-[3px] border-ink bg-volt px-5 py-4 font-display text-3xl text-ink shadow-[6px_6px_0_0_#17171D] transition-all hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[10px_10px_0_0_#17171D]"
              >
                OPEN FESTIVAL VIEW
                <ArrowUpRight className="h-7 w-7 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Link>
            </div>
          </section>

          {/* ───────────── ACTIVITY ───────────── */}
          <section id="activity" className="scroll-mt-24">
            <SectionHeading index="04" title="Festival activity" note="PROGRAMME · AUDIENCE · CREW" />
            <ActivityOverview festival={festival} />
          </section>

          {/* ───────────── RESOURCES ───────────── */}
          <section id="resources" className="scroll-mt-24">
            <SectionHeading index="05" title="Available resources" note={`${stats.resourceTypes} INVENTORY LINES`} />
            <ResourceOverview festival={festival} />
          </section>

          <LiveRecoveryPanel />

          <RecoveryWorkbench />

          <OfficialScenarioWorkbench />

          <IncidentDesk />
        </div>
      </div>
    </AppFrame>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b-2 border-ink/25 pb-1.5">
      <dt className="opacity-65">{k}</dt>
      <dd className="text-right font-semibold">{v}</dd>
    </div>
  );
}

function Mini({ k, v, sub }: { k: string; v: string; sub?: string }) {
  return (
    <div className="border-chalk p-3 odd:border-r-[3px] sm:border-r-[3px] sm:last:border-r-0 [&:nth-child(-n+2)]:border-b-[3px] sm:[&:nth-child(-n+2)]:border-b-0">
      <dt className="label-mono text-[0.6rem] text-chalk/60">{k}</dt>
      <dd className="font-display text-4xl leading-none">{v}</dd>
      {sub && <div className="label-mono mt-1 text-[0.55rem] text-chalk/45">{sub}</div>}
    </div>
  );
}

function SectionHeading({ index, title, note }: { index: string; title: string; note?: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
      <div className="flex items-end gap-3">
        <span className="label-mono mb-1 border-2 border-volt px-1.5 py-0.5 text-volt">{index}</span>
        <h2 className="font-display text-5xl leading-[0.85] tracking-wide sm:text-6xl">{title}</h2>
      </div>
      {note && <span className="label-mono text-[0.62rem] text-chalk/55">{note}</span>}
    </div>
  );
}

import { useMemo } from "react";
import { buildRecoveryPlan } from "@/lib/recovery";
import { createFestivalRecoveryScenario } from "@/lib/recovery/festivalAdapter";
import { useFestival } from "@/state/FestivalContext";

const money = (value: number) => `₹${Math.round(value).toLocaleString("en-IN")}`;

export function LiveRecoveryPanel() {
  const { festival, incidents } = useFestival();
  const active = incidents.filter((incident) => incident.status === "active");
  const result = useMemo(
    () => buildRecoveryPlan(createFestivalRecoveryScenario(festival, incidents)),
    [festival, incidents],
  );
  const venueNames = useMemo(() => new Map(festival.venues.map((venue) => [venue.id, venue.name])), [festival.venues]);
  const affected = result.events.filter((event) => event.status === "moved" || event.status === "cancelled");

  return (
    <section id="live-recovery" className="scroll-mt-6 border-[3px] border-chalk bg-ink">
      <header className="border-b-[3px] border-ink bg-cobalt p-4 text-chalk sm:p-6">
        <div className="label-mono">03 / LIVE OPERATIONS · OPERATOR INCIDENT RECOVERY</div>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-5xl leading-[0.85] sm:text-6xl">Rebuild the festival.</h2>
          <span className="label-mono border-2 border-chalk px-2 py-1">{active.length} ACTIVE INCIDENTS</span>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-chalk/80">This plan is derived from the current festival schedule and active Incident Desk closures. It does not overwrite the published schedule; it presents a proposed recovery plan for operator review.</p>
      </header>
      <div className="grid gap-4 p-4 sm:p-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-3">
          <div className="border-2 border-chalk/25 p-4">
            <div className="label-mono text-chalk/50">PLAN STATUS</div>
            <div className={`mt-1 font-display text-4xl ${result.feasible ? "text-volt" : "text-signal"}`}>{active.length === 0 ? "STANDBY" : result.feasible ? "PLAN READY" : "REVIEW REQUIRED"}</div>
            <p className="mt-2 text-sm text-chalk/65">{active.length === 0 ? "Register a venue closure in Incident Desk to generate a live festival recovery proposal." : `${affected.length} event changes proposed across ${active.length} active incident(s).`}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Metric label={active.length === 0 ? "LIVE BASELINE SPEND · ₹5L" : "PROPOSED SPEND"} value={money(result.spend)} />
            <Metric label={active.length === 0 ? "LIVE BASELINE REMAINING" : "REVISED BUDGET REMAINING"} value={money(result.remaining)} />
            <Metric label="MOVED EVENTS" value={String(result.events.filter((event) => event.status === "moved").length)} />
            <Metric label="CANCELLED EVENTS" value={String(result.cancelledEventIds.length)} />
          </div>
          <div className="border-l-4 border-volt bg-volt/10 p-3 text-xs text-chalk/70">
            {active.length === 0
              ? "This live Incident Desk scenario starts from ₹5,00,000. The separate official four-update replay below applies the sponsor withdrawal and reduces its budget to ₹3,50,000. These are two distinct scenarios; do not compare their spend figures as the same run. Costs are illustrative planning estimates, not organiser-supplied actuals."
              : "This live Incident Desk scenario starts from ₹5,00,000. The separate official four-update replay below applies the sponsor withdrawal and reduces its budget to ₹3,50,000. These are two distinct scenarios; do not compare their spend figures as the same run. Costs are illustrative planning estimates, not organiser-supplied actuals."}
          </div>
        </div>
        <div>
          <div className="label-mono mb-2 text-chalk/50">PROPOSED EVENT CHANGES</div>
          {affected.length === 0 ? (
            <div className="border-2 border-dashed border-chalk/25 p-5 text-sm text-chalk/50">{active.length === 0 ? "No active closures. The recovery engine is waiting for an incident." : "No event moves or cancellations were required by the current plan."}</div>
          ) : (
            <div className="space-y-2">
              {affected.map((event) => {
                // The same event can be moved first and cancelled later by budget recovery.
                // Display its final decision, not the first historical action.
                const change = [...result.changes].reverse().find((item) => item.eventId === event.id);
                return <article key={event.id} className="border-2 border-chalk/25 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="label-mono text-volt">{event.id.toUpperCase()}</span>
                    <span className={`label-mono ${event.status === "cancelled" ? "text-signal" : "text-volt"}`}>{event.status.toUpperCase()}</span>
                  </div>
                  <h3 className="mt-1 font-display text-2xl">{event.title}</h3>
                  <p className="mt-1 text-xs text-chalk/60">{change?.reason}</p>
                  {event.status === "moved" && <p className="label-mono mt-2 text-chalk/70">{venueNames.get(event.venueId) ?? event.venueId} · {String(Math.floor(event.startMin / 60)).padStart(2,"0")}:{String(event.startMin % 60).padStart(2,"0")}</p>}
                </article>;
              })}
            </div>
          )}
          {active.length > 0 && result.issues.length > 0 && <div className="mt-3 border-2 border-signal/50 p-3"><div className="label-mono text-signal">CONSTRAINT REVIEW</div><ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-chalk/65">{result.issues.slice(0, 8).map((issue) => <li key={issue}>{issue}</li>)}</ul></div>}
          <div className="mt-4">
            <div className="label-mono mb-2 text-chalk/50">CHRONOLOGICAL DECISION LOG</div>
            {result.changes.length === 0 ? <p className="text-xs text-chalk/45">No recovery decisions recorded.</p> : result.changes.map((change) => <div key={change.sequence} className="border-t border-chalk/20 py-2"><div className="label-mono text-volt">{String(change.sequence).padStart(2,"0")} · {change.action.toUpperCase()}</div><p className="mt-1 text-xs text-chalk/65">{change.reason}</p></div>)}
          </div>
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="border-2 border-chalk/20 p-3"><div className="label-mono text-[0.58rem] text-chalk/45">{label}</div><div className="mt-1 font-display text-2xl">{value}</div></div>;
}

import { useMemo, useState } from "react";
import { FESTIVAL } from "@/data/festival";
import { buildRecoveryPlan } from "@/lib/recovery";
import { createFestivalRecoveryScenario } from "@/lib/recovery/festivalAdapter";
import type { Disruption } from "@/lib/recovery/types";

const money = (value: number) => `₹${Math.round(value).toLocaleString("en-IN")}`;
const clock = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;

const sequence: Disruption[] = [
  { id: "demo-speaker-cancel", order: 1, type: "speaker-cancelled", artistId: "art-11", affectedEventIds: ["evt-25"], reason: "Featured speaker unavailable; associated upcoming sessions must be removed." },
  { id: "demo-venue-closure-1", order: 2, type: "venue-closed", venueId: "ven-terrace", reason: "Venue 1 closed after a safety incident." },
  { id: "demo-venue-closure-2", order: 3, type: "venue-closed", venueId: "ven-cobalt", reason: "Venue 2 closed after a safety incident." },
  { id: "demo-sponsor-withdrawal", order: 4, type: "sponsor-withdrawn", amount: 150_000, reason: "Sponsor withdrawal: available budget reduced by 30%, from ₹5,00,000 to ₹3,50,000." },
];

export function OfficialScenarioWorkbench() {
  const [selectedStage, setSelectedStage] = useState(3);
  const scenario = useMemo(() => createFestivalRecoveryScenario(FESTIVAL, []), []);
  const baseline = useMemo(() => buildRecoveryPlan(scenario), [scenario]);
  const stages = useMemo(() => sequence.map((disruption, index) => {
    const result = buildRecoveryPlan({ ...scenario, disruptions: sequence.slice(0, index + 1) });
    return { disruption, result };
  }), [scenario]);
  const final = stages[stages.length - 1].result;
  const selected = stages[selectedStage];
  const result = selected.result;
  const venueNames = new Map(scenario.venues.map((venue) => [venue.id, venue.name]));
  const assignedIds = new Set(result.events.filter((event) => event.status !== "cancelled").flatMap((event) => event.volunteerIds ?? []));
  const unassigned = scenario.volunteers?.filter((volunteer) => !assignedIds.has(volunteer.id)).length ?? 0;
  const assigned = assignedIds.size;
  const preserved = result.events.filter((event) => event.status !== "cancelled" && event.status !== "moved").length;
  const baselineById = new Map(baseline.events.map((event) => [event.id, event]));

  return <section id="official-replay" className="scroll-mt-6 border-[3px] border-chalk bg-ink">
    <header className="border-b-[3px] border-ink bg-signal p-4 text-ink sm:p-6">
      <div className="label-mono">04 / OFFICIAL CHALLENGE · ORDERED DISRUPTION RUN</div>
      <h2 className="mt-2 font-display text-5xl leading-[0.85] sm:text-6xl">Four hits. One rebuild.</h2>
      <p className="mt-3 max-w-3xl text-sm">A deterministic replay over the 30-event, 10-venue and 50-volunteer festival dataset. Select an update to inspect the complete schedule snapshot after that update. Planning costs are illustrative estimates, not organiser pricing; estimates for events later cancelled are released and recorded.</p>
    </header>
    <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-4 sm:p-6">
      <Metric label="STARTING BUDGET" value={money(500000)} />
      <Metric label="FINAL REVISED BUDGET" value={money(final.budget)} />
      <Metric label="FINAL PLANNED SPEND" value={money(final.spend)} />
      <Metric label="FINAL REMAINING" value={money(final.remaining)} />
    </div>
    <div className="grid gap-3 px-4 pb-4 sm:grid-cols-2 sm:px-6">
      {stages.map(({ disruption, result: stageResult }, index) => <button type="button" key={disruption.id} aria-pressed={selectedStage === index} onClick={() => setSelectedStage(index)} className={`border-2 p-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-volt ${selectedStage === index ? "border-volt bg-volt/10" : "border-chalk/25 hover:border-chalk/70"}`}>
        <div className="flex items-center justify-between"><div className="label-mono text-volt">UPDATE 0{index + 1}</div><span className="label-mono text-[0.6rem]">{selectedStage === index ? "VIEWING ↙" : "INSPECT ↗"}</span></div>
        <h3 className="mt-1 font-display text-2xl">{disruption.type === "speaker-cancelled" ? "SPEAKER CANCELS" : disruption.type === "venue-closed" ? `VENUE CLOSES · ${venueNames.get(disruption.venueId) ?? disruption.venueId}` : "SPONSOR WITHDRAWS"}</h3>
        <p className="mt-1 text-xs text-chalk/60">{disruption.reason}</p>
        <div className="mt-3 grid grid-cols-3 gap-2"><Mini label="BUDGET" value={money(stageResult.budget)} /><Mini label="MOVED" value={String(stageResult.events.filter((event) => event.status === "moved").length)} /><Mini label="CANCELLED" value={String(stageResult.cancelledEventIds.length)} /></div>
        <p className={`mt-2 label-mono ${stageResult.feasible ? "text-volt" : "text-signal"}`}>{stageResult.feasible ? "ALL CHECKS PASS" : `${stageResult.issues.length} CONSTRAINT ISSUE(S)`}</p>
      </button>)}
    </div>
    <div className="border-t-[3px] border-chalk p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><div className="label-mono text-volt">INSPECTING UPDATE 0{selectedStage + 1} / 04</div><h3 className="mt-1 font-display text-3xl">REVISED SCHEDULE SNAPSHOT</h3></div>
        <span className="label-mono text-chalk/55">30 EVENT RECORDS · EVENT IDS RETAINED</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Metric label="AVAILABLE BUDGET" value={money(result.budget)} />
        <Metric label="PLANNED SPEND" value={money(result.spend)} />
        <Metric label="REMAINING" value={money(result.remaining)} />
        <Metric label="CONSTRAINT ISSUES" value={String(result.issues.length)} />
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="label-mono text-chalk/45"><tr><th className="p-2">EVENT</th><th className="p-2">DAY / SLOT</th><th className="p-2">VENUE</th><th className="p-2">STAFF</th><th className="p-2">VOLUNTEERS</th><th className="p-2">COST</th><th className="p-2">STATUS</th></tr></thead>
          <tbody>{result.events.map((event) => <tr key={event.id} className="border-t border-chalk/15">
            <td className="p-2"><span className="label-mono text-volt">{event.id.toUpperCase()}</span><div className="mt-1 font-semibold">{event.title}</div></td>
            <td className="p-2">{event.status === "cancelled" ? "—" : `D${event.day + 1} · ${clock(event.startMin)}`}</td>
            <td className="p-2">{event.status === "cancelled" ? "NO ACTIVE ASSIGNMENT" : venueNames.get(event.venueId) ?? event.venueId}</td>
            <td className="p-2">{event.status === "cancelled" ? "—" : `${event.staffIds.length}/${event.requiredStaff}`}</td>
            <td className="p-2">{event.status === "cancelled" ? "—" : (event.volunteerIds ?? []).length}</td>
            <td className="p-2">{money(event.status === "cancelled" ? 0 : event.baseCost + (event.relocationSpend ?? 0))}</td>
            <td className={`p-2 label-mono ${event.status === "cancelled" ? "text-signal" : event.status === "moved" ? "text-volt" : "text-chalk"}`}>{event.status.toUpperCase()}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Metric label="PRESERVED EVENTS" value={String(preserved)} />
        <Metric label="MOVED EVENTS" value={String(result.events.filter((event) => event.status === "moved").length)} />
        <Metric label="CANCELLED EVENTS" value={String(result.cancelledEventIds.length)} />
        <Metric label="ASSIGNED VOLUNTEERS" value={String(assigned)} />
      </div>
      <div className="mt-3 border-2 border-chalk/20 p-3">
        <div className="label-mono text-volt">VOLUNTEER ALLOCATION · UPDATE 0{selectedStage + 1}</div>
        <p className="mt-1 text-sm text-chalk/75">{assigned} of {scenario.volunteers?.length ?? 50} volunteers are assigned to at least one active event in this snapshot. {unassigned} are not assigned in this snapshot. The engine only allocates volunteers when event minimum staffing, shift availability and no-overlap constraints can be satisfied; an unassigned volunteer is not automatically a constraint failure.</p>
        <div className="mt-2 h-2 overflow-hidden bg-chalk/10"><div className="h-full bg-volt" style={{ width: `${(assigned / (scenario.volunteers?.length || 50)) * 100}%` }} /></div>
      </div>
      <div className="mt-4">
        <div className="label-mono mb-2 text-chalk/50">ORIGINAL → CURRENT PLAN · EVENT OUTCOME</div>
        <div className="grid gap-2 sm:grid-cols-3">
          <Mini label="PRESERVED IN PLACE" value={String(result.events.filter((event) => { const before = baselineById.get(event.id); return event.status !== "cancelled" && before && event.venueId === before.venueId && event.startMin === before.startMin; }).length)} />
          <Mini label="RELOCATED / RESLOTTED" value={String(result.events.filter((event) => { const before = baselineById.get(event.id); return event.status !== "cancelled" && before && (event.venueId !== before.venueId || event.startMin !== before.startMin); }).length)} />
          <Mini label="LOST / CANCELLED" value={String(result.cancelledEventIds.length)} />
        </div>
      </div>
      <div className="mt-4">
        <div className="label-mono mb-2 text-chalk/50">CHRONOLOGICAL CHANGE LOG · SELECTED UPDATE</div>
        {result.changes.length === 0 ? <p className="text-xs text-chalk/45">No recovery decisions recorded.</p> : result.changes.map((change) => <div key={change.sequence} className="border-t border-chalk/15 py-2">
          <div className="label-mono text-volt">{String(change.sequence).padStart(2, "0")} · {change.action.toUpperCase()} · {change.eventId?.toUpperCase() ?? change.disruptionId}</div>
          <p className="mt-1 text-xs text-chalk/65">{change.reason}</p>
          {change.action === "moved" && <p className="mt-1 label-mono text-volt">PROVISIONAL RELOCATION ESTIMATE · {money(change.costDelta)}</p>}
          {change.action === "cost-released" && <p className="mt-1 label-mono text-signal">UNCOMMITTED ESTIMATE RELEASED · {money(Math.abs(change.costDelta))}</p>}
        </div>)}
      </div>
      {result.issues.length > 0 && <div className="mt-4 border-2 border-signal/50 p-3"><div className="label-mono text-signal">HARD-CONSTRAINT REVIEW · NOT COUNTED AS FEASIBLE</div><ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-chalk/65">{result.issues.slice(0, 12).map((issue) => <li key={issue}>{issue}</li>)}</ul></div>}
    </div>
  </section>;
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="border-2 border-chalk/20 p-3"><div className="label-mono text-[0.58rem] text-chalk/45">{label}</div><div className="mt-1 font-display text-2xl">{value}</div></div>;
}
function Mini({ label, value }: { label: string; value: string }) {
  return <div className="border border-chalk/20 p-2"><div className="label-mono text-[0.52rem] text-chalk/45">{label}</div><div className="mt-1 font-display text-xl">{value}</div></div>;
}

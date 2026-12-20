import { useMemo, useState } from "react";
import { buildRecoveryPlan, createCapacityDemo } from "@/lib/recovery";

export function RecoveryWorkbench() {
  const [room220Closed, setRoom220Closed] = useState(false);
  const [staffAvailable, setStaffAvailable] = useState(true);
  const [relocationCost, setRelocationCost] = useState(12000);
  const result = useMemo(() => buildRecoveryPlan(createCapacityDemo({
    largeRoomClosed: room220Closed,
    largeRoomStaffed: staffAvailable,
    relocationCost,
  })), [room220Closed, staffAvailable, relocationCost]);
  const event = result.events[0];
  const moved = event?.status === "moved";
  const cancelled = event?.status === "cancelled";
  const venueName = moved ? (event.venueId === "room-220" ? "Replacement Room B · 220 seats" : event.venueId === "room-120" ? "Replacement Room A · 120 seats" : event.venueId) : "Original Workshop Hall";
  const replacementState = room220Closed ? "CLOSED · EXCLUDED FROM SEARCH" : "OPEN · ELIGIBLE IF OTHER CONSTRAINTS PASS";
  const cancellationExplanation = room220Closed
    ? "Replacement Room B was excluded because it is closed. Replacement Room A was rejected because 120 seats cannot accommodate 200 attendees."
    : !staffAvailable
      ? "Replacement Room B is open and has 220 seats, but only 0 of the 2 required specialist staff are available. Replacement Room A is also below the 200-person capacity requirement."
      : event && event.baseCost + relocationCost > result.budget
        ? `Replacement Room B meets capacity and staffing, but the estimated total is ₹${(event.baseCost + relocationCost).toLocaleString("en-IN")} (₹${event.baseCost.toLocaleString("en-IN")} base + ₹${relocationCost.toLocaleString("en-IN")} relocation), exceeding the ₹${result.budget.toLocaleString("en-IN")} budget.`
        : "No eligible replacement met all hard constraints. Review venue availability, capacity, operating hours, staffing and budget.";

  return (
    <section className="border-[3px] border-chalk bg-ink">
      <header className="border-b-[3px] border-ink bg-volt p-4 text-ink sm:p-6">
        <div className="label-mono">02 / RECOVERY INTELLIGENCE · LIVE SANDBOX</div>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-5xl leading-[0.85] sm:text-6xl">Save the workshop.</h2>
          <span className="label-mono border-2 border-ink px-2 py-1">200 ATTENDEES</span>
        </div>
        <p className="mt-3 max-w-2xl text-sm">Close the original room and test whether SHOWSHIFT can find a replacement that meets capacity, staffing and budget constraints.</p>
      </header>
      <div className="grid gap-0 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4 border-b-[3px] border-chalk p-4 sm:p-6 lg:border-b-0 lg:border-r-[3px]">
          <div className="label-mono text-chalk/55">SCENARIO CONTROLS</div>
          <label className="flex cursor-pointer items-center justify-between gap-3 border-2 border-chalk/25 p-3">
            <span><span className="block font-display text-xl">220-seat room closed</span><span className="label-mono text-[0.58rem] text-chalk/50">{room220Closed ? "CLOSED · ENGINE MUST REJECT" : "OPEN · AVAILABLE FOR TEST"}</span></span>
            <input type="checkbox" checked={room220Closed} onChange={(e) => setRoom220Closed(e.target.checked)} className="h-5 w-5 accent-[#E6FF50]" />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3 border-2 border-chalk/25 p-3">
            <span><span className="block font-display text-xl">Two staff available</span><span className="label-mono text-[0.58rem] text-chalk/50">Minimum staffing requirement</span></span>
            <input type="checkbox" checked={staffAvailable} onChange={(e) => setStaffAvailable(e.target.checked)} className="h-5 w-5 accent-[#E6FF50]" />
          </label>
          <label className="block border-2 border-chalk/25 p-3">
            <span className="flex justify-between font-display text-xl"><span>Relocation cost</span><span>₹{relocationCost.toLocaleString("en-IN")}</span></span>
            <input type="range" min={0} max={400000} step={1000} value={relocationCost} onChange={(e) => setRelocationCost(Number(e.target.value))} className="mt-3 w-full accent-[#E6FF50]" />
            <span className="label-mono text-[0.58rem] text-chalk/50">ILLUSTRATIVE TEST INPUT · NOT OFFICIAL PRICING</span>
          </label>
          <div className="border-l-4 border-signal bg-signal/10 p-3 text-sm text-chalk/75">The 120-seat room is never accepted for a 200-person workshop. If no feasible replacement exists, the event is cancelled with a reason.</div>
          <div className="border border-chalk/25 p-3"><div className="label-mono text-[0.58rem] text-chalk/45">REPLACEMENT ROOM B · LIVE AVAILABILITY</div><div className={`mt-1 font-display text-lg ${room220Closed ? "text-signal" : "text-volt"}`}>{replacementState}</div></div>
        </div>
        <div className="space-y-4 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="label-mono text-chalk/55">ENGINE DECISION</div>
            <span className={`label-mono border-2 px-2 py-1 ${result.feasible ? "border-volt text-volt" : "border-signal text-signal"}`}>{result.feasible ? "NO CONSTRAINT VIOLATIONS" : "NEEDS REVIEW"}</span>
          </div>
          <div className="border-2 border-chalk/25 p-4">
            <div className="label-mono text-chalk/45">WORKSHOP STATUS</div>
            <div className={`mt-1 font-display text-4xl ${cancelled ? "text-signal" : "text-volt"}`}>{cancelled ? "CANCELLED" : moved ? "RELOCATED" : "UNCHANGED"}</div>
            <div className="mt-2 text-sm text-chalk/70">{cancelled ? `No eligible replacement met the hard constraints and budget. ${room220Closed ? "Replacement Room B was explicitly excluded because it is closed; Replacement Room A failed the 200-seat capacity requirement." : "The available replacements failed the capacity, staffing or budget checks."}` : moved ? `Assigned to ${venueName}.` : "No venue closure has been applied."}</div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Metric label="REVISED BUDGET" value={`₹${result.budget.toLocaleString("en-IN")}`} />
            <Metric label="PLANNED SPEND" value={`₹${result.spend.toLocaleString("en-IN")}`} />
            <Metric label="REMAINING" value={`₹${result.remaining.toLocaleString("en-IN")}`} />
            <Metric label="CANCELLED EVENTS" value={String(result.cancelledEventIds.length)} />
          </div>
          <div>
            <div className="label-mono mb-2 text-chalk/45">DECISION LOG</div>
            {result.changes.map((change) => <div key={change.sequence} className="border-t border-chalk/20 py-2"><div className="label-mono text-volt">{String(change.sequence).padStart(2, "0")} · {change.action.toUpperCase()}</div><p className="mt-1 text-sm text-chalk/70">{change.reason}</p></div>)}
            {result.changes.length === 0 && <p className="text-sm text-chalk/45">No recovery actions required.</p>}
          </div>
          {result.issues.length > 0 && <ul className="list-disc space-y-1 pl-5 text-xs text-signal">{result.issues.map((issue) => <li key={issue}>{issue}</li>)}</ul>}
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="border-2 border-chalk/20 p-3"><div className="label-mono text-[0.58rem] text-chalk/45">{label}</div><div className="mt-1 font-display text-2xl">{value}</div></div>;
}

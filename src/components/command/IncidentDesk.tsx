import { useMemo, useState, type FormEvent } from "react";
import type { IncidentReason, IncidentSeverity } from "@/types/festival";
import { useFestival } from "@/state/FestivalContext";
import { formatNumber } from "@/lib/time";
import { VENUE_TYPE_META } from "@/lib/theme";

const REASONS: { value: IncidentReason; label: string }[] = [
  { value: "severe-weather", label: "Severe weather" },
  { value: "structural-safety", label: "Structural / safety concern" },
  { value: "power-failure", label: "Power failure" },
  { value: "medical-emergency", label: "Medical emergency" },
  { value: "security-incident", label: "Security incident" },
  { value: "other", label: "Other / operational issue" },
];

const SEVERITY: { value: IncidentSeverity; label: string; hint: string }[] = [
  { value: "critical", label: "Critical", hint: "Immediate closure" },
  { value: "high", label: "High", hint: "Major disruption" },
  { value: "moderate", label: "Moderate", hint: "Precautionary closure" },
];

export function IncidentDesk() {
  const { festival, incidents, createIncident, resolveIncident } = useFestival();
  const [selected, setSelected] = useState<string[]>([]);
  const [reason, setReason] = useState<IncidentReason>("severe-weather");
  const [severity, setSeverity] = useState<IncidentSeverity>("critical");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const active = incidents.filter((incident) => incident.status === "active");
  const closedIds = useMemo(() => new Set(festival.venues.filter((venue) => venue.status === "closed").map((venue) => venue.id)), [festival]);
  const affectedEvents = (venueIds: string[]) => festival.events.filter((event) => venueIds.includes(event.venueId)).length;

  const toggleVenue = (id: string) => {
    setError("");
    setSelected((current) => current.includes(id)
      ? current.filter((value) => value !== id)
      : current.length < Math.max(0, 2 - closedIds.size) ? [...current, id] : current);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (selected.length === 0) {
      setError("Select at least one operational venue. The scenario supports a maximum of two active closures.");
      return;
    }
    if (selected.some((id) => closedIds.has(id))) {
      setError("A venue in an active incident cannot be selected again.");
      return;
    }
    const title = selected.length === 2 ? "Multiple venue closure" : `${festival.venues.find((venue) => venue.id === selected[0])?.name} closure`;
    createIncident({ title, reason, severity, affectedVenueIds: selected, notes: notes.trim() });
    setSelected([]);
    setNotes("");
    setError("");
  };

  return (
    <section id="incident-desk" className="scroll-mt-6 border-[3px] border-chalk bg-ink">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-[3px] border-chalk bg-signal p-4 text-ink sm:p-6">
        <div>
          <div className="label-mono">01 / LIVE OPERATIONS</div>
          <h2 className="mt-1 font-display text-5xl leading-[0.85] sm:text-6xl">Incident desk</h2>
          <p className="mt-2 max-w-xl text-sm">Register venue closures. SHOWSHIFT marks affected venues unavailable and generates a proposed festival-wide recovery plan for operator review.</p>
        </div>
        <div className="border-[3px] border-ink bg-volt px-3 py-2">
          <div className="label-mono">ACTIVE INCIDENTS</div>
          <div className="font-display text-5xl leading-none">{active.length}</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
        <form onSubmit={submit} className="space-y-5 border-b-[3px] border-chalk p-4 sm:p-6 lg:border-b-0 lg:border-r-[3px]">
          <div>
            <div className="label-mono mb-2 text-chalk/60">A / SELECT VENUES · UP TO TWO VENUES TOTAL</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {festival.venues.map((venue) => {
                const meta = VENUE_TYPE_META[venue.type];
                const checked = selected.includes(venue.id);
                const disabled = venue.status === "closed";
                return (
                  <button
                    key={venue.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => toggleVenue(venue.id)}
                    className={`flex items-center gap-3 border-[2px] p-3 text-left transition-colors ${checked ? "border-volt bg-volt text-ink" : disabled ? "cursor-not-allowed border-signal/50 bg-signal/10 opacity-60" : "border-chalk/30 hover:border-chalk"}`}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center font-display text-lg" style={{ background: meta.color, color: meta.onColor }}>{venue.code}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-xl leading-none">{venue.name}</span>
                      <span className="label-mono block mt-1 text-[0.58rem] opacity-70">{disabled ? "ALREADY CLOSED" : `CAP ${formatNumber(venue.capacity)}`}</span>
                    </span>
                    <span className="font-display text-2xl">{checked ? "✓" : disabled ? "×" : "+"}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label-mono mb-2 block text-chalk/60">B / INCIDENT TYPE</span>
              <select value={reason} onChange={(event) => setReason(event.target.value as IncidentReason)} className="w-full border-[2px] border-chalk bg-ink px-3 py-3 text-sm text-chalk">
                {REASONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="label-mono mb-2 block text-chalk/60">C / SEVERITY</span>
              <select value={severity} onChange={(event) => setSeverity(event.target.value as IncidentSeverity)} className="w-full border-[2px] border-chalk bg-ink px-3 py-3 text-sm text-chalk">
                {SEVERITY.map((item) => <option key={item.value} value={item.value}>{item.label} — {item.hint}</option>)}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="label-mono mb-2 block text-chalk/60">D / OPERATOR NOTES · OPTIONAL</span>
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} maxLength={500} placeholder="Add details for the incident log…" className="w-full resize-y border-[2px] border-chalk/40 bg-ink-2 px-3 py-2 text-sm text-chalk placeholder:text-chalk/35 focus:border-volt focus:outline-none" />
          </label>
          {error && <p role="alert" className="label-mono border border-signal p-2 text-signal">{error}</p>}
          <button type="submit" disabled={selected.length === 0} className="flex w-full items-center justify-between border-[3px] border-volt bg-volt px-4 py-3 font-display text-2xl text-ink transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40">
            REGISTER CLOSURE <span>↗</span>
          </button>
          <p className="label-mono text-[0.58rem] text-chalk/45">This records the incident and updates venue availability. The recovery panel proposes moves and cancellations; operators must review the plan before applying any schedule changes.</p>
        </form>

        <div className="p-4 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-3xl">Incident log</h3>
            <span className="label-mono text-[0.6rem] text-chalk/50">{incidents.length} TOTAL</span>
          </div>
          {incidents.length === 0 ? (
            <div className="grid min-h-48 place-items-center border-2 border-dashed border-chalk/25 p-6 text-center">
              <div><div className="font-display text-3xl text-chalk/50">ALL CLEAR</div><p className="label-mono mt-1 text-[0.6rem] text-chalk/40">NO INCIDENTS REGISTERED</p></div>
            </div>
          ) : (
            <div className="space-y-3">
              {incidents.map((incident) => {
                const venues = incident.affectedVenueIds.map((id) => festival.venues.find((venue) => venue.id === id)?.name ?? id);
                const count = affectedEvents(incident.affectedVenueIds);
                const label = REASONS.find((item) => item.value === incident.reason)?.label ?? incident.reason;
                return (
                  <article key={incident.id} className="border-2 border-chalk/25 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="label-mono text-signal">{incident.status === "active" ? "● ACTIVE" : "○ RESOLVED"} · {incident.severity.toUpperCase()}</div>
                        <h4 className="mt-1 font-display text-2xl leading-none">{incident.title}</h4>
                      </div>
                      <span className="label-mono shrink-0 text-[0.58rem] text-chalk/45">{new Date(incident.reportedAt).toLocaleString()}</span>
                    </div>
                    <p className="mt-2 text-sm text-chalk/70">{label} · {venues.join(", ")}</p>
                    <div className="label-mono mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.6rem] text-chalk/55">
                      <span>{count} EVENTS AFFECTED</span><span>{incident.affectedVenueIds.length} VENUES</span>
                    </div>
                    {incident.notes && <p className="mt-2 border-l-2 border-chalk/30 pl-2 text-xs text-chalk/60">{incident.notes}</p>}
                    {incident.status === "active" && (
                      <button onClick={() => resolveIncident(incident.id)} className="mt-3 border-2 border-volt px-3 py-1.5 label-mono text-volt transition-colors hover:bg-volt hover:text-ink">MARK RESOLVED · REOPEN VENUE(S)</button>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

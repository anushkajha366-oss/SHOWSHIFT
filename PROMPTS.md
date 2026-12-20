# SHOWSHIFT — AI assistance and iteration log

This is a consolidated account of AI-assisted work on SHOWSHIFT. It records the intent of the prompts and the resulting iteration themes. It is **not** a verbatim export of every conversation or a claim that every listed instruction was issued as one exact prompt.

## 1. Product framing and architecture

**Prompt objective:** Design a distinctive festival operations product for the hackathon's crisis-management problem. Preserve the existing 3D festival experience and build an operational command centre around the festival dataset. Use the existing React, TypeScript, Vite, Tailwind, Three.js and React Three Fiber stack rather than replacing the project with a generic dashboard.

**Iteration:** Established SHOWSHIFT, the “WHEN PLANS BREAK. WE REBUILD.” identity, a high-contrast editorial visual system, the 3D venue experience, and a centralised festival dataset.

## 2. Incident management

**Prompt objective:** Implement incident registration and venue closure handling. Record incident reason and severity, update shared festival state, and expose the operational impact in the command-centre experience.

**Iteration:** Added incident management and venue-closure workflows, connected the incident desk to shared state, and corrected navigation so the left-rail incident link opens the incident desk.

## 3. Recovery engine and hard constraints

**Prompt objective:** Build deterministic recovery planning that processes disruptions in order, protects completed events, and attempts alternative venue/slot assignments without violating capacity, operating hours, event conflicts, staff availability, volunteer shifts, equipment inventory, or budget.

**Iteration:** Added recovery scenario types, festival-data adaptation, candidate assignment and constraint validation. Tightened venue filtering so closed alternatives cannot be selected. Kept infeasible assignments out of feasible/completed credit.

## 4. Budget, staffing, and resource allocation

**Prompt objective:** Model relocation expenditure and revised available funds, avoid double-booking staff and volunteers, respect minimum staffing and concurrent equipment inventory, and explain why an event cannot be recovered.

**Iteration:** Added budget-aware recovery, resource and staffing checks, change-log cost entries, and explicit release of provisional relocation estimates when an event is later cancelled. Cost figures are illustrative modelling assumptions, not organiser-provided prices.

## 5. Official 200-person workshop edge case

**Prompt objective:** Test the 200-person workshop against replacement rooms with capacities of 120 and 220. The 120-seat room must never be accepted. The 220-seat room is eligible only if available, staffed, and affordable; otherwise the planner must cancel or seek another feasible slot.

**Iteration and observed tests:**
- 220-seat room open, two staff available, INR 12,000 relocation estimate: relocated.
- 220-seat room closed: cancelled; the 120-seat room was rejected for insufficient capacity.
- 220-seat room open but required specialist staff unavailable: cancelled with a staffing explanation.
- 220-seat room open and staffed but relocation estimate above the remaining budget: cancelled with a budget explanation.

## 6. Ordered disruption replay

**Prompt objective:** Apply the scenario updates cumulatively in the specified order: speaker cancellation, first venue closure, second venue closure, and sponsor withdrawal. Keep completed events fixed and expose event IDs, slots, venues, staffing, volunteers, status, costs, remaining budget, and chronological reasons.

**Observed replay snapshot:** Starting budget INR 5,00,000; revised budget INR 3,50,000; planned spend INR 3,42,500; remaining INR 7,500; final constraint issue count 0. The tested replay reported 2 moved events, 11 cancelled events, and 34 unassigned volunteers. These are results for the included synthetic dataset and current deterministic scenario.

## 7. Debugging and verification

**Prompt objective:** Diagnose concrete failures from observed UI behaviour and test output before changing code. Make targeted fixes, preserve existing design, and do not claim a fix is verified until the user can reproduce it.

**Iteration examples:** Corrected navigation target selection; fixed recovery candidate filtering for closed venues; improved cancellation explanations for room closure, staffing shortage, and budget infeasibility; corrected resource inventory quantities to cover verified concurrent baseline demand.

## 8. Final validation checklist

- [ ] Run `npm run build` on the exact commit intended for submission.
- [ ] Replay the ordered disruption scenario from a clean state.
- [ ] Test all four workshop cases above.
- [ ] Confirm the live deployment serves the submitted commit.
- [ ] Confirm the public repository contains the source, this log, and current documentation.
- [ ] Record the final deployment URL in the hackathon submission.

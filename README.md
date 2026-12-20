# SHOWSHIFT

**When plans break, we rebuild.**

SHOWSHIFT is a festival operations and disruption-recovery planner. It combines an interactive 3D festival site, an operations command centre, incident management, and a deterministic recovery engine that rebuilds the schedule when speakers cancel, venues close, and sponsors withdraw.

Built for the Klymb AI Hackathon 2026, Problem 3 (Crisis Manager).

**Live demo:** [showshift.vercel.app](https://showshift.vercel.app/)

## Screenshots

<img width="1902" height="905" alt="image" src="https://github.com/user-attachments/assets/85c64a95-5908-4891-83db-9e65a81e29de" />

<img width="1917" height="903" alt="image" src="https://github.com/user-attachments/assets/bd63f87a-6528-4716-8bc8-1f385be3ee60" />

<img width="1917" height="907" alt="image" src="https://github.com/user-attachments/assets/8336a3fb-9794-400d-a69a-fd138a8f61b8" />

<img width="1906" height="910" alt="image" src="https://github.com/user-attachments/assets/bed54cc4-09f2-4c44-a4ea-239e8561fb43" />

<img width="1892" height="911" alt="image" src="https://github.com/user-attachments/assets/bf6233f3-5baf-4fae-8452-f1beaf2123a5" />

<img width="1762" height="910" alt="image" src="https://github.com/user-attachments/assets/0ebea192-ea4c-4223-b25e-b8cbd2656303" />


## The challenge

A festival plan depends on venue capacity, operating hours, staff, volunteers, equipment, and budget. When several things break in sequence, the plan must be rebuilt quickly, stay valid under every constraint, and show why each change was made.

## What SHOWSHIFT does

- Loads the timetable, venue capacities and hours, event priorities, volunteer shifts, specialist staff, equipment, and budget.
- Validates the baseline plan for capacity, operating hours, time conflicts, staffing, volunteer availability, and concurrent equipment demand.
- Applies ordered disruptions: a speaker cancellation, two venue closures, and a sponsor withdrawal.
- Rebuilds upcoming events while keeping completed events fixed.
- Tests alternative venues and slots against hard constraints. An event is feasible only if its capacity, staffing, timing, resource, and budget requirements are all met.
- Explains every move and cancellation, with a chronological change log, costs, remaining funds, and unassigned volunteers.
 - Interactive 3D festival environment
- Festival schedule and resource management
- Sequential incident simulation
- Constraint-based recovery engine
- Live recovery sandbox
- Budget and resource tracking
- Explainable decisions and chronological change log

## Official scenario replay

Disruptions are applied in this order:

1. Speaker cancellation
2. Rose Terrace closure
3. Cobalt Dome closure
4. Sponsor withdrawal of INR 1,50,000

<img width="967" height="468" alt="image" src="https://github.com/user-attachments/assets/3db1d781-9e33-4ca5-bb9d-0ed23b948216" />


| Metric | Result |
|---|---|
| Starting budget | INR 5,00,000 |
| Budget after sponsor withdrawal | INR 3,50,000 |
| Final planned spend | INR 3,42,500 |
| Remaining budget | INR 7,500 |
| Final constraint issues | 0 |
| Events moved | 2 |
| Events cancelled | 11 |
| Unassigned volunteers | 34 |

## Workshop recovery sandbox

An interactive scenario for the 200-person workshop. The 120-seat room is rejected on capacity. The 220-seat room is used only when it is open, staffed, and affordable.

## Using the app

1. Open the [live demo](https://showshift.vercel.app/) and select **Enter Command Centre**.
2. Explore the programme, site map, activity, resources, and incident desk.
3. Open **Official Scenario Replay** to step through the disruptions and compare schedule, budget, resources, and change log.
4. Use **Live Recovery** and the incident desk to register a venue incident and review the proposed recovery.

The official replay and the live incident workflow are separate scenarios. Their budgets and outputs are not one continuous run.

## Demo dataset

- 5,000 attendees (festival-wide scale; event-level attendance is modelled separately)
- 10 venues with capacities and operating windows
- 30 events with priorities, attendance, timings, staffing, equipment, and costs
- 50 synthetic volunteers with role, day, and shift availability
- 32 specialist staff
- Initial budget of INR 5,00,000

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS, Three.js, React Three Fiber, Drei, React Router

## Run locally

Requires Node.js and npm.

```bash
git clone https://github.com/anushkajha366-oss/SHOWSHIFT.git
cd SHOWSHIFT
npm install
npm run dev
```

Build for production with `npm run build`, and serve the build with `npm run preview`.

## Codebase

| Path | Purpose |
|---|---|
| `src/data/festival/` | Festival dataset: venues, events, artists, staff, resources |
| `src/lib/validation.ts` | Baseline validation |
| `src/lib/recovery/` | Recovery adapter, engine, constraints, result types |
| `src/components/command/OfficialScenarioWorkbench.tsx` | Ordered replay, final schedule, change log |
| `src/components/command/RecoveryWorkbench.tsx` | Workshop recovery sandbox |
| `src/pages/Command.tsx` | Command centre and incident/recovery interface |
| `src/components/festival/` | 3D festival site |

## Assumptions

- The festival is fictional. Volunteer and staff records are synthetic demonstration data, not real staffing commitments.
- Costs are illustrative modelling estimates used to compare feasible alternatives. They are not organiser-provided prices.
- Replay results come from the included dataset and are not a guarantee on unseen cases.
- The engine's hard-constraint checks are separate from the organiser's published judging score.

## Deployment

Deployed from the `main` branch to [showshift.vercel.app](https://showshift.vercel.app/).

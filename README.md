# SHOWSHIFT

**WHEN PLANS BREAK. WE REBUILD.**

SHOWSHIFT is a festival operations and disruption-recovery planner for a fictional three-day college festival. It combines an interactive 3D festival site, an operational command centre, incident management, and a deterministic recovery engine.

## Challenge scenario

The demonstration dataset models:
- 5,000 festival attendees (festival-wide scenario scale)
- 50 synthetic volunteers with role, day, and shift availability
- 10 venues with capacities and operating windows
- 30 events with priorities, attendance, timings, staffing, equipment, and costs
- 32 specialist staff
- An initial available budget of INR 5,00,000

The 5,000 figure is the overall festival scale; event-level attendance is modelled separately. Volunteer and staff records are synthetic demonstration data, not real staffing commitments.

## What SHOWSHIFT does

1. Loads the festival timetable, venue capacities and operating hours, event priorities, volunteer shifts, specialist staff, resource inventory, and available budget.
2. Validates the baseline plan for venue capacity, operating hours, time conflicts, staffing, volunteer availability, and concurrent equipment demand.
3. Applies ordered disruptions: a speaker cancellation, two venue closures, and a sponsor withdrawal.
4. Rebuilds upcoming event assignments while keeping completed events fixed.
5. Evaluates alternative venues and slots against hard constraints. An event is not treated as feasible when its capacity, staffing, timing, resource, or budget requirements are not met.
6. Explains moves and cancellations and records a chronological change log, costs, remaining funds, and unassigned volunteers.
7. Includes an interactive workshop recovery sandbox for the 200-person workshop: the 120-seat room is rejected; the 220-seat room is used only when open, staffed, and affordable.

## Official disruption replay

The built-in ordered replay applies:
- Speaker cancellation
- Rose Terrace closure
- Cobalt Dome closure
- Sponsor withdrawal of INR 1,50,000, reducing the budget from INR 5,00,000 to INR 3,50,000

The current deterministic replay has been tested with a final planned spend of INR 3,42,500 and INR 7,500 remaining, with zero final constraint violations. Results are derived from the included demonstration dataset and illustrative cost assumptions; they are not organiser-provided operational prices or a guarantee of outcomes on unseen cases.

## Technology

- React 19, TypeScript, Vite
- Tailwind CSS
- Three.js, React Three Fiber, Drei
- React Router

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Main areas of the codebase

- `src/data/festival/` — festival dataset (venues, events, artists, staff, resources)
- `src/lib/validation.ts` — baseline festival validation
- `src/lib/recovery/` — recovery scenario adapter, engine, constraints, and result types
- `src/components/command/OfficialScenarioWorkbench.tsx` — ordered challenge replay and final schedule/change log
- `src/components/command/RecoveryWorkbench.tsx` — interactive workshop recovery sandbox
- `src/pages/Command.tsx` — command centre and incident/recovery interface
- `src/components/festival/` — festival site visualisation

## Cost and data assumptions

The festival is fictional. Costs used by the recovery planner are illustrative modelling estimates for comparing feasible alternatives, not quotes, invoices, or prices supplied by the hackathon organiser. The synthetic roster and timetable are demonstration inputs. The recovery engine's hard-constraint checks are separate from the organiser's published judging score.

## AI assistance

See [PROMPTS.md](./PROMPTS.md) for a consolidated record of AI-assisted planning, implementation, debugging, and validation. The log describes prompt objectives and iteration themes; it is not presented as a verbatim export of every chat.

## Repository

Source code: https://github.com/anushkajha366-oss/SHOWSHIFT

For judging, use the live deployment URL supplied with the hackathon submission and verify that it corresponds to the submitted commit.

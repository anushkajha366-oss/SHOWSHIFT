# SHOWSHIFT

**WHEN PLANS BREAK. WE REBUILD.**

SHOWSHIFT is a festival operations experience with an interactive 3D festival site, venue information, command-centre views, and a central festival dataset.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

## Current foundation

- React + TypeScript + Vite
- Tailwind CSS
- Three.js, React Three Fiber and Drei
- Interactive 3D festival scene with venue selection and camera controls
- 2D site-map fallback
- Centralised festival data for venues, events, artists, staff and resources

This repository contains the current foundation build. Incident simulation and automated recovery functionality are planned as subsequent development stages.


## Challenge dataset

The current festival source of truth contains **10 venues**, **30 scheduled events**, **50 volunteers** across three festival days, **32 specialist staff**, and the existing resource inventory. Venue and event counts are derived from the operational data files; the Command Centre reports the volunteer roster separately from specialist crew.

The 50-person volunteer roster is synthetic demonstration data with day and shift windows. It is not a real staffing commitment. Recovery decisions must still validate availability and avoid double-booking.

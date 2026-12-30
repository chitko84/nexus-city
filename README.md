# NEXUS City

**An interactive 3D smart-city digital twin that runs in the browser.**

![NEXUS City overview](docs/overview.png)

Explore a living miniature city, watch its energy, traffic and air quality respond, and trigger incidents to see what changes. All city data is simulated; no real sensors or services are connected.

## Features

- **A complete 3D city:** 17 named buildings to inspect, plus outer districts, waterfront, port, parks and mountains
- **Moving transport:** road traffic, traffic lights, trains, an underground metro, vessels and aerial activity
- **Live metrics:** energy demand, grid load, renewable share, pollution and air quality
- **Weather and time:** sunny, rain and fog, by day or night. Weather affects air quality
- **City events:** accident, power outage, fire and pollution spike
- **Simulation control:** pause, or run at 0.5x, 1x, 5x or 20x speed
- **Three cameras:** overview, building focus and first-person street mode, with touch controls

## Controls

| Mode | Controls |
|---|---|
| Overview | Mouse to orbit, scroll to zoom, arrow keys to travel, Shift to go faster |
| Street | W A S D to move, mouse to look, Shift to go faster |

## Built with

React, TypeScript, Three.js, React Three Fiber, drei, Zustand and Vite.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build`.

## Project structure

| Path | Contents |
|---|---|
| `src/components/city` | Buildings, roads, vehicles and street details |
| `src/components/environment` | Terrain, districts, water and sky |
| `src/components/transit` | Trains, metro and stations |
| `src/components/ui` | Dashboard panels and the command deck |
| `src/store/useCityStore.ts` | City state and simulation formulas |

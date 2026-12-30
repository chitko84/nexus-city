# NEXUS City

**An interactive 3D smart-city digital twin that runs in the browser.**

**[Open the live demo](https://nexus-city-theta.vercel.app/)**

![NEXUS City at sunset](docs/overview.jpg)

Explore a living coastal city, change the weather and time of day, and trigger incidents to see how it responds. All city data is simulated; no real sensors or services are connected.

| Day | Night |
|---|---|
| ![The city by day](docs/day.jpg) | ![The city at night](docs/night.jpg) |

## Features

- **Two cities across a bay**, with over 200 generated buildings, 17 named buildings to inspect, a port, railway, parks and mountains
- **Day, sunset and night**, each with its own sky, light, reflections and window lights
- **Sun, rain and fog**, with wet roads, rougher water and an effect on air quality
- **Moving traffic** on every road, plus trains, a metro, boats and helicopters
- **Incidents:** traffic accident, power outage, building fire and pollution spike
- **Live readings** for energy, grid load, renewable share and air quality, at 0.5x to 20x speed
- **Guided tour** of seven stops, building focus, and first-person street mode with touch controls

## How the 3D works

- **One city plan.** `src/world/cityPlan.ts` defines roads, parks and reserved plots, then generates buildings that never overlap them. Lamps, trees and traffic read the same plan.
- **Facades in a shader.** `src/world/facadeMaterial.ts` draws floors, windows, glass and room lights on simple boxes, so no window needs its own mesh.
- **Instancing.** Generated buildings, trees, lamps and vehicles are drawn in batches.
- **Shared light values.** One preset per time and weather drives the sky, sun, fog, reflections, windows, lamps and headlights together.
- **Adaptive graphics.** The app switches from High to Balanced when the frame rate drops. Add `?quality=high` or `?quality=balanced` to the address to fix it.

## Controls

| Mode | Controls |
|---|---|
| Overview | Drag to orbit, scroll to zoom, arrow keys to travel, click a central building to inspect it |
| Street | W A S D to move, drag to look, Shift to go faster |
| Anywhere | H to hide or show the interface, Esc to end the tour |

## Built with

React, TypeScript, Three.js, React Three Fiber, drei, postprocessing, GLSL, Zustand and Vite.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build`.

## Deploy

The project is a static Vite site. On Vercel, import the repository and keep the detected settings: build command `npm run build`, output directory `dist`.

## Project structure

| Path | Contents |
|---|---|
| `src/world` | City plan, terrain, building shapes, facade shader, light presets and tour |
| `src/components/world` | Sky, terrain, water, skyline, streets, trees, traffic and effects |
| `src/components/city` | Central blocks: named buildings, vehicles and street details |
| `src/components/environment` | Waterfront, port, second city, landmarks and aircraft |
| `src/components/transit` | Trains, metro and stations |
| `src/components/ui` | Dashboard panels and the command deck |
| `src/store/useCityStore.ts` | City state and simulation formulas |

import type { TimeOfDay, WeatherMode } from '../store/useCityStore'

export interface TourStop {
  title: string
  text: string
  position: [number, number, number]
  target: [number, number, number]
  time: TimeOfDay
  weather: WeatherMode
  event: 'fire' | 'powerOutage' | null
}

export const tourStops: TourStop[] = [
  {
    title: 'Welcome to NEXUS',
    text: 'A digital twin of a coastal city, running live in your browser. Everything you see is generated and simulated in real time.',
    position: [70, 27, 52], target: [0, 5, -6], time: 'sunset', weather: 'sunny', event: null,
  },
  {
    title: 'A city drawn by code',
    text: 'Streets, footprints and heights come from one city plan. Windows, glass and room lights are drawn by a custom shader, so the whole skyline needs only a few draw calls.',
    position: [26, 15, 27], target: [0, 12, -2], time: 'day', weather: 'sunny', event: null,
  },
  {
    title: 'Traffic on every street',
    text: 'Cars, vans and buses keep to their lanes, while the central junctions follow a working signal cycle.',
    position: [-14, 9, 62], target: [-30, 0, 40], time: 'day', weather: 'sunny', event: null,
  },
  {
    title: 'Weather changes everything',
    text: 'Rain wets the roads, roughens the bay and clears the air. The air quality reading responds to it.',
    position: [10, 4.2, 17], target: [3.5, 2.6, -2], time: 'sunset', weather: 'rain', event: null,
  },
  {
    title: 'After dark',
    text: 'Room lights, street lamps, headlights and rooftop beacons come on together, driven by one shared set of values.',
    position: [58, 17, 34], target: [2, 8, -6], time: 'night', weather: 'sunny', event: null,
  },
  {
    title: 'Responding to a fire',
    text: 'Incidents affect the scene and the dashboard. Here the North Office Tower is on fire and an alert has been raised.',
    position: [19, 17, 9], target: [0, 9, -11], time: 'sunset', weather: 'sunny', event: 'fire',
  },
  {
    title: 'Losing half the grid',
    text: 'A substation failure blacks out the west side. Grid load rises as the rest of the city carries the demand.',
    position: [6, 40, 66], target: [-4, 2, -4], time: 'night', weather: 'sunny', event: 'powerOutage',
  },
]

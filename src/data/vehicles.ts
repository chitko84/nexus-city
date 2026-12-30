export interface VehicleData {
  id: string
  type: 'car' | 'taxi' | 'bus'
  speed: number // units per second
  direction: 1 | -1 // 1 for + direction (Southbound/Eastbound), -1 for - direction (Northbound/Westbound)
  axis: 'x' | 'z'
  laneOffset: number // constant coordinate on the opposite axis (e.g. X for a Z-axis road)
  startPos: number // initial coordinate on the moving axis
}

export const vehiclesData: VehicleData[] = [
  // Vertical Road X = -5 (Southbound: laneOffset = -5.35, dir = 1; Northbound: laneOffset = -4.65, dir = -1)
  {
    id: 'veh-1',
    type: 'taxi',
    speed: 4.2,
    direction: 1,
    axis: 'z',
    laneOffset: -5.35,
    startPos: -12,
  },
  {
    id: 'veh-2',
    type: 'car',
    speed: 5.5,
    direction: -1,
    axis: 'z',
    laneOffset: -4.65,
    startPos: 12,
  },
  {
    id: 'veh-3',
    type: 'car',
    speed: 4.8,
    direction: 1,
    axis: 'z',
    laneOffset: -5.35,
    startPos: 2,
  },

  // Vertical Road X = 5 (Southbound: laneOffset = 4.65, dir = 1; Northbound: laneOffset = 5.35, dir = -1)
  {
    id: 'veh-4',
    type: 'bus',
    speed: 3.0,
    direction: 1,
    axis: 'z',
    laneOffset: 4.65,
    startPos: -8,
  },
  {
    id: 'veh-5',
    type: 'car',
    speed: 6.0,
    direction: -1,
    axis: 'z',
    laneOffset: 5.35,
    startPos: 8,
  },

  // Horizontal Road Z = -5 (Eastbound: laneOffset = -4.65, dir = 1; Westbound: laneOffset = -5.35, dir = -1)
  {
    id: 'veh-6',
    type: 'taxi',
    speed: 4.5,
    direction: 1,
    axis: 'x',
    laneOffset: -4.65,
    startPos: -10,
  },
  {
    id: 'veh-7',
    type: 'car',
    speed: 5.2,
    direction: -1,
    axis: 'x',
    laneOffset: -5.35,
    startPos: 10,
  },

  // Horizontal Road Z = 5 (Eastbound: laneOffset = 5.35, dir = 1; Westbound: laneOffset = 4.65, dir = -1)
  {
    id: 'veh-8',
    type: 'bus',
    speed: 2.8,
    direction: 1,
    axis: 'x',
    laneOffset: 5.35,
    startPos: -14,
  },
  {
    id: 'veh-9',
    type: 'car',
    speed: 6.5,
    direction: -1,
    axis: 'x',
    laneOffset: 4.65,
    startPos: 14,
  },
  {
    id: 'veh-10',
    type: 'taxi',
    speed: 4.0,
    direction: 1,
    axis: 'x',
    laneOffset: 5.35,
    startPos: -2,
  },
]

import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Atmosphere } from './components/world/Atmosphere'
import { Effects } from './components/world/Effects'
import { Skyline } from './components/world/Skyline'
import { Streets } from './components/world/Streets'
import { Terrain } from './components/world/Terrain'
import { Traffic } from './components/world/Traffic'
import { Trees } from './components/world/Trees'
import { Water } from './components/world/Water'
import { City } from './components/city/City'
import { BuildingPanel } from './components/ui/BuildingPanel'
import { CityStatus } from './components/ui/CityStatus'
import { TopNavigation } from './components/ui/TopNavigation'
import { CommandDeck } from './components/ui/CommandDeck'
import { EventAlert } from './components/ui/EventAlert'
import { RainSystem } from './components/simulation/RainSystem'
import { CameraController } from './components/camera/CameraController'
import { INTRO_POSITION } from './components/camera/viewpoints'
import { StreetModeHelper } from './components/ui/StreetModeHelper'
import { StreetTouchControls } from './components/ui/StreetTouchControls'
import { LoadingScreen } from './components/ui/LoadingScreen'
import { TourPanel } from './components/ui/TourPanel'
import { SimulationClock } from './components/simulation/SimulationClock'
import { useCityStore } from './store/useCityStore'
import { Waterfront } from './components/environment/Waterfront'
import { PortDistrict } from './components/environment/PortDistrict'
import { Vessels } from './components/environment/Vessels'
import { Railway } from './components/transit/Railway'
import { TrainStation } from './components/transit/TrainStation'
import { Train } from './components/transit/Train'
import { MetroEntrance } from './components/transit/MetroEntrance'
import { UndergroundStation } from './components/transit/UndergroundStation'
import { MetroTrain } from './components/transit/MetroTrain'
import { TransitHub } from './components/transit/TransitHub'
import { DioramaLandmarks } from './components/environment/DioramaLandmarks'
import { DioramaDetails } from './components/environment/DioramaDetails'
import { ExpandedWaterways } from './components/environment/ExpandedWaterways'
import { AerialActivity } from './components/environment/AerialActivity'
import { DashboardViewPanel } from './components/ui/DashboardViewPanel'
import { SatelliteCity } from './components/environment/SatelliteCity'

/** Reveals the city once a few frames have been drawn, so shaders never compile in view. */
function FirstFrame({ onReady }: { onReady: (ready: boolean) => void }) {
  const frames = useRef(0)
  useFrame(() => {
    frames.current += 1
    if (frames.current === 4) onReady(true)
  })
  return null
}

function App() {
  const selectedBuildingId = useCityStore((state) => state.selectedBuildingId)
  const activeView = useCityStore((state) => state.activeView)
  const quality = useCityStore((state) => state.quality)
  const touring = useCityStore((state) => state.tourStep !== null)
  const [ready, setReady] = useState(false)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.code === 'KeyH' && !event.ctrlKey && !event.metaKey) setHidden((value) => !value)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className={`canvas-container${touring ? ' has-tour' : ''}`}>
      <LoadingScreen ready={ready} />
      <SimulationClock />
      <div className={`interface${hidden ? ' is-hidden' : ''}`}>
        <TopNavigation onHide={() => setHidden(true)} />
        <EventAlert />
        {activeView === 'overview' ? <CityStatus /> : <DashboardViewPanel />}
        {selectedBuildingId && <BuildingPanel />}
        <CommandDeck />
        <TourPanel />
        <StreetModeHelper />
        <StreetTouchControls />
      </div>
      {hidden && <button type="button" className="show-ui-btn" onClick={() => setHidden(false)}>Show interface</button>}

      <Canvas
        fallback={<p className="scene-error">This page needs WebGL. Try a current version of Chrome, Edge, Firefox or Safari.</p>}
        dpr={quality === 'high' ? [1, 1.75] : [1, 1.25]}
        shadows={{ type: THREE.PCFShadowMap }}
        camera={{ position: INTRO_POSITION, fov: 42, near: 0.4, far: 1600 }}
        gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <Atmosphere />
        <Terrain />
        <Water />
        <Streets />
        <Skyline />
        <Trees />
        <Traffic />
        <SatelliteCity />
        <DioramaLandmarks />
        <DioramaDetails />
        <Waterfront />
        <ExpandedWaterways />
        <PortDistrict />
        <Vessels />
        <Railway />
        <TrainStation />
        <Train />
        <TransitHub />
        <MetroEntrance position={[-23, 0.12, 14.5]} accessible />
        <MetroEntrance position={[-14.5, 0.12, 16]} rotationY={Math.PI} />
        <MetroEntrance position={[-29, 0.12, 21.5]} rotationY={Math.PI / 2} />
        <UndergroundStation />
        <MetroTrain />
        <AerialActivity />

        {/* Particle Rain System */}
        <RainSystem />

        {/* Modular 3D City Layout */}
        <City />

        <CameraController />
        <Effects />
        <FirstFrame onReady={setReady} />
      </Canvas>
    </div>
  )
}

export default App

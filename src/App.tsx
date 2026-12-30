import { Canvas } from '@react-three/fiber'
import { Grid } from '@react-three/drei'
import * as THREE from 'three'
import { City } from './components/city/City'
import { BuildingPanel } from './components/ui/BuildingPanel'
import { CityStatus } from './components/ui/CityStatus'
import { TopNavigation } from './components/ui/TopNavigation'
import { CommandDeck } from './components/ui/CommandDeck'
import { EventAlert } from './components/ui/EventAlert'
import { RainSystem } from './components/simulation/RainSystem'
import { CameraController } from './components/camera/CameraController'
import { StreetModeHelper } from './components/ui/StreetModeHelper'
import { StreetTouchControls } from './components/ui/StreetTouchControls'
import { useCityStore } from './store/useCityStore'
import { WorldTerrain } from './components/environment/WorldTerrain'
import { DistantHills } from './components/environment/DistantHills'
import { MountainRange } from './components/environment/MountainRange'
import { CloudSystem } from './components/environment/CloudSystem'
import { SkyHorizon } from './components/environment/SkyHorizon'
import { CityOutskirts } from './components/environment/CityOutskirts'
import { OutskirtVegetation } from './components/environment/OutskirtVegetation'
import { ParkSpaces } from './components/environment/ParkSpaces'
import { MetropolitanDistricts } from './components/environment/MetropolitanDistricts'
import { Waterfront } from './components/environment/Waterfront'
import { PortDistrict } from './components/environment/PortDistrict'
import { Vessels } from './components/environment/Vessels'
import { ExpandedTraffic } from './components/city/ExpandedTraffic'
import { Railway } from './components/transit/Railway'
import { TrainStation } from './components/transit/TrainStation'
import { Train } from './components/transit/Train'
import { MetroEntrance } from './components/transit/MetroEntrance'
import { UndergroundStation } from './components/transit/UndergroundStation'
import { MetroTrain } from './components/transit/MetroTrain'
import { TransitHub } from './components/transit/TransitHub'
import { DioramaLandmarks } from './components/environment/DioramaLandmarks'
import { DioramaDetails } from './components/environment/DioramaDetails'
import { GreaterCityDistricts } from './components/environment/GreaterCityDistricts'
import { ExpandedWaterways } from './components/environment/ExpandedWaterways'
import { AerialActivity } from './components/environment/AerialActivity'
import { DashboardViewPanel } from './components/ui/DashboardViewPanel'
import { SatelliteCity } from './components/environment/SatelliteCity'

function App() {
  const weatherMode = useCityStore((state) => state.weatherMode)
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const selectedBuildingId = useCityStore((state) => state.selectedBuildingId)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const activeView = useCityStore((state) => state.activeView)

  const isNight = timeOfDay === 'night'

  // Determine dynamic background color matching time & weather conditions
  let bgColor = '#03070d' // Default night

  if (!isNight) {
    if (weatherMode === 'sunny') {
      bgColor = '#78a9bf' // Day Sunny
    } else if (weatherMode === 'rain') {
      bgColor = '#536b76' // Day Rain
    } else if (weatherMode === 'fog') {
      bgColor = '#929f9d' // Day Fog
    }
  } else {
    if (weatherMode === 'fog') {
      bgColor = '#121922' // Night Fog
    }
  }

  const hasPollutionHaze = activeEvent === 'pollutionSpike'
  const fogColor = isNight
    ? weatherMode === 'fog'
      ? '#151b24'
      : hasPollutionHaze
        ? '#101b1c'
      : '#080f1c'
    : weatherMode === 'fog'
      ? '#a7b1ad'
      : weatherMode === 'rain'
        ? '#637b84'
        : hasPollutionHaze
          ? '#748f88'
        : '#8db6c1'

  // Configure fog range: dense mist for fog mode, normal visibility for sunny/rain
  const fogNear = weatherMode === 'fog' ? 5 : weatherMode === 'rain' ? 20 : hasPollutionHaze ? 25 : 30
  const fogFar = weatherMode === 'fog' ? 32 : weatherMode === 'rain' ? (hasPollutionHaze ? 120 : 170) : hasPollutionHaze ? 180 : 250

  // Configure light intensities for Day vs Night
  const ambientIntensity = isNight ? 0.16 : 0.62
  const directionalIntensity = isNight ? 0.42 : 1.58

  return (
    <div className={`canvas-container${selectedBuildingId ? ' has-building-panel' : ''}`}>
      <div className="canvas-vignette" aria-hidden="true" />
      {/* Top Navigation Bar */}
      <TopNavigation />

      {/* Top Banner Alert Panel for active incidents (positioned under nav bar) */}
      <EventAlert />

      {/* Left-side City-wide Status Panel */}
      {activeView === 'overview' ? <CityStatus /> : <DashboardViewPanel />}

      {/* Right-side Info Panel for selected building */}
      <BuildingPanel />

      {/* Unified Command Control Deck at bottom center */}
      <CommandDeck />

      <StreetModeHelper />
      <StreetTouchControls />

      <Canvas
        dpr={[1, 1.5]}
        performance={{ min: 0.6 }}
        shadows={{ type: THREE.PCFShadowMap }}
        camera={{ position: [68, 58, 75], fov: 50, near: 0.1, far: 420 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isNight ? 0.96 : 1.12,
        }}
      >
        {/* Dynamic environment background */}
        <color attach="background" args={[bgColor]} />

        {/* Dynamic environmental fog */}
        <fog attach="fog" args={[fogColor, fogNear, fogFar]} />

        <SkyHorizon />

        {/* Lights (Day / Night modulated) */}
        <ambientLight intensity={ambientIntensity} />
        <hemisphereLight
          args={[isNight ? '#17304b' : '#d9f1ff', isNight ? '#070b10' : '#687264', isNight ? 0.2 : 0.78]}
        />
        <directionalLight
          position={[20, 25, 15]}
          intensity={directionalIntensity}
          color={isNight ? '#8fb8e8' : '#fff6df'}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-left={-24}
          shadow-camera-right={24}
          shadow-camera-top={24}
          shadow-camera-bottom={-24}
          shadow-camera-near={1}
          shadow-camera-far={70}
          shadow-bias={-0.0004}
          shadow-normalBias={0.025}
        />
        <directionalLight
          position={[-14, 10, -12]}
          intensity={isNight ? 0.1 : 0.24}
          color={isNight ? '#6ab5d8' : '#9bd7e5'}
        />

        {/* Ground Plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} receiveShadow>
          <planeGeometry args={[360, 300]} />
          <meshStandardMaterial
            color={weatherMode === 'rain' ? '#04080d' : '#070d14'}
            roughness={0.94}
            metalness={0.04}
          />
        </mesh>

        {/* Ground Grid Helper */}
        <Grid
          position={[0, -0.008, 0]}
          args={[50, 50]}
          cellSize={1}
          cellThickness={0.45}
          cellColor="#132737"
          sectionSize={5}
          sectionThickness={0.8}
          sectionColor="#29485b"
          fadeDistance={36}
          fadeStrength={1.4}
          infiniteGrid
        />

        <WorldTerrain />
        <DistantHills />
        <MountainRange />
        <CityOutskirts />
        <OutskirtVegetation />
        <ParkSpaces />
        <MetropolitanDistricts />
        <GreaterCityDistricts />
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
        <ExpandedTraffic />
        <AerialActivity />
        <CloudSystem />

        {/* Particle Rain System */}
        <RainSystem />

        {/* Modular 3D City Layout */}
        <City />

        <CameraController />
      </Canvas>
    </div>
  )
}

export default App

import { useCallback } from 'react'
import { PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { useCityStore } from '../../store/useCityStore'
import { qualityIsPinned } from '../../world/quality'

export function Effects() {
  const quality = useCityStore((state) => state.quality)
  const setQuality = useCityStore((state) => state.setQuality)
  const night = useCityStore((state) => state.timeOfDay === 'night')
  const stepDown = useCallback(() => { if (!qualityIsPinned()) setQuality('balanced') }, [setQuality])

  return (
    <>
      <PerformanceMonitor bounds={() => [28, 60]} onDecline={stepDown} />
      {quality === 'high' && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.25} intensity={night ? 0.75 : 0.5} radius={0.72} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <SMAA />
          <Vignette offset={0.25} darkness={0.42} />
        </EffectComposer>
      )}
    </>
  )
}

const paths = {
  pause: 'M8 5v14M16 5v14',
  play: 'M7 5l12 7-12 7z',
  sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  rain: 'M7 15a4.5 4.5 0 01.6-9A6 6 0 0119 8.500a3.300 3.300 0 01-1 6.500M8 18l-1 3M12.500 18l-1 3M17 18l-1 3',
  fog: 'M5 8h14M3 12h13M19 12h2M6 16h13M3 16h.01M8 20h9M8 4h8',
  sunset: 'M3 18h18M6 22h12M7 18a5 5 0 0110 0M12 3v6M9 6l3 3 3-3M4 11l1.500 1M20 11l-1.500 1',
  moon: 'M20 14.500A8.500 8.500 0 019.500 4a8.500 8.500 0 1010.500 10.500z',
  city: 'M3 21h18M5 21V9l6-3v15M11 21V3l8 4v14M14.500 10h1M14.500 14h1M8 12h.01M8 16h.01',
  focus: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M12 9a3 3 0 100 6 3 3 0 000-6z',
  walk: 'M13 3.500a1.500 1.500 0 11-.01 0M10 21l2-6-2.500-2.500L11 7.500l3 1 1.500 2.500 2.500 1M12 15l3 2 1 4M11 7.500L7.500 9.500 7 13',
  alert: 'M12 4L2.800 20h18.400zM12 10v4M12 17h.01',
  eye: 'M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  close: 'M6 6l12 12M18 6L6 18',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
} as const

export type IconName = keyof typeof paths

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}

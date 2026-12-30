export function LoadingScreen({ ready }: { ready: boolean }) {
  return (
    <div className={`loading-screen${ready ? ' is-ready' : ''}`} role="status" aria-hidden={ready}>
      <strong>NEXUS</strong>
      <span>Building the city</span>
      <i aria-hidden="true" />
    </div>
  )
}

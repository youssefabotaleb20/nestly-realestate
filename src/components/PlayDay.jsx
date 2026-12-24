import { light, usePlaying } from '../lib/light'

export default function PlayDay({ className = '' }) {
  const playing = usePlaying()
  return (
    <button type="button" onClick={() => (playing ? light.stop() : light.play())} className={`inline-flex items-center gap-2 whitespace-nowrap ${className}`}>
      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor">{playing ? <path d="M1 1h3.5v10H1zM7.5 1H11v10H7.5z" /> : <path d="M2 .5 11.5 6 2 11.5z" />}</svg>
      {playing ? 'Pause' : 'Play the day'}
    </button>
  )
}

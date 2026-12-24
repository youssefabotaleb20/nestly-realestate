import { DAY, clock, sunAt } from '../lib/sun'
import { light, useHour } from '../lib/light'

const SPAN = DAY.end - DAY.start
const HORIZON = 74 // percent from the top
const TICKS = [6, 9, 12, 15, 18]
const x = (hour) => ((hour - DAY.start) / SPAN) * 100
const y = (hour) => { const { altitude } = sunAt(hour); return HORIZON - (altitude > 0 ? altitude * 1.05 : altitude * 0.42) }

const points = Array.from({ length: 97 }, (_, i) => DAY.start + (i / 96) * SPAN)
const path = (list) => list.map((h, i) => `${i ? 'L' : 'M'}${x(h).toFixed(2)} ${y(h).toFixed(2)}`).join('')
const above = path(points.filter((h) => h >= 6 && h <= 18))
const whole = path(points)

/** The sun's real path over Cairo. Drag the sun along it to change the time of day. */
export default function SunArc({ className = '' }) {
  const hour = useHour()
  const up = sunAt(hour).altitude > 0
  return (
    <div className={className}>
      <div className="relative h-28 md:h-32">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <g fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke">
            <path d={`M0 ${HORIZON}H100`} strokeOpacity="0.45" vectorEffect="non-scaling-stroke" />
            <path d={whole} strokeOpacity="0.5" strokeDasharray="2 5" vectorEffect="non-scaling-stroke" />
            <path d={above} strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </g>
        </svg>
        <input
          type="range" min={DAY.start} max={DAY.end} step={1 / 12} value={hour}
          onChange={(e) => light.setHour(Number(e.target.value))}
          className="sun-range" aria-label="Time of day" aria-valuetext={clock(hour)}
        />
        <span
          aria-hidden="true"
          className={`sun-disc pointer-events-none absolute -ml-[17px] -mt-[17px] h-[34px] w-[34px] rounded-full border-2 border-ink transition-colors duration-300 ${up ? 'bg-sun' : 'bg-plaster'}`}
          style={{ left: `${x(hour)}%`, top: `${y(hour)}%` }}
        />
      </div>
      <div aria-hidden="true" className="relative h-6 text-sm">
        {TICKS.map((h) => (
          <span key={h} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${x(h)}%` }}>{h === 12 ? 'noon' : clock(h).replace(':00', '')}</span>
        ))}
      </div>
    </div>
  )
}

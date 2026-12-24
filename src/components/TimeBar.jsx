import { useEffect, useState } from 'react'
import { DAY, clock } from '../lib/sun'
import { light, useHour } from '../lib/light'
import PlayDay from './PlayDay'

/** Keeps the sun within reach once the big arc has scrolled away, and steps aside at the footer. */
export default function TimeBar() {
  const hour = useHour()
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setShown(e.isIntersecting), { rootMargin: '-45% 0px -45% 0px' })
    watch.observe(document.getElementById('homes'))
    return () => watch.disconnect()
  }, [])
  return (
    <div className={`fixed inset-x-3 bottom-3 z-20 mx-auto flex max-w-xl items-center gap-4 rounded-full bg-cypress px-5 py-2.5 text-white transition duration-300 ${shown ? '' : 'invisible translate-y-20 opacity-0'}`}>
      <span className="w-[4.8rem] shrink-0 font-semibold tabular-nums">{clock(hour)}</span>
      <input type="range" min={DAY.start} max={DAY.end} step={1 / 12} value={hour} onChange={(e) => light.setHour(Number(e.target.value))} aria-label="Time of day" aria-valuetext={clock(hour)} className="h-8 min-w-0 flex-1 accent-sun focus-visible:outline-white" />
      <PlayDay className="py-1.5 text-sm focus-visible:outline-white" />
    </div>
  )
}

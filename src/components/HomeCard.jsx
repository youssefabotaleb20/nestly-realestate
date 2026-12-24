import { motion } from 'framer-motion'
import { forwardRef, useMemo } from 'react'
import { clock, sunHours } from '../lib/sun'
import { useHour } from '../lib/light'
import { facing, plural, price } from '../lib/words'
import Model from './Model'

const percent = (hour) => ((hour - 6) / 12) * 100

function SunBar({ home }) {
  const hour = useHour()
  const room = home.rooms.find((r) => ['living', 'studio'].includes(r.type)).name
  const spans = useMemo(() => sunHours(home, room), [home, room])
  const name = room[0].toUpperCase() + room.slice(1)
  return (
    <div className="mt-4">
      <div aria-hidden="true" className="relative h-3 overflow-hidden rounded-full border border-soft">
        {spans.map((s) => <span key={s.from} className="absolute inset-y-0 bg-sun" style={{ left: `${percent(s.from)}%`, width: `${percent(s.to) - percent(s.from)}%` }} />)}
        {hour >= 6 && hour <= 18 && <span className="absolute inset-y-0 w-0.5 bg-ink" style={{ left: `calc(${percent(hour)}% - 1px)` }} />}
      </div>
      <p className="mt-2 text-sm">{name} sun: {spans.map((s) => `${clock(s.from)} to ${clock(s.to)}`).join(', then ')}</p>
    </div>
  )
}

// AnimatePresence measures the card as it leaves, so it needs the ref.
const HomeCard = forwardRef(function HomeCard({ home, saved, onSave, onOpen, scaleRef }, ref) {
  return (
    <motion.li ref={ref} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="flex flex-col">
      <Model home={home} scaleRef={scaleRef} className="aspect-[1.21]" label={`Model of the ${home.name.toLowerCase()} in ${home.area}`} />
      <div className="mt-3 flex items-start justify-between gap-4">
        <div>
          <h3 className="narrow text-[2rem]">{home.name}</h3>
          <p className="mt-1.5">{home.area}, {home.city}</p>
        </div>
        <button type="button" aria-pressed={saved} aria-label={`Save the ${home.name.toLowerCase()}`} onClick={() => onSave(home.id)} className="-mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-line">
          <motion.svg key={saved} initial={saved ? { scale: 0.6 } : false} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }} aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7"><path d="M12 20.3S3.5 15.4 3.5 9.3A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.7c0 6.1-8.5 11-8.5 11Z" /></motion.svg>
        </button>
      </div>
      <p className="mt-3 text-lg font-semibold">{price(home)}</p>
      <p className="mt-1 leading-relaxed">{plural(home.beds, 'bedroom')}, {plural(home.baths, 'bathroom')}, {home.size} m². {facing(home)}.</p>
      <p className="mt-1 leading-relaxed text-soft">{home.line}</p>
      <SunBar home={home} />
      <button type="button" onClick={() => onOpen(home.id)} className="link mt-3 self-start py-1.5 font-semibold">Open the big model</button>
    </motion.li>
  )
})

export default HomeCard

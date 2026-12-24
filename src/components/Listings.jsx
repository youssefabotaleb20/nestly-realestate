import { AnimatePresence, animate } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { prefersStill } from '../lib/light'
import { HOMES } from '../lib/plan'
import { matches } from '../lib/words'
import HomeCard from './HomeCard'

const FILTERS = [['all', 'All'], ['sale', 'For sale'], ['rent', 'For rent'], ['luxury', 'Luxury'], ['saved', 'Saved']]

export default function Listings({ filter, onFilter, query, onQuery, saved, onSave, onOpen }) {
  const [sameScale, setSameScale] = useState(false)
  const scale = useRef(0)

  useEffect(() => {
    const show = (v) => { scale.current = v; scale.listeners?.forEach((fn) => fn()) }
    if (prefersStill()) return show(sameScale ? 1 : 0)
    const run = animate(scale.current, sameScale ? 1 : 0, { duration: 0.9, ease: [0.3, 0, 0.1, 1], onUpdate: show })
    return () => run.stop()
  }, [sameScale])

  const inFilter = (h) => filter === 'all' || h.deal === filter || (filter === 'luxury' && h.luxury) || (filter === 'saved' && saved.includes(h.id))
  const shown = HOMES.filter((h) => inFilter(h) && matches(h, query))
  const nothingSaved = filter === 'saved' && !saved.length

  return (
    <section id="homes" aria-labelledby="homes-title" className="mx-auto max-w-[1440px] scroll-mt-[-2rem] px-5 py-20 md:px-10 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <h2 id="homes-title" className="narrow text-6xl md:text-8xl">Six homes, one sun</h2>
        <button type="button" role="switch" aria-checked={sameScale} onClick={() => setSameScale(!sameScale)} className="flex items-center gap-3 py-2">
          <span aria-hidden="true" className={`relative h-7 w-12 rounded-full border-2 border-ink ${sameScale ? 'bg-ink' : ''}`}><span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full transition-transform ${sameScale ? 'translate-x-5 bg-sky' : 'bg-ink'}`} /></span>
          Show at the same scale
        </button>
      </div>
      <div role="group" aria-label="Filter homes" className="mt-7 flex flex-wrap items-center gap-2">
        {FILTERS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => onFilter(id)} className="chip">{label}{id === 'saved' && saved.length > 0 ? ` (${saved.length})` : ''}</button>
        ))}
        {query.trim() && <button type="button" onClick={() => onQuery('')} className="link px-3 py-2">Clear “{query.trim()}”</button>}
      </div>
      <p aria-live="polite" className="sr-only">{shown.length} homes shown</p>

      {shown.length > 0 ? (
        <ul className="mt-12 grid gap-x-10 gap-y-20 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((h) => <HomeCard key={h.id} home={h} saved={saved.includes(h.id)} onSave={onSave} onOpen={onOpen} scaleRef={scale} />)}
          </AnimatePresence>
        </ul>
      ) : (
        <div className="mt-16 max-w-[46ch] text-lg leading-relaxed">
          <p>{nothingSaved ? 'You haven’t saved a home yet. Use the heart beside a home’s name to keep it here.' : 'No home matches that. Try an area, such as Maadi, or a room, such as terrace.'}</p>
          <button type="button" onClick={() => { onFilter('all'); onQuery('') }} className="mt-5 rounded-lg bg-button px-6 py-3.5 font-semibold text-on-button">Show all homes</button>
        </div>
      )}
    </section>
  )
}

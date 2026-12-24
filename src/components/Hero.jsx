import { useRef } from 'react'
import { HOMES } from '../lib/plan'
import { price, facing } from '../lib/words'
import { clock, sunAt, sunlitRooms } from '../lib/sun'
import { useHour } from '../lib/light'
import Model, { START_TURN } from './Model'
import PlayDay from './PlayDay'
import SunArc from './SunArc'

const list = new Intl.ListFormat('en', { type: 'conjunction' })

function Reading({ home }) {
  const hour = useHour()
  const { altitude } = sunAt(hour)
  const rooms = sunlitRooms(home, hour).filter((name) => !name.includes('bathroom'))
  let text
  if (altitude < 0) text = hour < 12 ? 'The sun is not up yet.' : 'The sun has set and the lamps are on.'
  else if (rooms.length) text = `Sun reaches the ${list.format(rooms.length > 3 ? [...rooms.slice(0, 3), 'more'] : rooms).replace(/^the /, '')}.`
  else text = altitude < 3 ? 'The sun is on the horizon.' : 'No room has direct sun right now.'
  return (
    <div>
      <p className="narrow text-5xl tabular-nums md:text-6xl">{clock(hour)}</p>
      <p className="mt-2 min-h-[3em] max-w-[34ch] leading-normal">{text}</p>
    </div>
  )
}

export default function Hero({ home, onHome, query, onQuery, deal, onDeal }) {
  const turn = useRef(START_TURN)
  const step = (by) => onHome(HOMES[(HOMES.indexOf(home) + by + HOMES.length) % HOMES.length].id)
  const search = (e) => {
    e.preventDefault()
    e.currentTarget.querySelector('input').blur()
    document.getElementById('homes').scrollIntoView()
  }
  const arrow = 'grid h-11 w-11 place-items-center rounded-full border border-line hover:border-ink'

  return (
    <section id="hero" aria-label="See a home through the day" className="mx-auto max-w-[1440px] px-5 md:px-10">
      <div className="grid gap-x-6 lg:min-h-[calc(100svh-5.5rem)] lg:grid-cols-12 lg:grid-rows-[auto_1fr_auto]">
        <div className="pt-4 lg:col-span-5 lg:row-start-1 lg:pt-10">
          <h1 className="narrow text-[clamp(3.4rem,8.4vw,8.25rem)]">See the light before the flat</h1>
        </div>

        <div className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          <Model key={home.id} home={home} turnRef={turn} eager className="aspect-[1.18] lg:aspect-auto lg:h-full lg:min-h-[460px]" label={`Model of the ${home.name.toLowerCase()} in ${home.area}. Use the left and right arrow keys to turn it.`} />
        </div>

        <div className="order-last mt-10 lg:order-none lg:col-span-5 lg:row-start-2 lg:mt-7">
          <p className="max-w-[42ch] text-lg leading-relaxed text-soft">Every home on Nestly is a model, set to face the way the home does. Drag the sun to see which rooms it reaches and when, or turn the model to look around.</p>
          <form onSubmit={search} role="search" className="mt-6 flex max-w-[34rem] flex-col gap-2 sm:flex-row">
            <label className="flex flex-1 items-center rounded-lg bg-plaster text-[#10241a]">
              <span className="sr-only">Area or type of home</span>
              <input type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Zamalek, studio, garden" className="w-full rounded-lg bg-transparent px-4 py-3.5 placeholder:text-[#56655c]" />
            </label>
            <label className="flex rounded-lg bg-plaster text-[#10241a]">
              <span className="sr-only">Buy or rent</span>
              <select value={['sale', 'rent'].includes(deal) ? deal : 'all'} onChange={(e) => onDeal(e.target.value)} className="w-full rounded-lg border-r-[12px] border-transparent bg-transparent py-3.5 pl-4">
                <option value="all">Buy or rent</option>
                <option value="sale">Buy</option>
                <option value="rent">Rent</option>
              </select>
            </label>
            <button type="submit" className="rounded-lg bg-button px-6 py-3.5 font-semibold text-on-button">Search</button>
          </form>
        </div>

        <div className="mt-4 grid gap-x-6 gap-y-5 pb-6 lg:col-span-12 lg:row-start-3 lg:grid-cols-12 lg:items-end">
          <div className="flex items-start justify-between gap-4 lg:col-span-3 lg:block"><Reading home={home} /><PlayDay className="link mt-3 py-1 lg:mt-0" /></div>
          <SunArc className="lg:col-span-6" />
          <div className="flex items-end justify-between gap-4 lg:col-span-3 lg:flex-col lg:items-end lg:text-right">
            <div className="flex gap-2 max-lg:order-last">
              <button type="button" onClick={() => step(-1)} aria-label="Previous home" className={arrow}><svg aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m11 4-5 5 5 5" /></svg></button>
              <button type="button" onClick={() => step(1)} aria-label="Next home" className={arrow}><svg aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m7 4 5 5-5 5" /></svg></button>
            </div>
            <p aria-live="polite" className="leading-normal"><strong className="font-semibold">{home.name}, {home.area}</strong><br />{price(home)}<br />{facing(home)}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

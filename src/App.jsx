import { MotionConfig } from 'framer-motion'
import { useEffect, useState } from 'react'
import Agents from './components/Agents'
import Footer from './components/Footer'
import Hero from './components/Hero'
import Listings from './components/Listings'
import Navbar from './components/Navbar'
import PortfolioNotice from './components/PortfolioNotice'
import TimeBar from './components/TimeBar'
import { light, prefersStill } from './lib/light'
import { homeById } from './lib/plan'

const read = (store, key) => { try { return JSON.parse(store().getItem(key)) } catch { return null } }
const write = (store, key, value) => { try { store().setItem(key, JSON.stringify(value)) } catch { /* storage blocked: lasts until reload */ } }
const local = () => window.localStorage
const session = () => window.sessionStorage

export default function App() {
  const [homeId, setHomeId] = useState('pool-villa')
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [saved, setSaved] = useState(() => { const s = read(local, 'nestly-saved'); return Array.isArray(s) ? s.filter(homeById) : [] })
  const [notice, setNotice] = useState(false)

  useEffect(() => { light.intro() }, [])
  // Once per browser session, after the first model has been built.
  useEffect(() => {
    if (read(session, 'nestly-notice')) return
    const id = setTimeout(() => setNotice(true), prefersStill() ? 900 : 3600)
    return () => clearTimeout(id)
  }, [])
  const closeNotice = () => { write(session, 'nestly-notice', true); setNotice(false) }

  const toggleSaved = (id) => {
    const next = saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id]
    setSaved(next)
    write(local, 'nestly-saved', next)
  }
  const open = (id) => { setHomeId(id); document.getElementById('top').scrollIntoView() }
  // The nav is a fresh start, so an old search can't hide the homes it leads to.
  const browse = (deal) => { setFilter(deal); setQuery('') }

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="scroll-mt-0">
        <a href="#homes" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-plaster focus:p-4 focus:text-[#10241a]">Skip to the homes</a>
        <Navbar onDeal={browse} />
        <main>
          <Hero home={homeById(homeId)} onHome={setHomeId} query={query} onQuery={setQuery} deal={filter} onDeal={setFilter} />
          <Listings filter={filter} onFilter={setFilter} query={query} onQuery={setQuery} saved={saved} onSave={toggleSaved} onOpen={open} />
          <Agents onOpen={open} />
        </main>
        <TimeBar />
        <Footer onNotice={() => setNotice(true)} />
        <PortfolioNotice open={notice} onClose={closeNotice} />
      </div>
    </MotionConfig>
  )
}

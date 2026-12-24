import { useSyncExternalStore } from 'react'
import { animate } from 'framer-motion'
import { DAY, skyAt } from './sun'

// The time of day, shared by every model and by the page itself. It changes up to 60 times a second
// while the sun is dragged, so it lives outside React and only the parts that need it subscribe.
const listeners = new Set()
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
let state = { hour: 16, playing: false }
let running = null

function set(next) {
  state = { ...state, ...next }
  const sky = skyAt(state.hour)
  const root = document.documentElement
  root.style.setProperty('--sky', sky.css)
  root.toggleAttribute('data-night', sky.dark)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', sky.css)
  listeners.forEach((fn) => fn())
}

function sweep(from, to, duration, ease, playing) {
  running?.stop()
  set({ hour: from, playing })
  running = animate(from, to, { duration, ease, onUpdate: (hour) => set({ hour }), onComplete: () => set({ playing: false }) })
}

export const light = {
  get: () => state,
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },
  setHour(hour) { running?.stop(); set({ hour: Math.min(DAY.end, Math.max(DAY.start, hour)), playing: false }) },
  stop() { running?.stop(); set({ playing: false }) },
  /** Sunrise to lamplight in ten seconds. It only runs when asked, so it also runs with reduced motion on. */
  play() { sweep(5.8, 20.5, 10, 'linear', true) },
  intro() { if (!reduced.matches) sweep(7, 16, 2.6, [0.3, 0, 0.2, 1], false) },
}

set({})

export const useHour = () => useSyncExternalStore(light.subscribe, () => state.hour)
export const usePlaying = () => useSyncExternalStore(light.subscribe, () => state.playing)
export const prefersStill = () => reduced.matches

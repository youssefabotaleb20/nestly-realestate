import { useEffect, useRef, useState } from 'react'
import { animate } from 'framer-motion'
import { light, prefersStill } from '../lib/light'

const posters = import.meta.glob('../assets/models/*.webp', { eager: true, import: 'default' })
export const START_TURN = 205

// three.js is most of the site's weight, so it loads after the page is readable. If it can't run
// (no WebGL), everyone still sees the pictures and the rest of the site works.
let engine
const loadEngine = () => (engine ??= import('../model/engine').then((m) => m.createEngine()).catch(() => null))

/** One home, drawn in the current light. It redraws only while on screen and only when something changed. */
export default function Model({ home, turnRef, scaleRef, onTurn, className = '', label, eager = false }) {
  const canvas = useRef(null)
  const redraw = useRef(() => {})
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const poster = posters[`../assets/models/${home.id}.webp`]

  useEffect(() => {
    const el = canvas.current
    let gone = false
    let onScreen = false
    let frame = 0
    let build = prefersStill() ? 1 : 0
    let rising = null
    let draw = null

    const paint = () => {
      frame = 0
      if (gone || !onScreen || !draw) return
      draw.draw(el, home.id, { hour: light.get().hour, build, turn: turnRef?.current ?? START_TURN, sameScale: scaleRef?.current ?? 0 })
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(paint) }
    redraw.current = request

    const start = () => {
      if (!draw || !onScreen) return
      setReady(true)
      if (build === 0 && !rising) rising = animate(0, 1, { duration: eager ? 2.4 : 1.7, ease: 'linear', onUpdate: (v) => { build = v; request() } })
      request()
    }
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.round(el.clientWidth * ratio)
      const h = Math.round(el.clientHeight * ratio)
      if (el.width !== w || el.height !== h) { el.width = w; el.height = h; request() }
    })
    resize.observe(el)
    const watch = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      if (!onScreen) return
      loadEngine().then((e) => {
        if (gone) return
        if (!e) return setFailed(true)
        draw = e
        start()
      })
    }, { threshold: 0.15 })
    watch.observe(el)
    const off = light.subscribe(request)

    return () => { gone = true; rising?.stop(); cancelAnimationFrame(frame); resize.disconnect(); watch.disconnect(); off() }
  }, [home.id, turnRef, scaleRef, eager])

  // Dragging sideways turns the model; dragging up and down still scrolls the page.
  const drag = useRef(null)
  const turnBy = (degrees) => { turnRef.current += degrees; redraw.current(); onTurn?.(turnRef.current) }
  const handlers = turnRef && {
    onPointerDown: (e) => { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId) },
    onPointerMove: (e) => { if (drag.current !== null) { turnBy((e.clientX - drag.current) * 0.45); drag.current = e.clientX } },
    onPointerUp: () => { drag.current = null },
    onPointerCancel: () => { drag.current = null },
    onKeyDown: (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); turnBy(-15) }
      if (e.key === 'ArrowRight') { e.preventDefault(); turnBy(15) }
    },
    tabIndex: 0, role: 'group', 'aria-roledescription': 'model you can turn',
  }

  useEffect(() => {
    if (!scaleRef) return
    scaleRef.listeners ??= new Set()
    const fn = () => redraw.current()
    scaleRef.listeners.add(fn)
    return () => scaleRef.listeners.delete(fn)
  }, [scaleRef])

  return (
    <div className={`relative ${turnRef ? 'cursor-grab select-none active:cursor-grabbing' : ''} ${className}`} style={turnRef && { touchAction: 'pan-y' }} {...handlers} aria-label={label}>
      {!ready && <img src={poster} alt="" className={`absolute inset-0 h-full w-full object-contain ${eager && !failed && !prefersStill() ? 'opacity-0' : ''}`} />}
      <canvas ref={canvas} role="img" aria-label={label} className="absolute inset-0 h-full w-full" />
    </div>
  )
}

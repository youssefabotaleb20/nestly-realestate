import { useEffect, useRef } from 'react'
import { PORTFOLIO_URL } from '../lib/links'

/** Says this is a portfolio project. A native <dialog>, so focus, Escape and the backdrop come for free. */
export default function PortfolioNotice({ open, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    ref.current.showModal()
    const { overflow } = document.documentElement.style
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = overflow }
  }, [open])
  if (!open) return null

  return (
    <dialog ref={ref} aria-labelledby="notice-title" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()} className="notice m-auto w-[min(540px,calc(100vw-32px))] overflow-hidden rounded-xl bg-cypress p-0 text-white">
      <svg aria-hidden="true" viewBox="0 0 300 200" className="notice-light absolute -top-6 right-[-30px] h-[150px] md:h-[240px]" style={{ transform: 'skewX(-32deg)' }} fill="#ffc02e" fillOpacity="0.2"><path d="M0 0h140v95H0zM150 0h140v95H150zM0 105h140v95H0zM150 105h140v95H150z" /></svg>
      <div className="relative grid gap-5 p-7 md:p-10">
        <h2 id="notice-title" className="narrow text-[2.8rem] md:text-6xl">This is a portfolio project</h2>
        <p className="text-lg leading-normal">Nestly isn’t a real estate company. Youssef Abotaleb designed and built it to show his front-end work.</p>
        <p className="leading-normal text-[#dbe8df]">The homes, prices and agents are invented. Your saved homes stay in this browser and nothing you type is sent anywhere.</p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <button type="button" autoFocus onClick={() => ref.current.close()} className="flex-1 rounded-lg bg-white px-5 py-4 font-semibold text-cypress focus-visible:outline-sun">Look around</button>
          <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" className="flex-1 rounded-lg border border-white/50 px-5 py-4 text-center font-semibold hover:border-white focus-visible:outline-sun">See his portfolio</a>
        </div>
      </div>
    </dialog>
  )
}

import { PORTFOLIO_URL } from '../lib/links'

export default function Footer({ onNotice }) {
  return (
    <footer className="bg-cypress text-white">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 pb-32 pt-16 md:grid-cols-12 md:px-10">
        <p className="narrow text-5xl md:col-span-5">Nestly is a portfolio project</p>
        <div className="grid max-w-[58ch] gap-4 leading-relaxed md:col-span-7">
          <p>Youssef Abotaleb designed and built it. The homes, prices and agents are invented, and nothing here can be bought or rented.</p>
          <p>The sun is calculated for Cairo on an equinox day. It ignores neighbouring buildings and trees.</p>
          <p className="flex flex-wrap gap-x-7 gap-y-1">
            <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" className="link py-1.5 font-semibold">See Youssef’s portfolio</a>
            <button type="button" onClick={onNotice} className="link py-1.5">About this demo</button>
            <a href="#top" className="link py-1.5">Back to the top</a>
          </p>
        </div>
      </div>
    </footer>
  )
}

import { AGENTS } from '../data/agents'
import { HOMES } from '../lib/plan'

export default function Agents({ onOpen }) {
  return (
    <section id="agents" aria-labelledby="agents-title" className="mx-auto max-w-[1440px] px-5 pb-24 md:px-10 md:pb-32">
      <h2 id="agents-title" className="narrow text-6xl md:text-8xl">Who shows them</h2>
      <ul className="mt-10">
        {AGENTS.map((agent) => (
          <li key={agent.id} className="grid gap-x-10 gap-y-3 border-t border-line py-7 md:grid-cols-12 md:items-baseline">
            <h3 className="narrow text-4xl md:col-span-4">{agent.name}</h3>
            <p className="md:col-span-4">{agent.covers}</p>
            <p className="flex flex-wrap gap-x-6 gap-y-1 md:col-span-4">
              {HOMES.filter((h) => h.agent === agent.id).map((h) => <button key={h.id} type="button" onClick={() => onOpen(h.id)} className="link py-1">{h.name}</button>)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

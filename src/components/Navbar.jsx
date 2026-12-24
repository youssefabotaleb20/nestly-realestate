export default function Navbar({ onDeal }) {
  const link = 'py-2 underline-offset-8 hover:underline'
  return (
    <header className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-4 md:px-10">
      <a href="#top" className="narrow text-[1.9rem]" aria-label="Nestly, back to the top">Nestly</a>
      <nav aria-label="Main" className="flex gap-5 md:gap-9">
        <a href="#homes" className={link} onClick={() => onDeal('sale')}>Buy</a>
        <a href="#homes" className={link} onClick={() => onDeal('rent')}>Rent</a>
        <a href="#agents" className={link}>Agents</a>
      </nav>
    </header>
  )
}

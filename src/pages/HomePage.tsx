import { Link } from 'react-router-dom'

export function HomePage() {
  return (
    <section className="max-w-3xl py-8 sm:py-16">
      <p className="text-base font-medium text-slate-500">Hello, I’m</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
        David Li
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
        I’m an outgoing, energetic problem solver who stays composed under pressure
        and enjoys finding creative approaches to difficult challenges. I learn
        quickly, communicate clearly, and have strengthened my leadership skills
        through several leadership roles. Organized and dependable, I manage my time
        carefully, follow through on commitments, and make room for the outdoor
        activities I love, including hiking, fishing, diving, and golf.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/experience"
          className="rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700"
        >
          View Experience
        </Link>
        <Link
          to="/projects"
          className="rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-slate-400 hover:text-slate-950"
        >
          View Projects
        </Link>
      </div>
    </section>
  )
}

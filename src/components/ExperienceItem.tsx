import type { Experience } from '../data/experiences'

interface ExperienceItemProps {
  experience: Experience
}

export function ExperienceItem({ experience }: ExperienceItemProps) {
  return (
    <article className="relative pb-10 pl-8 last:pb-0">
      <span
        aria-hidden="true"
        className="absolute -left-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-white bg-slate-500"
      />

      <p className="text-sm font-medium text-slate-500">{experience.dateRange}</p>
      <h2 className="mt-1 text-xl font-semibold text-slate-950">{experience.role}</h2>
      <div className="mt-1 flex flex-col gap-1 text-sm text-slate-600 sm:flex-row sm:justify-between">
        <p>{experience.organization}</p>
        <p>{experience.location}</p>
      </div>

      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
        {experience.bulletPoints.map((bulletPoint, index) => (
          <li key={`${experience.id}-bullet-${index}`}>{bulletPoint}</li>
        ))}
      </ul>

      <ul aria-label="Technologies" className="mt-4 flex flex-wrap gap-2">
        {experience.technologies.map((technology, index) => (
          <li
            key={`${experience.id}-technology-${index}`}
            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600"
          >
            {technology}
          </li>
        ))}
      </ul>
    </article>
  )
}

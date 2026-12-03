import { ExperienceItem } from '../components/ExperienceItem'
import { PageHeader } from '../components/PageHeader'
import { experiences } from '../data/experiences'

export function ExperiencePage() {
  return (
    <section>
      <PageHeader
        title="Experience"
        description="My professional experience, listed in reverse chronological order."
      />

      <div className="ml-2 border-l border-slate-300">
        {experiences.map((experience) => (
          <ExperienceItem key={experience.id} experience={experience} />
        ))}
      </div>
    </section>
  )
}

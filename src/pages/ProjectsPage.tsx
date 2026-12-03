import { PageHeader } from '../components/PageHeader'
import { ProjectCard } from '../components/ProjectCard'
import { projects } from '../data/projects'

export function ProjectsPage() {
  return (
    <section>
      <PageHeader
        title="Projects"
        description="Projects will be added here."
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  )
}

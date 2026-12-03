import type { Project } from '../data/projects'

interface ProjectCardProps {
  project: Project
}

interface ProjectLinkProps {
  href: string
  label: string
}

function ProjectLink({ href, label }: ProjectLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-sm font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-slate-950"
    >
      {label}
    </a>
  )
}

export function ProjectCard({ project }: ProjectCardProps) {
  const hasLinks = project.overviewUrl || project.liveUrl || project.githubUrl

  return (
    <article className="flex h-full flex-col rounded-lg border border-slate-200 p-6">
      <h2 className="text-xl font-semibold text-slate-950">{project.title}</h2>
      <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">
        {project.description}
      </p>

      <ul aria-label="Technologies" className="mt-5 flex flex-wrap gap-2">
        {project.technologies.map((technology, index) => (
          <li
            key={`${project.id}-technology-${index}`}
            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600"
          >
            {technology}
          </li>
        ))}
      </ul>

      {hasLinks ? (
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-slate-200 pt-4">
          {project.overviewUrl ? (
            <ProjectLink href={project.overviewUrl} label="Overview" />
          ) : null}
          {project.liveUrl ? <ProjectLink href={project.liveUrl} label="Live Site" /> : null}
          {project.githubUrl ? <ProjectLink href={project.githubUrl} label="GitHub" /> : null}
        </div>
      ) : null}
    </article>
  )
}

export interface Project {
  id: string
  title: string
  description: string
  technologies: string[]
  overviewUrl?: string
  liveUrl?: string
  githubUrl?: string
}

export const projects: Project[] = []

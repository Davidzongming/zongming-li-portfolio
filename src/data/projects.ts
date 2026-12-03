export interface Project {
  id: string
  title: string
  description: string
  technologies: string[]
  overviewUrl?: string
  liveUrl?: string
  githubUrl?: string
}

export const projects: Project[] = [
  {
    id: 'muse-clicker',
    title: 'Muse Clicker',
    description:
      'Built a configurable macOS menu bar utility that automatically approves matched permission prompts so AI agents can keep working. It handles accessible prompts in covered windows and across macOS Spaces, supports dry-run previews, and records decisions in a local log. Muse was the first tested use case.',
    technologies: ['Swift', 'AppKit', 'macOS Accessibility API', 'Vision OCR', 'ScreenCaptureKit', 'Core Graphics'],
    githubUrl: 'https://github.com/Davidzongming/muse-clicker',
  },
]

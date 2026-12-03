export interface Experience {
  id: string
  dateRange: string
  role: string
  organization: string
  location: string
  bulletPoints: string[]
  technologies: string[]
}

// Keep entries in reverse chronological order.
export const experiences: Experience[] = [
  {
    id: 'belong-automotive-technology',
    dateRange: '03/2026 - Present',
    role: 'Software Engineering & IT Intern',
    organization: 'Belong Automotive Technology, LLC.',
    location: 'Remote',
    bulletPoints: [
      'Develop custom Odoo ERP modules and interfaces in Python and XML, automating workflows for vendor onboarding, purchasing, inventory, delivery, quality, and invoicing.',
      'Implement PostgreSQL-backed data models, role-based access controls, and automated RFQ-to-PO, shipment-tracking, and supplier-evaluation workflows; test changes locally in Docker before deployment.',
      'Diagnose and resolve Microsoft 365, Entra ID, and Intune issues across authentication, device enrollment, software deployment, permissions, email, and network access.',
    ],
    technologies: [
      'Python',
      'Odoo',
      'PostgreSQL',
      'Docker',
      'XML',
      'Microsoft 365',
      'Entra ID',
      'Intune',
    ],
  },
  {
    id: 'project-emory',
    dateRange: '12/2025 - Present',
    role: 'Project Engineer (Software Engineering)',
    organization: 'Project Emory',
    location: 'Atlanta, GA',
    bulletPoints: [
      'Developed full-stack employee directory features in Next.js, connecting profile interfaces to Supabase-backed APIs so users can securely view, edit, and save profile data.',
      "Built the employee directory's profile-editing system, allowing users to update and save their information while limiting job-title changes to administrators.",
    ],
    technologies: ['Next.js', 'TypeScript', 'Prisma', 'Supabase', 'REST APIs', 'Git'],
  },
  {
    id: 'dapu-asset-management',
    dateRange: '06/2024 - 08/2024',
    role: 'AI Analyst Intern',
    organization: 'Dapu Asset Management Co., Ltd.',
    location: 'Shanghai, China (Onsite)',
    bulletPoints: [
      'Built Python data pipelines that integrated FRED, Serper, Jina, and OpenAI APIs to collect and consolidate market and macroeconomic data, reducing manual research time by approximately 50%.',
      'Automated weekly investment-research dashboards and summary tables with reusable pandas scripts, standardizing recurring data preparation and reporting.',
      'Improved research output consistency by approximately 7% by testing prompt, retrieval, and model configurations.',
    ],
    technologies: ['Python', 'pandas', 'REST APIs', 'OpenAI API', 'Jina', 'FRED', 'Serper'],
  },
  {
    id: 'shanghai-quannren-biological-technology',
    dateRange: '06/2021 - 06/2023',
    role: 'Sales & Marketing Intern',
    organization: 'Shanghai Quannren Biological Technology Co., Ltd.',
    location: 'Remote',
    bulletPoints: [
      'Identified recurring product issues and feature requests by analyzing customer feedback and usage data in Excel, informing product-improvement priorities.',
    ],
    technologies: ['Excel'],
  },
]

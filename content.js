// Saved from the local portfolio editor. Public content lives in this file.
export const profile = {
  "name": "Zongming Li",
  "headline": "Computer Science & Applied Mathematics",
  "introduction": "I’m interested in software engineering and systems improvement. My experience includes full-stack applications, research data pipelines, workflow automation, and IT support.",
  "initials": "ZL",
  "location": "Atlanta, GA",
  "email": "lzm041201@gmail.com",
  "github": "https://github.com/Davidzongming",
  "linkedin": "https://www.linkedin.com/in/zongming-li-a2b382316/",
  "resumePath": "/resume.pdf",
  "resumeViewerPath": "/assets/resume.html",
  "education": {
    "school": "Emory University",
    "degree": "Bachelor of Science in Computer Science and Applied Mathematics",
    "graduation": "Expected May 2028",
    "gpa": "3.7 / 4.0",
    "coursework": [
      "Data Structures & Algorithms",
      "Database Systems",
      "System Programming",
      "Computer Architecture",
      "Artificial Intelligence",
      "Machine Learning",
      "Numerical Analysis",
      "Human-Computer Interaction"
    ]
  },
  "reviewNotes": [
    "User confirmed Zongming Li as the public name and zongmingli as the project identifier.",
    "Blueprint mentions a Georgia Tech Industrial Engineering dual-degree path; resume lists Emory only. Georgia Tech omitted pending confirmation.",
    "User approved the October 28 resume for now; replace resume.pdf when the updated version is ready."
  ]
};

export const experience = [
  {
    "id": "exp-4e46d280",
    "company": "Eagle International",
    "role": "Full-Stack Developer, Student Team Contributor",
    "dates": "Sep 2026 — Dec 2026",
    "categories": [],
    "summary": "Helped build a campus community platform for students at Emory’s Atlanta and Oxford campuses. The team product is available on the web and Apple App Store, bringing together events, group chats, restaurant discovery, and ridesharing. My work focused on full-stack event discovery, maps, shared APIs, and tested improvements to the user experience.",
    "bullets": [
      "Built event discovery from the React interface through TypeScript/Fastify APIs to MySQL queries. Added custom date ranges and price limits, refined distance and skill filters, and supported 3 sorting options: start time, newest, and distance.",
      "Made multi-page event results consistent by using a separate pagination cursor for each sorting mode and stable ID tie-breakers. Added integration tests for page order and cursors used with the wrong sorting mode.",
      "Expanded Food Map with map and list views, distance and rating sorting, and restaurant creation. Built place search, map-pin selection, and map-link handling so students can choose locations without entering coordinates.",
      "Kept shared APIs consistent across the website and iOS app by updating the OpenAPI contract, generated web types, and iOS contract copy. Added backend integration tests and frontend tests for filters, place search, and activity drafts.",
      "Implemented and submitted for review: system/light/dark themes, unsending messages, and profile-photo upload, replacement, and deletion across web and iOS, including APIs and database migrations. Also submitted clearer Messages navigation with a separate Notifications entry.",
      "Validated the cross-platform feature submission with 438 passing automated tests (273 backend and 165 web), successful web/backend builds, and a successful Swift API-client build. These results cover the submitted version; the feature PRs were awaiting merge as of November 19, 2026."
    ],
    "stack": [
      "React",
      "TypeScript",
      "Node.js / Fastify",
      "MySQL",
      "Drizzle ORM",
      "OpenAPI",
      "SwiftUI",
      "Vitest",
      "Git / GitHub"
    ]
  },
  {
    "id": "belong",
    "company": "Belong Automotive Technology",
    "role": "Software Engineering & IT Intern",
    "dates": "Mar 2026 — Present",
    "categories": [
      "Software",
      "Operations"
    ],
    "summary": "Software development, business-workflow automation, and IT support.",
    "bullets": [
      "Built and tested 8 mobile-responsive Careers screens plus a My Profile page on the development site.",
      "Created 9 Dataverse tables and 11 automated workflows to support recruiting and application management.",
      "Configured access for 5 business roles with 21 server-side permission rules and resolved 2 access-control issues during testing.",
      "Develop Odoo modules in Python and XML for vendor onboarding, purchasing, inventory, delivery, quality, and invoicing; test changes locally in Docker.",
      "Support Microsoft 365, Entra ID, and Intune across authentication, device enrollment, permissions, and software deployment.",
      "Planned next phase: an employee training page with videos, quizzes, attendance tracking, and certificates."
    ],
    "stack": [
      "Python",
      "Odoo",
      "PostgreSQL",
      "Docker",
      "Power Platform",
      "Microsoft 365"
    ]
  },
  {
    "id": "emory",
    "company": "Project Emory",
    "role": "Project Engineer, Software Engineering",
    "dates": "Dec 2025 — May 2026",
    "categories": [
      "Software"
    ],
    "summary": "Full-stack employee-directory and profile-editing features.",
    "bullets": [
      "Developed employee-directory views and profile-editing interfaces in Next.js and TypeScript.",
      "Connected profile features to Supabase-backed APIs so users can view, edit, and save their information.",
      "Restricted job-title changes to administrators while allowing users to manage their own profile information."
    ],
    "stack": [
      "Next.js",
      "TypeScript",
      "Prisma",
      "Supabase",
      "REST APIs"
    ]
  },
  {
    "id": "dapu",
    "company": "Dapu Asset Management",
    "role": "AI Analyst Intern",
    "dates": "Jun 2024 — Aug 2024",
    "categories": [
      "Data"
    ],
    "summary": "Market-data pipelines and automated investment-research reporting.",
    "bullets": [
      "Built Python pipelines integrating FRED, Serper, Jina, and OpenAI APIs to consolidate market and macroeconomic data, reducing manual research time by approximately 50%.",
      "Automated weekly research dashboards and summary tables with reusable pandas scripts, standardizing recurring data preparation and reporting.",
      "Tested prompt, retrieval, and model configurations, improving research-output consistency by approximately 7%."
    ],
    "stack": [
      "Python",
      "pandas",
      "OpenAI API",
      "FRED",
      "Jina",
      "Serper"
    ]
  },
  {
    "id": "quannren",
    "company": "Shanghai Quannren Biological Technology",
    "role": "Sales & Marketing Intern",
    "dates": "Jun-Aug, 2021 — 2023",
    "categories": [
      "Operations",
      "Data"
    ],
    "summary": "Customer-feedback and usage-data analysis for product improvement.",
    "bullets": [
      "Analyzed customer feedback and usage data in Excel to identify recurring product issues and feature requests.",
      "Used these findings to inform product-improvement priorities."
    ],
    "stack": [
      "Excel"
    ]
  }
];

export const skills = [
  [
    "01",
    "Languages",
    [
      "Python",
      "TypeScript / JavaScript",
      "Java",
      "SQL",
      "C",
      "HTML / CSS"
    ]
  ],
  [
    "02",
    "Web & data",
    [
      "Next.js / React",
      "Prisma / Supabase",
      "PostgreSQL",
      "pandas / NumPy",
      "scikit-learn",
      "REST APIs"
    ]
  ],
  [
    "03",
    "Platforms & automation",
    [
      "Power Pages",
      "Dataverse",
      "Power Automate",
      "Odoo",
      "Microsoft 365",
      "Entra ID / Intune"
    ]
  ],
  [
    "04",
    "Developer tools",
    [
      "Git",
      "Docker",
      "Power Platform CLI",
      "ESLint / Prettier"
    ]
  ]
];

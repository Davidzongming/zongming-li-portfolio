import { NavLink } from 'react-router-dom'
import { PageContainer } from './PageContainer'

const navigationItems = [
  { label: 'Home', to: '/', end: true },
  { label: 'Experience', to: '/experience' },
  { label: 'Projects', to: '/projects' },
  { label: 'Resume', to: '/resume' },
  { label: 'Contact', to: '/contact' },
]

export function Navbar() {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
      <PageContainer className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
        <NavLink to="/" className="font-semibold tracking-tight text-slate-950">
          Zongming Li
        </NavLink>

        <nav aria-label="Primary navigation" className="w-full overflow-x-auto sm:w-auto">
          <ul className="flex min-w-max gap-1">
            {navigationItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `block rounded-md px-3 py-2 text-sm font-medium ${
                      isActive
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </PageContainer>
    </header>
  )
}

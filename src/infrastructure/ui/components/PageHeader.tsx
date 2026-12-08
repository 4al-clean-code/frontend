import { NavLink } from 'react-router'

interface PageHeaderProps {
  readonly title: string
  readonly subtitle: string
}

const NAVIGATION = [
  { path: '/', label: 'Cartes' },
  { path: '/session', label: 'Session' },
] as const

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="text-sm text-gray-500">{subtitle}</p>
        </div>
        <nav aria-label="Navigation principale">
          <ul className="flex gap-1">
            {NAVIGATION.map((link) => (
              <li key={link.path}>
                <NavLink to={link.path} end className={navigationLinkClass}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

function navigationLinkClass({ isActive }: { readonly isActive: boolean }): string {
  const base = 'rounded-md px-3 py-2 text-sm font-medium'
  return isActive ? `${base} bg-indigo-50 text-indigo-700` : `${base} text-gray-600 hover:bg-gray-100`
}

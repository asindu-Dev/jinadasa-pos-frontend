import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'

/** Links between the pages of one section. tabs: [{ to, label }] */
export function SectionTabs({ tabs }) {
  return (
    <nav className="flex gap-1 border-b" aria-label="Section">
      {tabs.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end
          className={({ isActive }) =>
            cn(
              '-mb-px flex h-11 items-center rounded-t-md border-b-2 border-transparent px-4 font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
              isActive && 'border-primary text-foreground',
            )
          }
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  )
}

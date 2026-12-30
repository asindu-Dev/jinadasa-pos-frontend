import { LogOut } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { navigation } from './navigation'

const itemStyle =
  'flex h-15 w-full flex-col items-center justify-center gap-1 rounded-lg text-xs font-medium transition-colors outline-none hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-sidebar-ring'

export function Sidebar() {
  const { user, isOwner, signOut } = useAuth()
  const { pathname } = useLocation()
  const isActive = (item) =>
    item.match ? item.match.some((p) => pathname === p || pathname.startsWith(`${p}/`)) : pathname === item.to

  return (
    <aside className="sticky top-0 flex h-screen w-24 shrink-0 flex-col bg-sidebar p-2 text-sidebar-foreground print:hidden">
      <Link
        to="/welcome"
        aria-label="About the hotel"
        title="About the hotel"
        aria-current={pathname === '/welcome' ? 'page' : undefined}
        className={cn(
          'mx-auto my-2 rounded-xl ring-1 ring-sidebar-border transition-[scale,box-shadow] outline-none hover:scale-105 hover:ring-2 hover:ring-sidebar-ring focus-visible:ring-3 focus-visible:ring-sidebar-ring',
          pathname === '/welcome' && 'ring-2 ring-sidebar-primary',
        )}
      >
        <img src="/favicon.svg" alt="" className="size-11 rounded-xl" />
      </Link>
      <nav className="mt-1 grid gap-1 overflow-y-auto p-0.5" aria-label="Main">
        {navigation
          .filter((item) => isOwner || !item.ownerOnly)
          .map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isActive(item) ? 'page' : undefined}
              className={cn(
                itemStyle,
                isActive(item) && 'bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary',
              )}
            >
              <item.icon className="size-5" aria-hidden />
              {item.label}
            </Link>
          ))}
      </nav>
      <div className="mt-auto border-t border-sidebar-border pt-2">
        <p className="truncate px-1 text-center text-xs opacity-80" title={user.username}>
          {user.username}
        </p>
        <button type="button" onClick={signOut} className={cn(itemStyle, 'mt-1')}>
          <LogOut className="size-5" aria-hidden />
          Sign out
        </button>
      </div>
    </aside>
  )
}

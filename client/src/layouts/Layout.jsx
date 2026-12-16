import { NavLink, Link, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { CalendarDays, CalendarCheck, ChevronDown, Layers, LogOut } from 'lucide-react'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { useAuth } from '../context/Auth'
import { Button } from '../components/ui/button'

export default function Layout() {
  const { user, manager, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const authPage = ['/login', '/register'].includes(location.pathname)
  const authState = authPage ? location.state : { from: location.pathname + location.search }
  return (
    <>
      <header className="border-b bg-white">
        <div className="shell topbar">
          <Link to="/" className="brand">
            <img src="/mark.svg" alt="" width="40" />
            <span>
              Campus<span className="text-primary">Meet</span>
            </span>
          </Link>
          <nav className="flex gap-2" aria-label="Main">
            <NavLink to="/" end>
              <CalendarDays /> Events
            </NavLink>
            {user?.role === 'student' && (
              <NavLink to="/registrations">
                <CalendarCheck /> My Registrations
              </NavLink>
            )}
            {manager && (
              <NavLink to="/manage">
                <Layers /> Manage Events
              </NavLink>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-1 sm:gap-3">
            {user ? (
              <Menu.Root>
                <Menu.Trigger
                  className="flex items-center gap-3 rounded-lg text-left"
                  aria-label="Account menu"
                >
                  <span className="grid size-10 place-items-center rounded-full bg-primary font-semibold text-white">
                    {user.name[0].toUpperCase()}
                  </span>
                  <span className="hidden sm:block">
                    <strong className="block max-w-44 truncate text-sm">{user.name}</strong>
                    <span className="text-sm capitalize text-secondary">{user.role}</span>
                  </span>
                  <ChevronDown />
                </Menu.Trigger>
                <Menu.Portal>
                  <Menu.Content
                    align="end"
                    sideOffset={8}
                    className="z-40 max-w-72 rounded-xl border bg-white p-2 shadow-lg"
                  >
                    <Menu.Label className="border-b px-3 py-2 text-sm break-words">
                      {user.name} · {user.role}
                      <br />
                      {user.email}
                    </Menu.Label>
                    <Menu.Item
                      className="mt-1 flex cursor-pointer items-center gap-2 rounded-lg p-3 text-sm data-highlighted:bg-muted"
                      onSelect={() => {
                        signOut()
                        navigate('/')
                      }}
                    >
                      <LogOut />
                      Sign out
                    </Menu.Item>
                  </Menu.Content>
                </Menu.Portal>
              </Menu.Root>
            ) : (
              <>
                <Button variant="ghost" size="sm" className="px-2" asChild>
                  <Link to="/login" state={authState}>
                    Sign in
                  </Link>
                </Button>
                <Button size="sm" className="px-3" asChild>
                  <Link to="/register" state={authState}>
                    Sign up
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="shell pb-16" key={user?._id || 'guest'}>
        <Outlet />
      </main>
    </>
  )
}

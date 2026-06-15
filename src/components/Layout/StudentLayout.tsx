import { NavLink, Outlet } from 'react-router-dom'
import { Home, BookOpen, XCircle, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/auth'

const navItems = [
  { path: '/student', icon: Home, label: '首页' },
  { path: '/student/practice', icon: BookOpen, label: '练习' },
  { path: '/student/wrong', icon: XCircle, label: '错题' },
  { path: '/student/profile', icon: User, label: '我的' },
]

interface StudentLayoutProps {
  title?: string
  children?: React.ReactNode
}

export default function StudentLayout({ title = '安全员考试', children }: StudentLayoutProps) {
  const user = useAuthStore((state) => state.user)

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="safe-top sticky top-0 z-40 bg-white shadow-sm">
        <div className="flex h-14 items-center justify-between px-4">
          <h1 className="text-lg font-semibold text-slate-800">{title}</h1>
          <div className="flex items-center gap-2">
            {user && (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-sm font-medium text-primary-700">
                  {user.name.charAt(0)}
                </div>
                <span className="text-sm text-slate-600">{user.name}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 pb-20">
        {children !== undefined ? children : <Outlet />}
      </main>

      <nav className="safe-bottom fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white">
        <div className="flex items-center justify-around">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/student'}
              className={({ isActive }) =>
                cn(
                  'flex flex-1 flex-col items-center gap-1 py-2 text-xs transition-colors',
                  isActive ? 'text-primary-600' : 'text-slate-500'
                )
              }
            >
              <item.icon className="h-6 w-6" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

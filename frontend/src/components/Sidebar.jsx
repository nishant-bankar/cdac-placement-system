import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Users, Building2, Upload,
  ClipboardList, BarChart3, Bell, User, LogOut
} from 'lucide-react'

const adminLinks = [
  { to: '/admin',             icon: LayoutDashboard, label: 'Dashboard'    },
  { to: '/admin/students',    icon: Users,           label: 'Students'     },
  { to: '/admin/companies',   icon: Building2,       label: 'Companies'    },
  { to: '/admin/shortlist',   icon: Upload,          label: 'Shortlist'    },
  { to: '/admin/applications',icon: ClipboardList,   label: 'Applications' },
  { to: '/admin/analytics',   icon: BarChart3,       label: 'Analytics'    },
]

const studentLinks = [
  { to: '/student',              icon: LayoutDashboard, label: 'Dashboard'    },
  { to: '/student/applications', icon: ClipboardList,   label: 'My Applications' },
  { to: '/student/profile',      icon: User,            label: 'Profile'      },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const links = user?.role === 'admin' ? adminLinks : studentLinks

  return (
    <div className="w-64 min-h-screen bg-gray-900 text-white flex flex-col">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-lg font-bold text-blue-400">CDAC Placement</h1>
        <p className="text-xs text-gray-400 mt-1">{user?.name}</p>
        <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${
          user?.role === 'admin' ? 'bg-purple-600' : 'bg-blue-600'}`}>
          {user?.role}
        </span>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/admin' || to === '/student'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-800'}`}>
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-700">
        <button onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-red-900 hover:text-red-300 w-full transition-all">
          <LogOut size={18} /> Logout
        </button>
      </div>
    </div>
  )
}
import { useAuth } from '../context/AuthContext'
import NotificationPanel from './NotificationPanel'
import { GraduationCap, Menu } from 'lucide-react'

export default function Navbar() {
  const { user } = useAuth()

  return (
    <header className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between sticky top-0 z-40 shadow-sm">
      {/* Left */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
          <GraduationCap size={18} className="text-blue-600" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-gray-800 leading-tight">CDAC Placement Portal</h1>
          <p className="text-xs text-gray-400 leading-tight">
            {user?.role === 'admin' ? 'Placement Team' : `${user?.course || ''} Student`}
          </p>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-4">
        {/* Call counter for students */}
        {user?.role === 'student' && (
          <div className="hidden sm:flex items-center gap-2 bg-blue-50 px-3 py-1.5 rounded-full">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <span className="text-xs font-medium text-blue-700">
              {user?.totalCalls || 0}/20 calls used
            </span>
          </div>
        )}

        {/* Placement badge for students */}
        {user?.role === 'student' && user?.placementStatus === 'Placed' && (
          <span className="hidden sm:inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs px-3 py-1.5 rounded-full font-medium">
            🎉 Placed
          </span>
        )}

        {/* Blocked badge */}
        {user?.accountStatus === 'Blocked' && (
          <span className="bg-red-100 text-red-700 text-xs px-3 py-1.5 rounded-full font-medium">
            Blocked
          </span>
        )}

        {/* User info */}
        <div className="hidden md:flex items-center gap-2 border-l border-gray-100 pl-4">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-gray-800 leading-tight">{user?.name}</p>
            <p className="text-xs text-gray-400 leading-tight font-mono">{user?.prn}</p>
          </div>
        </div>

        <NotificationPanel />
      </div>
    </header>
  )
}
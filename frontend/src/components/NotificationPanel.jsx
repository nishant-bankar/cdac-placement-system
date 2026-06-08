import { useState, useEffect } from 'react'
import { Bell, X, Check } from 'lucide-react'
import api from '../api/axios'

export default function NotificationPanel() {
  const [open, setOpen]           = useState(false)
  const [notifications, setNotifs] = useState([])
  const [unread, setUnread]        = useState(0)

  const fetchNotifs = async () => {
    try {
      const { data } = await api.get('/notifications?limit=10')
      setNotifs(data.data)
      setUnread(data.unreadCount)
    } catch {}
  }

  useEffect(() => { fetchNotifs() }, [])

  const markAllRead = async () => {
    await api.put('/notifications/read-all')
    fetchNotifs()
  }

  const typeColor = {
    shortlisted: 'bg-blue-100 text-blue-700',
    round_update: 'bg-yellow-100 text-yellow-700',
    placement: 'bg-green-100 text-green-700',
    blocked: 'bg-red-100 text-red-700',
    general: 'bg-gray-100 text-gray-700',
  }

  return (
    <div className="relative">
      <button onClick={() => { setOpen(!open); fetchNotifs() }}
        className="relative p-2 rounded-full hover:bg-gray-100 transition">
        <Bell size={22} className="text-gray-600" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-96 bg-white shadow-2xl rounded-xl border border-gray-200 z-50">
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="font-semibold text-gray-800">Notifications</h3>
            <div className="flex gap-2">
              {unread > 0 && (
                <button onClick={markAllRead}
                  className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                  <Check size={12} /> Mark all read
                </button>
              )}
              <button onClick={() => setOpen(false)}><X size={18} className="text-gray-400" /></button>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="text-center text-gray-400 py-8 text-sm">No notifications</p>
            ) : notifications.map(n => (
              <div key={n._id}
                className={`p-4 border-b hover:bg-gray-50 transition ${!n.isRead ? 'bg-blue-50' : ''}`}>
                <div className="flex items-start gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap ${typeColor[n.type] || typeColor.general}`}>
                    {n.type}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800">{n.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{n.message}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleDateString()}</p>
                  </div>
                  {!n.isRead && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1 flex-shrink-0" />}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
import { useState, useEffect } from 'react'
import api from '../../api/axios'
import { Users, Building2, TrendingUp, Award, Clock, XCircle } from 'lucide-react'

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-full ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
  </div>
)

export default function AdminDashboard() {
  const [stats, setStats]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/analytics').then(({ data }) => {
      setStats(data.data); setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"/></div>
  if (!stats)  return <p className="text-red-500">Failed to load stats</p>

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
        <p className="text-gray-500 text-sm mt-1">Placement drive overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users}     label="Total Students"  value={stats.students.total}   color="bg-blue-500" />
        <StatCard icon={Award}     label="Placed"          value={stats.students.placed}  color="bg-green-500" />
        <StatCard icon={Building2} label="Companies"       value={stats.companies.total}  color="bg-purple-500" />
        <StatCard icon={TrendingUp}label="Placement Rate"  value={`${stats.placementRate}%`} color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard icon={Clock}   label="Confirmed"   value={stats.applications.confirmed} color="bg-teal-500" />
        <StatCard icon={XCircle} label="Opted Out"   value={stats.applications.optOut}    color="bg-red-400" />
        <StatCard icon={Users}   label="Blocked"     value={stats.students.blocked}       color="bg-gray-500" />
      </div>

      {stats.companyStats.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800">Selections per Company</h3>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Company</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Job Role</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Selected</th>
              </tr>
            </thead>
            <tbody>
              {stats.companyStats.map(c => (
                <tr key={c._id} className="border-t border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium text-gray-800">{c.companyName}</td>
                  <td className="px-6 py-3 text-gray-500">{c.jobRole}</td>
                  <td className="px-6 py-3"><span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">{c.selected}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {stats.recentLogs.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b"><h3 className="font-semibold text-gray-800">Recent Activity</h3></div>
          <div className="divide-y divide-gray-50">
            {stats.recentLogs.map(log => (
              <div key={log._id} className="px-6 py-3 flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-gray-700">{log.action}</span>
                  <span className="text-xs text-gray-400 ml-2">by {log.performedBy?.name}</span>
                </div>
                <span className="text-xs text-gray-400">{new Date(log.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
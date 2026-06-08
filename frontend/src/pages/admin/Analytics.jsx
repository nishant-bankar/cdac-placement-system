import { useEffect, useState } from 'react'
import api from '../../api/axios'

export default function Analytics() {
  const [stats, setStats] = useState(null)
  useEffect(() => { api.get('/analytics').then(({data}) => setStats(data.data)) }, [])
  if (!stats) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"/></div>

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Analytics</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-700 mb-4">Student Summary</h3>
          {[
            { l:'Total', v: stats.students.total },
            { l:'Placed', v: stats.students.placed },
            { l:'Not Placed', v: stats.students.notPlaced },
            { l:'Blocked', v: stats.students.blocked },
          ].map(({l,v}) => (
            <div key={l} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
              <span className="text-sm text-gray-500">{l}</span>
              <span className="text-sm font-bold text-gray-800">{v}</span>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-700 mb-4">Application Summary</h3>
          {[
            { l:'Total Applications', v: stats.applications.total },
            { l:'Confirmed',          v: stats.applications.confirmed },
            { l:'Opted Out',          v: stats.applications.optOut },
            { l:'Rejected',           v: stats.applications.rejected },
          ].map(({l,v}) => (
            <div key={l} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
              <span className="text-sm text-gray-500">{l}</span>
              <span className="text-sm font-bold text-gray-800">{v}</span>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex items-center justify-center">
          <div className="text-center">
            <p className="text-6xl font-bold text-blue-600">{stats.placementRate}%</p>
            <p className="text-gray-500 mt-2">Placement Rate</p>
          </div>
        </div>
      </div>
    </div>
  )
}